/**
 * A higher-order function that wraps an asynchronous Express route handler or middleware.
 * It catches rejected promises and forwards them to the global error-handling middleware.
 * 
 * @param {Function} requestHandler - The asynchronous controller function to wrap.
 * @returns {Function} An Express middleware compatible function.
 */
const asyncHandler = (requestHandler) => {
    return (req, res, next) => {
        Promise.resolve(requestHandler(req, res, next)).catch((err) => next(err));
    };
};

export default asyncHandler;