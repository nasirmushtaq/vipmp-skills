"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAuthHeaders = getAuthHeaders;
exports.formatHostUrl = formatHostUrl;
exports.createApiUrl = createApiUrl;
const error_handler_1 = require("./error-handler");
/**
 * Generate authentication headers based on configuration
 * @param config Extension configuration
 * @returns Authentication headers
 */
function getAuthHeaders(config) {
    const headers = {
        'Content-Type': 'application/json'
    };
    try {
        if (config.authMethod === 'pat') {
            // Use Personal Access Token (Bearer token)
            if (!config.token || !config.token.trim()) {
                throw new error_handler_1.ConfluenceError('Personal Access Token is required when using PAT authentication', 'auth');
            }
            headers['Authorization'] = `Bearer ${config.token.trim()}`;
        }
        else if (config.authMethod === 'basic') {
            // Use Basic authentication
            if (!config.username || !config.password) {
                throw new error_handler_1.ConfluenceError('Username and password are required when using Basic authentication', 'auth');
            }
            const authString = Buffer.from(`${config.username.trim()}:${config.password}`).toString('base64');
            headers['Authorization'] = `Basic ${authString}`;
        }
        else {
            throw new error_handler_1.ConfluenceError(`Unsupported authentication method: ${config.authMethod}`, 'auth');
        }
        return headers;
    }
    catch (error) {
        // Rethrow ConfluenceError instances
        if (error instanceof error_handler_1.ConfluenceError) {
            throw error;
        }
        // Wrap other errors
        const message = error instanceof Error ? error.message : "Unknown error occurred";
        throw new error_handler_1.ConfluenceError(`Error generating authentication headers: ${message}`, 'auth');
    }
}
/**
 * Format the host URL ensuring it has protocol and no trailing slashes
 * @param host The host from configuration
 * @returns Formatted host URL
 */
function formatHostUrl(host) {
    if (!host || !host.trim()) {
        throw new error_handler_1.ConfluenceError('Confluence host is not configured', 'config');
    }
    // Normalize the host
    let formattedHost = host.trim();
    // Add protocol if missing
    if (!formattedHost.startsWith('http://') && !formattedHost.startsWith('https://')) {
        formattedHost = `https://${formattedHost}`;
    }
    // Remove trailing slashes
    formattedHost = formattedHost.replace(/\/+$/, '');
    return formattedHost;
}
/**
 * Create a URL for a Confluence API endpoint
 * @param host The host from configuration
 * @param endpoint The API endpoint path
 * @returns Full API URL
 */
function createApiUrl(host, endpoint) {
    const formattedHost = formatHostUrl(host);
    const formattedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    return `${formattedHost}${formattedEndpoint}`;
}
//# sourceMappingURL=auth-handler.js.map