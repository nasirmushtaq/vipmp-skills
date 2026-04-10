import { z } from "zod";
import { verifyAuthentication } from "../common/utils.js";
import { formatSuccessResponse, formatExceptionResponse } from "../common/response_handling.js";
// Schema for auth test response
export const AuthTestSchema = z.object({});
/**
 * Tests authentication with Jira API
 * @returns The current user information if authenticated
 */
export async function testAuth() {
    try {
        const response = await verifyAuthentication();
        return formatSuccessResponse("Successfully authenticated with Jira API", { user: response });
    }
    catch (error) {
        return formatExceptionResponse(error, "testing authentication");
    }
}
