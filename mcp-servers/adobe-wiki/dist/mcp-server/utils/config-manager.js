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
exports.configManager = void 0;
const events_1 = require("events");
const output = __importStar(require("./output"));
const dotenv = __importStar(require("dotenv"));
const path = __importStar(require("path"));
// Load environment variables from .env files
// Try to load from project root first, then from current directory
dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
/**
 * Configuration Manager class that reads values from environment variables
 */
class ConfigManager extends events_1.EventEmitter {
    constructor() {
        super();
        output.debug('Initializing ConfigManager from environment variables');
        this.config = this.loadFromEnv();
        output.debug('ConfigManager initialized');
    }
    /**
     * Load configuration from environment variables
     */
    loadFromEnv() {
        const port = parseInt(process.env.WIKI_MCP_PORT || '1984', 10);
        const config = {
            host: process.env.WIKI_MCP_HOST || 'wiki.corp.adobe.com',
            authMethod: (process.env.WIKI_MCP_AUTH_METHOD || 'pat'),
            username: process.env.WIKI_MCP_USERNAME || '',
            password: process.env.WIKI_MCP_PASSWORD || '',
            token: process.env.WIKI_MCP_TOKEN || '',
            port: isNaN(port) ? 1984 : port,
            assetsOutputDir: process.env.WIKI_MCP_ASSETS_OUTPUT_DIR || './cursor-wiki-mcp/assets',
            assets: {
                extractAssets: process.env.WIKI_MCP_EXTRACT_ASSETS === 'true',
                outputDir: process.env.WIKI_MCP_ASSETS_DIR || './cursor-wiki-mcp/assets',
                filenamePrefix: process.env.WIKI_MCP_ASSET_PREFIX || 'asset-',
                createOutputDirs: process.env.WIKI_MCP_CREATE_DIRS !== 'false',
                useAbsolutePath: process.env.WIKI_MCP_USE_ABSOLUTE_PATH !== 'false',
                assetTypes: this.parseAssetTypes(process.env.WIKI_MCP_ASSET_TYPES)
            }
        };
        // Use safe logging for config
        output.debug('Loaded config from environment (sensitive data redacted):');
        output.debug(output.safeObjectLog({
            host: config.host,
            authMethod: config.authMethod,
            port: config.port,
            assetsOutputDir: config.assetsOutputDir,
            assets: config.assets
        }));
        return config;
    }
    /**
     * Parse asset types from comma-separated string
     */
    parseAssetTypes(assetTypesStr) {
        if (!assetTypesStr) {
            return ['image', 'pdf', 'document', 'attachment', 'plantuml'];
        }
        // Parse and validate asset types
        const validTypes = ['image', 'pdf', 'document', 'attachment', 'plantuml'];
        const types = assetTypesStr.split(',').map(type => type.trim().toLowerCase());
        return types.filter(type => validTypes.includes(type));
    }
    /**
     * Get the current configuration
     */
    getConfig() {
        return { ...this.config };
    }
    /**
     * Set a new configuration
     * @param newConfig Partial config with values to update
     */
    setConfig(newConfig) {
        output.debug('Setting new configuration');
        // Apply the update
        this.config = {
            ...this.config,
            ...newConfig
        };
        // Log the update with sensitive data redacted
        output.debug('New configuration (sensitive data redacted):');
        output.debug(output.safeObjectLog({
            host: this.config.host,
            authMethod: this.config.authMethod,
            port: this.config.port,
            assetsOutputDir: this.config.assetsOutputDir,
            assets: this.config.assets
        }));
        // Log the update but don't save to file (environment variables are read-only)
        output.info('Configuration updated in memory (note: changes won\'t persist across restarts)');
        // Emit the configChanged event
        output.debug('Emitting configChanged event');
        this.emit('configChanged', this.config);
    }
    /**
     * Get the singleton instance
     */
    static getInstance() {
        if (!ConfigManager.instance) {
            ConfigManager.instance = new ConfigManager();
        }
        return ConfigManager.instance;
    }
}
// Export the config manager instance
exports.configManager = ConfigManager.getInstance();
//# sourceMappingURL=config-manager.js.map