import { z } from "zod";
/**
 * Schema for updating a Jira issue
 * Based on the Jira REST API Edit Issue endpoint documentation
 *
 * @see https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-issues/#api-rest-api-3-issue-issueidorkey-put
 */
export declare const UpdateJiraIssueSchema: z.ZodObject<{
    issueIdOrKey: z.ZodString;
    fields: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
    historyMetadata: z.ZodOptional<z.ZodObject<{
        type: z.ZodOptional<z.ZodString>;
        description: z.ZodOptional<z.ZodString>;
        descriptionKey: z.ZodOptional<z.ZodString>;
        activityDescription: z.ZodOptional<z.ZodString>;
        activityDescriptionKey: z.ZodOptional<z.ZodString>;
        emailDescription: z.ZodOptional<z.ZodString>;
        emailDescriptionKey: z.ZodOptional<z.ZodString>;
        actor: z.ZodOptional<z.ZodObject<{
            id: z.ZodOptional<z.ZodString>;
            displayName: z.ZodOptional<z.ZodString>;
            type: z.ZodOptional<z.ZodString>;
            avatarUrl: z.ZodOptional<z.ZodString>;
            url: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            type?: string | undefined;
            displayName?: string | undefined;
            id?: string | undefined;
            avatarUrl?: string | undefined;
            url?: string | undefined;
        }, {
            type?: string | undefined;
            displayName?: string | undefined;
            id?: string | undefined;
            avatarUrl?: string | undefined;
            url?: string | undefined;
        }>>;
        generator: z.ZodOptional<z.ZodObject<{
            id: z.ZodOptional<z.ZodString>;
            type: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            type?: string | undefined;
            id?: string | undefined;
        }, {
            type?: string | undefined;
            id?: string | undefined;
        }>>;
        cause: z.ZodOptional<z.ZodObject<{
            id: z.ZodOptional<z.ZodString>;
            type: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            type?: string | undefined;
            id?: string | undefined;
        }, {
            type?: string | undefined;
            id?: string | undefined;
        }>>;
        extraData: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
    }, "strip", z.ZodTypeAny, {
        type?: string | undefined;
        description?: string | undefined;
        descriptionKey?: string | undefined;
        activityDescription?: string | undefined;
        activityDescriptionKey?: string | undefined;
        emailDescription?: string | undefined;
        emailDescriptionKey?: string | undefined;
        actor?: {
            type?: string | undefined;
            displayName?: string | undefined;
            id?: string | undefined;
            avatarUrl?: string | undefined;
            url?: string | undefined;
        } | undefined;
        generator?: {
            type?: string | undefined;
            id?: string | undefined;
        } | undefined;
        cause?: {
            type?: string | undefined;
            id?: string | undefined;
        } | undefined;
        extraData?: Record<string, string> | undefined;
    }, {
        type?: string | undefined;
        description?: string | undefined;
        descriptionKey?: string | undefined;
        activityDescription?: string | undefined;
        activityDescriptionKey?: string | undefined;
        emailDescription?: string | undefined;
        emailDescriptionKey?: string | undefined;
        actor?: {
            type?: string | undefined;
            displayName?: string | undefined;
            id?: string | undefined;
            avatarUrl?: string | undefined;
            url?: string | undefined;
        } | undefined;
        generator?: {
            type?: string | undefined;
            id?: string | undefined;
        } | undefined;
        cause?: {
            type?: string | undefined;
            id?: string | undefined;
        } | undefined;
        extraData?: Record<string, string> | undefined;
    }>>;
    properties: z.ZodOptional<z.ZodArray<z.ZodObject<{
        key: z.ZodString;
        value: z.ZodOptional<z.ZodAny>;
    }, "strip", z.ZodTypeAny, {
        key: string;
        value?: any;
    }, {
        key: string;
        value?: any;
    }>, "many">>;
    transition: z.ZodOptional<z.ZodObject<{
        id: z.ZodOptional<z.ZodString>;
        name: z.ZodOptional<z.ZodString>;
        to: z.ZodOptional<z.ZodObject<{
            id: z.ZodOptional<z.ZodString>;
            name: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            id?: string | undefined;
            name?: string | undefined;
        }, {
            id?: string | undefined;
            name?: string | undefined;
        }>>;
        fields: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
        expand: z.ZodOptional<z.ZodString>;
        isAvailable: z.ZodOptional<z.ZodBoolean>;
        isConditional: z.ZodOptional<z.ZodBoolean>;
        isGlobal: z.ZodOptional<z.ZodBoolean>;
        isInitial: z.ZodOptional<z.ZodBoolean>;
        looping: z.ZodOptional<z.ZodBoolean>;
        hasScreen: z.ZodOptional<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        fields?: Record<string, any> | undefined;
        expand?: string | undefined;
        id?: string | undefined;
        name?: string | undefined;
        to?: {
            id?: string | undefined;
            name?: string | undefined;
        } | undefined;
        hasScreen?: boolean | undefined;
        isGlobal?: boolean | undefined;
        isInitial?: boolean | undefined;
        isAvailable?: boolean | undefined;
        isConditional?: boolean | undefined;
        looping?: boolean | undefined;
    }, {
        fields?: Record<string, any> | undefined;
        expand?: string | undefined;
        id?: string | undefined;
        name?: string | undefined;
        to?: {
            id?: string | undefined;
            name?: string | undefined;
        } | undefined;
        hasScreen?: boolean | undefined;
        isGlobal?: boolean | undefined;
        isInitial?: boolean | undefined;
        isAvailable?: boolean | undefined;
        isConditional?: boolean | undefined;
        looping?: boolean | undefined;
    }>>;
    update: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodAny>>;
}, "strip", z.ZodTypeAny, {
    issueIdOrKey: string;
    fields?: Record<string, any> | undefined;
    properties?: {
        key: string;
        value?: any;
    }[] | undefined;
    update?: Record<string, any> | undefined;
    historyMetadata?: {
        type?: string | undefined;
        description?: string | undefined;
        descriptionKey?: string | undefined;
        activityDescription?: string | undefined;
        activityDescriptionKey?: string | undefined;
        emailDescription?: string | undefined;
        emailDescriptionKey?: string | undefined;
        actor?: {
            type?: string | undefined;
            displayName?: string | undefined;
            id?: string | undefined;
            avatarUrl?: string | undefined;
            url?: string | undefined;
        } | undefined;
        generator?: {
            type?: string | undefined;
            id?: string | undefined;
        } | undefined;
        cause?: {
            type?: string | undefined;
            id?: string | undefined;
        } | undefined;
        extraData?: Record<string, string> | undefined;
    } | undefined;
    transition?: {
        fields?: Record<string, any> | undefined;
        expand?: string | undefined;
        id?: string | undefined;
        name?: string | undefined;
        to?: {
            id?: string | undefined;
            name?: string | undefined;
        } | undefined;
        hasScreen?: boolean | undefined;
        isGlobal?: boolean | undefined;
        isInitial?: boolean | undefined;
        isAvailable?: boolean | undefined;
        isConditional?: boolean | undefined;
        looping?: boolean | undefined;
    } | undefined;
}, {
    issueIdOrKey: string;
    fields?: Record<string, any> | undefined;
    properties?: {
        key: string;
        value?: any;
    }[] | undefined;
    update?: Record<string, any> | undefined;
    historyMetadata?: {
        type?: string | undefined;
        description?: string | undefined;
        descriptionKey?: string | undefined;
        activityDescription?: string | undefined;
        activityDescriptionKey?: string | undefined;
        emailDescription?: string | undefined;
        emailDescriptionKey?: string | undefined;
        actor?: {
            type?: string | undefined;
            displayName?: string | undefined;
            id?: string | undefined;
            avatarUrl?: string | undefined;
            url?: string | undefined;
        } | undefined;
        generator?: {
            type?: string | undefined;
            id?: string | undefined;
        } | undefined;
        cause?: {
            type?: string | undefined;
            id?: string | undefined;
        } | undefined;
        extraData?: Record<string, string> | undefined;
    } | undefined;
    transition?: {
        fields?: Record<string, any> | undefined;
        expand?: string | undefined;
        id?: string | undefined;
        name?: string | undefined;
        to?: {
            id?: string | undefined;
            name?: string | undefined;
        } | undefined;
        hasScreen?: boolean | undefined;
        isGlobal?: boolean | undefined;
        isInitial?: boolean | undefined;
        isAvailable?: boolean | undefined;
        isConditional?: boolean | undefined;
        looping?: boolean | undefined;
    } | undefined;
}>;
export type UpdateJiraIssueRequest = z.infer<typeof UpdateJiraIssueSchema>;
/**
 * Updates an existing Jira issue
 *
 * This function provides a flexible interface to update any field on a Jira issue.
 * The function validates the structure but lets Jira handle field-specific validation.
 *
 * @param params - The issue update parameters
 * @param params.issueIdOrKey - The issue ID or key to update
 * @param params.fields - Object containing field names and their new values
 * @param params.historyMetadata - Additional history context for the change
 * @param params.properties - Array of properties to add/update
 * @param params.transition - Transition details (ignored - use separate endpoint)
 * @param params.update - Field operations for complex updates
 *
 * @returns Promise resolving to success/failure with message and optional data
 *
 * @example
 * ```typescript
 * await updateJiraIssue({
 *   issueIdOrKey: "PROJ-123",
 *   fields: {
 *     summary: "Updated title",
 *     assignee: { name: "john.doe" },
 *     labels: ["bug", "high-priority"]
 *   }
 * });
 * ```
 *
 * @example
 * ```typescript
 * // Using update operations for complex changes
 * await updateJiraIssue({
 *   issueIdOrKey: "PROJ-123",
 *   update: {
 *     labels: [{ add: "new-label" }, { remove: "old-label" }]
 *   }
 * });
 * ```
 */
export declare function updateJiraIssue(params: UpdateJiraIssueRequest): Promise<{
    success: boolean;
    message: string;
    data?: unknown;
}>;
