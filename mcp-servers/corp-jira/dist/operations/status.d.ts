import { z } from "zod";
export declare const TransitionJiraStatusSchema: z.ZodObject<{
    issueIdOrKey: z.ZodString;
    transitionId: z.ZodString;
    comment: z.ZodOptional<z.ZodString>;
    resolution: z.ZodOptional<z.ZodObject<{
        name: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        name: string;
    }, {
        name: string;
    }>>;
    fields: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
}, "strip", z.ZodTypeAny, {
    issueIdOrKey: string;
    transitionId: string;
    fields?: Record<string, any> | undefined;
    comment?: string | undefined;
    resolution?: {
        name: string;
    } | undefined;
}, {
    issueIdOrKey: string;
    transitionId: string;
    fields?: Record<string, any> | undefined;
    comment?: string | undefined;
    resolution?: {
        name: string;
    } | undefined;
}>;
export type TransitionJiraStatusRequest = z.infer<typeof TransitionJiraStatusSchema>;
export interface JiraTransition {
    id: string;
    name: string;
    to: {
        id: string;
        name: string;
    };
}
export interface JiraTransitionsResponse {
    transitions: JiraTransition[];
}
/**
 * Gets available transitions for a Jira issue
 * @param issueIdOrKey The issue ID or key
 * @returns Available transitions for the issue
 */
export declare function getJiraTransitions(issueIdOrKey: string): Promise<{
    success: boolean;
    message: string;
    data?: unknown;
}>;
/**
 * Finds a transition ID by target status name
 * @param transitions The list of available transitions
 * @param targetStatusName The target status name to find
 * @returns The transition ID or null if not found
 */
export declare function findTransitionIdByStatusName(transitions: JiraTransition[], targetStatusName: string): string | null;
/**
 * Creates a transition request body without comment
 *
 * Comments are now handled via separate API calls to ensure they work
 * regardless of Jira workflow screen configuration.
 *
 * @param transitionId The transition ID
 * @param resolution Optional resolution to set
 * @param additionalFields Optional additional fields to set
 * @returns The transition request body
 */
export declare function createTransitionRequestBody(transitionId: string, resolution?: {
    name: string;
}, additionalFields?: Record<string, any>): any;
/**
 * Transitions the status of a Jira issue by applying a transition
 *
 * This function now automatically handles comments via separate API calls:
 * 1. First transitions the status (without comment)
 * 2. Then adds the comment if provided (via separate API call)
 *
 * This ensures comments work regardless of Jira workflow screen configuration.
 *
 * @param params The status transition parameters
 * @returns Result of the status transition operation
 */
export declare function transitionJiraStatus(params: TransitionJiraStatusRequest): Promise<{
    success: boolean;
    message: string;
    data?: unknown;
}>;
/**
 * Transitions a Jira issue to a status by name
 *
 * This function now automatically handles comments via separate API calls:
 * 1. First transitions the status (without comment)
 * 2. Then adds the comment if provided (via separate API call)
 *
 * This ensures comments work regardless of Jira workflow screen configuration.
 *
 * @param issueIdOrKey The issue ID or key
 * @param statusName The target status name
 * @param comment Optional comment to add (handled via separate API call)
 * @param resolution Optional resolution to set
 * @param additionalFields Optional additional fields to set
 * @returns Result of the status transition operation
 */
export declare function transitionJiraStatusByName(issueIdOrKey: string, statusName: string, comment?: string, resolution?: {
    name: string;
}, additionalFields?: Record<string, any>): Promise<{
    success: boolean;
    message: string;
    data?: unknown;
}>;
