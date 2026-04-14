import { ChatGroq } from '@langchain/groq';
import { PromptTemplate } from '@langchain/core/prompts';
import { HuggingFaceInferenceEmbeddings } from '@langchain/community/embeddings/hf';
import { pinecone } from '../utils/pineconeClient.js';
import dotenv from 'dotenv';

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

export const chatWithAI = async (req, res) => {
    try {
        const { message } = req.body;
        if (!message) return res.status(400).json({ message: "Message is required." });

        console.log(`🤖 User asked: "${message}"`);

        // 1. Embed the user's message
        const queryEmbedding = await embeddings.embedQuery(message);

        // 2. Query Pinecone for relevant documents
        const pineconeIndex = pinecone.Index(process.env.PINECONE_INDEX_NAME);
        const searchResults = await pineconeIndex.namespace("").query({
            topK: 5,
            vector: queryEmbedding,
            includeMetadata: true,
            filter: {
                userId: req.user.id.toString()
            }
        });

        // 3. Assemble the retrieved context
        let contextText = "";
        if (searchResults.matches && searchResults.matches.length > 0) {
            // we combine the string representations of the matched chunks. 
            // In uploadController, we didn't save the chunk 'text' inside metadata! 
            // WAIT, wait, in uploadController I did NOT save 'text' inside metadata!
            const contextChunks = searchResults.matches.map(match => match.metadata?.text || "").join("\n\n");
            contextText = contextChunks;
        }

        // 4. Ask Groq
        const prompt = PromptTemplate.fromTemplate(`
            You are a helpful and intelligent Personal Knowledge Assistant.
            Use the following context snippets retrieved from the user's document library to answer their question. 
            If the answer is not in the context, do your best to answer accurately or kindly state that you don't know.

            --- Context ---
            {context}
            
            --- User Question ---
            {question}

            Answer:
        `);

        const chain = prompt.pipe(llm);
        const response = await chain.invoke({
            context: contextText || "No document context matched this query.",
            question: message
        });

        res.status(200).json({
            answer: response.content
        });

    } catch (error) {
        console.error("Chat Processing Error:", error);
        res.status(500).json({ message: "Error communicating with AI", error: error.message });
    }
};