import fs from 'fs';
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
import { HuggingFaceInferenceEmbeddings } from '@langchain/community/embeddings/hf';
import { pinecone } from '../utils/pineconeClient.js';
import Document from '../models/Document.js';
import dotenv from 'dotenv';
import crypto from 'crypto';

dotenv.config();

const embeddings = new HuggingFaceInferenceEmbeddings({
    apiKey: process.env.HUGGINGFACE_API_KEY, 
    model: "sentence-transformers/all-MiniLM-L6-v2", 
});

export const uploadDocuments = async (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ message: 'No files uploaded or invalid file type.' });
        }

        const pineconeIndex = pinecone.Index(process.env.PINECONE_INDEX_NAME);
        const savedDocuments = [];

        for (const file of req.files) {
            console.log(`📂 Processing file: ${file.path}`);
            
            // 1. Extract Text
            const data = new Uint8Array(fs.readFileSync(file.path));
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
                console.warn(`Extracted text is empty for ${file.originalname}`);
                continue;
            }

            // 2. Chunk the document
            const splitter = new RecursiveCharacterTextSplitter({
                chunkSize: 1000,
                chunkOverlap: 200,
            });
            
            const docs = await splitter.createDocuments([extractedText]);
            const pineconeIds = [];

            // 3. Process Chunks & Save to Pinecone
            for (const doc of docs) {
                const chunkId = crypto.randomUUID();
                pineconeIds.push(chunkId);
                
                doc.metadata = { 
                    source: file.path,
                    originalName: file.originalname,
                    chunk_id: chunkId,
                    text: doc.pageContent,
                    userId: req.user.id.toString()
                };

                const vectorValues = await embeddings.embedQuery(doc.pageContent);
                if (vectorValues && vectorValues.length > 0) {
                    await pineconeIndex.namespace("").upsert({
                        records: [{
                            id: chunkId,
                            values: vectorValues,
                            metadata: doc.metadata
                        }]
                    });
                }
                
                // Sleep to gracefully handle HuggingFace free inference tier limits
                await new Promise(r => setTimeout(r, 500)); 
            }

            // 4. Save to MongoDB
            const newDoc = new Document({
                user: req.user.id,
                originalName: file.originalname,
                fileName: file.path,
                pineconeIds: pineconeIds
            });
            
            await newDoc.save();
            savedDocuments.push(newDoc);
            console.log(`✅ Successfully processed and saved: ${file.originalname}`);
        }

        res.status(200).json({
            message: `${savedDocuments.length} document(s) uploaded and processed successfully!`,
            documents: savedDocuments
        });

    } catch (error) {
        console.error("AI Processing Error:", error);
        res.status(500).json({ message: "Error processing bulk upload", error: error.message });
    }
};
