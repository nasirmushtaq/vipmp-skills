"use strict";
/**
 * Utility functions for formatting data for MCP responses
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.formatSearchResults = formatSearchResults;
/**
 * Format search results for MCP response
 * @param results Raw search results from Confluence
 * @returns Formatted search results
 */
function formatSearchResults(results) {
    if (!results || !results.results) {
        return {
            items: [],
            totalItems: 0
        };
    }
    const formattedResults = results.results.map((result) => {
        // Extract common fields
        const item = {
            id: result.content?.id || result.user?.accountId || result.id,
            title: result.content?.title || result.user?.displayName || result.title || 'Untitled',
            type: result.content?.type || result.entityType || 'unknown',
            excerpt: result.excerpt || '',
            url: '', // Will be set below
        };
        // Extract URL from multiple possible sources
        let url = result._links?.webui || result._links?.self || result.content?._links?.webui || '';
        // If no URL found, construct one from available data
        if (!url && result.content) {
            const spaceKey = result.content.space?.key;
            const title = result.content.title;
            const id = result.content.id;
            if (spaceKey && title) {
                // Construct display URL
                const encodedTitle = encodeURIComponent(title.replace(/\s+/g, '+'));
                url = `https://wiki.corp.adobe.com/display/${spaceKey}/${encodedTitle}`;
            }
            else if (id) {
                // Fallback to page ID URL
                url = `https://wiki.corp.adobe.com/pages/${id}`;
            }
        }
        item.url = url;
        // Add content-specific fields
        if (result.content) {
            item.spaceKey = result.content.space?.key;
            item.spaceName = result.content.space?.name;
            item.lastModified = result.lastModified || result.content.history?.lastUpdated?.when;
            item.contentStatus = result.content.status;
        }
        // Add user-specific fields
        if (result.user) {
            item.username = result.user.username;
            item.email = result.user.email;
            item.accountId = result.user.accountId;
            item.profilePicture = result.user.profilePicture;
        }
        return item;
    });
    return {
        items: formattedResults,
        totalItems: results.totalSize || 0,
        start: results.start || 0,
        limit: results.limit || formattedResults.length,
        nextCursor: results._links?.next || null,
        prevCursor: results._links?.prev || null,
    };
}
//# sourceMappingURL=formatters.js.map