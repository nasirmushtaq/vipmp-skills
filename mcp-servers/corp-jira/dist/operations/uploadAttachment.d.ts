import { z } from 'zod';
export declare const UploadAttachmentSchema: z.ZodObject<{
    issueIdOrKey: z.ZodString;
    filePath: z.ZodString;
}, "strip", z.ZodTypeAny, {
    issueIdOrKey: string;
    filePath: string;
}, {
    issueIdOrKey: string;
    filePath: string;
}>;
/**
 * Uploads an attachment to a JIRA issue.
 * @param issueIdOrKey - The JIRA issue ID or key.
 * @param filePath - Absolute path to the file to upload.
 * @param jiraConfig - JIRA config: { baseUrl, auth } (auth is Basic or Bearer token)
 * @returns The JIRA API response.
 */
export declare function uploadAttachment(issueIdOrKey: string, filePath: string, jiraConfig: {
    baseUrl: string;
    auth: string;
}): Promise<any>;
