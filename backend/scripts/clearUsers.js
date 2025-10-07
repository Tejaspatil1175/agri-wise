import mongoose from 'mongoose';
import { config } from "dotenv";
import path from "path";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load config
config({ path: path.join(__dirname, "../config/config.env") });

const clearUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        await mongoose.connection.collection('users').drop();
        console.log('Users collection cleared');
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

clearUsers(); 