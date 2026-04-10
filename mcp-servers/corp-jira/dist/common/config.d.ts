import '../env.js';
interface JiraConfig {
    apiBaseUrl: string;
    logFile: string;
    auth: {
        email: string;
        token: string;
    };
    defaultProject?: string;
    maxResults?: number;
    timeout?: number;
    strictSSL?: boolean;
}
export declare const config: JiraConfig;
export {};
