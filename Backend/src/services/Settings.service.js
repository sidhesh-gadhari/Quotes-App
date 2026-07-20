import Settings from '../models/Settings.js';

export const getSettingsByOwner = async (ownerId) => {
    let settings = await Settings.findOne({ ownerId });
    if (!settings) {
        // Create settings with defaults
        settings = await Settings.create({ ownerId });
    }
    return settings;
};

export const updateSettingsByOwner = async (ownerId, updateData) => {
    let settings = await Settings.findOne({ ownerId });
    if (!settings) {
        settings = new Settings({ ownerId });
    }

    // Deep merge updateData into settings schema fields if relevant
    if (updateData.cmsConfiguration) {
        settings.cmsConfiguration = { ...settings.cmsConfiguration, ...updateData.cmsConfiguration };
    }
    if (updateData.quoteDefaults) {
        settings.quoteDefaults = { ...settings.quoteDefaults, ...updateData.quoteDefaults };
    }
    if (updateData.dashboardPreferences) {
        settings.dashboardPreferences = { ...settings.dashboardPreferences, ...updateData.dashboardPreferences };
    }
    if (updateData.uploadPreferences) {
        settings.uploadPreferences = { ...settings.uploadPreferences, ...updateData.uploadPreferences };
    }
    if (updateData.notificationChannels) {
        settings.notificationChannels = { ...settings.notificationChannels, ...updateData.notificationChannels };
    }

    await settings.save();
    return settings;
};