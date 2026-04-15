import Document from '../models/Document.js';
import { pinecone } from '../utils/pineconeClient.js';
import fs from 'fs';
import path from 'path';

export const getAllDocuments = async (req, res) => {
    try {
        const documents = await Document.find({ user: req.user.id }).sort({ createdAt: -1 });
        res.status(200).json(documents);
    } catch (error) {
        console.error("Error fetching documents:", error);
        res.status(500).json({ message: "Failed to fetch documents", error: error.message });
    }
};

export const deleteDocument = async (req, res) => {
    try {
        const { id } = req.params;
        const document = await Document.findOne({ _id: id, user: req.user.id });

        if (!document) {
            return res.status(404).json({ message: "Document not found or unauthorized" });
        }

        console.log(`🗑️ Initiating deletion for: ${document.fileName}`);

        // 1. Delete associated vectors from Pinecone
        if (document.pineconeIds && document.pineconeIds.length > 0) {
            const pineconeIndex = pinecone.Index(process.env.PINECONE_INDEX_NAME);
            
            // Chunk arrays of IDs into batches to avoid pinecone request limits during delete
            const batchSize = 100;
            for (let i = 0; i < document.pineconeIds.length; i += batchSize) {
                const chunk = document.pineconeIds.slice(i, i + batchSize);
                await pineconeIndex.namespace("").deleteMany({ ids: chunk });
            }
            console.log(`🧹 Deleted vectors from Pinecone for: ${document.fileName}`);
        }

        // 2. Delete local PDF file (only for pdf-type documents)
        if (document.docType !== 'text') {
            const absolutePath = path.resolve(document.fileName);
            if (fs.existsSync(absolutePath)) {
                fs.unlinkSync(absolutePath);
                console.log(`📁 Deleted local file: ${absolutePath}`);
            } else {
                console.log(`⚠️ Local file not found at: ${absolutePath}, skipping file system delete.`);
            }
        }

        // 3. Delete from MongoDB
        await Document.findOneAndDelete({ _id: id, user: req.user.id });

        res.status(200).json({ message: "Document completely deleted from server and Pinecone." });

    } catch (error) {
        console.error("Delete Error:", error);
        res.status(500).json({ message: "Error deleting document", error: error.message });
    }
};
