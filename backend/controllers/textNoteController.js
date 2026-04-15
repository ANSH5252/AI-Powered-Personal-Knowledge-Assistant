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

export const createTextNote = async (req, res) => {
    try {
        const { title, content } = req.body;

        if (!title || !content) {
            return res.status(400).json({ message: 'Title and content are required.' });
        }

        if (content.trim().length < 10) {
            return res.status(400).json({ message: 'Content must be at least 10 characters.' });
        }

        console.log(`📝 Processing text note: "${title}"`);

        const pineconeIndex = pinecone.Index(process.env.PINECONE_INDEX_NAME);

        // 1. Chunk the text
        const splitter = new RecursiveCharacterTextSplitter({
            chunkSize: 1000,
            chunkOverlap: 200,
        });

        const docs = await splitter.createDocuments([content]);
        const pineconeIds = [];

        // 2. Embed each chunk and upsert to Pinecone
        for (const doc of docs) {
            const chunkId = crypto.randomUUID();
            pineconeIds.push(chunkId);

            doc.metadata = {
                source: `text-note:${title}`,
                originalName: title,
                chunk_id: chunkId,
                text: doc.pageContent,
                userId: req.user.id.toString(),
            };

            const vectorValues = await embeddings.embedQuery(doc.pageContent);
            if (vectorValues && vectorValues.length > 0) {
                await pineconeIndex.namespace("").upsert({
                    records: [{
                        id: chunkId,
                        values: vectorValues,
                        metadata: doc.metadata,
                    }],
                });
            }

            // Sleep to handle HuggingFace free tier rate limits
            await new Promise(r => setTimeout(r, 500));
        }

        // 3. Save to MongoDB as a text-type document
        const newDoc = new Document({
            user: req.user.id,
            originalName: title,
            fileName: '',
            docType: 'text',
            pineconeIds: pineconeIds,
        });

        await newDoc.save();

        console.log(`✅ Text note saved: "${title}" (${pineconeIds.length} chunks)`);

        res.status(201).json({
            message: `Text note "${title}" saved and indexed successfully!`,
            document: newDoc,
        });

    } catch (error) {
        console.error("Text Note Error:", error);
        res.status(500).json({ message: "Error saving text note", error: error.message });
    }
};
