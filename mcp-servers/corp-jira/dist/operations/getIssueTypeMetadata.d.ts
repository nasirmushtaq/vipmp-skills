import { z } from "zod";
export declare const GetJiraIssueTypeMetadataSchema: z.ZodObject<{
    projectIdOrKey: z.ZodString;
    issueTypeId: z.ZodString;
    startAt: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
    maxResults: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
    minimizeOutput: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
}, "strip", z.ZodTypeAny, {
    startAt: number;
    maxResults: number;
    minimizeOutput: boolean;
    projectIdOrKey: string;
    issueTypeId: string;
}, {
    projectIdOrKey: string;
    issueTypeId: string;
    startAt?: number | undefined;
    maxResults?: number | undefined;
    minimizeOutput?: boolean | undefined;
}>;
export type GetJiraIssueTypeMetadataRequest = z.infer<typeof GetJiraIssueTypeMetadataSchema>;
/**
 * Gets create field metadata for a specific project and issue type combination
 * @param params The parameters for retrieving issue type metadata
 * @returns The field metadata for creating issues of this type in the specified project
 */
export declare function getJiraIssueTypeMetadata(params: GetJiraIssueTypeMetadataRequest): Promise<{
    success: boolean;
    message: string;
    data: unknown;
}>;
