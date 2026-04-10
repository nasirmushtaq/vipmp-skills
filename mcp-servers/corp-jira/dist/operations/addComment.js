import { z } from "zod";
import { jiraRequest } from "../common/utils.js";
import { formatSuccessResponse, formatExceptionResponse } from "../common/response_handling.js";
// Schema for comment body
const CommentBodySchema = z.object({
    body: z.string(),
    visibility: z.object({
        type: z.string(),
        value: z.string()
    }).optional()
});
// Schema for add comment request
export const AddJiraCommentSchema = z.object({
    issueIdOrKey: z.string(),
    comment: CommentBodySchema
});
/**
 * Adds a comment to a Jira issue
 * @param params The parameters for adding a comment
 * @returns The result of the operation
 */
export async function addJiraComment(params) {
    const { issueIdOrKey, comment } = params;
    try {
        const response = await jiraRequest(`issue/${issueIdOrKey}/comment`, {
            method: "POST",
            body: comment
        });
        return formatSuccessResponse(`Comment added successfully to issue ${issueIdOrKey}`, response);
    }
    catch (error) {
        return formatExceptionResponse(error, "adding comment");
    }
}
