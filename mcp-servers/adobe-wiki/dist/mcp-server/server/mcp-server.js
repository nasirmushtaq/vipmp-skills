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
exports.initializeMcpServer = initializeMcpServer;
exports.runMcpServer = runMcpServer;
exports.closeMcpServer = closeMcpServer;
/**
 * MCP server implementation
 */
const mcp_js_1 = require("@modelcontextprotocol/sdk/server/mcp.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const zod_1 = require("zod");
const output = __importStar(require("../utils/output"));
const config_manager_1 = require("../utils/config-manager");
const client_1 = require("../confluence/client");
const error_handler_1 = require("../utils/error-handler");
const content_manager_1 = require("../confluence/content-manager");
const comment_manager_1 = require("../confluence/comment-manager");
const search_manager_1 = require("../confluence/search-manager");
const confluence_formats_1 = require("../utils/confluence-formats");
/**
 * MCP server instance
 */
let mcpServer;
/**
 * Transport instance
 */
let transport;
/**
 * Adapter function to ensure response is in expected MCP format
 * @param response The original response from content manager
 * @returns Formatted response matching MCP expectations
 */
function formatMcpResponse(response) {
    // If response is null or undefined, return a basic error response
    if (!response) {
        return {
            content: [{ type: "text", text: "Error: No response received" }]
        };
    }
    // If response already has properly formatted content, return it
    if (response.content && Array.isArray(response.content) &&
        response.content.every((item) => (item.type === "text" && typeof item.text === "string") ||
            (item.type === "image" && typeof item.data === "string" && typeof item.mimeType === "string") ||
            (item.type === "resource" && item.resource &&
                ((typeof item.resource.text === "string" && typeof item.resource.uri === "string") ||
                    (typeof item.resource.uri === "string" && typeof item.resource.blob === "string"))))) {
        return response;
    }
    // If response has content but it's not properly formatted, convert it
    if (response.content && Array.isArray(response.content)) {
        // Format each content item to ensure it matches expected type
        const formattedContent = response.content.map((item) => {
            if (item.type === "text" && typeof item.text === "string") {
                return { type: "text", text: item.text };
            }
            else if (typeof item.text === "string") {
                // If it has text but incorrect type, force it to be text type
                return { type: "text", text: item.text };
            }
            else {
                // Fallback if we can't determine the format
                return {
                    type: "text",
                    text: `Unformatted content: ${JSON.stringify(item)}`
                };
            }
        });
        // Return formatted content preserving other properties (including search metadata)
        return {
            ...response,
            content: formattedContent
        };
    }
    // If response has no content property, create a basic response
    return {
        content: [{
                type: "text",
                text: response.message || response.error || JSON.stringify(response)
            }],
        ...response
    };
}
/**
 * Initialize MCP server
 */
function initializeMcpServer() {
    output.info("Initializing MCP Server...");
    // Create MCP server instance
    mcpServer = new mcp_js_1.McpServer({
        name: "wiki-mcp-server",
        version: "1.1.0"
    }, {
        capabilities: {
            prompts: {},
            tools: {}
        }
    });
    // Register get-wiki-content tool with custom handler to process configuration
    mcpServer.tool("get_wiki_content", "Get Content of Confluence Wiki Page by URL", {
        url: zod_1.z.string().describe("Wiki Page URL"),
        preserve_macros: zod_1.z.boolean().optional().describe("Whether to preserve HTML macros in the output").default(true),
        extract_assets: zod_1.z.boolean().optional().describe("Whether to extract and save images, PDFs, and other attachments").default(false),
        asset_types: zod_1.z.array(zod_1.z.enum(['image', 'pdf', 'document', 'attachment', 'plantuml', 'lucidchart'])).optional().describe("Types of assets to extract")
    }, (0, error_handler_1.withErrorHandling)(async (params, extra) => {
        // Extract parameters
        const { url, preserve_macros = true, extract_assets = false, asset_types } = params;
        output.debug(`MCP get-wiki-content called with params: ${JSON.stringify({ url, preserve_macros, extract_assets, asset_types: asset_types ? asset_types.join(', ') : 'all' })}`);
        // Get wiki content with appropriate parameters
        const response = await (0, content_manager_1.getWikiContent)({
            url,
            preserve_macros,
            extract_assets,
            asset_types: asset_types
        });
        return formatMcpResponse(response);
    }));
    // Register update-wiki-content tool
    mcpServer.tool("update_wiki_content", "Update Content of Confluence Wiki Page. For best results, use with the 'expert-wiki-editor' prompt.", {
        url: zod_1.z.string().describe("Wiki Page URL or Page ID"),
        content: zod_1.z.string().describe("Complete content in either Markdown or confluence storage format (use storage format for best results) "),
        content_type: zod_1.z.enum(['markdown', 'storage']).describe("Content type to update the page with (default is storage format)"),
        title: zod_1.z.string().optional().describe("New title for the page (optional)"),
        minor_edit: zod_1.z.boolean().optional().describe("Whether this is a minor edit").default(false)
    }, (0, error_handler_1.withErrorHandling)(async (params, extra) => {
        // The proper way to check the prompt source is through the request context
        // But MCP SDK doesn't expose a direct way to get the prompt name that called this tool
        // Instead, we'll focus on providing a great experience regardless
        // For HTML content, remind about validation
        if (params.content_type === 'storage') {
            output.debug("Content is in storage format - recommending validation");
            const response = await (0, content_manager_1.updateWikiContent)(params);
            // Remind about validation in the response
            return formatMcpResponse({
                ...response,
                content: [
                    {
                        type: "text",
                        text: "HTML content detected. It's recommended to validate Confluence storage format using the validate-wiki-storage tool.\n\n"
                    },
                    ...(response.content || [])
                ]
            });
        }
        else {
            // Regular processing
            const response = await (0, content_manager_1.updateWikiContent)(params);
            return formatMcpResponse(response);
        }
    }));
    // Register get-wiki-comments tool
    mcpServer.tool("get_wiki_comments", "Get Comments of Confluence Wiki Page by URL", {
        url: zod_1.z.string().describe("Wiki Page URL"),
    }, (0, error_handler_1.withErrorHandling)(async (params, extra) => {
        const response = await (0, comment_manager_1.getWikiComments)(params);
        return formatMcpResponse(response);
    }));
    // Register the add-image-to-wiki tool
    mcpServer.tool("add_image_to_wiki", "Add Image to Confluence Wiki Page", {
        url: zod_1.z.string().describe("Wiki Page URL"),
        image_path: zod_1.z.string().describe("Path to the image file"),
        alt_text: zod_1.z.string().optional().describe("Alternative text for the image"),
        position: zod_1.z.enum(['start', 'end']).optional().describe("Position to add the image (start or end)").default('end')
    }, (0, error_handler_1.withErrorHandling)(async (params, extra) => {
        const { url, image_path, alt_text, position } = params;
        // Read the image file
        const fs = require('fs');
        const path = require('path');
        const imageData = await fs.promises.readFile(image_path);
        const filename = path.basename(image_path);
        // Add the image to the page
        const response = await (0, content_manager_1.addImageToPage)(url, imageData, filename, alt_text, position);
        return formatMcpResponse(response);
    }));
    // Register add-wiki-comment tool
    mcpServer.tool("add_wiki_comment", "Add Comment to Confluence Wiki Page", {
        url: zod_1.z.string().describe("Wiki Page URL"),
        comment: zod_1.z.string().describe("Comment text to add")
    }, (0, error_handler_1.withErrorHandling)(async (params, extra) => {
        const response = await (0, comment_manager_1.addWikiComment)(params);
        return formatMcpResponse(response);
    }));
    // Register validate-wiki-storage tool
    mcpServer.tool("validate_wiki_storage_format", "Always validate Confluence Storage Format Content before updating a wiki page", {
        content: zod_1.z.string().describe("Content in Confluence storage format to validate")
    }, (0, error_handler_1.withErrorHandling)(async (params, extra) => {
        const result = await (0, content_manager_1.validateStorageFormat)(params.content);
        // Enhanced response based on validation results
        let responseText = result.message;
        // Add more detailed guidance if validation fails
        if (!result.valid) {
            responseText = "Validation failed. Here are the issues that need to be fixed:\n\n";
            if (result.issues && result.issues.length > 0) {
                // Format issues in a more readable way
                result.issues.forEach((issue, index) => {
                    responseText += `${index + 1}. ${issue}\n`;
                });
                responseText += "\nPlease fix these issues before updating the wiki content. Remember to use proper Confluence storage format.";
                // Check for common PlantUML issues in content
                if (params.content.includes("<ac:structured-macro ac:name=\"plantuml\"") ||
                    params.content.includes("@startuml")) {
                    responseText += "\n\nYour content contains PlantUML diagrams. Ensure they are syntactically correct.";
                }
            }
            else {
                responseText += result.message;
            }
            output.debug("Providing enhanced validation feedback");
        }
        // Create a response object with the expected structure
        const formattedResponse = {
            content: [
                {
                    type: "text",
                    text: responseText
                }
            ],
            valid: result.valid,
            issues: result.issues,
            message: result.message
        };
        // Use the formatMcpResponse helper function to ensure proper format
        return formatMcpResponse(formattedResponse);
    }));
    // Register get-confluence-format tool
    mcpServer.tool("get_confluence_format_templates", "Get Confluence-Wiki Storage Format templates that should be used to learn about the storage format of a wiki page before updating a wiki page", {
        format: zod_1.z.string().optional().describe("Specific format name to retrieve"),
        category: zod_1.z.string().optional().describe("Category of formats to retrieve")
    }, (0, error_handler_1.withErrorHandling)(async (params, extra) => {
        try {
            const { format, category } = params;
            let result;
            // If a specific format is requested
            if (format) {
                const template = (0, confluence_formats_1.getFormatTemplate)(format);
                if (!template) {
                    return formatMcpResponse({
                        content: [{
                                type: "text",
                                text: `Format '${format}' not found. Available formats: ${(0, confluence_formats_1.getAvailableFormats)().all.map(f => f.name).join(', ')}`
                            }]
                    });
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
                    return formatMcpResponse({
                        content: [{
                                type: "text",
                                text: `Category '${category}' not found or has no templates. Available categories: ${Object.keys((0, confluence_formats_1.getAvailableFormats)()).join(', ')}`
                            }]
                    });
                }
                result = templates;
            }
            // If neither is specified, return all available formats by category
            else {
                result = (0, confluence_formats_1.getAvailableFormats)();
            }
            return formatMcpResponse({
                content: [{
                        type: "text",
                        text: JSON.stringify(result, null, 2)
                    }],
                raw_data: result
            });
        }
        catch (error) {
            output.error(`Error in get-confluence-format:`, error);
            return formatMcpResponse({
                content: [{
                        type: "text",
                        text: `Error retrieving Confluence formats: ${error instanceof Error ? error.message : 'Unknown error'}`
                    }]
            });
        }
    }));
    // Register create-wiki-page tool
    mcpServer.tool("create_wiki_page", "Create a new page in Confluence wiki. Can optionally be created as a child page under a parent.", {
        space: zod_1.z.string().describe("Space key where the page will be created"),
        title: zod_1.z.string().describe("Title of the new page"),
        content: zod_1.z.string().describe("Content of the page in either Markdown or confluence storage format"),
        content_type: zod_1.z.enum(['markdown', 'storage']).describe("Content type (markdown or storage format)").default('storage'),
        parent_id: zod_1.z.string().optional().describe("Optional parent page ID to create this page as a child")
    }, (0, error_handler_1.withErrorHandling)(async (params, extra) => {
        const { space, title, content, content_type, parent_id } = params;
        output.debug(`MCP create-wiki-page called with params:
        space: ${space}
        title: ${title}
        content_type: ${content_type}
        content length: ${content.length}
        parent_id: ${parent_id || 'none'}
      `);
        // Create the page
        const response = await (0, content_manager_1.createWikiPage)({
            space,
            title,
            content,
            content_type,
            parent_id
        });
        return formatMcpResponse(response);
    }));
    // Register search-wiki-content tool
    mcpServer.tool("search_wiki_content", "Search for content in Confluence wiki using CQL (Confluence Query Language)", {
        query: zod_1.z.string().describe("Text to search for"),
        cql: zod_1.z.string().optional().describe("Direct CQL query (overrides other parameters if provided)"),
        space_key: zod_1.z.string().optional().describe("Space key to limit search to"),
        content_type: zod_1.z.string().optional().describe("Content type to search for (page, blogpost, comment, attachment)"),
        limit: zod_1.z.number().optional().describe("Maximum number of results to return").default(10),
        cursor: zod_1.z.string().optional().describe("Cursor for pagination"),
        expand: zod_1.z.array(zod_1.z.string()).optional().describe("Fields to expand in the results")
    }, (0, error_handler_1.withErrorHandling)(async (params, extra) => {
        // Extract parameters
        const { query, cql, space_key, content_type, limit = 10, cursor, expand } = params;
        output.debug(`MCP search-wiki-content called with params: ${JSON.stringify({ query, cql, space_key, content_type, limit, cursor, expand: expand ? expand.join(',') : 'none' })}`);
        // Determine the CQL query to use
        const searchCql = cql || (0, search_manager_1.buildCqlQuery)(query, space_key, content_type);
        // Execute the search
        const response = await (0, search_manager_1.searchWikiContent)({
            cql: searchCql,
            limit,
            cursor,
            expand
        });
        return formatMcpResponse(response);
    }));
    // Initialize with current config
    (0, client_1.initializeConfluenceClient)(config_manager_1.configManager.getConfig());
    // Register expert-wiki-editor prompt with string parameters
    mcpServer.prompt("expert_wiki_editor", "Expert guidance for editing Confluence wiki pages", {
        url: zod_1.z.string().describe("Wiki Page URL or Page ID"),
        content: zod_1.z.string().describe("New content in either Markdown or HTML format"),
        content_type: zod_1.z.enum(['markdown', 'html']).describe("Content type to update the page with"),
        title: zod_1.z.string().optional().describe("New title for the page (optional)"),
        minor_edit: zod_1.z.string().optional().describe("Whether this is a minor edit (true/false)")
    }, (args, extra) => {
        // Log when prompt is called, safely accessing properties
        output.info(`Prompt 'expert-wiki-editor' called`);
        output.debug(`Prompt arguments: ${JSON.stringify(args)}`);
        // Extract parameters from args, with type checking
        const url = args.url;
        const content = args.content;
        const content_type = args.content_type;
        const title = args.title;
        const minor_edit = args.minor_edit === 'true';
        if (!url || !content || !content_type) {
            output.warn(`Prompt 'expert-wiki-editor' called with missing required parameters`);
            return {
                messages: [
                    {
                        role: "assistant",
                        content: {
                            type: "text",
                            text: "Error: Missing required parameters. Please provide url, content, and content_type."
                        }
                    }
                ]
            };
        }
        output.info(`Prompt 'expert-wiki-editor' generating response for URL: ${url}`);
        return {
            messages: [
                {
                    role: "user",
                    content: {
                        type: "text",
                        text: "You are an expert in Confluence storage format. Follow these guidelines when updating wiki content:\n\n" +
                            "1. Always maintain proper Confluence storage format syntax and structure\n" +
                            "2. Use PlantUML for all diagrams and ensure they are syntactically correct\n" +
                            "3. Always validate the storage format using the 'validate-wiki-storage' tool before submitting\n" +
                            "4. Preserve macros and special formatting when editing\n\n" +
                            `Update the wiki page at ${url} with the following content in ${content_type} format${title ? ` and change the title to '${title}'` : ''}. This is a ${minor_edit ? 'minor' : 'major'} edit.\n\n${content}`
                    }
                }
            ]
        };
    });
    output.info("Registered expert-wiki-editor prompt");
    // Register a PlantUML diagram creation prompt
    mcpServer.prompt("plantuml_diagram_creator", "Create PlantUML diagrams for Confluence with best practices", {
        diagram_description: zod_1.z.string().describe("Description of what to illustrate"),
        diagram_type: zod_1.z.string().describe("Type of diagram (sequence/class/etc)")
    }, (args, extra) => {
        // Log when prompt is called, safely accessing properties
        output.info(`Prompt 'plantuml_diagram_creator' called`);
        output.debug(`Prompt arguments: ${JSON.stringify(args)}`);
        return {
            messages: [
                {
                    role: "user",
                    content: {
                        type: "text",
                        text: "You are an expert in creating PlantUML diagrams. Follow these guidelines:\n\n" +
                            "1. Always use proper PlantUML syntax\n" +
                            "2. Use the correct start and end tags (@startuml and @enduml)\n" +
                            "3. Use meaningful names for elements\n" +
                            "4. Add appropriate styling and colors for clarity\n" +
                            "5. Include a title in the diagram\n" +
                            "6. Create a maintainable diagram structure\n\n" +
                            `Create a ${args.diagram_type} diagram that illustrates: ${args.diagram_description}`
                    }
                }
            ]
        };
    });
    output.info("Registered plantuml_diagram_creator prompt");
    // Add a check to verify registered prompts
    try {
        // @ts-ignore - Access private property for debugging
        const registeredPrompts = mcpServer._registeredPrompts;
        if (registeredPrompts) {
            output.info(`Registered prompts: ${Object.keys(registeredPrompts).join(', ')}`);
            // Log info about each registered prompt
            for (const promptName of Object.keys(registeredPrompts)) {
                try {
                    const promptDetails = registeredPrompts[promptName];
                    // Only log whether the prompt has a description and callback
                    output.info(`Prompt "${promptName}" registered: has description=${!!promptDetails.description}, has callback=${!!promptDetails.callback}`);
                }
                catch (err) {
                    output.warn(`Error accessing details for prompt "${promptName}"`);
                }
            }
        }
        else {
            output.warn("Could not access registered prompts for verification");
        }
    }
    catch (error) {
        output.warn(`Error checking registered prompts: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
    output.info("MCP Server initialized successfully");
}
/**
 * Run the MCP server with stdio transport
 */
async function runMcpServer() {
    try {
        if (!mcpServer) {
            output.error("MCP Server not initialized");
            return;
        }
        // Create stdio transport
        transport = new stdio_js_1.StdioServerTransport();
        // Connect the server to the transport
        await mcpServer.connect(transport);
        output.info("Wiki MCP Server connected via stdio");
        // Handle process termination
        process.on('SIGINT', async () => {
            await closeMcpServer();
            process.exit(0);
        });
        process.on('SIGTERM', async () => {
            await closeMcpServer();
            process.exit(0);
        });
    }
    catch (error) {
        output.error("Error running MCP server with stdio transport", error);
    }
}
/**
 * Close MCP server and transport connection
 */
async function closeMcpServer() {
    try {
        // Close transport connection
        if (transport) {
            await transport.close();
            transport = undefined;
            output.info("Transport closed");
        }
        // Close MCP server
        if (mcpServer) {
            await mcpServer.close();
            mcpServer = null;
            output.info("MCP server closed");
        }
    }
    catch (error) {
        output.error("Error closing MCP server", error);
    }
}
//# sourceMappingURL=mcp-server.js.map