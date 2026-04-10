import { z } from "zod";
export declare const GetIssueTypesSchema: z.ZodObject<{
    projectIdOrKey: z.ZodString;
    startAt: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
    maxResults: z.ZodDefault<z.ZodOptional<z.ZodNumber>>;
}, "strip", z.ZodTypeAny, {
    startAt: number;
    maxResults: number;
    projectIdOrKey: string;
}, {
    projectIdOrKey: string;
    startAt?: number | undefined;
    maxResults?: number | undefined;
}>;
interface IssueType {
    id: string;
    name: string;
    description?: string;
    iconUrl?: string;
    subtask: boolean;
    avatarId?: number;
    hierarchyLevel?: number;
    scope?: {
        type: string;
        project?: {
            id: string;
            key: string;
            name: string;
        };
    };
}
interface GetIssueTypesResponse {
    success: boolean;
    issueTypes?: IssueType[];
    startAt?: number;
    maxResults?: number;
    total?: number;
    error?: string;
    projectIdOrKey?: string;
}
export declare function getIssueTypes(params: z.infer<typeof GetIssueTypesSchema>): Promise<GetIssueTypesResponse>;
export {};
