import { z } from "zod";
export declare const AddJiraCommentSchema: z.ZodObject<{
    issueIdOrKey: z.ZodString;
    comment: z.ZodObject<{
        body: z.ZodString;
        visibility: z.ZodOptional<z.ZodObject<{
            type: z.ZodString;
            value: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            value: string;
            type: string;
        }, {
            value: string;
            type: string;
        }>>;
    }, "strip", z.ZodTypeAny, {
        body: string;
        visibility?: {
            value: string;
            type: string;
        } | undefined;
    }, {
        body: string;
        visibility?: {
            value: string;
            type: string;
        } | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    issueIdOrKey: string;
    comment: {
        body: string;
        visibility?: {
            value: string;
            type: string;
        } | undefined;
    };
}, {
    issueIdOrKey: string;
    comment: {
        body: string;
        visibility?: {
            value: string;
            type: string;
        } | undefined;
    };
}>;
export type AddJiraCommentRequest = z.infer<typeof AddJiraCommentSchema>;
/**
 * Adds a comment to a Jira issue
 * @param params The parameters for adding a comment
 * @returns The result of the operation
 */
export declare function addJiraComment(params: AddJiraCommentRequest): Promise<{
    success: boolean;
    message: string;
    data: unknown;
}>;
