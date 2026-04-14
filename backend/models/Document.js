import mongoose from 'mongoose';

const DocumentSchema = new mongoose.Schema({
    originalName: {
        type: String,
        required: true,
    },
    fileName: {
        type: String,
        required: true,
    },
    pineconeIds: {
        type: [String],
        default: [],
    },
    createdAt: {
        type: Date,
        default: Date.now,
    }
});

export default mongoose.model('Document', DocumentSchema);
