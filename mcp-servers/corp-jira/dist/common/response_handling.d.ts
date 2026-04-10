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
export declare function formatSuccessResponse(message: string, data?: unknown): {
    success: boolean;
    message: string;
    data: unknown;
};
/**
 * Formats a failure response object for Jira operations
 *
 * @param message - Human-readable message describing the failure
 * @param data - Optional data to include in the response
 * @returns Formatted failure response object
 */
export declare function formatFailureResponse(message: string, data?: unknown): {
    success: boolean;
    message: string;
    data: unknown;
};
/**
 * Handles errors that occur during Jira operations
 *
 * @param error - The error that occurred
 * @param operation - The name of the operation that failed
 * @returns Formatted error response
 */
export declare function formatExceptionResponse(error: unknown, operation: string): ReturnType<typeof formatFailureResponse>;
