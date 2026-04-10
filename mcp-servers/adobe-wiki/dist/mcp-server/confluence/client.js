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
exports.createConfluenceClient = createConfluenceClient;
exports.initializeConfluenceClient = initializeConfluenceClient;
exports.getConfluenceClient = getConfluenceClient;
exports.testConfluenceConnection = testConfluenceConnection;
/**
 * Module for creating and managing the Confluence client
 */
const output = __importStar(require("../utils/output"));
const confluence_js_1 = require("confluence.js");
const error_handler_1 = require("../utils/error-handler");
const validators_1 = require("../utils/validators");
/**
 * The Confluence client instance
 */
let confluenceClient = null;
/**
 * Creates a new Confluence client using the provided configuration
 * @param config The extension configuration
 * @returns A configured Confluence client
 */
function createConfluenceClient(config) {
    try {
        output.debug('Creating Confluence client');
        output.debug(`- Host: ${config.host}`);
        // Validate host configuration
        if (!config.host || !config.host.trim()) {
            throw new error_handler_1.ConfluenceError('Confluence host is not configured', 'config');
        }
        // Normalize host by removing protocol and trailing slashes
        const host = (0, validators_1.normalizeHost)(config.host);
        output.debug(`Normalized host: ${host}`);
        // Base configuration for Confluence client
        const clientConfig = {
            host: `https://${host}`,
            apiPrefix: '/rest',
        };
        output.debug(`Client config host with protocol: ${clientConfig.host}`);
        output.debug(`ApiPrefix: ${clientConfig.apiPrefix}`);
        // Configure authentication based on selected method
        if (config.authMethod === 'pat') {
            // Use Personal Access Token (Bearer token)
            if (!config.token || !config.token.trim()) {
                output.error('PAT authentication selected but no token provided');
                throw new error_handler_1.ConfluenceError('Personal Access Token is required when using PAT authentication', 'auth');
            }
            output.info('Using Personal Access Token authentication method');
            // IMPORTANT: For some Confluence instances, PAT needs to be configured exactly like this:
            clientConfig.authentication = {
                personalAccessToken: config.token.trim()
            };
        }
        else {
            // Use Basic authentication (username and password)
            if (!config.username || !config.password) {
                output.error('Basic authentication selected but credentials are incomplete');
                throw new error_handler_1.ConfluenceError('Username and password are required when using Basic authentication', 'auth');
            }
            output.info('Using Basic authentication method');
            clientConfig.authentication = {
                basic: {
                    username: config.username.trim(),
                    password: config.password,
                }
            };
        }
        // Create and return the Confluence client
        const client = new confluence_js_1.ConfluenceClient(clientConfig);
        output.info(`Confluence client created successfully for host: ${host}`);
        return client;
    }
    catch (error) {
        // Rethrow as ConfluenceError if it's not already one
        if (error instanceof error_handler_1.ConfluenceError) {
            throw error;
        }
        else {
            const message = error instanceof Error ? error.message : 'Unknown error occurred';
            // Try to extract HTTP status code from error if it's an API response error
            let statusCode;
            if (error instanceof Error && 'response' in error && error.response && typeof error.response === 'object' && 'statusCode' in error.response) {
                statusCode = error.response.statusCode;
                output.debug(`Extracted HTTP status code ${statusCode} from error`);
            }
            else if (error instanceof Error && error.message.includes('404')) {
                statusCode = 404;
                output.debug('Detected 404 error from error message');
            }
            throw new error_handler_1.ConfluenceError(`Failed to create Confluence client: ${message}`, 'client', statusCode);
        }
    }
}
/**
 * Initialize or reinitialize the Confluence client
 * @param config The extension configuration
 * @returns The initialized Confluence client
 */
function initializeConfluenceClient(config) {
    try {
        // Create a new client
        confluenceClient = createConfluenceClient(config);
        // Return the client
        return confluenceClient;
    }
    catch (error) {
        output.error('Failed to initialize Confluence client', error);
        throw error;
    }
}
/**
 * Gets the current Confluence client or creates a new one if none exists
 * @param config The extension configuration to use if a new client is needed
 * @returns The Confluence client
 */
function getConfluenceClient(config) {
    if (!confluenceClient) {
        return initializeConfluenceClient(config);
    }
    return confluenceClient;
}
/**
 * Tests the connection to Confluence by making a simple API call
 * @param config The extension configuration
 * @returns A promise that resolves when the test is complete
 */
async function testConfluenceConnection(config) {
    try {
        output.debug('Testing Confluence connection...');
        // Get the client
        const client = getConfluenceClient(config);
        // Use a simple API call to verify connection - use space.getSpaces which is more reliable
        try {
            const spaces = await client.space.getSpaces({ limit: 1 });
            output.debug(`Connection test successful, retrieved ${spaces?.results?.length || 0} spaces`);
            if (spaces?.results?.length > 0) {
                output.debug(`First space: ${spaces.results[0].key} - ${spaces.results[0].name}`);
            }
            output.info('Confluence connection test successful');
        }
        catch (error) {
            output.error('Connection test failed', error);
            // Log detailed error information to help diagnose without revealing sensitive data
            if (error && typeof error === 'object' && 'response' in error) {
                const respError = error;
                output.error(`Response status: ${respError.response?.status}`);
                try {
                    // Use a safer approach to logging response bodies
                    const text = await respError.response?.text();
                    if (text && text.length > 500) {
                        // Truncate long response bodies
                        output.error(`Response body (truncated): ${text.substring(0, 500)}...`);
                    }
                    else {
                        output.error(`Response body: ${text}`);
                    }
                }
                catch (e) {
                    output.error('Could not get response text');
                }
            }
            throw new error_handler_1.ConfluenceError(`Connection test failed: ${error instanceof Error ? error.message : 'Unknown error'}`, 'connection');
        }
    }
    catch (error) {
        // Log and rethrow
        const message = error instanceof Error ? error.message : 'Unknown error occurred';
        output.error(`Confluence connection test failed: ${message}`, error);
        throw new error_handler_1.ConfluenceError(`Connection test failed: ${message}`, 'connection');
    }
}
//# sourceMappingURL=client.js.map