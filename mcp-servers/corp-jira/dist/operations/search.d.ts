import { z } from "zod";
export declare const JiraSearchSchema: z.ZodObject<{
    jql: z.ZodString;
    startAt: z.ZodOptional<z.ZodNumber>;
    maxResults: z.ZodOptional<z.ZodNumber>;
    fields: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    expand: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    properties: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    fieldsByKeys: z.ZodOptional<z.ZodBoolean>;
    minimizeOutput: z.ZodOptional<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    jql: string;
    startAt?: number | undefined;
    maxResults?: number | undefined;
    fields?: string[] | undefined;
    expand?: string[] | undefined;
    properties?: string[] | undefined;
    fieldsByKeys?: boolean | undefined;
    minimizeOutput?: boolean | undefined;
}, {
    jql: string;
    startAt?: number | undefined;
    maxResults?: number | undefined;
    fields?: string[] | undefined;
    expand?: string[] | undefined;
    properties?: string[] | undefined;
    fieldsByKeys?: boolean | undefined;
    minimizeOutput?: boolean | undefined;
}>;
export declare function searchJiraIssues(params: z.infer<typeof JiraSearchSchema>): Promise<{
    success: boolean;
    message: string;
    data: unknown;
}>;
