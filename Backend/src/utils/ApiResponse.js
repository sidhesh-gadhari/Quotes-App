/**
 * Reusable wrapper that enforces a consistent JSON payload structure for successful API actions.
 */
class ApiResponse {
    /**
     * @param {number} statusCode - Valid HTTP success status code (typically 200 or 201).
     * @param {any} data - The payload returned to the client application (Object, Array, etc.).
     * @param {string} [message="Success"] - Operation description message string.
     */
    constructor(statusCode, data, message = "Success") {
        this.statusCode = statusCode;
        this.data = data;
        this.message = message;
        this.success = statusCode < 400; // Enforces success true states for 2xx/3xx ranges
    }
}

export default ApiResponse;