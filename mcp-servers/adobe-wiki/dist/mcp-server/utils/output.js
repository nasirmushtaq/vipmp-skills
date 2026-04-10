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
exports.info = info;
exports.error = error;
exports.warn = warn;
exports.debug = debug;
exports.safeObjectLog = safeObjectLog;
exports.show = show;
exports.clear = clear;
exports.dispose = dispose;
/**
 * Simple output utility functions for logging
 */
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
// Detect if we're running in MCP mode (stdio transport)
const isMcpMode = process.argv.includes('--mcp') ||
    process.env.MCP_MODE === 'true' ||
    !process.stdout.isTTY;
// Log file path for MCP mode
const logFilePath = path.join(process.cwd(), 'mcp-server.log');
/**
 * Write log to file in MCP mode, or to console in regular mode
 */
function writeLog(level, message) {
    const timestamp = getTimestampPrefix();
    const logMessage = `${timestamp} [${level}] ${message}\n`;
    if (isMcpMode) {
        // In MCP mode, write to file to avoid interfering with JSON protocol
        try {
            fs.appendFileSync(logFilePath, logMessage);
        }
        catch (error) {
            // If we can't write to file, silently fail to avoid breaking MCP
        }
    }
    else {
        // In regular mode, use console
        switch (level) {
            case 'info':
                console.log(logMessage.trim());
                break;
            case 'error':
                console.error(logMessage.trim());
                break;
            case 'warn':
                console.warn(logMessage.trim());
                break;
            case 'debug':
                console.debug(logMessage.trim());
                break;
            default:
                console.log(logMessage.trim());
        }
    }
}
/**
 * Get a timestamp prefix for logging
 * @returns Formatted timestamp string
 */
function getTimestampPrefix() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    const milliseconds = String(now.getMilliseconds()).padStart(3, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}.${milliseconds}`;
}
/**
 * Log information message
 * @param message The message to log
 */
function info(message) {
    writeLog('info', message);
}
/**
 * Log error message
 * @param message Error message
 * @param error Error object (optional)
 */
function error(message, error) {
    const errorMessage = error ? `${message}: ${error.message || error}` : message;
    writeLog('error', errorMessage);
    // If there is an error stack, also log it
    if (error && error.stack) {
        writeLog('error', error.stack);
    }
}
/**
 * Log warning message
 * @param message Warning message
 */
function warn(message) {
    writeLog('warn', message);
}
/**
 * Log debug message
 * @param message Debug message
 */
function debug(message) {
    writeLog('debug', message);
}
/**
 * Safely log an object by removing sensitive properties
 * @param obj Object to log
 * @param sensitiveKeys Keys to filter out
 * @returns Safe to log string
 */
function safeObjectLog(obj, sensitiveKeys = ['token', 'password', 'secret', 'key', 'auth', 'pat']) {
    if (!obj || typeof obj !== 'object') {
        return String(obj);
    }
    const safeObj = { ...obj };
    const redactSensitiveData = (o, keys) => {
        if (!o || typeof o !== 'object')
            return;
        Object.keys(o).forEach(key => {
            if (typeof o[key] === 'object' && o[key] !== null) {
                redactSensitiveData(o[key], keys);
            }
            else if (keys.some(k => key.toLowerCase().includes(k.toLowerCase())) && typeof o[key] === 'string') {
                o[key] = '[REDACTED]';
            }
        });
    };
    redactSensitiveData(safeObj, sensitiveKeys);
    return JSON.stringify(safeObj, null, 2);
}
// These functions are no-ops in the console version
function show() {
    // No equivalent in console logging
}
function clear() {
    if (!isMcpMode) {
        // No direct equivalent, but we can log a separator
        console.log('\n--------- LOG CLEARED ---------\n');
    }
}
function dispose() {
    // No equivalent in console logging
}
//# sourceMappingURL=output.js.map