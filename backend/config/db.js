import mongoose from 'mongoose';

const connectDB = async () => {
    try {
        const { connection } = await mongoose.connect(
            "mongodb+srv://tejaspatil1175:W6onQ661gpHt9Ji8@money.nuczt.mongodb.net/finance_app?retryWrites=true&w=majority"
        );
        console.log(`MongoDB connected: ${connection.host}`);
        
        await connection.db.admin().ping();
        console.log('Database ping successful');
        
    } catch (error) {
        console.error('MongoDB connection error:', {
            message: error.message,
            code: error.code,
            ...(process.env.NODE_ENV === 'development' && {
                stack: error.stack,
                details: error
            })
        });
        
        process.exit(1);
    }
};

export default connectDB; 