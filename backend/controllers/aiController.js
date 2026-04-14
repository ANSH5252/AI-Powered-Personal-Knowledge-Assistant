import fs from 'fs';
import { ChatGroq } from '@langchain/groq';
import { PromptTemplate } from '@langchain/core/prompts';
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
import { HuggingFaceInferenceEmbeddings } from '@langchain/community/embeddings/hf';
import { PineconeStore } from '@langchain/pinecone';
import { pinecone } from '../utils/pineconeClient.js';
import dotenv from 'dotenv';
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';

dotenv.config();

const llm = new ChatGroq({
    apiKey: process.env.GROQ_API_KEY,
    model: "llama-3.3-70b-versatile", 
    temperature: 0, 
});

const embeddings = new HuggingFaceInferenceEmbeddings({
    apiKey: process.env.HUGGINGFACE_API_KEY, 
    model: "sentence-transformers/all-MiniLM-L6-v2", 
});

export const summarizeDocument = async (req, res) => {
    try {
        const { filePath } = req.body;
        if (!filePath) return res.status(400).json({ message: "filePath required" });

        console.log(`📂 Processing file: ${filePath}`);

        // 1. Extract Text
        const data = new Uint8Array(fs.readFileSync(filePath));
        const loadingTask = pdfjs.getDocument({
            data,
            useSystemFonts: true,
            disableFontFace: true 
        });
        
        const pdf = await loadingTask.promise;
        let extractedText = "";

        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const content = await page.getTextContent();
            const strings = content.items.map(item => item.str);
            extractedText += strings.join(" ") + "\n";
        }

        if (!extractedText.trim()) {
            return res.status(400).json({ message: "Extracted text is empty. Is this PDF an image?" });
        }

        console.log(`📄 Extracted ${extractedText.length} characters.`);

        // 2. Chunk the document
        const splitter = new RecursiveCharacterTextSplitter({
            chunkSize: 1000,
            chunkOverlap: 200,
        });
        
        const docs = await splitter.createDocuments([extractedText]);

        if (docs.length === 0) {
            return res.status(500).json({ message: "Failed to split text into chunks." });
        }

        // 3. Add metadata safely (preserving Document instances)
        docs.forEach(doc => {
            doc.metadata = { 
                source: filePath,
                chunk_id: Math.random().toString(36).substring(7) // Help Pinecone identify unique records
            };
        });

        console.log(`🧩 Created ${docs.length} chunks. Preparing to send to Pinecone...`);

        // 4. Store vectors in Pinecone 
        const pineconeIndex = pinecone.Index(process.env.PINECONE_INDEX_NAME);
        
        // Use a safe sequential manual loop over documents bypassing Langchain's buggy background queue,
        // and adding a 500ms delay to gracefully handle HuggingFace free inference rate limits.
        for (const doc of docs) {
            const vectorValues = await embeddings.embedQuery(doc.pageContent);
            if (vectorValues && vectorValues.length > 0) {
                await pineconeIndex.namespace("").upsert({
                    records: [{
                        id: doc.metadata.chunk_id,
                        values: vectorValues,
                        metadata: doc.metadata
                    }]
                });
            }
            await new Promise(r => setTimeout(r, 500)); // Sleep to prevent API throttling
        }

        console.log("📤 Successfully upserted chunks sequentially to Pinecone.");

        // 5. Generate Summary
        const prompt = PromptTemplate.fromTemplate(`
            You are a highly intelligent personal knowledge assistant.
            Provide a clear, structured summary of the following document:
            
            {document_text}
            
            Summary:
        `);

        const chain = prompt.pipe(llm);
        const response = await chain.invoke({
            document_text: extractedText.substring(0, 15000) 
        });

        res.status(200).json({
            message: "AI successfully analyzed the document and saved to Pinecone.",
            summary: response.content
        });

    } catch (error) {
        console.error("AI Processing Error:", error);
        res.status(500).json({ message: "Error processing PDF", error: error.message });
    }
};