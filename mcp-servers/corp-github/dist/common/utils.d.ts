import '../env.js';
type RequestOptions = {
    method?: string;
    body?: unknown;
    headers?: Record<string, string>;
};
export declare function buildUrl(path: string, params: Record<string, string | number | undefined>): string;
export declare function githubRequest(path: string, options?: RequestOptions): Promise<unknown>;
export declare function githubGraphqlRequest<T = unknown>(query: string, variables?: Record<string, unknown>): Promise<T>;
export declare function fetchProwLog(url: string): Promise<string>;
export {};
