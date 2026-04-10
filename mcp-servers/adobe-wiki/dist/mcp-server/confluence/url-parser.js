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
exports.parseConfluenceUrl = parseConfluenceUrl;
exports.extractPageIdFromHtml = extractPageIdFromHtml;
exports.lookupPageBySpaceAndTitle = lookupPageBySpaceAndTitle;
/**
 * Module for parsing Confluence URLs and extracting page IDs
 */
const node_fetch_1 = __importDefault(require("node-fetch"));
const validators_1 = require("../utils/validators");
const error_handler_1 = require("../utils/error-handler");
const output = __importStar(require("../utils/output"));
const client_1 = require("./client");
/**
 * Parse a Confluence URL to extract the page ID and other metadata
 * @param url The Confluence URL to parse
 * @param config The extension configuration
 * @returns Parsed URL result containing pageId, type, and possibly other metadata
 */
async function parseConfluenceUrl(url, config) {
    output.debug(`Parsing Confluence URL: ${url}`);
    // Validate the URL
    const urlValidation = (0, validators_1.validateUrl)(url);
    if (!urlValidation.valid) {
        throw new error_handler_1.ConfluenceError(urlValidation.message || 'Invalid URL format', 'url');
    }
    // Normalize the URL
    const normalizedUrl = (0, validators_1.normalizeUrl)(url);
    try {
        // Try to extract using standard patterns first
        const urlPatternResult = extractFromUrlPattern(normalizedUrl);
        if (urlPatternResult) {
            output.debug(`Extracted from URL pattern: ${JSON.stringify(urlPatternResult)}`);
            return urlPatternResult;
        }
        // If that fails, try to fetch the page and extract from the HTML
        output.debug('URL pattern extraction failed, attempting to fetch page...');
        return await extractByFetchingPage(normalizedUrl, config);
    }
    catch (error) {
        // Log and rethrow
        const message = error instanceof Error ? error.message : 'Unknown error occurred';
        output.error(`Failed to parse Confluence URL: ${message}`, error);
        throw new error_handler_1.ConfluenceError(`Failed to parse URL: ${message}`, 'url');
    }
}
/**
 * Extract page ID and metadata from URL patterns
 * @param url The normalized URL to parse
 * @returns Parsed URL result or null if no pattern matched
 */
