import crypto from 'crypto';

// Transform a string into a URL-safe slug
export const generateSlug = (text) => {
    if (!text) return "";
    return text
        .toString()
        .toLowerCase()
        .trim()
        .replace(/\s+/g, "-")
        .replace(/[^\w\-]+/g, "")
        .replace(/\-\-+/g, "-")
        .replace(/^-+/, "")
        .replace(/-+$/, "");
};

// Remove extra spaces and clean string input
export const sanitizeString = (text) => {
    if (typeof text !== "string") return "";
    return text.trim().replace(/[\s\u200B-\u200D\uFEFF]+/g, " ");
};

// Convert string to title case
export const toTitleCase = (text) => {
    if (!text) return "";
    return sanitizeString(text)
        .toLowerCase()
        .split(" ")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
};

// Generate a cryptographically secure random token
export const generateRandomToken = (bytesLength = 32) => {
    return crypto.randomBytes(bytesLength).toString('hex');
};

// Format a date object or string into standard presentation text
export const formatSystemDate = (dateInput) => {
    const date = new Date(dateInput);
    if (isNaN(date.getTime())) return "Invalid Date";
    
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");

    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
};

// Create a safe, timestamped filename
export const generateSafeFilename = (originalName) => {
    if (!originalName) return `${Date.now()}`;
    const parsed = originalName.split(".");
    const extension = parsed.pop();
    const cleanBase = generateSlug(parsed.join("."));
    return `${cleanBase}-${Date.now()}.${extension}`;
};