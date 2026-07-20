import mongoose from 'mongoose';

export const connectDatabase = async () => {
    try {
        const connectionTarget = process.env.MONGODB_URI;
        if (!connectionTarget) {
            throw new Error('Database connection pointer target MONGODB_URI is undefined inside system variables.');
        }

        const dbInstance = await mongoose.connect(connectionTarget, {
            // Enterprise configurations preventing old client depreciation cycles
            autoIndex: true, // Safely builds compound indexes in development
        });

        console.log(`DATABASE ENGINE VERIFIED CONNECTED. Host Reference: ${dbInstance.connection.host}`);
    } catch (error) {
        console.error(`DATABASE CONNECTION FAILURE: ${error.message}`);
        // Terminate the master execution context loop safely
        process.exit(1);
    }
};