import Document from '../models/Document.js';
import { pinecone } from '../utils/pineconeClient.js';
import fs from 'fs';

export const getAllDocuments = async (req, res) => {
    try {
        const documents = await Document.find().sort({ createdAt: -1 });
        res.status(200).json(documents);
    } catch (error) {
        console.error("Error fetching documents:", error);
        res.status(500).json({ message: "Failed to fetch documents", error: error.message });
    }
};

export const deleteDocument = async (req, res) => {
    try {
        const { id } = req.params;
        const document = await Document.findById(id);

        if (!document) {
            return res.status(404).json({ message: "Document not found" });
        }

        console.log(`🗑️ Initiating deletion for: ${document.fileName}`);

        // 1. Delete associated vectors from Pinecone
        if (document.pineconeIds && document.pineconeIds.length > 0) {
            const pineconeIndex = pinecone.Index(process.env.PINECONE_INDEX_NAME);
            
            // Chunk arrays of IDs into batches to avoid pinecone request limits during delete
            const batchSize = 100;
            for (let i = 0; i < document.pineconeIds.length; i += batchSize) {
                const chunk = document.pineconeIds.slice(i, i + batchSize);
                await pineconeIndex.namespace("").deleteMany(chunk);
            }
            console.log(`🧹 Deleted vectors from Pinecone for: ${document.fileName}`);
        }

        // 2. Delete local PDF file
        if (fs.existsSync(document.fileName)) {
            fs.unlinkSync(document.fileName);
            console.log(`📁 Deleted local file: ${document.fileName}`);
        }

        // 3. Delete from MongoDB
        await Document.findByIdAndDelete(id);

        res.status(200).json({ message: "Document completely deleted from server and Pinecone." });

    } catch (error) {
        console.error("Delete Error:", error);
        res.status(500).json({ message: "Error deleting document", error: error.message });
    }
};
