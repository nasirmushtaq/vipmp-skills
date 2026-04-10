export declare class JiraError extends Error {
    readonly status: number;
    readonly response: unknown;
    constructor(message: string, status: number, response: unknown);
}
export declare class JiraValidationError extends JiraError {
    constructor(message: string, status: number, response: unknown);
}
export declare class JiraResourceNotFoundError extends JiraError {
    constructor(resource: string);
}
export declare class JiraAuthenticationError extends JiraError {
    constructor(message?: string);
}
export declare class JiraPermissionError extends JiraError {
    constructor(message?: string);
}
export declare class JiraRateLimitError extends JiraError {
    readonly resetAt: Date;
    constructor(message: string | undefined, resetAt: Date);
}
export declare class JiraConflictError extends JiraError {
    constructor(message: string);
}
export declare function isJiraError(error: unknown): error is JiraError;
export declare function createJiraError(status: number, response: any): JiraError;
