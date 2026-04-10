import { z } from "zod";
export declare const GetProjectConfigSchema: z.ZodObject<{
    projectKey: z.ZodString;
    includeMetadata: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
}, "strip", z.ZodTypeAny, {
    projectKey: string;
    includeMetadata: boolean;
}, {
    projectKey: string;
    includeMetadata?: boolean | undefined;
}>;
export declare function getProjectConfig(params: z.infer<typeof GetProjectConfigSchema>): Promise<{
    success: boolean;
    message: string;
    data: unknown;
}>;
