import { z } from "zod";
import { githubRequest, buildUrl } from "../common/utils.js";
import { GitHubRepositorySchema, GitHubSearchResponseSchema } from "../common/types.js";
// Schema definitions
export const CreateRepositoryOptionsSchema = z.object({
    name: z.string().describe("Repository name"),
    description: z.string().optional().describe("Repository description"),
    private: z.boolean().optional().describe("Whether the repository should be private"),
    autoInit: z.boolean().optional().describe("Initialize with README.md"),
    organization: z.string().optional().describe("Organization to create the repository in (defaults to user account)"),
});
export const SearchRepositoriesSchema = z.object({
    query: z.string().describe("Search query (see GitHub search syntax)"),
    page: z.number().optional().describe("Page number for pagination (default: 1)"),
    perPage: z.number().optional().describe("Number of results per page (default: 30, max: 100)"),
});
export const ForkRepositorySchema = z.object({
    owner: z.string().describe("Repository owner (username or organization)"),
    repo: z.string().describe("Repository name"),
    organization: z.string().optional().describe("Optional: organization to fork to (defaults to your personal account)"),
});
export const AddRepositoryCollaboratorSchema = z.object({
    owner: z.string().describe("Repository owner (username or organization)"),
    repo: z.string().describe("Repository name"),
    username: z.string().describe("Username of the collaborator to add"),
    permission: z.enum(['pull', 'push', 'admin', 'maintain', 'triage']).optional().describe("Permission level for the collaborator (default: 'push')"),
});
export const AddRepositoryTopicsSchema = z.object({
    owner: z.string().describe("Repository owner (username or organization)"),
    repo: z.string().describe("Repository name"),
    topics: z.array(z.string()).describe("Topics to add to the repository"),
});
export const GetLatestReleaseVersionSchema = z.object({
    owner: z.string().describe("Repository owner (username or organization)"),
    repo: z.string().describe("Repository name"),
});
// Function implementations
export async function createRepository(options) {
    const { organization, ...repoOptions } = options;
    const endpoint = organization ? `orgs/${organization}/repos` : 'user/repos';
    const response = await githubRequest(buildUrl(endpoint, {}), {
        method: "POST",
        body: repoOptions,
    });
    return GitHubRepositorySchema.parse(response);
}
export async function searchRepositories(query, page = 1, perPage = 30) {
    const params = {
        q: query,
        page: page,
        per_page: perPage
    };
    const response = await githubRequest(buildUrl("search/repositories", params));
    return GitHubSearchResponseSchema.parse(response);
}
export async function forkRepository(owner, repo, organization) {
    const params = organization ? { organization } : {};
    const response = await githubRequest(buildUrl(`repos/${owner}/${repo}/forks`, params), { method: "POST" });
    return GitHubRepositorySchema.extend({
        parent: GitHubRepositorySchema,
        source: GitHubRepositorySchema,
    }).parse(response);
}
export async function addCollaborator(options) {
    const { owner, repo, username, permission } = options;
    const endpoint = `repos/${owner}/${repo}/collaborators/${username}`;
    const response = await githubRequest(buildUrl(endpoint, {}), {
        method: "PUT",
        body: permission ? { permission } : undefined,
    });
    // GitHub returns 204 No Content on success
    if (response.status === 204) {
        return true;
    }
    return false;
}
// Add topics to a repository
export async function addTopics(options) {
    const { owner, repo, topics } = options;
    const endpoint = `repos/${owner}/${repo}/topics`;
    const response = await githubRequest(buildUrl(endpoint, {}), {
        method: "PUT",
        headers: {
            "Accept": "application/vnd.github.mercy-preview+json"
        },
        body: {
            names: Array.isArray(topics) ? topics : [topics]
        },
    });
    return response;
}
export async function getLatestReleaseVersion(owner, repo) {
    const endpoint = `repos/${owner}/${repo}/releases/latest`;
    const response = await githubRequest(buildUrl(endpoint, {}), {
        method: "GET"
    });
    return response;
}
