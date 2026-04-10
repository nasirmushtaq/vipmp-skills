import { fetch } from 'undici';
import { writeFileSync } from 'fs';
import { getUserAgent } from "universal-user-agent";
import { createGitHubError } from "./errors.js";
import { VERSION } from "./version.js";
import { config } from "./config.js";
import '../env.js';
import { chromium } from 'playwright';
async function parseResponseBody(response) {
    const contentType = response.headers.get("content-type");
    if (contentType?.includes("application/json")) {
        return response.json();
    }
    return response.text();
}
export function buildUrl(path, params) {
    // Ensure path doesn't start with a slash
    const cleanPath = path.replace(/^\//, '');
    const url = new URL(`${config.apiBaseUrl}/${cleanPath}`);
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
            url.searchParams.append(key, value.toString());
        }
    });
    return url.toString();
}
const USER_AGENT = `modelcontextprotocol/servers/corp-github/v${VERSION} ${getUserAgent()}`;
// Define the logging function with proper typing
const logToFile = (message) => {
    try {
        const timestamp = new Date().toISOString();
        const logMessage = `${timestamp}: ${message}\n`;
        writeFileSync(config.logFile, logMessage, { flag: 'a' });
        // Log path on first write
        if (!logToFile.hasLoggedPath) {
            console.error(`Writing logs to: ${config.logFile}`);
            logToFile.hasLoggedPath = true;
        }
    }
    catch (error) {
        // Fallback to console if file writing fails
        console.error(`Failed to write to log file: ${error}`);
        console.error(message);
    }
};
// Initialize the hasLoggedPath property
logToFile.hasLoggedPath = false;
export async function githubRequest(path, options = {}) {
    const headers = {
        "Accept": "application/vnd.github.v3+json",
        "Content-Type": "application/json",
        "User-Agent": USER_AGENT,
        ...options.headers,
    };
    // Try different authentication methods for corporate GitHub
    const token = process.env.GITHUB_PERSONAL_ACCESS_TOKEN;
    if (!token) {
        logToFile("GITHUB_PERSONAL_ACCESS_TOKEN environment variable is required");
        throw new Error("GITHUB_PERSONAL_ACCESS_TOKEN environment variable is required. Current value: " + token);
    }
    // Try one of these authentication methods:
    // Method 1: Basic auth with token as password
    // headers["Authorization"] = `Basic ${Buffer.from(`:${token}`).toString('base64')}`;
    // OR Method 2: Token in header (current method)
    headers["Authorization"] = `token ${token}`;
    // OR Method 3: Bearer token
    // headers["Authorization"] = `Bearer ${token}`;
    // Ensure we're using Adobe's corporate GitHub API URL
    const url = path.startsWith('http') ? path : buildUrl(path, {});
    logToFile(`Making request to: ${url}`);
    logToFile(`Headers: ${JSON.stringify(headers, null, 2)}`);
    logToFile(`Request body: ${JSON.stringify(options.body, null, 2)}`);
    const response = await fetch(url, {
        method: options.method || "GET",
        headers,
        body: options.body ? JSON.stringify(options.body) : undefined,
    });
    if (!response.ok) {
        logToFile(`GitHub API error: ${response.status} ${response.statusText}`);
        logToFile(`Response headers: ${JSON.stringify(Object.fromEntries(response.headers.entries()), null, 2)}`);
        const responseBody = await parseResponseBody(response);
        logToFile(`Response body: ${JSON.stringify(responseBody, null, 2)}`);
        throw createGitHubError(response.status, responseBody);
    }
    const responseBody = await parseResponseBody(response);
    return responseBody;
}
function getGitHubHeaders(additionalHeaders = {}) {
    const headers = {
        "Accept": "application/vnd.github.v3+json", // Keep v3 for REST, might need adjustment for GraphQL specific previews
        "Content-Type": "application/json",
        "User-Agent": USER_AGENT,
        ...additionalHeaders,
    };
    const token = process.env.GITHUB_PERSONAL_ACCESS_TOKEN;
    if (!token) {
        logToFile("GITHUB_PERSONAL_ACCESS_TOKEN environment variable is required");
        throw new Error("GITHUB_PERSONAL_ACCESS_TOKEN environment variable is required.");
    }
    headers["Authorization"] = `token ${token}`;
    return headers;
}
// New function for GraphQL requests
export async function githubGraphqlRequest(query, variables = {}) {
    // Assuming config.graphqlApiBaseUrl holds the GraphQL endpoint URL
    const graphqlUrl = config.graphqlApiBaseUrl;
    if (!graphqlUrl) {
        throw new Error("config.graphqlApiBaseUrl is not defined.");
    }
    const headers = getGitHubHeaders(); // Use the same auth logic
    const body = JSON.stringify({ query, variables });
    logToFile(`Making GraphQL request to: ${graphqlUrl}`);
    logToFile(`Headers: ${JSON.stringify(headers, null, 2)}`);
    logToFile(`GraphQL Query: ${query}`);
    logToFile(`GraphQL Variables: ${JSON.stringify(variables, null, 2)}`);
    const response = await fetch(graphqlUrl, {
        method: "POST",
        headers,
        body,
    });
    logToFile(`GraphQL Response status: ${response.status} ${response.statusText}`);
    const responseBody = await parseResponseBody(response);
    if (!response.ok) {
        if (process.env.NODE_ENV !== 'production') {
            const maskedHeaders = { ...headers, Authorization: headers.Authorization ? '***' : undefined };
            logToFile(`Headers: ${JSON.stringify(maskedHeaders, null, 2)}`);
            logToFile(`GraphQL Query: ${query}`);
            const maskedVariables = JSON.stringify(variables, (key, value) => key.toLowerCase().includes('token') ? '***' : value, 2);
            logToFile(`GraphQL Variables: ${maskedVariables}`);
        }
    }
    // Handle cases where response is OK but contains errors field
    if (typeof responseBody === 'object' && responseBody !== null && 'errors' in responseBody && Array.isArray(responseBody.errors) && responseBody.errors.length > 0) {
        logToFile(`GraphQL Errors (in 200 OK response): ${JSON.stringify(responseBody.errors, null, 2)}`);
        throw new Error(`GraphQL API Error: ${JSON.stringify(responseBody.errors)}`);
    }
    // Assuming the actual data is in responseBody.data
    if (typeof responseBody === 'object' && responseBody !== null && 'data' in responseBody) {
        logToFile(`GraphQL Response data: ${JSON.stringify(responseBody.data, null, 2)}`);
        return responseBody.data;
    }
    else {
        // This case might indicate an unexpected response structure
        logToFile(`Unexpected GraphQL response structure: ${JSON.stringify(responseBody, null, 2)}`);
        throw new Error('Unexpected GraphQL response structure');
    }
}
// Fetch Prow log from a given URL
export async function fetchProwLog(url) {
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForSelector('iframe[data-lens-name="buildlog"]');
    const frameHandle = await page.$('iframe[data-lens-name="buildlog"]');
    if (!frameHandle) {
        await browser.close();
        throw new Error('Build log iframe not found.');
    }
    const frame = await frameHandle.contentFrame();
    if (!frame) {
        await browser.close();
        throw new Error('Build log iframe contentFrame not found.');
    }
    const showAllBtn = await frame.waitForSelector('button.show-all-button', { timeout: 5000 }).catch(() => null);
    if (showAllBtn) {
        await showAllBtn.hover();
        await showAllBtn.focus();
        await showAllBtn.click({ force: true });
        await frame.waitForTimeout(2000); // arbitrarily set wait value
    }
    let maxIterations = 20;
    let iteration = 0;
    while (iteration < maxIterations) {
        const skippedButtons = await frame.$$('.loglines .linetext button');
        if (skippedButtons.length === 0)
            break;
        let clicked = false;
        for (const btn of skippedButtons) {
            const text = await btn.innerText();
            if (text && text.match(/skipped lines/)) {
                await btn.hover();
                await btn.focus();
                await btn.click({ force: true });
                const beforeCount = await frame.evaluate(() => document.querySelectorAll('.loglines .linetext').length);
                // Wait for log line count to increase
                await frame.waitForFunction((oldCount) => document.querySelectorAll('.loglines .linetext').length > oldCount, beforeCount, { timeout: 5000 }).catch(() => { });
                clicked = true;
                break;
            }
        }
        if (!clicked)
            break;
        iteration++;
    }
    await frame.waitForSelector('.loglines', { timeout: 10000 });
    const log = await frame.evaluate(() => {
        const lines = Array.from(document.querySelectorAll('.loglines .linetext'));
        return lines.map(line => line.textContent || '').join('\n');
    });
    await browser.close();
    return log;
}
