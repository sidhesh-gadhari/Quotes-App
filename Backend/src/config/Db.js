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

        try {
            const User = mongoose.model('User');
            if (User) {
                const result = await User.updateMany(
                    { avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80' },
                    { avatarUrl: '/Mikey.jpg' }
                );
                if (result.modifiedCount > 0) {
                    console.log(`[Database Migration]: Updated ${result.modifiedCount} legacy user avatar references to /Mikey.jpg`);
                }
            }
        } catch (migrationError) {
            console.error('Failed to run legacy avatar URL migration:', migrationError);
        }
    } catch (error) {
        console.error(`DATABASE CONNECTION FAILURE: ${error.message}`);
        // Terminate the master execution context loop safely
        process.exit(1);
    }
};