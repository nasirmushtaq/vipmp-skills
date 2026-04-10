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
exports.validateUrl = validateUrl;
exports.normalizeUrl = normalizeUrl;
exports.normalizeHost = normalizeHost;
exports.logValidationResult = logValidationResult;
/**
 * Utility functions for validation
 */
const output = __importStar(require("./output"));
/**
 * Validates a URL string
 * @param url The URL to validate
 * @returns An object indicating if the URL is valid and an optional error message
 */
function validateUrl(url) {
    // Check if URL is empty
    if (!url || typeof url !== 'string' || !url.trim()) {
        return { valid: false, message: "Empty or invalid URL provided" };
    }
    // Verify URL format
    try {
        new URL(url.trim().startsWith('http') ? url.trim() : `https://${url.trim()}`);
        return { valid: true };
    }
    catch (error) {
        return {
            valid: false,
            message: `URL format is invalid: "${url}". Please ensure it's a complete URL including http:// or https://`
        };
    }
}
/**
 * Normalizes a URL by ensuring it has a protocol
 * @param url The URL to normalize
 * @returns The normalized URL
 */
function normalizeUrl(url) {
    return url.trim().startsWith('http') ? url.trim() : `https://${url.trim()}`;
}
/**
 * Normalizes a host string by removing protocol, trailing slashes, etc.
 * @param host The host to normalize
 * @returns The normalized host
 */
function normalizeHost(host) {
    if (!host) {
        return '';
    }
    // Remove protocol if included
    let normalized = host.trim().replace(/^https?:\/\//, '');
    // Remove trailing slashes
    normalized = normalized.replace(/\/+$/, '');
    return normalized;
}
/**
 * Logs validation results for debugging
 * @param validation The validation result to log
 * @param context Additional context information
 */
function logValidationResult(validation, context) {
    if (validation.valid) {
        output.debug(`Validation passed: ${context}`);
    }
    else {
        output.error(`Validation failed: ${context} - ${validation.message}`);
    }
}
//# sourceMappingURL=validators.js.map