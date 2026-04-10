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
exports.getWikiComments = getWikiComments;
exports.addWikiComment = addWikiComment;
/**
 * Module for managing Confluence comments (get, add)
 */
const node_fetch_1 = __importDefault(require("node-fetch"));
const config_manager_1 = require("../utils/config-manager");
const url_parser_1 = require("./url-parser");
const validators_1 = require("../utils/validators");
const error_handler_1 = require("../utils/error-handler");
const content_converter_1 = require("../utils/content-converter");
const auth_handler_1 = require("../utils/auth-handler");
const output = __importStar(require("../utils/output"));
/**
 * Get comments for a wiki page
 * @param params Parameters for getting wiki comments
 * @returns Wiki comments response
 */
async function getWikiComments({ url }) {
    output.debug(`Requested wiki comments for URL: ${url}`);
    try {
        // Basic URL validation
        const urlValidation = (0, validators_1.validateUrl)(url);
        if (!urlValidation.valid) {
            throw new error_handler_1.ConfluenceError(urlValidation.message || 'Invalid URL format', 'url');
        }
        // Normalize the URL
        const normalizedUrl = (0, validators_1.normalizeUrl)(url);
        output.debug(`Normalized URL: ${normalizedUrl}`);
        // Parse the URL to extract pageId
        let urlParseResult;
        try {
            urlParseResult = await (0, url_parser_1.parseConfluenceUrl)(normalizedUrl, config_manager_1.configManager.getConfig());
        }
        catch (parseError) {
            output.error(`Failed to parse URL: ${normalizedUrl}`, parseError);
            throw parseError;
        }
        // Handle lookup by space and title if needed
        if (urlParseResult.pageId === 'lookup_required' && urlParseResult.space && urlParseResult.title) {
            try {
                urlParseResult = await (0, url_parser_1.lookupPageBySpaceAndTitle)(urlParseResult.space, urlParseResult.title, config_manager_1.configManager.getConfig());
            }
            catch (lookupError) {
                output.error(`Failed to lookup page by space and title`, lookupError);
                throw lookupError;
            }
        }
        const { pageId, type } = urlParseResult;
        if (!pageId) {
            output.error('Could not determine page ID from the URL');
            throw new error_handler_1.ConfluenceError('Could not determine page ID from the URL', 'extraction');
        }
        output.debug(`Successfully parsed URL. PageID: ${pageId}, Type: ${type}`);
        // Fetch comments for the page
        output.debug(`Fetching comments for page ID: ${pageId}`);
        try {
            // Get config for authentication
            const config = config_manager_1.configManager.getConfig();
            // Create API URL using the auth-handler utility
            const host = (0, auth_handler_1.formatHostUrl)(config.host);
            const apiUrl = (0, auth_handler_1.createApiUrl)(host, `rest/api/content/${pageId}/child/comment?expand=body.view,version,history.createdBy`);
            output.debug(`Using host: ${host}`);
            output.debug(`Full API URL: ${apiUrl}`);
            // Get authentication headers using the auth-handler utility
            const headers = (0, auth_handler_1.getAuthHeaders)(config);
            output.debug(`Fetching comments from: ${apiUrl}`);
            const response = await (0, node_fetch_1.default)(apiUrl, {
                method: 'GET',
                headers
            });
            if (!response.ok) {
                const errorText = await response.text();
                output.error(`Failed to fetch comments: ${response.status} ${response.statusText} - ${errorText}`);
                throw new error_handler_1.ConfluenceError(`Failed to fetch comments: ${response.status} ${response.statusText}`, 'http', response.status);
            }
            const commentsResponse = await response.json();
            // Format the comments for display
            let formattedComments = '';
            const commentCount = commentsResponse.results.length;
            if (commentCount === 0) {
                formattedComments = 'No comments found for this page.';
            }
            else {
                // Process each comment
                formattedComments = `# Comments (${commentCount})\n\n`;
                for (const comment of commentsResponse.results) {
                    // Convert comment body from HTML to Markdown using our utility
                    const commentHtml = comment.body.view.value;
                    const commentMarkdown = (0, content_converter_1.htmlToMarkdown)(commentHtml);
                    // Format comment metadata and content
                    const author = comment.history.createdBy.displayName;
                    const username = comment.history.createdBy.username ? ` (@${comment.history.createdBy.username})` : '';
                    const date = new Date(comment.history.createdDate).toLocaleString();
                    formattedComments += `## Comment by ${author}${username} - ${date}\n\n`;
                    formattedComments += `${commentMarkdown}\n\n---\n\n`;
                }
            }
            // Return the formatted comments
            return {
                content: [{
                        type: "text",
                        text: formattedComments
                    }],
                page_id: pageId,
                comment_count: commentCount
            };
        }
        catch (commentsError) {
            // Handle and rethrow errors
            if (commentsError instanceof error_handler_1.ConfluenceError) {
                throw commentsError;
            }
            const message = commentsError instanceof Error ? commentsError.message : "Unknown error occurred";
            throw new error_handler_1.ConfluenceError(`Failed to get comments: ${message}`, 'fetch');
        }
    }
    catch (error) {
        // Rethrow ConfluenceError instances
        if (error instanceof error_handler_1.ConfluenceError) {
            throw error;
        }
        // Wrap other errors
        const message = error instanceof Error ? error.message : "Unknown error occurred";
        throw new error_handler_1.ConfluenceError(`Error getting wiki comments: ${message}`, 'general');
    }
}
/**
 * Add a comment to a wiki page
 * @param params Parameters for adding a wiki comment
 * @returns Add comment response
 */
