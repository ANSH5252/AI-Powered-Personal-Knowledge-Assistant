import fs from 'fs';
import { ChatGroq } from '@langchain/groq';
import { PromptTemplate } from '@langchain/core/prompts';
import dotenv from 'dotenv';
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';

dotenv.config();

const llm = new ChatGroq({
    apiKey: process.env.GROQ_API_KEY,
    model: "llama-3.3-70b-versatile", 
    temperature: 0, 
});

export const summarizeDocument = async (req, res) => {
    try {
        const { filePath } = req.body;
        if (!filePath) return res.status(400).json({ message: "filePath required" });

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
            return res.status(400).json({ message: "Extracted text is empty." });
        }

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
            message: "AI successfully analyzed the document.",
            summary: response.content
        });

    } catch (error) {
        console.error("AI Processing Error:", error);
        res.status(500).json({ message: "Error processing PDF", error: error.message });
    }
};