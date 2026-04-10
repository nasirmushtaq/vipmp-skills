import { z } from "zod";
export declare const GetProjectComponentsSchema: z.ZodObject<{
    projectIdOrKey: z.ZodString;
}, "strip", z.ZodTypeAny, {
    projectIdOrKey: string;
}, {
    projectIdOrKey: string;
}>;
export declare function getProjectComponents(params: z.infer<typeof GetProjectComponentsSchema>): Promise<{
    success: boolean;
    message: string;
    data: unknown;
}>;
