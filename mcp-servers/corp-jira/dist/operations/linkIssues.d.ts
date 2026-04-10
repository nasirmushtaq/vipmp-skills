import { z } from "zod";
export declare const LinkIssuesSchema: z.ZodObject<{
    inwardIssue: z.ZodString;
    outwardIssue: z.ZodString;
    linkType: z.ZodString;
    comment: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    inwardIssue: string;
    outwardIssue: string;
    linkType: string;
    comment?: string | undefined;
}, {
    inwardIssue: string;
    outwardIssue: string;
    linkType: string;
    comment?: string | undefined;
}>;
export declare function linkIssues(params: z.infer<typeof LinkIssuesSchema>): Promise<{
    success: boolean;
    message: string;
    data: unknown;
}>;
