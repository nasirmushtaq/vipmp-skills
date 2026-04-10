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
exports.convertHtmlToMarkdown = convertHtmlToMarkdown;
exports.fetchWikiPageContent = fetchWikiPageContent;
exports.getWikiContent = getWikiContent;
exports.updateWikiContent = updateWikiContent;
exports.addImageToPage = addImageToPage;
exports.validateStorageFormat = validateStorageFormat;
exports.createWikiPage = createWikiPage;
/**
 * Module for managing Confluence content (get, update)
 */
const node_fetch_1 = __importDefault(require("node-fetch"));
const config_manager_1 = require("../utils/config-manager");
const client_1 = require("./client");
const url_parser_1 = require("./url-parser");
const validators_1 = require("../utils/validators");
const error_handler_1 = require("../utils/error-handler");
const content_converter_1 = require("../utils/content-converter");
const output = __importStar(require("../utils/output"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const os = __importStar(require("os"));
const form_data_1 = __importDefault(require("form-data"));
const asset_extractor_1 = require("../utils/asset-extractor");
/**
 * Converts HTML content to Markdown format
 * @param html The HTML content to convert
 * @returns Markdown formatted content
 */
function convertHtmlToMarkdown(html) {
    return (0, content_converter_1.htmlToMarkdown)(html);
}
async function fetchWikiPageContent(url) {
    output.debug(`Fetching wiki content from URL: ${url}`);
    try {
        // Validate the URL
        const urlValidation = (0, validators_1.validateUrl)(url);
        if (!urlValidation.valid) {
            throw new error_handler_1.ConfluenceError(urlValidation.message || 'Invalid URL format', 'url');
        }
        const normalizedUrl = (0, validators_1.normalizeUrl)(url);
        // Get the Confluence client
        const config = config_manager_1.configManager.getConfig();
        const client = await (0, client_1.getConfluenceClient)(config);
        // Parse the URL to get page and space info
        const parseResult = await (0, url_parser_1.parseConfluenceUrl)(normalizedUrl, config);
        let pageId = '';
        // Extract page ID from parse result
        if (parseResult.pageId !== 'lookup_required') {
            pageId = parseResult.pageId;
        }
        else if (parseResult.space && parseResult.title) {
            // Look up by space and title
            const lookupResult = await (0, url_parser_1.lookupPageBySpaceAndTitle)(parseResult.space, parseResult.title, config);
            if (lookupResult && lookupResult.pageId) {
                pageId = lookupResult.pageId;
            }
            else {
                throw new error_handler_1.ConfluenceError(`Could not find page with title "${parseResult.title}" in space "${parseResult.space}"`);
            }
        }
        else {
            throw new error_handler_1.ConfluenceError("Could not parse page ID from URL");
        }
        // Fetch the page content
        output.debug(`Fetching content for page ID: ${pageId}`);
        const page = await client.content.getContentById({
            id: pageId,
            expand: ["body.storage", "version"]
        });
        if (!page || !page.id) {
            throw new error_handler_1.ConfluenceError(`Failed to fetch page with ID ${pageId}`);
        }
        return {
            id: page.id,
            content: page.body?.storage?.value || "",
            title: page.title,
            version: page.version?.number
        };
    }
    catch (error) {
        output.error("Error fetching wiki content:", error);
        throw error;
    }
}
// Get Wiki Content
async function getWikiContent(args) {
    try {
        const { url, extract_assets = false, preserve_macros = true, asset_types = ['image', 'pdf', 'document', 'attachment', 'plantuml'] } = args;
        // Log a note about diagram extraction when using HTML format
        if (extract_assets && preserve_macros) {
            output.info('Note: When preserving HTML format with macros, asset extraction will work but references in the content may not be automatically updated.');
        }
        let pageContent;
        // Check if the URL is potentially just a page ID (only contains digits)
        if (/^\d+$/.test(url)) {
            output.debug(`Detected numeric page ID: ${url} instead of URL. Using direct page ID approach.`);
            // Get the Confluence client
            const config = config_manager_1.configManager.getConfig();
            const client = await (0, client_1.getConfluenceClient)(config);
            // Fetch the page content using ID directly
            output.debug(`Fetching content for page ID: ${url}`);
            const page = await client.content.getContentById({
                id: url,
                expand: ["body.storage", "version"]
            });
            if (!page || !page.id) {
                throw new error_handler_1.ConfluenceError(`Failed to fetch page with ID ${url}`);
            }
            pageContent = {
                id: page.id,
                content: page.body?.storage?.value || "",
                title: page.title,
                version: page.version?.number
            };
        }
        else {
            // Normal URL processing
            pageContent = await fetchWikiPageContent(url);
        }
        const { id, content: html, title, version } = pageContent;
        // Determine content based on preserve_macros flag
        let processedContent;
        if (preserve_macros) {
            // If preserving macros, use the raw HTML storage format as the content
            processedContent = html;
        }
        else {
            // Otherwise convert HTML to markdown
            processedContent = await convertHtmlToMarkdown(html);
        }
        let assetInfo = [];
        if (extract_assets) {
            const config = config_manager_1.configManager.getConfig();
            output.debug(`Asset extraction requested: ${JSON.stringify({
                outputDir: config.assets?.outputDir,
                useAbsolutePath: config.assets?.useAbsolutePath,
                assetTypes: asset_types.join(', ')
            })}`);
            // Determine which output directory to use.
            const effectiveOutputDir = config.assets?.outputDir;
            output.debug(`Output directory priority: ${JSON.stringify({
                configOutputDir: config.assets?.outputDir || 'not configured',
                selected: effectiveOutputDir || 'none'
            })}`);
            // Process and save assets - let the processing functions handle
            // the path resolution to avoid duplication of logic
            const result = await (0, asset_extractor_1.processAndSaveAssets)(html, {
                outputDir: effectiveOutputDir,
                filenamePrefix: config.assets?.filenamePrefix,
                pageId: id,
                useAbsolutePath: config.assets?.useAbsolutePath,
                assetTypes: asset_types,
                baseUrl: config.host
            });
            // If assets were found and saved, update the content only if we're using markdown
            if (result.savedAssets.length > 0) {
                assetInfo = result.savedAssets;
                // Only update references in markdown mode
                if (!preserve_macros) {
                    // Update the markdown content to reference the saved files
                    for (const asset of result.savedAssets) {
                        if (asset.type === 'plantuml') {
                            // For PlantUML, we embed the diagram in markdown
                            const relativePath = path.relative(process.cwd(), asset.filePath).replace(/\\/g, '/');
                            processedContent = processedContent.replace(asset.originalRef, `\n\n\`\`\`plantuml\n${path.basename(asset.filePath)}\n\`\`\`\n\n`);
                        }
                        else {
                            // For other assets, we use standard image/file links
                            const relativePath = path.relative(process.cwd(), asset.filePath).replace(/\\/g, '/');
                            processedContent = processedContent.replace(asset.originalRef, `\n\n![${asset.type}](${relativePath})\n\n`);
                        }
                    }
                }
            }
        }
        // Create the response
        const response = {
            content: [{
                    type: preserve_macros ? "html" : "text",
                    text: processedContent
                }],
            page_id: id,
            page_title: title,
            version: version
        };
        // Add asset info if any assets were extracted
        if (extract_assets && assetInfo.length > 0) {
            response.assets = assetInfo;
        }
        return response;
    }
    catch (error) {
        console.error("Error in getWikiContent:", error);
        return {
            content: [{ type: "text", text: `Error: ${error instanceof Error ? error.message : String(error)}` }],
            page_id: "",
            attachment: "",
        };
    }
}
/**
 * Update Wiki content
 * @param params Parameters for updating wiki content
 * @returns Update response
 */
async function updateWikiContent(params) {
    output.debug(`Requested update for wiki content. URL: ${params.url}, Content length: ${params.content.length}, Title update: ${params.title ? 'Yes' : 'No'}`);
    try {
        const { url, content, title, minor_edit = false, content_type = 'storage' } = params;
        // Basic validation
        if (!content || !content.trim()) {
            throw new error_handler_1.ConfluenceError('Content cannot be empty', 'validation');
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
        let effectivePageId = pageId;
        if (!pageId) {
            throw new error_handler_1.ConfluenceError('Could not determine page ID from the URL', 'extraction');
        }
        // Block updates to non-page content
        if (type !== 'page') {
            throw new error_handler_1.ConfluenceError(`Cannot update content of type: ${type}. Only regular wiki pages can be updated.`, 'type');
        }
        // Get the current page version
        const client = (0, client_1.getConfluenceClient)(config_manager_1.configManager.getConfig());
        // Debug-friendly API call
        output.debug(`API call details: ${JSON.stringify({
            pageId: effectivePageId,
            apiEndpoint: `rest/api/content/${effectivePageId}`,
            authMethod: config_manager_1.configManager.getConfig().authMethod,
            host: config_manager_1.configManager.getConfig().host
        })}`);
        const currentPage = await client.content.getContentById({
            id: effectivePageId,
            expand: ['version'],
            status: ['current']
        });
        if (!currentPage || !currentPage.version || !currentPage.version.number) {
            throw new error_handler_1.ConfluenceError(`Could not retrieve current page version for page ID: ${effectivePageId}`, 'version');
        }
        // Convert Markdown to HTML using our utility
        let html;
        if (content_type === 'markdown') {
            try {
                html = (0, content_converter_1.markdownToHtml)(content);
                output.debug(`Converted Markdown to HTML. HTML length: ${html.length}`);
            }
            catch (markdownError) {
                output.error(`Failed to convert Markdown to HTML`, markdownError);
                throw new error_handler_1.ConfluenceError(`Failed to convert Markdown to HTML: ${markdownError instanceof Error ? markdownError.message : "Unknown error"}`, 'conversion');
            }
        }
        else {
            // Pre-process HTML content to handle already escaped quotes in JSON
            html = content.replace(/\\"/g, '"');
            output.debug(`Pre-processed HTML content to handle escaped quotes. HTML length: ${html.length}`);
            // Only remove newlines in specific HTML tags where they don't affect formatting
            // This preserves newlines in pre/code blocks and other formatting-sensitive areas
            html = html.replace(/(<(?!pre|code)[^>]*>)\n+/g, '$1') // Remove newlines after opening tags (except pre/code)
                .replace(/\n+(<\/(?!pre|code)[^>]*>)/g, '$1') // Remove newlines before closing tags (except pre/code)
                .replace(/>\n+</g, '><'); // Remove newlines between tags
            output.debug(`Selectively removed newlines from HTML content. New length: ${html.length}`);
        }
        // // validate the html content
        // const validationResult = await validateStorageFormat(html);
        // if (!validationResult.valid) {
        //   throw new ConfluenceError(`Invalid HTML content: ${validationResult.message}`, 'validation');
        // }
        // Prepare update payload
        const updatePayload = {
            id: effectivePageId,
            type: 'page',
            title: title || currentPage.title,
            version: {
                number: currentPage.version.number + 1,
                minorEdit: minor_edit
            },
            body: {
                storage: {
                    value: html,
                    representation: 'storage'
                }
            }
        };
        try {
            // Update the page
            const updateResponse = await client.content.updateContent(updatePayload);
            output.info(`Page updated successfully. ID: ${effectivePageId}, New version: ${updateResponse.version?.number}`);
            // Return success response
            return {
                content: [{
                        type: "text",
                        text: `Page successfully updated. New version: ${updateResponse.version?.number}`
                    }],
                success: true,
                page_id: effectivePageId,
                new_version: updateResponse.version?.number,
                title: updateResponse.title,
                message: `Page "${updateResponse.title}" was successfully updated.`
            };
        }
        catch (updateError) {
            output.error(`Failed to update page`, updateError);
            // Extract error message
            let errorMessage = "Unknown error occurred";
            if (updateError instanceof Error) {
                errorMessage = updateError.message;
            }
            // Return error response
            throw new error_handler_1.ConfluenceError(`Failed to update the page: ${errorMessage}`, 'update');
        }
    }
    catch (error) {
        // Rethrow ConfluenceError instances
        if (error instanceof error_handler_1.ConfluenceError) {
            throw error;
        }
        // Wrap other errors
        const message = error instanceof Error ? error.message : "Unknown error occurred";
        throw new error_handler_1.ConfluenceError(`Error updating wiki content: ${message}`, 'general');
    }
}
/**
 * Appends new HTML content to existing Confluence storage format content
 * @param existingContent The original Confluence storage format content
 * @param newContent The new HTML content to append
 * @returns The updated Confluence storage format with appended content
 */
function appendToStorageFormat(existingContent, newContent) {
    // Look for common Confluence content structure patterns
    if (existingContent.includes('</body>')) {
        // Insert the new content before the closing body tag
        return existingContent.replace('</body>', newContent + '</body>');
    }
    else if (existingContent.includes('</ac:layout-section>') && existingContent.endsWith('</ac:layout>')) {
        // If the page uses the layout macro, insert before the closing layout section
        const lastSectionIndex = existingContent.lastIndexOf('</ac:layout-section>');
        if (lastSectionIndex !== -1) {
            // Insert into the last layout section
            return existingContent.slice(0, lastSectionIndex) +
                newContent +
                existingContent.slice(lastSectionIndex);
        }
    }
    // Default case: simply append to the end
    return existingContent + newContent;
}
/**
 * Prepends new HTML content to existing Confluence storage format content
 * @param existingContent The original Confluence storage format content
 * @param newContent The new HTML content to prepend
 * @returns The updated Confluence storage format with prepended content
 */
function prependToStorageFormat(existingContent, newContent) {
    // Look for common Confluence content structure patterns
    if (existingContent.includes('<body>')) {
        // Insert the new content after the opening body tag
        return existingContent.replace('<body>', '<body>' + newContent);
    }
    else if (existingContent.includes('<ac:layout>') && existingContent.includes('<ac:layout-section')) {
        // If the page uses the layout macro, insert after the first layout section opening
        const firstSectionIndex = existingContent.indexOf('<ac:layout-section');
        const afterFirstSectionIndex = existingContent.indexOf('>', firstSectionIndex) + 1;
        if (afterFirstSectionIndex !== 0) {
            // Insert at the beginning of the first layout section
            return existingContent.slice(0, afterFirstSectionIndex) +
                newContent +
                existingContent.slice(afterFirstSectionIndex);
        }
    }
    // Default case: simply prepend to the beginning
    return newContent + existingContent;
}
/**
 * Add an image to the end of a page while preserving existing content
 */
async function addImageToPage(url, imageData, filename, altText, position = 'end') {
    output.debug(`Adding image to page. URL: ${url}, Filename: ${filename}, Position: ${position}`);
    try {
        // Parse the URL to get the page ID
        const urlValidation = (0, validators_1.validateUrl)(url);
        if (!urlValidation.valid) {
            throw new error_handler_1.ConfluenceError(urlValidation.message || 'Invalid URL format', 'url');
        }
        const normalizedUrl = (0, validators_1.normalizeUrl)(url);
        let urlParseResult = await (0, url_parser_1.parseConfluenceUrl)(normalizedUrl, config_manager_1.configManager.getConfig());
        // Handle lookup if needed
        if (urlParseResult.pageId === 'lookup_required' && urlParseResult.space && urlParseResult.title) {
            urlParseResult = await (0, url_parser_1.lookupPageBySpaceAndTitle)(urlParseResult.space, urlParseResult.title, config_manager_1.configManager.getConfig());
        }
        const { pageId } = urlParseResult;
        if (!pageId) {
            throw new error_handler_1.ConfluenceError('Could not determine page ID from the URL', 'extraction');
        }
        const client = (0, client_1.getConfluenceClient)(config_manager_1.configManager.getConfig());
        // 1. Upload the image as an attachment
        output.debug(`Uploading attachment: ${filename} to page ${pageId}`);
        // Use the Confluence REST API to upload the attachment
        const attachmentResponse = await uploadAttachment(pageId, imageData, filename);
        output.debug(`Attachment uploaded successfully: ${attachmentResponse.id}`);
        // 2. Get the current page content
        const page = await client.content.getContentById({
            id: pageId,
            expand: ['body.storage', 'version'],
            status: ['current']
        });
        if (!page || !page.version || !page.version.number) {
            throw new error_handler_1.ConfluenceError(`Could not retrieve current page for ID: ${pageId}`, 'retrieval');
        }
        if (!page.body || !page.body.storage || !page.body.storage.value) {
            throw new error_handler_1.ConfluenceError(`Could not retrieve page content for page ID: ${pageId}`, 'content');
        }
        // 3. Create the image markup in Confluence storage format
        const imageMarkup = altText
            ? `<ac:image ac:alt="${altText}"><ri:attachment ri:filename="${filename}" /></ac:image>`
            : `<ac:image><ri:attachment ri:filename="${filename}" /></ac:image>`;
        // 4. Append or prepend the image markup to the existing content
        const existingContent = page.body.storage.value;
        const updatedContent = position === 'end'
            ? appendToStorageFormat(existingContent, imageMarkup)
            : prependToStorageFormat(existingContent, imageMarkup);
        // 5. Update the page
        const updateResponse = await client.content.updateContent({
            id: pageId,
            type: 'page',
            title: page.title,
            version: {
                number: page.version.number + 1,
                message: "Added image attachment"
            },
            body: {
                storage: {
                    value: updatedContent,
                    representation: 'storage'
                }
            }
        });
        output.info(`Page updated with image successfully. ID: ${pageId}, New version: ${updateResponse?.version?.number}`);
        return {
            content: [{
                    type: "text",
                    text: `Image "${filename}" successfully added to the page.`
                }],
            success: true,
            page_id: pageId,
            new_version: updateResponse?.version?.number,
            title: updateResponse?.title,
            attachment_id: attachmentResponse.id,
            message: `Image "${filename}" was successfully added to page "${updateResponse?.title}".`
        };
    }
    catch (error) {
        output.error(`Failed to add image to page`, error);
        const message = error instanceof Error ? error.message : 'Unknown error occurred';
        throw new error_handler_1.ConfluenceError(`Failed to add image to page: ${message}`, 'attachment');
    }
}
/**
 * Helper function to upload attachments to Confluence
 * This uses the Confluence SDK to handle the attachment upload
 */
async function uploadAttachment(pageId, fileData, filename) {
    try {
        output.debug(`Uploading attachment ${filename} to page ${pageId} using Confluence SDK`);
        // Get the Confluence client
        const client = (0, client_1.getConfluenceClient)(config_manager_1.configManager.getConfig());
        // Create a temporary file to upload
        const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'confluence-upload-'));
        const tempFile = path.join(tempDir, filename);
        output.debug(`Writing temporary file: ${tempFile}`);
        fs.writeFileSync(tempFile, fileData);
        try {
            // Get config to determine the host URL
            const config = config_manager_1.configManager.getConfig();
            const host = config.host.replace(/\/$/, '');
            // The SDK doesn't properly expose FormData handling for attachments
            // We'll create a proper API call directly
            const formData = new form_data_1.default();
            formData.append('file', fs.createReadStream(tempFile));
            formData.append('minorEdit', 'true');
            formData.append('comment', 'Uploaded via MCP Server');
            // Use fetch to make the request directly
            let fetchOptions = {
                method: 'POST',
                headers: {
                    'X-Atlassian-Token': 'nocheck'
                },
                body: formData
            };
            // Add auth headers
            if (config.authMethod === 'pat') {
                fetchOptions.headers['Authorization'] = `Bearer ${config.token}`;
            }
            else {
                const authString = `${config.username}:${config.password}`;
                const base64Auth = Buffer.from(authString).toString('base64');
                fetchOptions.headers['Authorization'] = `Basic ${base64Auth}`;
            }
            // Make the request
            const response = await (0, node_fetch_1.default)(`${host}/rest/api/content/${pageId}/child/attachment`, fetchOptions);
            const responseData = await response.json();
            // Clean up temporary files
            fs.unlinkSync(tempFile);
            fs.rmdirSync(tempDir);
            if (response.ok) {
                output.debug(`Attachment upload successful: ${filename}`);
                if (responseData.results && responseData.results.length > 0) {
                    return responseData.results[0];
                }
                else {
                    throw new error_handler_1.ConfluenceError('No attachment data returned from the API', 'api');
                }
            }
            else {
                throw new error_handler_1.ConfluenceError(`Failed to upload attachment: ${response.status} ${response.statusText}`, 'api', response.status);
            }
        }
        catch (error) {
            // Clean up temporary files in case of error
            try {
                fs.unlinkSync(tempFile);
                fs.rmdirSync(tempDir);
            }
            catch (cleanupError) {
                output.error(`Failed to clean up temporary files: ${cleanupError instanceof Error ? cleanupError.message : 'Unknown error'}`, cleanupError);
            }
            // Rethrow the original error
            throw error;
        }
    }
    catch (error) {
        output.error(`Failed to upload attachment:`, error);
        throw new error_handler_1.ConfluenceError(`Failed to upload attachment: ${error instanceof Error ? error.message : 'Unknown error'}`, 'attachment');
    }
}
/**
 * Validates Confluence storage format content
 * @param content The content in Confluence storage format to validate
 * @returns Validation result with success flag and any issues found
 */
async function validateStorageFormat(content) {
    const issues = [];
    let valid = true;
    try {
        output.debug(`Validating storage format content of length: ${content.length}`);
        // Check if content is empty
        if (!content || content.trim().length === 0) {
            issues.push("Content is empty");
            valid = false;
        }
        // Pre-process HTML content to handle already escaped quotes in JSON
        content = content.replace(/\\"/g, '"');
        output.debug(`Pre-processed HTML content to handle escaped quotes. HTML length: ${content.length}`);
        // remove all the \n
        content = content.replace(/\n/g, '');
        // Check if XML is well-formed
        try {
            // Use DOMParser in Node.js to check XML validity
            const { DOMParser } = await Promise.resolve().then(() => __importStar(require('@xmldom/xmldom')));
            const parser = new DOMParser({
                onError: (level, msg) => {
                    output.debug(`XML ${level}: ${msg}`);
                    if (level === 'warning') {
                        issues.push(`XML warning: ${msg}`);
                    }
                    else if (level === 'error') {
                        issues.push(`XML error: ${msg}`);
                        valid = false;
                    }
                    else if (level === 'fatalError') {
                        issues.push(`XML fatal error: ${msg}`);
                        valid = false;
                    }
                }
            });
            const doc = parser.parseFromString(content, 'text/xml');
            // Additional Confluence-specific validations
            // 1. Check for unclosed macro tags
            const macroOpenCount = (content.match(/<ac:macro/g) || []).length;
            const macroCloseCount = (content.match(/<\/ac:macro>/g) || []).length;
            if (macroOpenCount !== macroCloseCount) {
                valid = false;
                issues.push(`Unbalanced macro tags: ${macroOpenCount} opening tags, ${macroCloseCount} closing tags`);
            }
            // 2. Check for unclosed rich text tags
            const riOpenCount = (content.match(/<ri:content/g) || []).length;
            const riCloseCount = (content.match(/<\/ri:content>/g) || []).length;
            if (riOpenCount !== riCloseCount) {
                valid = false;
                issues.push(`Unbalanced rich text content tags: ${riOpenCount} opening tags, ${riCloseCount} closing tags`);
            }
            // 3. Check for unclosed layout tags
            const layoutOpenCount = (content.match(/<ac:layout/g) || []).length;
            const layoutCloseCount = (content.match(/<\/ac:layout>/g) || []).length;
            if (layoutOpenCount !== layoutCloseCount) {
                valid = false;
                issues.push(`Unbalanced layout tags: ${layoutOpenCount} opening tags, ${layoutCloseCount} closing tags`);
            }
            // 4. Check for mismatched section tags
            const sectionOpenCount = (content.match(/<ac:layout-section/g) || []).length;
            const sectionCloseCount = (content.match(/<\/ac:layout-section>/g) || []).length;
            if (sectionOpenCount !== sectionCloseCount) {
                valid = false;
                issues.push(`Unbalanced section tags: ${sectionOpenCount} opening tags, ${sectionCloseCount} closing tags`);
            }
        }
        catch (xmlError) {
            output.error(`XML parsing error:`, xmlError);
            issues.push(`XML parsing error: ${xmlError instanceof Error ? xmlError.message : String(xmlError)}`);
            valid = false;
        }
        // Generate summary message
        let message = valid
            ? "Content is valid Confluence storage format"
            : `Content has ${issues.length} validation issues`;
        if (issues.length > 0) {
            message += `: ${issues.join("; ")}`;
        }
        output.debug(`Storage format validation result: ${valid ? 'VALID' : 'INVALID'}, Issues: ${issues.length}`);
        return {
            valid,
            issues,
            message
        };
    }
    catch (error) {
        output.error(`Error validating storage format:`, error);
        return {
            valid: false,
            issues: [`Error during validation: ${error instanceof Error ? error.message : String(error)}`],
            message: `Failed to validate content: ${error instanceof Error ? error.message : String(error)}`
        };
    }
}
/**
 * Create a new wiki page in Confluence
 */
async function createWikiPage(params) {
    output.debug(`Requested creation of new wiki page. Space: ${params.space}, Title: ${params.title}, Content length: ${params.content.length}, Parent ID: ${params.parent_id || 'None'}`);
    try {
        const { space, title, content, content_type = 'storage', parent_id } = params;
        // Basic validation
        if (!space || !space.trim()) {
            throw new error_handler_1.ConfluenceError('Space key cannot be empty', 'validation');
        }
        if (!title || !title.trim()) {
            throw new error_handler_1.ConfluenceError('Page title cannot be empty', 'validation');
        }
        if (!content || !content.trim()) {
            throw new error_handler_1.ConfluenceError('Content cannot be empty', 'validation');
        }
        // Get the Confluence client
        const client = (0, client_1.getConfluenceClient)(config_manager_1.configManager.getConfig());
        // Convert Markdown to HTML if needed
        let html;
        if (content_type === 'markdown') {
            try {
                html = (0, content_converter_1.markdownToHtml)(content);
                output.debug(`Converted Markdown to HTML. HTML length: ${html.length}`);
            }
            catch (markdownError) {
                output.error(`Failed to convert Markdown to HTML`, markdownError);
                throw new error_handler_1.ConfluenceError(`Failed to convert Markdown to HTML: ${markdownError instanceof Error ? markdownError.message : "Unknown error"}`, 'conversion');
            }
        }
        else {
            // Pre-process HTML content to handle already escaped quotes in JSON
            html = content.replace(/\\"/g, '"');
            output.debug(`Pre-processed HTML content to handle escaped quotes. HTML length: ${html.length}`);
            // Only remove newlines in specific HTML tags where they don't affect formatting
            // This preserves newlines in pre/code blocks and other formatting-sensitive areas
            html = html.replace(/(<(?!pre|code)[^>]*>)\n+/g, '$1') // Remove newlines after opening tags (except pre/code)
                .replace(/\n+(<\/(?!pre|code)[^>]*>)/g, '$1') // Remove newlines before closing tags (except pre/code)
                .replace(/>\n+</g, '><'); // Remove newlines between tags
            output.debug(`Selectively removed newlines from HTML content. New length: ${html.length}`);
        }
        // Prepare create payload
        const createPayload = {
            type: 'page',
            title: title,
            space: {
                key: space
            },
            body: {
                storage: {
                    value: html,
                    representation: 'storage'
                }
            }
        };
        // Add parent if specified
        if (parent_id) {
            createPayload.ancestors = [{ id: parent_id }];
        }
        try {
            // Create the page
            const createResponse = await client.content.createContent(createPayload);
            output.info(`Page created successfully. ID: ${createResponse.id}, Title: ${createResponse.title}`);
            // Return success response
            return {
                content: [{
                        type: "text",
                        text: `Page successfully created. Page ID: ${createResponse.id}`
                    }],
                success: true,
                page_id: createResponse.id,
                title: createResponse.title,
                space: createResponse.space?.key,
                url: createResponse._links?.webui ? `${config_manager_1.configManager.getConfig().host}${createResponse._links.webui}` : undefined,
                message: `Page "${createResponse.title}" was successfully created in space "${space}".`
            };
        }
        catch (createError) {
            output.error(`Failed to create page`, createError);
            // Extract error message
            let errorMessage = "Unknown error occurred";
            if (createError instanceof Error) {
                errorMessage = createError.message;
            }
            // Return error response
            throw new error_handler_1.ConfluenceError(`Failed to create the page: ${errorMessage}`, 'create');
        }
    }
    catch (error) {
        // Rethrow ConfluenceError instances
        if (error instanceof error_handler_1.ConfluenceError) {
            throw error;
        }
        // Wrap other errors
        const message = error instanceof Error ? error.message : "Unknown error occurred";
        throw new error_handler_1.ConfluenceError(`Error creating wiki page: ${message}`, 'general');
    }
}
//# sourceMappingURL=content-manager.js.map