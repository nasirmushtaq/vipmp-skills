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
exports.searchWikiContent = searchWikiContent;
exports.buildCqlQuery = buildCqlQuery;
/**
 * Module for handling search operations in Confluence
 */
const output = __importStar(require("../utils/output"));
const config_manager_1 = require("../utils/config-manager");
const client_1 = require("./client");
const error_handler_1 = require("../utils/error-handler");
const formatters_1 = require("../utils/formatters");
/**
 * Perform a search in Confluence using CQL
 * @param params Search parameters
 * @returns Search results formatted for MCP response
 */
async function searchWikiContent(params) {
    try {
        const { cql, limit = 10, cursor, expand } = params;
        output.debug(`Searching Wiki content with CQL: ${cql}`);
        output.debug(`Limit: ${limit}, Cursor: ${cursor}, Expand: ${expand?.join(',') || 'none'}`);
        // Get client and execute search
        const client = (0, client_1.getConfluenceClient)(config_manager_1.configManager.getConfig());
        // Build parameters for the search
        const searchParams = {
            cql,
            limit,
            cursor,
        };
        // Add expand if provided, or use defaults to ensure we get essential fields
        if (expand && expand.length > 0) {
            searchParams.expand = expand.join(',');
        }
        else {
            // Default expand to get content details, space info, and web links
            searchParams.expand = 'content.space,content.history.lastUpdated,content.version';
        }
        // Execute the search
        const response = await client.search.searchByCQL(searchParams);
        // Format the search results
        const formattedResults = (0, formatters_1.formatSearchResults)(response);
        // Create detailed content array with search results
        const contentArray = [
            {
                type: "text",
                text: `Found ${formattedResults.items.length} results out of ${formattedResults.totalItems} total.`
            }
        ];
        // Add detailed results to content if we have items
        if (formattedResults.items.length > 0) {
            contentArray.push({
                type: "text",
                text: `\n${formattedResults.items.map((item, index) => {
                    // Generate proper URL if missing
                    let url = item.url;
                    if (!url && item.id && item.spaceKey && item.title) {
                        // Construct URL from available data
                        const encodedTitle = encodeURIComponent(item.title.replace(/\s+/g, '+'));
                        url = `https://wiki.corp.adobe.com/display/${item.spaceKey}/${encodedTitle}`;
                    }
                    else if (!url && item.id) {
                        // Fallback to page ID URL
                        url = `https://wiki.corp.adobe.com/pages/${item.id}`;
                    }
                    return `${index + 1}. ${item.title}\n   ID: ${item.id} | Space: ${item.spaceKey || 'N/A'}\n   URL: ${url || 'N/A'}`;
                }).join('\n\n')}`
            });
        }
        // Return the formatted response
        return {
            content: contentArray,
            ...formattedResults // Spread the formatted results into the response
        };
    }
    catch (error) {
        // Log and rethrow as ConfluenceError
        const message = error instanceof Error ? error.message : 'Unknown error occurred';
        output.error(`Failed to search Wiki content: ${message}`, error);
        if (error instanceof error_handler_1.ConfluenceError) {
            throw error;
        }
        else {
            throw new error_handler_1.ConfluenceError(`Search failed: ${message}`, 'search');
        }
    }
}
/**
 * Helper function to build a CQL query from simple parameters
 * @param query Text to search for
 * @param spaceKey Optional space key to limit the search
 * @param contentType Optional content type (page, blogpost, attachment, etc.)
 * @returns Formatted CQL query string
 */
function buildCqlQuery(query, spaceKey, contentType) {
    const terms = [];
    // Add text search term
    if (query) {
        terms.push(`text ~ "${query.replace(/"/g, '\\"')}"`);
    }
    // Add space restriction if provided
    if (spaceKey) {
        terms.push(`space = "${spaceKey}"`);
    }
    // Add content type restriction if provided
    if (contentType) {
        terms.push(`type = "${contentType}"`);
    }
    // Join terms with AND operator
    return terms.join(' AND ');
}
//# sourceMappingURL=search-manager.js.map