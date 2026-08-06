import Settings from '../models/Settings.js';

export const getSettingsByOwner = async (ownerId) => {
    let settings = await Settings.findOne({ ownerId });
    if (!settings) {
        // Create settings with defaults
        settings = await Settings.create({ ownerId });
    }
    if (settings.uploadPreferences) {
        let changed = false;
        if (settings.uploadPreferences.maxImageSizeInMB !== 15) {
            settings.uploadPreferences.maxImageSizeInMB = 15;
            changed = true;
        }
        if (settings.uploadPreferences.maxVideoSizeInMB !== 40) {
            settings.uploadPreferences.maxVideoSizeInMB = 40;
            changed = true;
        }
        if (changed) {
            await settings.save();
        }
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
        settings.uploadPreferences = { 
            ...settings.uploadPreferences, 
            ...updateData.uploadPreferences,
            maxImageSizeInMB: 15,
            maxVideoSizeInMB: 40
        };
    } else {
        settings.uploadPreferences = {
            ...settings.uploadPreferences,
            maxImageSizeInMB: 15,
            maxVideoSizeInMB: 40
        };
    }
    if (updateData.notificationChannels) {
        settings.notificationChannels = { ...settings.notificationChannels, ...updateData.notificationChannels };
    }

    await settings.save();
    return settings;
};