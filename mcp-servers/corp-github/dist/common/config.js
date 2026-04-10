import { join, dirname } from 'path';
import { homedir } from 'os';
import { mkdirSync, existsSync } from 'fs';
import '../env.js';
// Default values that can be overridden by environment variables
const defaults = {
    apiBaseUrl: "https://git.corp.adobe.com/api/v3",
    logFile: join(homedir(), 'Desktop', 'github-api.log'),
    graphqlApiBaseUrl: "https://git.corp.adobe.com/api/graphql",
};
// Ensure log directory exists
function ensureLogDirectory(logPath) {
    const dir = dirname(logPath);
    if (!existsSync(dir)) {
        try {
            mkdirSync(dir, { recursive: true });
        }
        catch (error) {
            console.error(`Failed to create log directory: ${dir}`, error);
        }
    }
}
// Validate and create config
function createConfig() {
    const config = {
        apiBaseUrl: process.env.GITHUB_API_BASE_URL || defaults.apiBaseUrl,
        logFile: process.env.GITHUB_LOG_FILE || defaults.logFile,
        graphqlApiBaseUrl: process.env.GITHUB_GRAPHQL_API_BASE_URL || defaults.graphqlApiBaseUrl,
    };
    // Validate API URL
    try {
        new URL(config.apiBaseUrl);
    }
    catch (error) {
        console.error(`Invalid GITHUB_API_BASE_URL: ${config.apiBaseUrl}`);
        config.apiBaseUrl = defaults.apiBaseUrl;
    }
    // Ensure log directory exists
    ensureLogDirectory(config.logFile);
    return config;
}
export const config = createConfig();
