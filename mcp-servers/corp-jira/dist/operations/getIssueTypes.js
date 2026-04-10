import { z } from "zod";
import { jiraRequest } from "../common/utils.js";
import { formatSuccessResponse, formatExceptionResponse } from "../common/response_handling.js";
export const GetIssueTypesSchema = z.object({
    projectIdOrKey: z.string().describe("The ID or key of the project"),
    startAt: z.number().min(0).optional().default(0).describe("The index of the first item to return in a page of results (page offset)"),
    maxResults: z.number().min(1).max(200).optional().default(50).describe("The maximum number of items to return per page")
});
export async function getIssueTypes(params) {
    try {
        const queryParams = new URLSearchParams();
        queryParams.append('startAt', params.startAt.toString());
        queryParams.append('maxResults', params.maxResults.toString());
        const endpoint = `issue/createmeta/${params.projectIdOrKey}/issuetypes`;
        const response = await jiraRequest(endpoint);
        if (!response || typeof response !== 'object') {
            throw new Error(`Invalid response when fetching issue types for project ${params.projectIdOrKey}`);
        }
        const responseData = response;
        // Handle create metadata response structure
        let issueTypes = [];
        let startAt = params.startAt;
        let maxResults = params.maxResults;
        let total = 0;
        // The createmeta endpoint returns: { projects: [{ issuetypes: [...] }] }
        if (responseData.projects && Array.isArray(responseData.projects) && responseData.projects.length > 0) {
            const project = responseData.projects[0];
            if (project.issuetypes && Array.isArray(project.issuetypes)) {
                issueTypes = project.issuetypes;
                total = issueTypes.length;
            }
        }
        else if (Array.isArray(responseData)) {
            // Direct array response (fallback)
            issueTypes = responseData;
            total = issueTypes.length;
        }
        else if (responseData.values && Array.isArray(responseData.values)) {
            // Paginated response (fallback)
            issueTypes = responseData.values;
            startAt = responseData.startAt ?? startAt;
            maxResults = responseData.maxResults ?? maxResults;
            total = responseData.total ?? issueTypes.length;
        }
        else {
            throw new Error('Unexpected response structure from Jira API');
        }
        // Map and clean the issue types data
        const cleanedIssueTypes = issueTypes.map((issueType) => ({
            id: issueType.id,
            name: issueType.name,
            description: issueType.description || undefined,
            iconUrl: issueType.iconUrl || undefined,
            subtask: Boolean(issueType.subtask),
            avatarId: issueType.avatarId || undefined,
            hierarchyLevel: issueType.hierarchyLevel || undefined,
            scope: issueType.scope ? {
                type: issueType.scope.type,
                project: issueType.scope.project ? {
                    id: issueType.scope.project.id,
                    key: issueType.scope.project.key,
                    name: issueType.scope.project.name
                } : undefined
            } : undefined
        }));
        return formatSuccessResponse(`Retrieved ${cleanedIssueTypes.length} issue types for project ${params.projectIdOrKey}`, {
            issueTypes: cleanedIssueTypes,
            startAt,
            maxResults,
            total
        });
    }
    catch (error) {
        return formatExceptionResponse(error, "retrieving issue types");
    }
}
