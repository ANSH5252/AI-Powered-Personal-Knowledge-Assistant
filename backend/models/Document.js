import mongoose from 'mongoose';

const DocumentSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    originalName: {
        type: String,
        required: true,
    },
    fileName: {
        type: String,
        default: '',
    },
    docType: {
        type: String,
        enum: ['pdf', 'text'],
        default: 'pdf',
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
