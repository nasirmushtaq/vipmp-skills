import { z } from "zod";
export declare const GetJiraCommentsSchema: z.ZodObject<{
    issueIdOrKey: z.ZodString;
    startAt: z.ZodOptional<z.ZodNumber>;
    maxResults: z.ZodOptional<z.ZodNumber>;
    orderBy: z.ZodOptional<z.ZodString>;
    expand: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    issueIdOrKey: string;
    startAt?: number | undefined;
    maxResults?: number | undefined;
    expand?: string | undefined;
    orderBy?: string | undefined;
}, {
    issueIdOrKey: string;
    startAt?: number | undefined;
    maxResults?: number | undefined;
    expand?: string | undefined;
    orderBy?: string | undefined;
}>;
export type GetJiraCommentsRequest = z.infer<typeof GetJiraCommentsSchema>;
/**
 * Gets comments for a Jira issue
 * @param params The parameters for retrieving comments
 * @returns The comments for the issue
 */
export declare function getJiraComments(params: GetJiraCommentsRequest): Promise<{
    success: boolean;
    message: string;
    data: unknown;
}>;
