import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema(
    {
        ownerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Settings owner tenant assignment link is required.'],
            unique: true,
            index: true
        },
        cmsConfiguration: {
            siteName: { type: String, default: 'Soulful Scroll', trim: true },
            siteDescription: { type: String, default: 'Discover quotes that inspire your day.', trim: true }
        },
        quoteDefaults: {
            defaultStatus: { type: String, enum: ['Published', 'Draft'], default: 'Draft' },
            defaultVisibility: { type: String, enum: ['Public', 'Private'], default: 'Public' },
            defaultCategory: { type: String, default: 'Life' },
            isFeaturedDefault: { type: Boolean, default: false }
        },
        dashboardPreferences: {
            cardsPerPage: { type: Number, default: 12 },
            defaultLayoutView: { type: String, enum: ['grid', 'table'], default: 'grid' },
            showStatistics: { type: Boolean, default: true },
            showRecentActivity: { type: Boolean, default: true },
            compactMode: { type: Boolean, default: false }
        },
        uploadPreferences: {
            maxImageSizeInMB: { type: Number, default: 15 },
            maxVideoSizeInMB: { type: Number, default: 40 },
            allowedAssetFormats: { type: [String], default: ['JPEG', 'PNG', 'MP4'] },
            autoCompressImages: { type: Boolean, default: true },
            enableLazyLoading: { type: Boolean, default: true }
        },
        notificationChannels: {
            emailNotifications: { type: Boolean, default: true },
            browserNotifications: { type: Boolean, default: true },
            weeklySummary: { type: Boolean, default: false },
            securityAlerts: { type: Boolean, default: true },
            marketingEmails: { type: Boolean, default: false }
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

const Settings = mongoose.model('Settings', settingsSchema);
export default Settings;