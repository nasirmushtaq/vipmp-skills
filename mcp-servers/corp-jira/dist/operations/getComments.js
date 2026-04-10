import { z } from "zod";
import { jiraRequest } from "../common/utils.js";
import { formatSuccessResponse, formatExceptionResponse } from "../common/response_handling.js";
// Schema for get comments request
export const GetJiraCommentsSchema = z.object({
    issueIdOrKey: z.string(),
    startAt: z.number().optional(),
    maxResults: z.number().optional(),
    orderBy: z.string().optional(),
    expand: z.string().optional()
});
/**
 * Gets comments for a Jira issue
 * @param params The parameters for retrieving comments
 * @returns The comments for the issue
 */
export async function getJiraComments(params) {
    const { issueIdOrKey, ...queryParams } = params;
    try {
        // Build the URL with query parameters
        const endpoint = `issue/${issueIdOrKey}/comment`;
        const response = await jiraRequest(endpoint, {
            method: "GET"
        });
        return formatSuccessResponse(`Retrieved comments for issue ${issueIdOrKey}`, response);
    }
    catch (error) {
        return formatExceptionResponse(error, "retrieving comments");
    }
}
