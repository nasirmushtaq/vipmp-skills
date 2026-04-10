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
exports.mcp__get_wiki_content = mcp__get_wiki_content;
exports.mcp__update_wiki_content = mcp__update_wiki_content;
exports.mcp__add_image_to_wiki = mcp__add_image_to_wiki;
exports.mcp__get_wiki_comments = mcp__get_wiki_comments;
exports.mcp__add_wiki_comment = mcp__add_wiki_comment;
exports.mcp__validate_wiki_storage = mcp__validate_wiki_storage;
exports.mcp__get_confluence_format = mcp__get_confluence_format;
exports.mcp__create_wiki_page = mcp__create_wiki_page;
/**
 * Main MCP server module for handling API calls from VS Code
 */
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const error_handler_1 = require("./utils/error-handler");
const output = __importStar(require("./utils/output"));
const confluence_formats_1 = require("./utils/confluence-formats");
// Import the content management functions
const content_manager_1 = require("./confluence/content-manager");
const comment_manager_1 = require("./confluence/comment-manager");
/**
 * Handle MCP errors by providing a standardized error response
 */
function handleMcpError(error) {
    if (error instanceof error_handler_1.ConfluenceError) {
        return {
            error: error.message,
            error_type: error.type,
            status_code: error.statusCode
        };
    }
    else if (error instanceof Error) {
        return {
            error: error.message,
            error_type: 'unknown',
            stack: error.stack
        };
    }
    else {
        return {
            error: 'Unknown error occurred',
            error_type: 'unknown'
        };
    }
}
/**
 * Get content of Confluence wiki page by URL
 */
async function mcp__get_wiki_content(params) {
    try {
        // Extract all parameters with default values
        const { url, preserve_macros = true, extract_assets = false, asset_types } = params;
        // Log a note about extraction when using HTML format
        if (extract_assets && preserve_macros) {
            output.info('Note: When preserving HTML format with macros, asset extraction will work but references in the content may not be updated.');
        }
        // Call the main content retrieval function with appropriate parameters
        return await (0, content_manager_1.getWikiContent)({
            url,
            preserve_macros,
            extract_assets,
            asset_types
        });
    }
    catch (error) {
        return handleMcpError(error);
    }
}
/**
 * Update content of Confluence wiki page
 */
async function mcp__update_wiki_content(params) {
    try {
        return await (0, content_manager_1.updateWikiContent)(params);
    }
    catch (error) {
        return handleMcpError(error);
    }
}
/**
 * Add an image to a Confluence wiki page while preserving existing content
 */
async function mcp__add_image_to_wiki(params) {
    try {
        const { url, image_path, alt_text, position = 'end' } = params;
        // Validate the image path
        if (!image_path) {
            return { error: "Image path is required" };
        }
        // Read the image file
        const imageData = await fs.promises.readFile(image_path);
        const filename = path.basename(image_path);
        // Add the image to the page
        return await (0, content_manager_1.addImageToPage)(url, imageData, filename, alt_text, position);
    }
    catch (error) {
        return handleMcpError(error);
    }
}
/**
 * Get comments of Confluence wiki page by URL
 */
async function mcp__get_wiki_comments(params) {
    try {
        return await (0, comment_manager_1.getWikiComments)({ url: params.url });
    }
    catch (error) {
        return handleMcpError(error);
    }
}
/**
 * Add comment to Confluence wiki page
 */
async function mcp__add_wiki_comment(params) {
    try {
        return await (0, comment_manager_1.addWikiComment)(params);
    }
    catch (error) {
        return handleMcpError(error);
    }
}
/**
 * Validate Confluence storage format content
 */
async function mcp__validate_wiki_storage(params) {
    try {
        output.debug(`Received validation request for content of length: ${params.content.length}`);
        const validationResult = await (0, content_manager_1.validateStorageFormat)(params.content);
        return {
            valid: validationResult.valid,
            issues: validationResult.issues,
            message: validationResult.message
        };
    }
    catch (error) {
        output.error(`Error in mcp__validate_wiki_storage:`, error);
        return handleMcpError(error);
    }
}
/**
 * Get Confluence Storage Format templates based on format name or category
 */
async function mcp__get_confluence_format(params) {
    try {
        const { format, category } = params;
        let result;
        // If a specific format is requested
        if (format) {
            const template = (0, confluence_formats_1.getFormatTemplate)(format);
            if (!template) {
                return {
                    error: `Format '${format}' not found`,
                    available_formats: (0, confluence_formats_1.getAvailableFormats)().all.map(f => f.name)
                };
            }
            result = {
                name: format,
                description: template.description,
                template: template.template,
                category: template.category
            };
        }
        // If a category is requested
        else if (category) {
            const templates = (0, confluence_formats_1.getFormatsByCategory)(category);
            if (Object.keys(templates).length === 0 && category !== 'all') {
                return {
                    error: `Category '${category}' not found or has no templates`,
                    available_categories: Object.keys((0, confluence_formats_1.getAvailableFormats)())
                };
            }
            result = templates;
        }
        // If neither is specified, return all available formats by category
        else {
            result = (0, confluence_formats_1.getAvailableFormats)();
        }
        return result;
    }
    catch (error) {
        return handleMcpError(error);
    }
}
/**
 * Create a new wiki page in Confluence
 */
async function mcp__create_wiki_page(params) {
    try {
        return await (0, content_manager_1.createWikiPage)(params);
    }
    catch (error) {
        return handleMcpError(error);
    }
}
//# sourceMappingURL=mcp-commands.js.map