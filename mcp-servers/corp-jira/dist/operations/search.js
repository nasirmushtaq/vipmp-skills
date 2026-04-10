import { z } from "zod";
import { jiraRequest, buildUrl } from "../common/utils.js";
import { formatSuccessResponse, formatExceptionResponse } from "../common/response_handling.js";
export const JiraSearchSchema = z.object({
    jql: z.string().describe("The JQL query string to search for issues. Can also be a direct issue key (e.g., 'PROJ-123') or a simple key query (e.g., 'key = \"PROJ-123\"')"),
    startAt: z.number().optional().describe("The index of the first item to return in a page of results (page offset). Default is 0"),
    maxResults: z.number().optional().describe("The maximum number of items to return per page. Default is 50, maximum is 100"),
    fields: z.array(z.string()).optional().describe("List of fields to return for each issue. By default, all navigable fields are returned"),
    expand: z.array(z.string()).optional().describe("List of the parameters to expand in the response (e.g., 'names', 'schema', 'transitions', 'operations', 'editmeta', 'changelog')"),
    properties: z.array(z.string()).optional().describe("List of properties to return for each issue. By default, no properties are returned"),
    fieldsByKeys: z.boolean().optional().describe("When true, reference fields by their field keys instead of field IDs. Default is false"),
    minimizeOutput: z.boolean().optional().describe("When true, filters out inessential details from the response (removes 'self' URLs, null values, and simplifies objects with displayName to just the displayName value). This flag is highly recommended.")
});
// Filter function to clean up Jira response objects
function filterJiraObject(obj) {
    if (obj === null || obj === undefined) {
        return obj;
    }
    if (Array.isArray(obj)) {
        return obj.map(item => filterJiraObject(item));
    }
    if (typeof obj === 'object') {
        // If object has displayName, replace with displayName value
        if (obj.hasOwnProperty('displayName')) {
            return obj.displayName;
        }
        const filtered = {};
        for (const [key, value] of Object.entries(obj)) {
            // Skip keys called "self", "avatarUrls", or "iconUrl"
            if (key === 'self' || key === 'avatarUrls' || key === 'iconUrl') {
                continue;
            }
            // Skip keys with None (null/undefined) values
            if (value === null || value === undefined) {
                continue;
            }
            // Recursively filter the value
            filtered[key] = filterJiraObject(value);
        }
        return filtered;
    }
    return obj;
}
export async function searchJiraIssues(params) {
    try {
        // If the input looks like a direct issue key (e.g., "AIF-17"), try to fetch it directly
        if (/^[A-Z]+-\d+$/i.test(params.jql)) {
            try {
                const issue = await jiraRequest(`issue/${params.jql}`, {
                    headers: {
                        "Accept": "application/json"
                    }
                });
                const searchResult = {
                    issues: [params.minimizeOutput ? filterJiraObject(issue) : issue],
                    total: 1,
                    maxResults: 1
                };
                return formatSuccessResponse(`Found issue ${params.jql}`, searchResult);
            }
            catch (error) {
                // If direct fetch fails, notify and continue
                console.error(`Direct issue fetch failed: ${error}`);
            }
        }
        // If the input looks like a JQL query for a specific key (e.g., 'key = "PS-1234"'), try to fetch it directly
        const keyQueryMatch = params.jql.match(/^key\s*=\s*"([A-Z]+-\d+)"$/i);
        if (keyQueryMatch) {
            const issueKey = keyQueryMatch[1];
            try {
                const issue = await jiraRequest(`issue/${issueKey}`, {
                    headers: {
                        "Accept": "application/json"
                    }
                });
                const searchResult = {
                    issues: [params.minimizeOutput ? filterJiraObject(issue) : issue],
                    total: 1,
                    maxResults: 1
                };
                return formatSuccessResponse(`Found issue ${issueKey}`, searchResult);
            }
            catch (error) {
                // If direct fetch fails, notify and continue
                console.error(`Direct issue fetch failed for key ${issueKey}: ${error}`);
            }
        }
        // Regular JQL search
        const result = await jiraRequest(buildUrl("search", {
            jql: params.jql,
            startAt: params.startAt?.toString(),
            maxResults: params.maxResults?.toString(),
            fields: params.fields?.join(','),
            expand: params.expand?.join(','),
            properties: params.properties?.join(','),
            fieldsByKeys: params.fieldsByKeys?.toString()
        }));
        // Filter the search results conditionally based on minimizeOutput
        const searchResult = {
            ...result,
            issues: params.minimizeOutput
                ? result.issues?.map((issue) => filterJiraObject(issue)) || []
                : result.issues || []
        };
        return formatSuccessResponse(`Search completed with ${searchResult.total || 0} results`, searchResult);
    }
    catch (error) {
        return formatExceptionResponse(error, "searching for issues");
    }
}
