import fs from 'fs';
import pdfParse from 'pdf-parse';
import { ChatGroq } from '@langchain/groq';
import { PromptTemplate } from '@langchain/core/prompts';
import dotenv from 'dotenv';

dotenv.config();

// Initialize the Groq Model using LangChain
const llm = new ChatGroq({
    apiKey: process.env.GROQ_API_KEY,
    model: "mixtral-8x7b-32768", // Fast and highly capable open-source model
    temperature: 0, // 0 means factual and precise
});

export const summarizeDocument = async (req, res) => {
    try {
        const { filePath } = req.body;

        if (!filePath) {
            return res.status(400).json({ message: "A filePath is required to process the document." });
        }

        // 1. Read the PDF file from the local file system
        const dataBuffer = fs.readFileSync(filePath);
        
        // 2. Extract text from the PDF
        const pdfData = await pdfParse(dataBuffer);
        const extractedText = pdfData.text;

        if (!extractedText || extractedText.trim() === '') {
            return res.status(400).json({ message: "Could not extract readable text from the PDF. It might be an image-based scanned document." });
        }

        // 3. Create a prompt template for LangChain
        const prompt = PromptTemplate.fromTemplate(`
            You are a highly intelligent personal knowledge assistant.
            Please read the following text extracted from a user's document and provide a clear, structured summary of the main points.

            Document Text:
            {document_text}
            
            Summary:
        `);

        // 4. Chain the prompt and the LLM together
        const chain = prompt.pipe(llm);

        // 5. Ask the AI! (We limit the text to 15,000 characters for this initial test to avoid context window limits)
        const response = await chain.invoke({
            document_text: extractedText.substring(0, 15000) 
        });

        res.status(200).json({
            message: "AI successfully analyzed the document.",
            summary: response.content
        });

    } catch (error) {
        console.error("AI Processing Error:", error);
        res.status(500).json({ message: "Failed to process document with AI.", error: error.message });
    }
};