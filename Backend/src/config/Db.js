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
                // Drop old single unique indexes to allow role-based co-existence
                try {
                    await User.collection.dropIndex('email_1');
                    console.log('[Database Migration]: Successfully dropped single email index');
                } catch (e) {
                    // Index doesn't exist
                }
                try {
                    await User.collection.dropIndex('googleId_1');
                    console.log('[Database Migration]: Successfully dropped single googleId index');
                } catch (e) {
                    // Index doesn't exist
                }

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

        try {
            const Quote = mongoose.model('Quote');
            if (Quote) {
                const quotesToFix = await Quote.find({
                    $or: [
                        { $expr: { $gt: [{ $size: { $ifNull: ["$likes", []] } }, "$views"] } },
                        { $expr: { $gt: ["$saves", "$views"] } }
                    ]
                });
                if (quotesToFix.length > 0) {
                    let updatedCount = 0;
                    for (const q of quotesToFix) {
                        const likesCount = q.likes?.length || 0;
                        const savesCount = q.saves || 0;
                        q.views = Math.max(q.views || 0, likesCount, savesCount);
                        await q.save();
                        updatedCount++;
                    }
                    console.log(`[Database Migration]: Corrected view count for ${updatedCount} quotes where views < likes or views < saves`);
                }
            }
        } catch (quoteMigrationError) {
            console.error('Failed to run legacy quotes views migration:', quoteMigrationError);
        }
    } catch (error) {
        console.error(`DATABASE CONNECTION FAILURE: ${error.message}`);
        // Terminate the master execution context loop safely
        process.exit(1);
    }
};