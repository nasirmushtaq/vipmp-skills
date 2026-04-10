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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExpressServer = void 0;
exports.startServer = startServer;
exports.restartServer = restartServer;
exports.stopServer = stopServer;
exports.isServerRunning = isServerRunning;
/**
 * Express server implementation for the MCP server
 *
 * Note: This implementation is kept for backward compatibility.
 * The preferred transport is now stdio.
 */
const express_1 = __importDefault(require("express"));
const config_manager_1 = require("../utils/config-manager");
const output = __importStar(require("../utils/output"));
/**
 * Class to manage the Express server lifecycle
 */
class ExpressServer {
    /**
     * Constructor
     */
    constructor() {
        /**
         * Flag indicating if the server is running
         */
        this.isRunning = false;
        // Create Express app
        this.app = (0, express_1.default)();
        // Set up routes
        this.setupRoutes();
        // Listen for config changes
        config_manager_1.configManager.on('configChanged', this.handleConfigChange.bind(this));
    }
    /**
     * Set up Express routes
     */
    setupRoutes() {
        // Set up SSE endpoint with warning message
        this.app.get("/sse", async (req, res) => {
            output.warn("SSE transport is deprecated. Using stdio transport instead.");
            res.status(400).send("SSE transport is deprecated. This server now uses stdio transport.");
        });
        // Set up messages endpoint with warning message
        this.app.post("/messages", async (req, res) => {
            output.warn("SSE transport is deprecated. Using stdio transport instead.");
            res.status(400).send("SSE transport is deprecated. This server now uses stdio transport.");
        });
    }
    /**
     * Handle configuration changes
     * @param config The new configuration
     */
    handleConfigChange(config) {
        if (this.server && this.isRunning) {
            const currentPort = this.server.address()?.port;
            if (currentPort != config.port) {
                output.info(`Port changed from ${currentPort} to ${config.port}, restarting server...`);
                this.restart();
            }
        }
    }
    /**
     * Start the server
     * @returns A promise that resolves when the server is started
     */
    start() {
        return new Promise((resolve, reject) => {
            try {
                output.warn("Starting Express server, but note that SSE transport is deprecated in favor of stdio transport.");
                // If server is already running, return immediately
                if (this.isRunning) {
                    output.info('Server is already running');
                    resolve();
                    return;
                }
                // Get port from config
                const config = config_manager_1.configManager.getConfig();
                const PORT = config.port || 1984;
                // Start the server
                this.server = this.app.listen(PORT, () => {
                    output.info(`Wiki MCP Server running on http://localhost:${PORT} (Express/HTTP endpoints are provided for backward compatibility only)`);
                    this.isRunning = true;
                    resolve();
                });
                // Handle server errors
                this.server.on('error', (error) => {
                    if (error.code === 'EADDRINUSE') {
                        const errorMsg = `Port ${PORT} is already in use. Please configure a different port.`;
                        output.error(errorMsg, error);
                        reject(new Error(errorMsg));
                    }
                    else {
                        output.error('Server error', error);
                        reject(error);
                    }
                });
            }
            catch (error) {
                output.error('Error starting server', error);
                reject(error);
            }
        });
    }
    /**
     * Stop the server
     * @returns A promise that resolves when the server is stopped
     */
    stop() {
        return new Promise((resolve) => {
            if (this.server && this.isRunning) {
                this.server.close(() => {
                    output.info('Express server stopped');
                    this.server = null;
                    this.isRunning = false;
                    resolve();
                });
            }
            else {
                // If server is already stopped, return immediately
                this.isRunning = false;
                resolve();
            }
        });
    }
    /**
     * Restart the server
     * @returns A promise that resolves when the server is restarted
     */
    restart() {
        return new Promise(async (resolve, reject) => {
            try {
                // Stop server first
                await this.stop();
                output.info('Server stopped. Restarting...');
                // Start server again
                await this.start();
                resolve();
            }
            catch (error) {
                output.error('Error restarting server', error);
                reject(error);
            }
        });
    }
    /**
     * Get server running status
     * @returns Whether the server is running
     */
    isServerRunning() {
        return this.isRunning;
    }
}
exports.ExpressServer = ExpressServer;
// Create a singleton instance
const expressServer = new ExpressServer();
exports.default = expressServer;
/**
 * Start server
 * @returns Promise<void>
 */
function startServer() {
    return expressServer.start();
}
/**
 * Restart server
 * @returns Promise<void>
 */
function restartServer() {
    return expressServer.restart();
}
/**
 * Stop server
 * @returns Promise<void>
 */
function stopServer() {
    return expressServer.stop();
}
/**
 * Get server running status
 * @returns Whether the server is running
 */
function isServerRunning() {
    return expressServer.isServerRunning();
}
//# sourceMappingURL=express-server.js.map