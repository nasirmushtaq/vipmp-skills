/**
 * Common utility functions for Jira operations
 */
/**
 * Formats a successful response object for Jira operations
 *
 * @param message - Human-readable message describing the successful result
 * @param data - Optional data to include in the response
 * @returns Formatted success response object
 */
export function formatSuccessResponse(message, data) {
    return {
        success: true,
        message,
        data
    };
}
/**
 * Formats a failure response object for Jira operations
 *
 * @param message - Human-readable message describing the failure
 * @param data - Optional data to include in the response
 * @returns Formatted failure response object
 */
export function formatFailureResponse(message, data) {
    return {
        success: false,
        message,
        data
    };
}
/**
 * Handles errors that occur during Jira operations
 *
 * @param error - The error that occurred
 * @param operation - The name of the operation that failed
 * @returns Formatted error response
 */
export function formatExceptionResponse(error, operation) {
    const errorDetails = error instanceof Error
        ? error.message
        : 'Unknown error occurred';
    console.error(`${operation} Error:`, error);
    return formatFailureResponse(`Error ${operation}: ${errorDetails}`);
}
