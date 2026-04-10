import { z } from "zod";
import { jiraRequest } from "../common/utils.js";
import { formatSuccessResponse, formatFailureResponse } from "../common/response_handling.js";
/**
 * Schema for HistoryMetadata - Additional issue history details
 * Used to provide additional context about the change being made
 */
const HistoryMetadataSchema = z.object({
    type: z.string().optional().describe("The type of history metadata"),
    description: z.string().optional().describe("Description of the change"),
    descriptionKey: z.string().optional().describe("Key for description localization"),
    activityDescription: z.string().optional().describe("Activity description"),
    activityDescriptionKey: z.string().optional().describe("Key for activity description localization"),
    emailDescription: z.string().optional().describe("Email description"),
    emailDescriptionKey: z.string().optional().describe("Key for email description localization"),
    actor: z.object({
        id: z.string().optional().describe("Actor's unique identifier"),
        displayName: z.string().optional().describe("Actor's display name"),
        type: z.string().optional().describe("Actor's type (e.g., 'user')"),
        avatarUrl: z.string().optional().describe("URL to actor's avatar"),
        url: z.string().optional().describe("URL to actor's profile"),
    }).optional().describe("Actor who performed the change"),
    generator: z.object({
        id: z.string().optional().describe("Generator's unique identifier"),
        type: z.string().optional().describe("Generator's type"),
    }).optional().describe("Generator of the change"),
    cause: z.object({
        id: z.string().optional().describe("Cause's unique identifier"),
        type: z.string().optional().describe("Cause's type"),
    }).optional().describe("Cause of the change"),
    extraData: z.record(z.string(), z.string()).optional().describe("Additional metadata as key-value pairs"),
}).optional();
/**
 * Schema for EntityProperty - Issue properties to be added or updated
 * Properties are custom key-value pairs that can be attached to issues
 */
const EntityPropertySchema = z.object({
    key: z.string().describe("The property key (unique identifier)"),
    value: z.any().optional().describe("The property value (can be any JSON-serializable type)"),
});
/**
 * Schema for IssueTransition - Details of a transition
 * Note: Issue transitions are not supported in the edit endpoint and are ignored
 * Use the separate transition endpoint for status changes
 */
const IssueTransitionSchema = z.object({
    id: z.string().optional().describe("Transition ID"),
    name: z.string().optional().describe("Transition name"),
    to: z.object({
        id: z.string().optional().describe("Target status ID"),
        name: z.string().optional().describe("Target status name"),
    }).optional().describe("Target status information"),
    fields: z.record(z.string(), z.any()).optional().describe("Fields that can be updated during transition"),
    expand: z.string().optional().describe("Expand parameter for additional data"),
    isAvailable: z.boolean().optional().describe("Whether the transition is available"),
    isConditional: z.boolean().optional().describe("Whether the transition is conditional"),
    isGlobal: z.boolean().optional().describe("Whether the transition is global"),
    isInitial: z.boolean().optional().describe("Whether the transition is initial"),
    looping: z.boolean().optional().describe("Whether the transition is looping"),
    hasScreen: z.boolean().optional().describe("Whether the transition has a screen"),
}).optional();
/**
 * Schema for updating a Jira issue
 * Based on the Jira REST API Edit Issue endpoint documentation
 *
 * @see https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-issues/#api-rest-api-3-issue-issueidorkey-put
 */
export const UpdateJiraIssueSchema = z.object({
    issueIdOrKey: z.string().describe("The issue ID or key to update (e.g., 'PROJ-123' or '10001')"),
    fields: z.record(z.string(), z.any()).optional().describe("Issue screen fields to update - flexible object containing field names as keys and their new values. Use Get edit issue metadata API to determine available fields. Example: { 'summary': 'New title', 'assignee': { 'name': 'john.doe' } }"),
    historyMetadata: HistoryMetadataSchema.describe("Additional issue history details - provides context about the change being made"),
    properties: z.array(EntityPropertySchema).optional().describe("Issue properties to add or update - array of key-value pairs for custom properties. Example: [{ 'key': 'custom.property', 'value': 'some value' }]"),
    transition: IssueTransitionSchema.describe("Transition details. Use the separate transition endpoint for status changes. Included for API completeness but will be ignored"),
    update: z.record(z.string(), z.any()).optional().describe("Field operations to perform - map of field names to operations (add, set, remove, etc.). More complex than fields - use when multiple operations needed. Example: { 'labels': [{ 'add': 'new-label' }] }"),
});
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
export async function updateJiraIssue(params) {
    try {
        // Make the API call - let Jira handle validation
        const result = await jiraRequest(`issue/${params.issueIdOrKey}`, {
            method: "PUT",
            body: params
        });
        return formatSuccessResponse(`Successfully updated issue ${params.issueIdOrKey}`, result);
    }
    catch (error) {
        // Enhanced error handling with detailed field information
        let errorMessage = 'Unknown error occurred';
        let additionalInfo = [];
        if (error instanceof Error) {
            errorMessage = error.message;
            // Try to extract structured error information from Jira API response
            if (error.name === 'JiraValidationError' || error.name === 'JiraError') {
                const jiraError = error;
                if (jiraError.response) {
                    const response = jiraError.response;
                    // Extract field-specific errors
                    if (response.errors && typeof response.errors === 'object') {
                        const fieldErrors = Object.entries(response.errors)
                            .map(([field, msg]) => `• ${field}: ${msg}`);
                        additionalInfo.push(`Field Errors:\n${fieldErrors.join('\n')}`);
                    }
                    // Extract general error messages
                    if (response.errorMessages && Array.isArray(response.errorMessages)) {
                        additionalInfo.push(`Additional Details:\n${response.errorMessages.map((msg) => `• ${msg}`).join('\n')}`);
                    }
                }
            }
        }
        // Add general guidance for field validation errors
        if (errorMessage.toLowerCase().includes('required') ||
            errorMessage.toLowerCase().includes('mandatory') ||
            errorMessage.toLowerCase().includes('field')) {
            additionalInfo.push(`Use the Get edit issue metadata API to find all available fields for this issue.`);
        }
        // Build comprehensive error message
        let fullErrorMessage = errorMessage;
        if (additionalInfo.length > 0) {
            fullErrorMessage += '\n\n' + additionalInfo.join('\n\n');
        }
        return formatFailureResponse(fullErrorMessage, { error });
    }
}
