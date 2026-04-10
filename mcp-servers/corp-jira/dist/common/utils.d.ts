import '../env.js';
type RequestOptions = {
    method?: string;
    body?: unknown;
    headers?: Record<string, string>;
};
export declare function buildUrl(path: string, params: Record<string, string | number | undefined>): string;
interface LogFunction {
    (message: string): void;
    hasLoggedPath?: boolean;
}
export declare const logToFile: LogFunction;
/**
 * Verifies authentication with Jira API
 * @returns The current user information if authenticated
 * @throws Error if authentication fails
 */
export declare function verifyAuthentication(): Promise<unknown>;
export declare function jiraRequest(path: string, options?: RequestOptions): Promise<unknown>;
export {};
