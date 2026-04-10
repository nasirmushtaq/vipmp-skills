"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConfluenceError = void 0;
exports.createErrorResponse = createErrorResponse;
exports.withErrorHandling = withErrorHandling;
/**
 * Utility functions for error handling
 */
const output = __importStar(require("./output"));
/**
 * Custom error class for Confluence-related errors
 */
class ConfluenceError extends Error {
    /**
     * Constructor
     * @param message Error message
     * @param type Error type for categorization
     * @param statusCode HTTP status code (if applicable)
     */
    constructor(message, type = 'general', statusCode) {
        super(message);
        this.type = type;
        this.statusCode = statusCode;
        this.name = 'ConfluenceError';
        // Ensures proper prototype chain
        Object.setPrototypeOf(this, ConfluenceError.prototype);
    }
}
exports.ConfluenceError = ConfluenceError;
/**
 * Creates a standardized error response for MCP tools
 * @param error The error object
 * @param additionalInfo Additional context information
 * @returns A formatted error response object
 */
function createErrorResponse(error, additionalInfo) {
    // Extract message from error
    const message = error instanceof Error ? error.message : "Unknown error occurred";
    // Log the error
    output.error(`Error in MCP tool: ${message}`, error);
    // Create a standardized response object
    const response = {
        content: [{ type: "text", text: `Error: ${message}` }],
        success: false,
        error: message,
    };
    // Add any additional context information
    if (additionalInfo) {
        Object.assign(response, additionalInfo);
    }
    return response;
}
/**
 * Wraps an async function with standardized error handling
 * @param fn The async function to wrap
 * @returns A function that catches errors and returns standardized error responses
 */
function withErrorHandling(fn) {
    return async (...args) => {
        try {
            return await fn(...args);
        }
        catch (error) {
            return createErrorResponse(error);
        }
    };
}
//# sourceMappingURL=error-handler.js.map