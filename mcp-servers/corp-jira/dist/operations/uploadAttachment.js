import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';
import FormData from 'form-data';
import { z } from 'zod';
export const UploadAttachmentSchema = z.object({
    issueIdOrKey: z.string().min(1, 'JIRA issue key or ID is required'),
    filePath: z.string().min(1, 'Absolute file path is required'),
});
/**
 * Uploads an attachment to a JIRA issue.
 * @param issueIdOrKey - The JIRA issue ID or key.
 * @param filePath - Absolute path to the file to upload.
 * @param jiraConfig - JIRA config: { baseUrl, auth } (auth is Basic or Bearer token)
 * @returns The JIRA API response.
 */
export async function uploadAttachment(issueIdOrKey, filePath, jiraConfig) {
    if (!path.isAbsolute(filePath)) {
        throw new Error('File path must be absolute.');
    }
    if (!fs.existsSync(filePath)) {
        throw new Error(`File does not exist: ${filePath}`);
    }
    const url = `${jiraConfig.baseUrl}/issue/${issueIdOrKey}/attachments`;
    const form = new FormData();
    form.append('file', fs.createReadStream(filePath));
    const headers = {
        ...form.getHeaders(),
        'X-Atlassian-Token': 'no-check',
        'Authorization': jiraConfig.auth,
    };
    try {
        const response = await axios.post(url, form, { headers });
        return response.data;
    }
    catch (error) {
        if (error.response) {
            throw new Error(`JIRA API error: ${error.response.status} ${error.response.statusText} - ${JSON.stringify(error.response.data)}`);
        }
        throw error;
    }
}