function extractFromUrlPattern(url) {
    try {
        const urlObj = new URL(url);
        const pathname = urlObj.pathname;
        const searchParams = urlObj.searchParams;
        output.debug(`Analyzing URL: ${url}`);
        output.debug(`Pathname: ${pathname}`);
        output.debug(`Search params: ${urlObj.search}`);
        // Pattern 1: /pages/viewpage.action?pageId=12345
        const pageIdParam = searchParams.get('pageId');
        if (pageIdParam) {
            output.debug(`Found pageId parameter: ${pageIdParam}`);
            return {
                pageId: pageIdParam,
                type: 'page'
            };
        }
        // New Pattern: Direct API URL /rest/api/content/12345
        const restApiMatch = pathname.match(/^\/rest\/api\/content\/(\d+)$/);
        if (restApiMatch) {
            output.debug(`Found direct API URL pattern. PageId: ${restApiMatch[1]}`);
            return {
                pageId: restApiMatch[1],
                type: 'page'
            };
        }
        // Pattern 2: /display/SPACE/Page+Title or /wiki/SPACE/Page+Title
        const displayMatch = pathname.match(/^\/(display|wiki)\/([^/]+)\/(.+)$/);
        if (displayMatch) {
            const space = displayMatch[2];
            const title = decodeURIComponent(displayMatch[3].replace(/\+/g, ' '))
                .replace(/%20/g, ' ') // Ensure percent-encoded spaces are decoded
                .replace(/\s+/g, ' ') // Normalize multiple spaces
                .trim();
            output.debug(`Found display pattern. Space: ${space}, Title: ${title}`);
            return {
                pageId: 'lookup_required', // Special value indicating we need to look up by space and title
                type: 'page',
                space,
                title
            };
        }
        // Pattern 3: /pages/12345/Page-Title
        const pagesMatch = pathname.match(/^\/pages\/(\d+)\/(.+)$/);
        if (pagesMatch) {
            output.debug(`Found pages pattern. PageId: ${pagesMatch[1]}`);
            return {
                pageId: pagesMatch[1],
                type: 'page'
            };
        }
        // Pattern 4: /download/attachments/12345/filename.pdf
        const attachmentMatch = pathname.match(/^\/download\/attachments\/(\d+)\/(.+)$/);
        if (attachmentMatch) {
            output.debug(`Found attachment pattern. PageId: ${attachmentMatch[1]}, Filename: ${attachmentMatch[2]}`);
            return {
                pageId: attachmentMatch[1],
                type: 'attachment',
                fileName: decodeURIComponent(attachmentMatch[2])
            };
        }
        // Pattern 5: /spaces/SPACEKEY/pages/12345/Page+Title
        const spacesMatch = pathname.match(/^\/spaces\/([^/]+)\/pages\/(\d+)\/(.+)$/);
        if (spacesMatch) {
            output.debug(`Found spaces/pages pattern. Space: ${spacesMatch[1]}, PageId: ${spacesMatch[2]}`);
            return {
                pageId: spacesMatch[2],
                type: 'page',
                space: spacesMatch[1]
            };
        }
        // Pattern 6: /confluence/display/SPACE/Page+Title
        const confluenceDisplayMatch = pathname.match(/^\/confluence\/(display|wiki)\/([^/]+)\/(.+)$/);
        if (confluenceDisplayMatch) {
            const space = confluenceDisplayMatch[2];
            const title = decodeURIComponent(confluenceDisplayMatch[3].replace(/\+/g, ' '))
                .replace(/%20/g, ' ')
                .replace(/\s+/g, ' ')
                .trim();
            output.debug(`Found confluence display pattern. Space: ${space}, Title: ${title}`);
            return {
                pageId: 'lookup_required',
                type: 'page',
                space,
                title
            };
        }
        // Pattern 7: /viewpage.action?pageId=12345
        if (pathname === '/viewpage.action' && pageIdParam) {
            output.debug(`Found viewpage.action pattern. PageId: ${pageIdParam}`);
            return {
                pageId: pageIdParam,
                type: 'page'
            };
        }
        // Pattern 8: Handle title parameter
        const titleParam = searchParams.get('title');
        const spaceParam = searchParams.get('space') || searchParams.get('spaceKey');
        if (titleParam && spaceParam) {
            output.debug(`Found title and space parameters. Space: ${spaceParam}, Title: ${titleParam}`);
            return {
                pageId: 'lookup_required',
                type: 'page',
                space: spaceParam,
                title: decodeURIComponent(titleParam)
            };
        }
        // No pattern matched
        output.debug('No URL pattern matches found');
        return null;
    }
    catch (error) {
        output.error('Error parsing URL with patterns', error);
        return null;
    }
}
/**
 * Fetch the page and extract page ID from the HTML
 * @param url The normalized URL to fetch
 * @param config The extension configuration
 * @returns Parsed URL result
 */
async function extractByFetchingPage(url, config) {
    output.debug(`Fetching page to extract metadata: ${url}`);
    try {
        // Set up headers based on the authentication method
        const headers = {};
        if (config.authMethod === 'pat' && config.token) {
            headers['Authorization'] = `Bearer ${config.token}`;
        }
        else if (config.username && config.password) {
            const authString = Buffer.from(`${config.username}:${config.password}`).toString('base64');
            headers['Authorization'] = `Basic ${authString}`;
        }
        // Fetch the page
        const response = await (0, node_fetch_1.default)(url, { headers });
        if (!response.ok) {
            throw new error_handler_1.ConfluenceError(`Failed to fetch page: ${response.status} ${response.statusText}`, 'http', response.status);
        }
        // Get the HTML content
        const html = await response.text();
        // Extract the page ID from the HTML
        const pageId = extractPageIdFromHtml(html);
        if (!pageId) {
            throw new error_handler_1.ConfluenceError('Could not extract page ID from HTML', 'extraction');
        }
        return {
            pageId,
            type: 'page'
        };
    }
    catch (error) {
        if (error instanceof error_handler_1.ConfluenceError) {
            throw error;
        }
        const message = error instanceof Error ? error.message : 'Unknown error occurred';
        throw new error_handler_1.ConfluenceError(`Failed to extract page ID by fetching: ${message}`, 'fetch');
    }
}
/**
 * Extract a page ID from HTML content
 * @param html The HTML content to parse
 * @returns The extracted page ID or undefined if none found
 */
