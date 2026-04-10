import { z } from "zod";
import { jiraRequest } from "../common/utils.js";
import { logToFile } from "../common/utils.js";
import { formatSuccessResponse, formatExceptionResponse } from "../common/response_handling.js";
export const GetProjectComponentsSchema = z.object({
    projectIdOrKey: z.string().describe("The project ID or project key (e.g., 'ASSETS' or '12345')")
});
export async function getProjectComponents(params) {
    const { projectIdOrKey } = params;
    try {
        // Use the Jira REST API endpoint to get project components
        const rawComponents = await jiraRequest(`project/${projectIdOrKey}/components`, {
            headers: {
                "Accept": "application/json"
            }
        });
        // Filter out archived components and transform the data
        const filteredAndTransformedComponents = [];
        if (Array.isArray(rawComponents)) {
            rawComponents.forEach(component => {
                // Only include non-archived components
                if (component.archived === false) {
                    filteredAndTransformedComponents.push({
                        component_id: component.id,
                        component_name: component.name,
                        ownership: component.lead?.name || 'unassigned'
                    });
                }
            });
        }
        logToFile('getProjectComponents: ' + JSON.stringify(filteredAndTransformedComponents)); // TODO: remove this
        return formatSuccessResponse(`Retrieved ${filteredAndTransformedComponents.length} components for project ${projectIdOrKey}`, {
            projectIdOrKey,
            components: filteredAndTransformedComponents,
            count: filteredAndTransformedComponents.length
        });
    }
    catch (error) {
        return formatExceptionResponse(error, "retrieving project components");
    }
}