async function addWikiComment({ url, comment }) {
    output.debug(`Requested to add comment to wiki. URL: ${url}, Comment length: ${comment.length}`);
    try {
        // Basic validation
        if (!comment || !comment.trim()) {
            throw new error_handler_1.ConfluenceError('Comment text cannot be empty', 'validation');
        }
        // URL validation
        const urlValidation = (0, validators_1.validateUrl)(url);
        if (!urlValidation.valid) {
            throw new error_handler_1.ConfluenceError(urlValidation.message || 'Invalid URL format', 'url');
        }
        // Parse the URL to get the page ID
        const normalizedUrl = (0, validators_1.normalizeUrl)(url);
        let urlParseResult;
        try {
            urlParseResult = await (0, url_parser_1.parseConfluenceUrl)(normalizedUrl, config_manager_1.configManager.getConfig());
        }
        catch (parseError) {
            output.error(`Failed to parse URL: ${normalizedUrl}`, parseError);
            throw parseError;
        }
        // Handle lookup by space and title if needed
        if (urlParseResult.pageId === 'lookup_required' && urlParseResult.space && urlParseResult.title) {
            try {
                urlParseResult = await (0, url_parser_1.lookupPageBySpaceAndTitle)(urlParseResult.space, urlParseResult.title, config_manager_1.configManager.getConfig());
            }
            catch (lookupError) {
                output.error(`Failed to lookup page by space and title`, lookupError);
                throw lookupError;
            }
        }
        const { pageId, type } = urlParseResult;
        if (!pageId) {
            throw new error_handler_1.ConfluenceError('Could not determine page ID from the URL', 'extraction');
        }
        // Block comments on non-page content
        if (type !== 'page') {
            throw new error_handler_1.ConfluenceError(`Cannot add comments to content of type: ${type}. Only regular wiki pages can be commented on.`, 'type');
        }
        // Convert Markdown to HTML using our utility
        let html;
        try {
            html = (0, content_converter_1.markdownToHtml)(comment);
            output.debug(`Converted comment from Markdown to HTML. HTML length: ${html.length}`);
        }
        catch (markdownError) {
            output.error(`Failed to convert comment Markdown to HTML`, markdownError);
            throw new error_handler_1.ConfluenceError(`Failed to convert comment Markdown to HTML: ${markdownError instanceof Error ? markdownError.message : "Unknown error"}`, 'conversion');
        }
        // Get config for API request
        const config = config_manager_1.configManager.getConfig();
        // Create API URL using the auth-handler utility
        const host = (0, auth_handler_1.formatHostUrl)(config.host);
        const apiUrl = (0, auth_handler_1.createApiUrl)(host, 'rest/api/content');
        // Get authentication headers using the auth-handler utility
        const headers = (0, auth_handler_1.getAuthHeaders)(config);
        // Prepare the comment payload
        const commentPayload = {
            type: 'comment',
            container: {
                type: 'page',
                id: pageId
            },
            body: {
                storage: {
                    value: html,
                    representation: 'storage'
                }
            }
        };
        // Post the comment
        try {
            output.debug(`Posting comment to: ${apiUrl}`);
            const response = await (0, node_fetch_1.default)(apiUrl, {
                method: 'POST',
                headers,
                body: JSON.stringify(commentPayload)
            });
            if (!response.ok) {
                const errorText = await response.text();
                output.error(`Failed to add comment: ${response.status} ${response.statusText} - ${errorText}`);
                throw new error_handler_1.ConfluenceError(`Failed to add comment: ${response.status} ${response.statusText}`, 'http', response.status);
            }
            const commentResponse = await response.json();
            output.info(`Comment added successfully. ID: ${commentResponse.id}`);
            // Return success response
            return {
                content: [{
                        type: "text",
                        text: `Comment added successfully`
                    }],
                success: true,
                page_id: pageId,
                comment_id: commentResponse.id,
                message: `Comment added successfully to the page.`
            };
        }
        catch (commentError) {
            if (commentError instanceof error_handler_1.ConfluenceError) {
                throw commentError;
            }
            const message = commentError instanceof Error ? commentError.message : "Unknown error occurred";
            throw new error_handler_1.ConfluenceError(`Failed to add comment: ${message}`, 'api');
        }
    }
    catch (error) {
        // Rethrow ConfluenceError instances
        if (error instanceof error_handler_1.ConfluenceError) {
            throw error;
        }
        // Wrap other errors
        const message = error instanceof Error ? error.message : "Unknown error occurred";
        throw new error_handler_1.ConfluenceError(`Error adding wiki comment: ${message}`, 'general');
    }
}
//# sourceMappingURL=comment-manager.js.map