import mongoose from 'mongoose';

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        if (process.env.MOCK_MODE === 'true') {
            console.log('⚠️ MOCK_MODE is enabled. Bypassing MongoDB connection error.');
            return;
        }

        console.error('❌ Database Connection Error:');
        console.error(error.message);
        
        if (error.message.includes('SelectionError') || error.message.includes('whitelist')) {
            console.error('\n> This is likely an IP whitelist issue on MongoDB Atlas.');
            console.error('> Please ensure your current IP is allowed in Atlas Network Access settings (Network Access > Add IP Address).\n');
        }
        
        process.exit(1);
    }
};

export default connectDB;