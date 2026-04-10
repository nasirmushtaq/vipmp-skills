import { z } from "zod";
import { jiraRequest } from "../common/utils.js";
import { formatSuccessResponse, formatExceptionResponse } from "../common/response_handling.js";
// No input required for this operation
export const GetLinkIssueTypesSchema = z.object({});
export async function getLinkIssueTypes() {
    try {
        const response = await jiraRequest("issueLinkType");
        if (!response || typeof response !== 'object') {
            throw new Error("Invalid response from Jira when fetching issue link types");
        }
        return formatSuccessResponse("Retrieved issue link types", response);
    }
    catch (error) {
        return formatExceptionResponse(error, "retrieving issue link types");
    }
}
