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
exports.DEFAULT_EXTRACT_OPTIONS = void 0;
exports.saveAssetToFile = saveAssetToFile;
exports.extractImagesFromHtml = extractImagesFromHtml;
exports.extractAttachmentsFromHtml = extractAttachmentsFromHtml;
exports.processAndSaveAssets = processAndSaveAssets;
/**
 * Utility for extracting and saving various assets from Confluence content
 */
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const crypto = __importStar(require("crypto"));
const output = __importStar(require("./output"));
const https = __importStar(require("https"));
const http = __importStar(require("http"));
const config_manager_1 = require("./config-manager");
const url_1 = require("url");
// Import the confluence client for attachment downloads
const client_1 = require("../confluence/client");
const validators_1 = require("../utils/validators");
const plantuml_renderer_1 = require("./plantuml-renderer");
/**
 * Default extraction options
 */
exports.DEFAULT_EXTRACT_OPTIONS = {
    outputDir: './cursor-wiki-mcp/assets',
    filenamePrefix: 'asset-',
    createOutputDirs: true,
    useAbsolutePath: false,
    assetTypes: ['image', 'pdf', 'document', 'attachment', 'plantuml']
};
/**
 * Ensure path is absolute
 *
 * @param dirPath Directory path
 * @returns Absolute path
 */
function ensureAbsolutePath(dirPath) {
    if (path.isAbsolute(dirPath)) {
        return dirPath;
    }
    // Convert to absolute path based on current working directory
    return path.resolve(process.cwd(), dirPath);
}
/**
 * Sanitize a filename to ensure it's valid for the filesystem
 *
 * @param filename The filename to sanitize
 * @returns Sanitized filename
 */
