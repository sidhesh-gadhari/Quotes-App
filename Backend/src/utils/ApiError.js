/**
 * Custom operational error class extending the native JavaScript Error object.
 * Standardizes error details for client consumption and internal logging.
 */
class ApiError extends Error {
    /**
     * @param {number} statusCode - The valid HTTP status code matching the error condition.
     * @param {string} [message="An unexpected system error occurred."] - Human-readable error details.
     * @param {Array} [errors=[]] - Array of specific validation context tracking structures.
     * @param {string} [stack=""] - Custom stack trace override string if required.
     */
    constructor(statusCode, message = "An unexpected system error occurred.", errors = [], stack = "") {
        super(message);
        this.statusCode = statusCode;
        this.data = null; // Always null on explicit exception models
        this.success = false;
        this.errors = errors;

        if (stack) {
            this.stack = stack;
        } else {
            Error.captureStackTrace(this, this.constructor);
        }
    }
}

export default ApiError;