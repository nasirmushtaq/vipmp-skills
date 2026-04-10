import { z } from "zod";
export declare const AuthTestSchema: z.ZodObject<{}, "strip", z.ZodTypeAny, {}, {}>;
/**
 * Tests authentication with Jira API
 * @returns The current user information if authenticated
 */
export declare function testAuth(): Promise<{
    success: boolean;
    message: string;
    data: unknown;
}>;