function extractPageIdFromHtml(html) {
    if (!html) {
        return undefined;
    }
    // Define patterns to look for
    const patterns = [
        // Meta tag pattern
        {
            regex: /<meta\s+name=["']ajs-page-id["']\s+content=["']([^"']+)["']/i,
            source: 'meta-tag'
        },
        // Data attribute pattern
        {
            regex: /data-page-id=["']([^"']+)["']/i,
            source: 'data-attribute'
        },
        // Script/JSON pattern
        {
            regex: /pageId"?\s*:\s*"?(\d+)"?/i,
            source: 'script-json'
        },
        // Content ID pattern (newer Confluence)
        {
            regex: /data-content-id=["']([^"']+)["']/i,
            source: 'content-id'
        },
        // Version pattern
        {
            regex: /data-page-version=["'](\d+)["']/i,
            source: 'page-version'
        },
        // Adobe-specific data-page-id in attributes or classes
        {
            regex: /data-page-id=["']([^"']+)["']|class=["'][^"']*pageId-(\d+)[^"']*["']/i,
            source: 'adobe-attribute'
        },
        // Adobe-specific script patterns
        {
            regex: /"pageId"\s*:\s*"?(\d+)"?|pageId\s*=\s*["']?(\d+)["']?/i,
            source: 'adobe-script'
        },
        // Wiki link pattern
        {
            regex: /\/pages\/createpage\.action\?spaceKey=[^&]+&fromPageId=(\d+)/i,
            source: 'wiki-link'
        },
        // View info pattern
        {
            regex: /\/pages\/viewinfo\.action\?pageId=(\d+)/i,
            source: 'view-info'
        }
    ];
    // Store all found IDs to handle multiple matches
    const foundIds = [];
    // Try all patterns
    for (const pattern of patterns) {
        const match = html.match(pattern.regex);
        if (match) {
            // Handle patterns with capture groups in alternation (|)
            const id = match[1] || match[2] || match[3];
            if (id) {
                output.debug(`Found page ID using pattern ${pattern.source}: ${id}`);
                foundIds.push({ id, source: pattern.source });
            }
        }
    }
    // If we found IDs, return the best match
    if (foundIds.length > 0) {
        // If we have multiple IDs, try to find the most common one
        if (foundIds.length > 1) {
            const idFrequency = {};
            let mostFrequentId;
            let highestFrequency = 0;
            // Count frequency of each ID
            for (const found of foundIds) {
                idFrequency[found.id] = (idFrequency[found.id] || 0) + 1;
            }
            // Find the most frequent ID
            for (const [id, frequency] of Object.entries(idFrequency)) {
                if (frequency > highestFrequency) {
                    mostFrequentId = id;
                    highestFrequency = frequency;
                }
            }
            if (mostFrequentId) {
                output.debug(`Selected most frequent page ID: ${mostFrequentId} (found in ${highestFrequency} sources)`);
                return mostFrequentId;
            }
        }
        // Prioritize certain sources over others
        const prioritySources = ['meta-tag', 'data-attribute', 'content-id', 'script-json', 'adobe-attribute', 'adobe-script'];
        for (const source of prioritySources) {
            const match = foundIds.find(item => item.source === source);
            if (match) {
                output.debug(`Selected page ID from priority source (${source}): ${match.id}`);
                return match.id;
            }
        }
        // Default to first found ID if no priority source matches
        output.debug(`Using first found page ID: ${foundIds[0].id} from source: ${foundIds[0].source}`);
        return foundIds[0].id;
    }
    output.debug("No page ID patterns matched in the HTML content");
    return undefined;
}
/**
 * Lookup a page by space and title
 * @param spaceKey The space key
 * @param title The page title
 * @param config The extension configuration
 * @returns The page ID and type
 */
async function lookupPageBySpaceAndTitle(spaceKey, title, config) {
    output.debug(`Looking up page by space: ${spaceKey} and title: ${title}`);
    try {
        // Method 1: Try using the confluence SDK
        try {
            // Get the client
            const client = (0, client_1.getConfluenceClient)(config);
            // Search for the page
            const response = await client.content.getContent({
                spaceKey,
                title,
                type: 'page',
                expand: 'version'
            });
            // Check if we got any results
            if (response.results && response.results.length > 0) {
                const foundPageId = response.results[0].id;
                output.debug(`Found pageId ${foundPageId} by exact space and title lookup via SDK`);
                return {
                    pageId: foundPageId,
                    type: 'page',
                    space: spaceKey,
                    title
                };
            }
            output.debug('No results from SDK lookup, trying direct API call');
        }
        catch (sdkError) {
            output.debug(`SDK lookup failed: ${sdkError instanceof Error ? sdkError.message : "Unknown error"}`);
            // Continue to direct API approach
        }
        // Method 2: Try direct API call with CQL query
        try {
            output.debug('Attempting direct API call with CQL query');
            // Normalize the host
            const host = config.host.trim().replace(/\/+$/, '').replace(/^https?:\/\//, '');
            // Construct CQL query - try both exact and fuzzy matching
            const exactCqlQuery = `space="${spaceKey}" AND title="${title}"`;
            let searchUrl = `https://${host}/rest/api/content/search?cql=${encodeURIComponent(exactCqlQuery)}&expand=version&limit=10`;
            output.debug(`Direct API search URL: ${searchUrl}`);
            // Set up headers with authentication
            const headers = {
                'Accept': 'application/json'
            };
            if (config.authMethod === 'pat' && config.token) {
                headers['Authorization'] = `Bearer ${config.token.trim()}`;
            }
            else if (config.authMethod === 'basic' && config.username && config.password) {
                const basicAuth = Buffer.from(`${config.username}:${config.password}`).toString('base64');
                headers['Authorization'] = `Basic ${basicAuth}`;
            }
            // Make the request
            const response = await (0, node_fetch_1.default)(searchUrl, {
                method: 'GET',
                headers
            });
            output.debug(`CQL search response status: ${response.status}`);
            if (!response.ok) {
                throw new error_handler_1.ConfluenceError(`CQL search failed: ${response.status} ${response.statusText}`, 'http', response.status);
            }
            const data = await response.json();
            if (data && data.results && data.results.length > 0) {
                // Log all results for debugging
                output.debug(`CQL search returned ${data.results.length} results`);
                if (data.results.length > 1) {
                    // Log information about multiple results to help debugging
                    data.results.slice(0, 3).forEach((result, i) => {
                        output.debug(`Result ${i + 1}: ID: ${result.id}, Title: "${result.title}"`);
                    });
                    // Try to find best title match first
                    const titleLower = title.toLowerCase();
                    for (const result of data.results) {
                        if (result.title && result.title.toLowerCase() === titleLower) {
                            output.debug(`Found exact title match: ${result.id} - "${result.title}"`);
                            return {
                                pageId: result.id,
                                type: 'page',
                                space: spaceKey,
                                title
                            };
                        }
                    }
                }
                const foundPageId = data.results[0].id;
                output.debug(`Using first result from CQL search: ${foundPageId} - "${data.results[0].title}"`);
                return {
                    pageId: foundPageId,
                    type: 'page',
                    space: spaceKey,
                    title: data.results[0].title || title
                };
            }
            // If exact match failed, try a fuzzy query
            if (data.results.length === 0) {
                output.debug(`No results for exact title match, trying fuzzy search`);
                const fuzzyCqlQuery = `space="${spaceKey}" AND title~"${title}"`;
                searchUrl = `https://${host}/rest/api/content/search?cql=${encodeURIComponent(fuzzyCqlQuery)}&expand=version&limit=5`;
                const fuzzyResponse = await (0, node_fetch_1.default)(searchUrl, {
                    method: 'GET',
                    headers
                });
                if (!fuzzyResponse.ok) {
                    throw new error_handler_1.ConfluenceError(`Fuzzy CQL search failed: ${fuzzyResponse.status} ${fuzzyResponse.statusText}`, 'http', fuzzyResponse.status);
                }
                const fuzzyData = await fuzzyResponse.json();
                if (fuzzyData && fuzzyData.results && fuzzyData.results.length > 0) {
                    output.debug(`Fuzzy search found ${fuzzyData.results.length} results`);
                    const foundPageId = fuzzyData.results[0].id;
                    output.debug(`Using first result from fuzzy search: ${foundPageId} - "${fuzzyData.results[0].title}"`);
                    return {
                        pageId: foundPageId,
                        type: 'page',
                        space: spaceKey,
                        title: fuzzyData.results[0].title || title
                    };
                }
            }
        }
        catch (apiError) {
            output.error(`Direct API lookup failed: ${apiError instanceof Error ? apiError.message : "Unknown error"}`, apiError);
            // Continue to the next fallback or throw
        }
        // If all methods fail, throw an error
        throw new error_handler_1.ConfluenceError(`Could not find page with space "${spaceKey}" and title "${title}"`, 'notFound');
    }
    catch (error) {
        if (error instanceof error_handler_1.ConfluenceError) {
            throw error;
        }
        const message = error instanceof Error ? error.message : 'Unknown error occurred';
        throw new error_handler_1.ConfluenceError(`Failed to lookup page: ${message}`, 'lookup');
    }
}
//# sourceMappingURL=url-parser.js.map