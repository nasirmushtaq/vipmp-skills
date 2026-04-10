import { z } from "zod";
import { jiraRequest } from "../common/utils.js";
import { formatSuccessResponse, formatExceptionResponse } from "../common/response_handling.js";
export const LinkIssuesSchema = z.object({
    inwardIssue: z.string().describe("The key or ID of the inward issue (e.g., the source issue)"),
    outwardIssue: z.string().describe("The key or ID of the outward issue (e.g., the destination issue)"),
    linkType: z.string().describe("The type of link (e.g., 'blocks', 'relates to', etc.)"),
    comment: z.string().optional().describe("Optional comment to add to the link")
});
export async function linkIssues(params) {
    try {
        const body = {
            type: { name: params.linkType },
            inwardIssue: { key: params.inwardIssue },
            outwardIssue: { key: params.outwardIssue }
        };
        if (params.comment) {
            body.comment = { body: params.comment };
        }
        const response = await jiraRequest("issueLink", {
            method: "POST",
            body
        });
        return formatSuccessResponse("Successfully linked issues", response);
    }
    catch (error) {
        return formatExceptionResponse(error, "linking issues");
    }
}