function sanitizeFilename(filename) {
    // Replace invalid characters with underscores
    return filename
        .replace(/[\\/:*?"<>|]/g, '_') // Replace Windows invalid chars
        .replace(/\s+/g, '_') // Replace spaces with underscores
        .replace(/_{2,}/g, '_') // Replace multiple underscores with one
        .trim(); // Trim whitespace
}
/**
 * Creates a unique filename by appending a counter if the file already exists
 *
 * @param basePath The base path (directory)
 * @param filename The original filename
 * @returns Unique filename
 */
function createUniqueFilename(basePath, filename) {
    const extension = path.extname(filename);
    const nameWithoutExt = path.basename(filename, extension);
    let uniqueFilename = filename;
    let counter = 1;
    while (fs.existsSync(path.join(basePath, uniqueFilename))) {
        uniqueFilename = `${nameWithoutExt}_${counter}${extension}`;
        counter++;
    }
    return uniqueFilename;
}
/**
 * Saves an asset to a file
 *
 * @param assetUrl The asset URL
 * @param assetType The type of asset
 * @param options Extraction options
 * @returns Path to the saved asset file
 */
async function saveAssetToFile(assetUrl, assetType, originalFilename, options) {
    // Ensure we have options object
    if (!options) {
        options = { pageId: 'unknown' };
    }
    // Get config values to ensure we use the latest settings
    const config = config_manager_1.configManager.getConfig();
    // Extract options with fallbacks for undefined values
    const outputDir = options.outputDir ||
        (config.assetsOutputDir || config.assets?.outputDir || exports.DEFAULT_EXTRACT_OPTIONS.outputDir || './cursor-wiki-mcp/assets');
    const filenamePrefix = options.filenamePrefix ||
        (config.assets?.filenamePrefix || exports.DEFAULT_EXTRACT_OPTIONS.filenamePrefix || 'asset-');
    const createOutputDirs = options.createOutputDirs !== undefined ?
        options.createOutputDirs :
        (config.assets?.createOutputDirs !== undefined ? config.assets.createOutputDirs : true);
    const useAbsolutePath = options.useAbsolutePath !== undefined ?
        options.useAbsolutePath :
        (config.assets?.useAbsolutePath !== undefined ? config.assets.useAbsolutePath : true);
    // Always use original filenames, no longer a configurable option
    // Critical validation: ensure we have a pageId
    const pageId = options.pageId || 'unknown';
    // Make sure we have an absolute root directory if requested
    let baseDir = outputDir;
    if (useAbsolutePath && !path.isAbsolute(outputDir)) {
        baseDir = ensureAbsolutePath(outputDir);
        output.debug(`Converted to absolute path: ${baseDir}`);
    }
    // Create the directory path - main folder/page ID
    const outputDirPath = path.join(baseDir, pageId);
    // Determine file extension - either from originalFilename or from URL
    let extension = '';
    if (originalFilename) {
        const extFromFilename = path.extname(originalFilename);
        if (extFromFilename) {
            extension = extFromFilename;
        }
    }
    if (!extension && assetUrl) {
        try {
            const urlObj = new url_1.URL(assetUrl);
            const pathname = urlObj.pathname;
            const extFromUrl = path.extname(pathname);
            if (extFromUrl) {
                extension = extFromUrl;
            }
        }
        catch (e) {
            // If URL parsing fails, try a simple regex approach
            const extensionMatch = assetUrl.match(/\.([a-zA-Z0-9]+)(?:[\?#]|$)/);
            if (extensionMatch && extensionMatch[1]) {
                extension = `.${extensionMatch[1]}`;
            }
        }
    }
    // If we still don't have an extension, use a type-based default
    if (!extension) {
        switch (assetType) {
            case 'image':
                extension = '.png';
                break;
            case 'pdf':
                extension = '.pdf';
                break;
            case 'document':
                extension = '.docx';
                break;
            default:
                extension = '.bin';
        }
    }
    // Create the filename - always use original filename when available, with fallback to hash-based name
    let filename = '';
    if (originalFilename) {
        // Use original filename, but sanitize it first
        const sanitizedName = sanitizeFilename(originalFilename);
        // Create directories if needed before checking for uniqueness
        if (createOutputDirs) {
            fs.mkdirSync(outputDirPath, { recursive: true });
        }
        // Ensure the filename is unique
        filename = createUniqueFilename(outputDirPath, sanitizedName);
        output.debug(`Using original filename (sanitized): ${filename}`);
    }
    else {
        // Fallback to hash-based name if no original filename is available
        const hash = crypto
            .createHash('md5')
            .update(assetUrl)
            .digest('hex')
            .substring(0, 8);
        filename = `${filenamePrefix}${hash}${extension}`;
        output.debug(`No original filename available, using hash-based filename: ${filename}`);
    }
    const filePath = path.join(outputDirPath, filename);
    // Create directories if needed
    if (createOutputDirs) {
        fs.mkdirSync(outputDirPath, { recursive: true });
    }
    // Download the asset
    await downloadFile(assetUrl, filePath, options.baseUrl);
    return filePath;
}
/**
 * Downloads a file from a URL
 *
 * @param url URL to download from
 * @param filePath Path to save the file
 * @param baseUrl Base URL for resolving relative links
 * @returns Promise that resolves when download is complete
 */
function downloadFile(url, filePath, baseUrl) {
    const startTime = Date.now();
    output.debug(`[DOWNLOAD] Starting download for URL: ${url}`);
    output.debug(`[DOWNLOAD] Target file path: ${filePath}`);
    return new Promise((resolve, reject) => {
        try {
            // Fix malformed URLs before proceeding with any other operations
            let fullUrl = fixMalformedAttachmentUrl(url);
            // Resolve relative URLs if baseUrl is provided
            if (fullUrl.startsWith('/') && baseUrl) {
                const baseUrlObj = new url_1.URL(baseUrl);
                fullUrl = `${baseUrlObj.protocol}//${baseUrlObj.host}${fullUrl}`;
                output.debug(`[DOWNLOAD] Resolved relative URL to: ${fullUrl}`);
            }
            output.debug(`[DOWNLOAD] Downloading attachment from URL: ${fullUrl}`);
            // Validate and parse URL
            let urlObj;
            try {
                urlObj = new url_1.URL(fullUrl);
            }
            catch (urlError) {
                output.error(`[DOWNLOAD] Invalid URL format even after fix attempt: ${fullUrl}`);
                reject(new Error(`Invalid URL format: ${fullUrl}`));
                return;
            }
            // Parse the URL to extract page ID and attachment filename
            // This improved regex handles paths with query parameters
            const downloadMatch = urlObj.pathname.match(/\/download\/attachments\/(\d+)\/([^?#]*)/);
            if (downloadMatch && downloadMatch[1] && downloadMatch[2]) {
                const pageId = downloadMatch[1];
                const attachmentFilename = decodeURIComponent(downloadMatch[2]);
                output.debug(`[DOWNLOAD] Extracted pageId: ${pageId}, filename: ${attachmentFilename}`);
                output.debug(`[DOWNLOAD] Using Confluence SDK for download`);
                // Extract version and modification date from query params if they exist
                const params = new URLSearchParams(urlObj.search);
                const version = params.get('version');
                const modificationDate = params.get('modificationDate');
                if (version) {
                    output.debug(`[DOWNLOAD] URL contains version parameter: ${version}`);
                }
                if (modificationDate) {
                    output.debug(`[DOWNLOAD] URL contains modificationDate parameter: ${modificationDate}`);
                }
                // Use the content API to get attachments for this page
                const client = (0, client_1.getConfluenceClient)(config_manager_1.configManager.getConfig());
                // Store the original request parameters for debugging
                output.debug(`[DOWNLOAD] Original URL parameters: ${urlObj.search}`);
                // Build attachment query, including version if available
                const attachmentQuery = {
                    id: pageId,
                    filename: attachmentFilename,
                    expand: ['version,container']
                };
                // First get the attachments to find the attachment ID
                client.contentAttachments.getAttachments(attachmentQuery)
                    .then(response => {
                    output.debug(`[DOWNLOAD] Found ${response?.results?.length || 0} attachments matching "${attachmentFilename}"`);
                    if (response && response.results && response.results.length > 0) {
                        let attachment;
                        let selectedVersion;
                        // If version is specified, try to find matching version
                        if (version && response.results.length > 1) {
                            const versionNum = parseInt(version, 10);
                            attachment = response.results.find(a => {
                                // Check if we can access version info - this might vary based on SDK version
                                // Use type assertion to access potentially non-standard properties
                                const attachmentAny = a;
                                return attachmentAny.version && attachmentAny.version.number === versionNum;
                            });
                            if (!attachment) {
                                output.debug(`[DOWNLOAD] No exact version match, using latest attachment`);
                                attachment = response.results[0];
                            }
                            else {
                                output.debug(`[DOWNLOAD] Found matching version: ${version}`);
                                selectedVersion = versionNum;
                            }
                        }
                        else {
                            attachment = response.results[0];
                            // If there's a version in the attachment, use it
                            // Use type assertion to access potentially non-standard properties
                            const attachmentAny = attachment;
                            if (attachmentAny.version && attachmentAny.version.number) {
                                selectedVersion = attachmentAny.version.number;
                                output.debug(`[DOWNLOAD] Using attachment version from metadata: ${selectedVersion}`);
                            }
                        }
                        const attachmentId = attachment.id;
                        const fileSize = attachment.extensions?.fileSize || 'unknown size';
                        const mediaType = attachment.metadata?.mediaType || 'unknown type';
                        output.debug(`[DOWNLOAD] Found attachment ID: ${attachmentId} for "${attachmentFilename}"`);
                        output.debug(`[DOWNLOAD] Attachment details: size=${fileSize}, type=${mediaType}`);
                        // Check if attachment has expandable information that might help
                        if (attachment._expandable) {
                            output.debug(`[DOWNLOAD] Attachment expandable info: ${JSON.stringify(attachment._expandable)}`);
                        }
                        // Helper function to attempt download with different URL formats
                        const attemptSDKDownload = async () => {
                            // Try multiple URL formats since different Confluence instances vary
                            const attempts = [
                                // Try 1: Standard URL format
                                async () => {
                                    output.debug(`[DOWNLOAD] ===== ATTEMPT 1: Standard URL format =====`);
                                    const downloadParams = {
                                        id: pageId,
                                        attachmentId: attachmentId,
                                        ...(selectedVersion !== undefined ? { version: selectedVersion } : {})
                                    };
                                    output.debug(`[DOWNLOAD] SDK params: ${JSON.stringify(downloadParams)}`);
                                    try {
                                        const response = await client.contentAttachments.downloadAttachment(downloadParams);
                                        output.debug(`[DOWNLOAD] SDK attempt 1 succeeded`);
                                        return response;
                                    }
                                    catch (error) {
                                        output.debug(`[DOWNLOAD] SDK attempt 1 failed: ${error instanceof Error ? error.message : String(error)}`);
                                        throw error; // Rethrow to try the next method
                                    }
                                },
                                // Try 2: Use direct download URL format but maintain SDK auth
                                async () => {
                                    output.debug(`[DOWNLOAD] ===== ATTEMPT 2: Direct URL with SDK auth =====`);
                                    // Construct direct download URL
                                    const config = config_manager_1.configManager.getConfig();
                                    const host = (0, validators_1.normalizeHost)(config.host);
                                    const directUrl = `https://${host}/download/attachments/${pageId}/${encodeURIComponent(attachmentFilename)}`;
                                    // Include version parameter if available
                                    const finalUrl = selectedVersion
                                        ? `${directUrl}?version=${selectedVersion}`
                                        : (urlObj.search ? `${directUrl}${urlObj.search}` : directUrl);
                                    output.debug(`[DOWNLOAD] Using direct URL: ${finalUrl}`);
                                    // Get auth headers
                                    const headers = {};
                                    if (config.authMethod === 'pat') {
                                        headers['Authorization'] = `Bearer ${config.token}`;
                                    }
                                    else if (config.username && config.password) {
                                        const authString = `${config.username}:${config.password}`;
                                        const base64Auth = Buffer.from(authString).toString('base64');
                                        headers['Authorization'] = `Basic ${base64Auth}`;
                                    }
                                    // Make HTTP request
                                    const url = new url_1.URL(finalUrl);
                                    const httpModule = url.protocol === 'https:' ? https : http;
                                    return new Promise((resolveHttp, rejectHttp) => {
                                        const req = httpModule.request({
                                            hostname: url.hostname,
                                            path: url.pathname + url.search,
                                            method: 'GET',
                                            headers
                                        }, (res) => {
                                            if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
                                                const chunks = [];
                                                res.on('data', (chunk) => chunks.push(chunk));
                                                res.on('end', () => {
                                                    const data = Buffer.concat(chunks);
                                                    output.debug(`[DOWNLOAD] HTTP request succeeded with ${data.length} bytes`);
                                                    resolveHttp(data);
                                                });
                                            }
                                            else {
                                                rejectHttp(new Error(`HTTP request failed with status code ${res.statusCode}`));
                                            }
                                        });
                                        req.on('error', rejectHttp);
                                        req.end();
                                    });
                                }
                            ];
                            // Try each method in sequence until one works
                            for (let i = 0; i < attempts.length; i++) {
                                try {
                                    return await attempts[i]();
                                }
                                catch (err) {
                                    if (i === attempts.length - 1) {
                                        throw err; // Last attempt failed
                                    }
                                    // Otherwise continue to next attempt
                                }
                            }
                        };
                        // Try all download methods
                        attemptSDKDownload()
                            .then(data => {
                            // Write the data to the file
                            if (!data) {
                                throw new Error('Download succeeded but no data was returned');
                            }
                            fs.writeFileSync(filePath, data);
                            const fileSizeBytes = fs.statSync(filePath).size;
                            const fileSizeMB = (fileSizeBytes / (1024 * 1024)).toFixed(2);
                            const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
                            output.debug(`[DOWNLOAD] Successfully downloaded attachment to ${filePath}`);
                            output.debug(`[DOWNLOAD] File size: ${fileSizeMB} MB (${fileSizeBytes} bytes)`);
                            output.debug(`[DOWNLOAD] Download completed in ${elapsed} seconds`);
                            resolve();
                        })
                            .catch(error => {
                            output.error(`[DOWNLOAD] All download methods failed: ${error.message}`);
                            reject(new Error(`Failed to download attachment. SDK and direct HTTP methods both failed: ${error.message}`));
                        });
                    }
                    else {
                        throw new Error(`Attachment not found: ${attachmentFilename} in page ${pageId}`);
                    }
                })
                    .catch(error => {
                    const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
                    output.error(`[DOWNLOAD] Error finding attachment after ${elapsed}s:`, error);
                    reject(error);
                });
            }
            else {
                output.error(`[DOWNLOAD] URL doesn't match expected Confluence attachment pattern: ${fullUrl}`);
                reject(new Error(`URL doesn't match expected Confluence attachment pattern: ${fullUrl}`));
            }
        }
        catch (error) {
            const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
            output.error(`[DOWNLOAD] Unexpected error after ${elapsed}s:`, error);
            reject(error);
        }
    });
}
/**
 * Fix malformed attachment URLs
 * Handles various attachment URL patterns and fixes them as needed
 *
 * @param url Original URL string
 * @returns Fixed URL string
 */
function fixMalformedAttachmentUrl(url) {
    // Already valid URL, just return it
    if (!url.includes('/download/attachments/')) {
        return url;
    }
    // Case 0: Missing protocol prefix (http:// or https://)
    if (!url.match(/^https?:\/\//i)) {
        output.debug(`[DOWNLOAD] Adding missing protocol prefix: ${url}`);
        const fixedUrl = `https://${url}`;
        output.debug(`[DOWNLOAD] Fixed URL with protocol: ${fixedUrl}`);
        return fixedUrl;
    }
    // Case a1: No pageId - URL is like /download/attachments/filename.png
    if (url.match(/\/download\/attachments\/[^\/\d][^\/]*$/)) {
        output.debug(`[DOWNLOAD] Fixing malformed URL missing pageId: ${url}`);
        // Extract domain and filename
        const parts = url.split('/download/attachments/');
        if (parts.length === 2) {
            const domain = parts[0];
            const filename = parts[1];
            // Insert a default pageId of 0
            const fixedUrl = `${domain}/download/attachments/0/${filename}`;
            output.debug(`[DOWNLOAD] Fixed URL: ${fixedUrl}`);
            return fixedUrl;
        }
    }
    // Case 2: URL with spaces (needs encoding)
    if (url.includes(' ')) {
        const encodedUrl = url.replace(/ /g, '%20');
        output.debug(`[DOWNLOAD] Encoding spaces in URL: ${encodedUrl}`);
        return encodedUrl;
    }
    // Case 3: URL with special invalid characters (attempt to encode them)
    try {
        const urlObj = new url_1.URL(url);
        // If we get here, URL is valid
        return url;
    }
    catch (e) {
        // Try to fix by encoding the whole path portion
        try {
            // Split URL into protocol+host and path+query
            const matches = url.match(/^(https?:\/\/[^\/]+)(.*)$/i);
            if (matches && matches.length === 3) {
                const baseUrl = matches[1];
                const pathAndQuery = matches[2];
                // Encode path but preserve slashes
                const fixedPath = pathAndQuery
                    .split('/')
                    .map(segment => encodeURIComponent(segment))
                    .join('/');
                const fixedUrl = `${baseUrl}${fixedPath}`;
                output.debug(`[DOWNLOAD] Encoded path segments in URL: ${fixedUrl}`);
                return fixedUrl;
            }
        }
        catch (encodeError) {
            // Just log and return original if we can't fix it
            output.debug(`[DOWNLOAD] Failed to encode URL: ${url}`);
        }
    }
    // Default: return original URL if we couldn't fix it
    return url;
}
/**
 * Extracts images from HTML content
 *
 * @param html HTML content
 * @returns Array of image references
 */
function extractImagesFromHtml(html, baseUrl, pageId) {
    const images = [];
    // Regular images
    const imgRegex = /<img[^>]+src=["']([^"']+)["'][^>]*(?:alt=["']([^"']*)["'])?[^>]*>/g;
    let match;
    while ((match = imgRegex.exec(html)) !== null) {
        images.push({
            url: match[1],
            alt: match[2]
        });
    }
    // Confluence image attachments
    const attachmentImageRegex = /<ac:image[^>]*>(?:[\s\S]*?)<ri:attachment[^>]*ri:filename=["']([^"']+)["'][^>]*>(?:[\s\S]*?)<\/ac:image>/g;
    while ((match = attachmentImageRegex.exec(html)) !== null) {
        const filename = match[1];
        // We need to construct a download URL for attachments with proper pageId
        if (baseUrl && filename) {
            // FIXED: Include pageId in the URL path
            if (pageId) {
                images.push({
                    url: `${baseUrl}/download/attachments/${pageId}/${filename}`,
                    filename
                });
                output.debug(`Created attachment URL with pageId: ${baseUrl}/download/attachments/${pageId}/${filename}`);
            }
            else {
                output.warn(`Missing pageId for attachment ${filename}, URL may be incorrect`);
                // Fallback to a placeholder pageId if none provided
                images.push({
                    url: `${baseUrl}/download/attachments/0/${filename}`,
                    filename
                });
            }
        }
    }
    // Confluence external images
    const externalImageRegex = /<ac:image[^>]*>(?:[\s\S]*?)<ri:url[^>]*ri:value=["']([^"']+)["'][^>]*>(?:[\s\S]*?)<\/ac:image>/g;
    while ((match = externalImageRegex.exec(html)) !== null) {
        images.push({
            url: match[1]
        });
    }
    return images;
}
/**
 * Extracts attachment references from HTML content
 *
 * @param html HTML content
 * @returns Array of attachment references
 */
function extractAttachmentsFromHtml(html, baseUrl, pageId) {
    const attachments = [];
    // Attachment links - standard format
    const attachmentRegex = /<ac:link[^>]*>(?:[\s\S]*?)<ri:attachment[^>]*ri:filename=["']([^"']+)["'][^>]*>(?:[\s\S]*?)(?:<ac:plain-text-link-body><!\[CDATA\[([\s\S]*?)\]\]><\/ac:plain-text-link-body>)?(?:[\s\S]*?)<\/ac:link>/g;
    let match;
    while ((match = attachmentRegex.exec(html)) !== null) {
        attachments.push({
            filename: match[1],
            displayName: match[2] // This might be undefined
        });
        output.debug(`Found attachment link: ${match[1]}`);
    }
    // Nested ri:attachment elements (especially in view-file macros)
    const nestedAttachmentRegex = /<ac:parameter[^>]*name=["']name["'][^>]*>\s*<ri:attachment[^>]*ri:filename=["']([^"']+)["'][^>]*>/g;
    while ((match = nestedAttachmentRegex.exec(html)) !== null) {
        const filename = match[1].trim();
        attachments.push({
            filename,
            displayName: `File: ${filename}`
        });
        output.debug(`Found nested attachment: ${filename}`);
    }
    // PDF attachments - special case for PDF embedded viewers
    const pdfRegex = /<ac:structured-macro[^>]*?name="pdf"[^>]*?>(?:[\s\S]*?)<ac:parameter[^>]*?name="name"[^>]*?>([\s\S]*?)<\/ac:parameter>(?:[\s\S]*?)<\/ac:structured-macro>/g;
    while ((match = pdfRegex.exec(html)) !== null) {
        const filename = match[1].trim();
        attachments.push({
            filename,
            displayName: `PDF: ${filename}`
        });
        output.debug(`Found embedded PDF: ${filename}`);
    }
    // Office document embeds
    const officeRegex = /<ac:structured-macro[^>]*?name="office"[^>]*?>(?:[\s\S]*?)<ac:parameter[^>]*?name="name"[^>]*?>([\s\S]*?)<\/ac:parameter>(?:[\s\S]*?)<\/ac:structured-macro>/g;
    while ((match = officeRegex.exec(html)) !== null) {
        const filename = match[1].trim();
        attachments.push({
            filename,
            displayName: `Office: ${filename}`
        });
        output.debug(`Found embedded Office document: ${filename}`);
    }
    // ViewFile macro - catches many types of embedded files
    const viewFileRegex = /<ac:structured-macro[^>]*?name="view-file"[^>]*?>(?:[\s\S]*?)<ac:parameter[^>]*?name="name"[^>]*?>([\s\S]*?)<\/ac:parameter>(?:[\s\S]*?)<\/ac:structured-macro>/g;
    while ((match = viewFileRegex.exec(html)) !== null) {
        const filename = match[1].trim();
        // Check if this contains a nested ri:attachment - if so, we'll catch it with nestedAttachmentRegex
        if (!filename.includes('<ri:attachment')) {
            attachments.push({
                filename,
                displayName: `File: ${filename}`
            });
            output.debug(`Found embedded file via viewfile macro: ${filename}`);
        }
    }
    // If we found attachments and have a pageId and baseUrl, create download URLs
    if (attachments.length > 0 && baseUrl && pageId) {
        output.debug(`Creating attachment URLs for ${attachments.length} attachments`);
        // Create URLs for all attachments we found
        for (const attachment of attachments) {
            if (attachment.filename) {
                // Create an asset reference that will be used later for downloading
                const assetRef = {
                    url: `${baseUrl}/download/attachments/${pageId}/${attachment.filename}`,
                    filename: attachment.filename,
                    originalFilename: attachment.filename
                };
                // We'll add this to the savedAssets array in processAndSaveAssets
                output.debug(`Created attachment URL with pageId: ${assetRef.url}`);
            }
        }
    }
    return attachments;
}
/**
 * Process all assets in HTML content and save to files
 *
 * @param html HTML content containing assets
 * @param options Extraction options
 * @returns Results of processing and saving the assets
 */
async function processAndSaveAssets(html, options) {
    // Validate options and provide fallbacks
    const validatedOptions = { ...options };
    const config = config_manager_1.configManager.getConfig();
    // Ensure we have a pageId
    if (!validatedOptions.pageId) {
        validatedOptions.pageId = `page-${Date.now()}`;
        output.warn(`No pageId provided for asset extraction, generated: ${validatedOptions.pageId}`);
    }
    // Apply defaults - first check for common assetsOutputDir setting
    validatedOptions.outputDir = validatedOptions.outputDir ||
        config.assetsOutputDir || config.assets?.outputDir || exports.DEFAULT_EXTRACT_OPTIONS.outputDir;
    validatedOptions.filenamePrefix = validatedOptions.filenamePrefix ||
        config.assets?.filenamePrefix || exports.DEFAULT_EXTRACT_OPTIONS.filenamePrefix;
    validatedOptions.createOutputDirs = validatedOptions.createOutputDirs !== undefined ?
        validatedOptions.createOutputDirs :
        (config.assets?.createOutputDirs !== undefined ? config.assets.createOutputDirs : exports.DEFAULT_EXTRACT_OPTIONS.createOutputDirs);
    validatedOptions.useAbsolutePath = validatedOptions.useAbsolutePath !== undefined ?
        validatedOptions.useAbsolutePath :
        (config.assets?.useAbsolutePath !== undefined ? config.assets.useAbsolutePath : exports.DEFAULT_EXTRACT_OPTIONS.useAbsolutePath);
    validatedOptions.assetTypes = validatedOptions.assetTypes ||
        config.assets?.assetTypes || exports.DEFAULT_EXTRACT_OPTIONS.assetTypes;
    output.debug(`Processing assets with validated options:
    pageId: ${validatedOptions.pageId}
    outputDir: ${validatedOptions.outputDir}
    filenamePrefix: ${validatedOptions.filenamePrefix}
    createOutputDirs: ${validatedOptions.createOutputDirs}
    useAbsolutePath: ${validatedOptions.useAbsolutePath}
    assetTypes: ${validatedOptions.assetTypes?.join(', ')}
  `);
    const savedAssets = [];
    // Process PlantUML diagrams if included in assetTypes
    if (validatedOptions.assetTypes?.includes('plantuml')) {
        output.debug('Processing PlantUML diagrams from content');
        try {
            // Convert asset options to PlantUML options
            const plantUmlOptions = {
                outputDir: validatedOptions.outputDir,
                filenamePrefix: validatedOptions.filenamePrefix?.replace('asset-', 'diagram-') || 'diagram-',
                createOutputDirs: validatedOptions.createOutputDirs,
                pageId: validatedOptions.pageId,
                useAbsolutePath: validatedOptions.useAbsolutePath
            };
            const plantUmlResult = await (0, plantuml_renderer_1.processAndSavePlantUmlDiagrams)(html, plantUmlOptions);
            output.debug(`Found and processed ${plantUmlResult.savedDiagrams.length} PlantUML diagrams`);
            // Convert PlantUML results to asset results
            for (const diagram of plantUmlResult.savedDiagrams) {
                savedAssets.push({
                    originalRef: diagram.originalText, // Use diagram source as reference
                    filePath: diagram.filePath,
                    hash: diagram.hash,
                    type: 'plantuml',
                    originalFilename: path.basename(diagram.filePath)
                });
            }
        }
        catch (error) {
            output.error('Error processing PlantUML diagrams:', error);
        }
    }
    // Process images if included in assetTypes
    if (validatedOptions.assetTypes?.includes('image')) {
        const images = extractImagesFromHtml(html, validatedOptions.baseUrl, validatedOptions.pageId);
        output.debug(`Found ${images.length} images in content`);
        for (const image of images) {
            try {
                const filePath = await saveAssetToFile(image.url, 'image', image.filename, validatedOptions);
                savedAssets.push({
                    originalRef: image.url,
                    filePath,
                    hash: crypto.createHash('md5').update(image.url).digest('hex').substring(0, 8),
                    type: 'image',
                    originalFilename: image.filename
                });
            }
            catch (error) {
                output.error(`Error saving image (${image.url}):`, error);
            }
        }
    }
    // Process attachments if included in assetTypes
    if (validatedOptions.assetTypes?.some(type => ['pdf', 'document', 'attachment'].includes(type))) {
        const attachments = extractAttachmentsFromHtml(html, validatedOptions.baseUrl, validatedOptions.pageId);
        output.debug(`Found ${attachments.length} attachment references in content`);
        for (const attachment of attachments) {
            try {
                // Determine attachment type based on filename extension
                let assetType = 'attachment';
                if (attachment.filename.toLowerCase().endsWith('.pdf')) {
                    assetType = 'pdf';
                }
                else if (['.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx'].some(ext => attachment.filename.toLowerCase().endsWith(ext))) {
                    assetType = 'document';
                }
                // Skip if asset type not in requested types
                if (!validatedOptions.assetTypes?.includes(assetType)) {
                    output.debug(`Skipping attachment ${attachment.filename} as type ${assetType} not in requested types`);
                    continue;
                }
                const url = `${validatedOptions.baseUrl}/download/attachments/${validatedOptions.pageId}/${attachment.filename}`;
                const filePath = await saveAssetToFile(url, assetType, attachment.filename, validatedOptions);
                savedAssets.push({
                    originalRef: url,
                    filePath,
                    hash: crypto.createHash('md5').update(url).digest('hex').substring(0, 8),
                    type: assetType,
                    originalFilename: attachment.filename
                });
            }
            catch (error) {
                output.error(`Error saving attachment (${attachment.filename}):`, error);
            }
        }
    }
    return { savedAssets };
}
//# sourceMappingURL=asset-extractor.js.map