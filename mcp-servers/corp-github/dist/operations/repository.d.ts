import { z } from "zod";
export declare const CreateRepositoryOptionsSchema: z.ZodObject<{
    name: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    private: z.ZodOptional<z.ZodBoolean>;
    autoInit: z.ZodOptional<z.ZodBoolean>;
    organization: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    name: string;
    private?: boolean | undefined;
    description?: string | undefined;
    autoInit?: boolean | undefined;
    organization?: string | undefined;
}, {
    name: string;
    private?: boolean | undefined;
    description?: string | undefined;
    autoInit?: boolean | undefined;
    organization?: string | undefined;
}>;
export declare const SearchRepositoriesSchema: z.ZodObject<{
    query: z.ZodString;
    page: z.ZodOptional<z.ZodNumber>;
    perPage: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    query: string;
    page?: number | undefined;
    perPage?: number | undefined;
}, {
    query: string;
    page?: number | undefined;
    perPage?: number | undefined;
}>;
export declare const ForkRepositorySchema: z.ZodObject<{
    owner: z.ZodString;
    repo: z.ZodString;
    organization: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    owner: string;
    repo: string;
    organization?: string | undefined;
}, {
    owner: string;
    repo: string;
    organization?: string | undefined;
}>;
export declare const AddRepositoryCollaboratorSchema: z.ZodObject<{
    owner: z.ZodString;
    repo: z.ZodString;
    username: z.ZodString;
    permission: z.ZodOptional<z.ZodEnum<["pull", "push", "admin", "maintain", "triage"]>>;
}, "strip", z.ZodTypeAny, {
    owner: string;
    repo: string;
    username: string;
    permission?: "push" | "pull" | "admin" | "maintain" | "triage" | undefined;
}, {
    owner: string;
    repo: string;
    username: string;
    permission?: "push" | "pull" | "admin" | "maintain" | "triage" | undefined;
}>;
export declare const AddRepositoryTopicsSchema: z.ZodObject<{
    owner: z.ZodString;
    repo: z.ZodString;
    topics: z.ZodArray<z.ZodString, "many">;
}, "strip", z.ZodTypeAny, {
    owner: string;
    repo: string;
    topics: string[];
}, {
    owner: string;
    repo: string;
    topics: string[];
}>;
export declare const GetLatestReleaseVersionSchema: z.ZodObject<{
    owner: z.ZodString;
    repo: z.ZodString;
}, "strip", z.ZodTypeAny, {
    owner: string;
    repo: string;
}, {
    owner: string;
    repo: string;
}>;
export type CreateRepositoryOptions = z.infer<typeof CreateRepositoryOptionsSchema>;
export declare function createRepository(options: CreateRepositoryOptions): Promise<{
    name: string;
    id: number;
    node_id: string;
    url: string;
    html_url: string;
    full_name: string;
    private: boolean;
    owner: {
        type: string;
        login: string;
        id: number;
        node_id: string;
        avatar_url: string;
        url: string;
        html_url: string;
    };
    description: string | null;
    fork: boolean;
    created_at: string;
    updated_at: string;
    pushed_at: string;
    git_url: string;
    ssh_url: string;
    clone_url: string;
    default_branch: string;
}>;
export declare function searchRepositories(query: string, page?: number, perPage?: number): Promise<{
    total_count: number;
    incomplete_results: boolean;
    items: {
        name: string;
        id: number;
        node_id: string;
        url: string;
        html_url: string;
        full_name: string;
        private: boolean;
        owner: {
            type: string;
            login: string;
            id: number;
            node_id: string;
            avatar_url: string;
            url: string;
            html_url: string;
        };
        description: string | null;
        fork: boolean;
        created_at: string;
        updated_at: string;
        pushed_at: string;
        git_url: string;
        ssh_url: string;
        clone_url: string;
        default_branch: string;
    }[];
}>;
export declare function forkRepository(owner: string, repo: string, organization?: string): Promise<{
    source: {
        name: string;
        id: number;
        node_id: string;
        url: string;
        html_url: string;
        full_name: string;
        private: boolean;
        owner: {
            type: string;
            login: string;
            id: number;
            node_id: string;
            avatar_url: string;
            url: string;
            html_url: string;
        };
        description: string | null;
        fork: boolean;
        created_at: string;
        updated_at: string;
        pushed_at: string;
        git_url: string;
        ssh_url: string;
        clone_url: string;
        default_branch: string;
    };
    name: string;
    id: number;
    node_id: string;
    url: string;
    html_url: string;
    full_name: string;
    private: boolean;
    owner: {
        type: string;
        login: string;
        id: number;
        node_id: string;
        avatar_url: string;
        url: string;
        html_url: string;
    };
    description: string | null;
    fork: boolean;
    created_at: string;
    updated_at: string;
    pushed_at: string;
    git_url: string;
    ssh_url: string;
    clone_url: string;
    default_branch: string;
    parent: {
        name: string;
        id: number;
        node_id: string;
        url: string;
        html_url: string;
        full_name: string;
        private: boolean;
        owner: {
            type: string;
            login: string;
            id: number;
            node_id: string;
            avatar_url: string;
            url: string;
            html_url: string;
        };
        description: string | null;
        fork: boolean;
        created_at: string;
        updated_at: string;
        pushed_at: string;
        git_url: string;
        ssh_url: string;
        clone_url: string;
        default_branch: string;
    };
}>;
export interface AddRepositoryCollaboratorOptions {
    owner: string;
    repo: string;
    username: string;
    permission?: 'pull' | 'push' | 'admin' | 'maintain' | 'triage';
}
export declare function addCollaborator(options: AddRepositoryCollaboratorOptions): Promise<boolean>;
export type AddTopicsOptions = z.infer<typeof AddRepositoryTopicsSchema>;
export declare function addTopics(options: AddTopicsOptions): Promise<unknown>;
export declare function getLatestReleaseVersion(owner: string, repo: string): Promise<unknown>;
