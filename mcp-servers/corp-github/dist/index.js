#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema, } from "@modelcontextprotocol/sdk/types.js";
import { z } from 'zod';
import { zodToJsonSchema } from 'zod-to-json-schema';
import * as repository from './operations/repository.js';
import * as files from './operations/files.js';
import * as issues from './operations/issues.js';
import * as pulls from './operations/pulls.js';
import * as branches from './operations/branches.js';
import * as search from './operations/search.js';
import * as commits from './operations/commits.js';
import { GitHubValidationError, GitHubResourceNotFoundError, GitHubAuthenticationError, GitHubPermissionError, GitHubRateLimitError, GitHubConflictError, isGitHubError, } from './common/errors.js';
import { VERSION } from "./common/version.js";
import { fetchProwLog } from './common/utils.js';
import { GetProwJobLogSchema } from './common/types.js';
const server = new Server({
    name: "corp-github-mcp-server",
    version: VERSION,
}, {
    capabilities: {
        tools: {},
    },
});
function formatGitHubError(error) {
    let message = `GitHub API Error: ${error.message}`;
    if (error instanceof GitHubValidationError) {
        message = `Validation Error: ${error.message}`;
        if (error.response) {
            message += `\nDetails: ${JSON.stringify(error.response)}`;
        }
    }
    else if (error instanceof GitHubResourceNotFoundError) {
        message = `Not Found: ${error.message}`;
    }
    else if (error instanceof GitHubAuthenticationError) {
        message = `Authentication Failed: ${error.message}`;
    }
    else if (error instanceof GitHubPermissionError) {
        message = `Permission Denied: ${error.message}`;
    }
    else if (error instanceof GitHubRateLimitError) {
        message = `Rate Limit Exceeded: ${error.message}\nResets at: ${error.resetAt.toISOString()}`;
    }
    else if (error instanceof GitHubConflictError) {
        message = `Conflict: ${error.message}`;
    }
    return message;
}
server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
        tools: [
            {
                name: "create_or_update_file",
                description: "Create or update a single file in a corporate GitHub repository",
                inputSchema: zodToJsonSchema(files.CreateOrUpdateFileSchema),
            },
            {
                name: "search_repositories",
                description: "Search for corporate GitHub repositories",
                inputSchema: zodToJsonSchema(repository.SearchRepositoriesSchema),
            },
            {
                name: "create_repository",
                description: "Create a new corporate GitHub repository in your account",
                inputSchema: zodToJsonSchema(repository.CreateRepositoryOptionsSchema),
            },
            {
                name: "add_topics",
                description: "Add topics to a corporate GitHub repository",
                inputSchema: zodToJsonSchema(repository.AddRepositoryTopicsSchema),
            },
            {
                name: "add_collaborator",
                description: "Add a collaborator to a corporate GitHub repository",
                inputSchema: zodToJsonSchema(repository.AddRepositoryCollaboratorSchema),
            },
            {
                name: "get_latest_release_version",
                description: "Get the latest release version of a corporate GitHub repository",
                inputSchema: zodToJsonSchema(repository.GetLatestReleaseVersionSchema),
            },
            {
                name: "get_file_contents",
                description: "Get the contents of a file or directory from a corporate GitHub repository",
                inputSchema: zodToJsonSchema(files.GetFileContentsSchema),
            },
            {
                name: "push_files",
                description: "Push multiple files to a corporate GitHub repository in a single commit",
                inputSchema: zodToJsonSchema(files.PushFilesSchema),
            },
            {
                name: "push_empty_commit",
                description: "Push an empty commit to a corporate GitHub repository",
                inputSchema: zodToJsonSchema(files.PushEmptyCommitSchema),
            },
            {
                name: "create_issue",
                description: "Create a new issue in a corporate GitHub repository",
                inputSchema: zodToJsonSchema(issues.CreateIssueSchema),
            },
            {
                name: "create_pull_request",
                description: "Create a new pull request in a corporate GitHub repository",
                inputSchema: zodToJsonSchema(pulls.CreatePullRequestSchema),
            },
            {
                name: "fork_repository",
                description: "Fork a corporate GitHub repository to your account or specified organization",
                inputSchema: zodToJsonSchema(repository.ForkRepositorySchema),
            },
            {
                name: "create_branch",
                description: "Create a new branch in a corporate GitHub repository",
                inputSchema: zodToJsonSchema(branches.CreateBranchSchema),
            },
            {
                name: "list_commits",
                description: "Get list of commits of a branch in a corporate GitHub repository",
                inputSchema: zodToJsonSchema(commits.ListCommitsSchema)
            },
            {
                name: "list_issues",
                description: "List issues in a corporate GitHub repository with filtering options",
                inputSchema: zodToJsonSchema(issues.ListIssuesOptionsSchema)
            },
            {
                name: "update_issue",
                description: "Update an existing issue in a corporate GitHub repository",
                inputSchema: zodToJsonSchema(issues.UpdateIssueOptionsSchema)
            },
            {
                name: "add_issue_comment",
                description: "Add a comment to an existing issue",
                inputSchema: zodToJsonSchema(issues.IssueCommentSchema)
            },
            {
                name: "search_code",
                description: "Search for code across corporate GitHub repositories",
                inputSchema: zodToJsonSchema(search.SearchCodeSchema),
            },
            {
                name: "search_issues",
                description: "Search for issues and pull requests across corporate GitHub repositories",
                inputSchema: zodToJsonSchema(search.SearchIssuesSchema),
            },
            {
                name: "search_users",
                description: "Search for users on corporate GitHub",
                inputSchema: zodToJsonSchema(search.SearchUsersSchema),
            },
            {
                name: "get_issue",
                description: "Get details of a specific issue in a corporate GitHub repository.",
                inputSchema: zodToJsonSchema(issues.GetIssueSchema)
            },
            {
                name: "list_pull_requests",
                description: "List all pull requests in a corporate GitHub repository",
                inputSchema: zodToJsonSchema(pulls.ListPullRequestsSchema)
            },
            {
                name: "get_pull_request_reviews",
                description: "Get all reviews for a specific pull request in a corporate GitHub repository",
                inputSchema: zodToJsonSchema(pulls.GetPullRequestReviewsSchema)
            },
            {
                name: "get_pull_request",
                description: "Get a list of pull requests in a corporate GitHub repository",
                inputSchema: zodToJsonSchema(pulls.GetPullRequestSchema),
            },
            {
                name: "get_pull_request_files",
                description: "Get the list of files in a specific pull request in a corporate GitHub repository",
                inputSchema: zodToJsonSchema(pulls.GetPullRequestFilesSchema),
            },
            {
                name: "get_pull_request_comments",
                description: "Get all comments for a specific pull request in a corporate GitHub repository",
                inputSchema: zodToJsonSchema(pulls.GetPullRequestCommentsSchema)
            },
            {
                name: "create_pull_request_review",
                description: "Create a review on a specific pull request in a corporate GitHub repository",
                inputSchema: zodToJsonSchema(pulls.CreatePullRequestReviewSchema)
            },
            {
                name: "add_pull_request_comment",
                description: "Add a comment to a specific pull request in a corporate GitHub repository",
                inputSchema: zodToJsonSchema(pulls.CreatePullRequestCommentSchema)
            },
            {
                name: "get_failed_jobs_for_pull_request",
                description: "Get all failed Prow jobs for a pull request using GitHub Checks and Statuses APIs.",
                inputSchema: zodToJsonSchema(pulls.GetFailedProwJobsForPullRequestSchema),
            },
            {
                name: "get_prow_job_log",
                description: "Fetch the build log from a Prow job log URL (details_url from failed jobs).",
                inputSchema: zodToJsonSchema(GetProwJobLogSchema),
            },
        ],
    };
});
server.setRequestHandler(CallToolRequestSchema, async (request) => {
    try {
        if (!request.params.arguments) {
            throw new Error("Arguments are required");
        }
        switch (request.params.name) {
            case "search_repositories": {
                const args = repository.SearchRepositoriesSchema.parse(request.params.arguments);
                const results = await repository.searchRepositories(args.query, args.page, args.perPage);
                return {
                    content: [{ type: "text", text: JSON.stringify(results, null, 2) }],
                };
            }
            case "fork_repository": {
                const args = repository.ForkRepositorySchema.parse(request.params.arguments);
                const fork = await repository.forkRepository(args.owner, args.repo, args.organization);
                return {
                    content: [{ type: "text", text: JSON.stringify(fork, null, 2) }],
                };
            }
            case "create_branch": {
                const args = branches.CreateBranchSchema.parse(request.params.arguments);
                const branch = await branches.createBranchFromRef(args.owner, args.repo, args.branch, args.from_branch);
                return {
                    content: [{ type: "text", text: JSON.stringify(branch, null, 2) }],
                };
            }
            case "search_issues": {
                const args = search.SearchIssuesSchema.parse(request.params.arguments);
                const results = await search.searchIssues(args);
                return {
                    content: [{ type: "text", text: JSON.stringify(results, null, 2) }],
                };
            }
            case "create_or_update_file": {
                const args = files.CreateOrUpdateFileSchema.parse(request.params.arguments);
                const result = await files.createOrUpdateFile(args.owner, args.repo, args.path, args.content, args.message, args.branch, args.sha);
                return {
                    content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
                };
            }
            case "create_repository": {
                const args = repository.CreateRepositoryOptionsSchema.parse(request.params.arguments);
                const result = await repository.createRepository(args);
                return {
                    content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
                };
            }
            case "add_topics": {
                const args = repository.AddRepositoryTopicsSchema.parse(request.params.arguments);
                const result = await repository.addTopics(args);
                return {
                    content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
                };
            }
            case "add_collaborator": {
                const args = repository.AddRepositoryCollaboratorSchema.parse(request.params.arguments);
                const result = await repository.addCollaborator(args);
                return {
                    content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
                };
            }
            case "get_latest_release_version": {
                const args = repository.GetLatestReleaseVersionSchema.parse(request.params.arguments);
                const result = await repository.getLatestReleaseVersion(args.owner, args.repo);
                return {
                    content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
                };
            }
            case "get_file_contents": {
                const args = files.GetFileContentsSchema.parse(request.params.arguments);
                const result = await files.getFileContents(args.owner, args.repo, args.path, args.branch);
                return {
                    content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
                };
            }
            case "push_files": {
                const args = files.PushFilesSchema.parse(request.params.arguments);
                const result = await files.pushFiles(args.owner, args.repo, args.branch, args.files, args.message);
                return {
                    content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
                };
            }
            case "push_empty_commit": {
                const args = files.PushEmptyCommitSchema.parse(request.params.arguments);
                const result = await files.pushEmptyCommit(args.owner, args.repo, args.branch, args.message);
                return {
                    content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
                };
            }
            case "create_issue": {
                const args = issues.CreateIssueSchema.parse(request.params.arguments);
                const { owner, repo, ...options } = args;
                const result = await issues.createIssue(owner, repo, options);
                return {
                    content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
                };
            }
            case "create_pull_request": {
                const args = pulls.CreatePullRequestSchema.parse(request.params.arguments);
                const result = await pulls.createPullRequest(args);
                return {
                    content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
                };
            }
            case "list_commits": {
                const args = commits.ListCommitsSchema.parse(request.params.arguments);
                const result = await commits.listCommits(args.owner, args.repo, args.page, args.perPage, args.sha);
                return {
                    content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
                };
            }
            case "list_issues": {
                const args = issues.ListIssuesOptionsSchema.parse(request.params.arguments);
                const { owner, repo, ...options } = args;
                const result = await issues.listIssues(owner, repo, options);
                return {
                    content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
                };
            }
            case "update_issue": {
                const args = issues.UpdateIssueOptionsSchema.parse(request.params.arguments);
                const { owner, repo, issue_number, ...options } = args;
                const result = await issues.updateIssue(owner, repo, issue_number, options);
                return {
                    content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
                };
            }
            case "add_issue_comment": {
                const args = issues.IssueCommentSchema.parse(request.params.arguments);
                const result = await issues.addIssueComment(args.owner, args.repo, args.issue_number, args.body);
                return {
                    content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
                };
            }
            case "search_code": {
                const args = search.SearchCodeSchema.parse(request.params.arguments);
                const result = await search.searchCode(args);
                return {
                    content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
                };
            }
            case "search_users": {
                const args = search.SearchUsersSchema.parse(request.params.arguments);
                const result = await search.searchUsers(args);
                return {
                    content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
                };
            }
            case "get_issue": {
                const args = issues.GetIssueSchema.parse(request.params.arguments);
                const result = await issues.getIssue(args.owner, args.repo, args.issue_number);
                return {
                    content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
                };
            }
            case "list_pull_requests": {
                const args = pulls.ListPullRequestsSchema.parse(request.params.arguments);
                const result = await pulls.listPullRequests(args.owner, args.repo, args);
                return {
                    content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
                };
            }
            case "get_pull_request_reviews": {
                const args = pulls.GetPullRequestReviewsSchema.parse(request.params.arguments);
                const result = await pulls.getPullRequestReviews(args.owner, args.repo, args.pull_number);
                return {
                    content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
                };
            }
            case "get_pull_request": {
                const args = pulls.GetPullRequestSchema.parse(request.params.arguments);
                const result = await pulls.getPullRequest(args.owner, args.repo, args.pull_number);
                return {
                    content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
                };
            }
            case "get_pull_request_files": {
                const args = pulls.GetPullRequestFilesSchema.parse(request.params.arguments);
                const result = await pulls.getPullRequestFiles(args.owner, args.repo, args.pull_number);
                return {
                    content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
                };
            }
            case "get_pull_request_comments": {
                const args = pulls.GetPullRequestCommentsSchema.parse(request.params.arguments);
                const result = await pulls.getPullRequestComments(args.owner, args.repo, args.pull_number);
                return {
                    content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
                };
            }
            case "create_pull_request_review": {
                const args = pulls.CreatePullRequestReviewSchema.parse(request.params.arguments);
                const result = await pulls.createPullRequestReview(args.owner, args.repo, args.pull_number, {
                    body: args.body,
                    event: args.event,
                    comments: args.comments,
                    commit_id: args.commit_id
                });
                return {
                    content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
                };
            }
            case "add_pull_request_comment": {
                const args = pulls.CreatePullRequestCommentSchema.parse(request.params.arguments);
                const result = await pulls.addPullRequestComment(args.owner, args.repo, args.pull_number, {
                    body: args.body,
                    commit_id: args.commit_id,
                    path: args.path,
                    side: args.side,
                    line: args.line,
                    start_line: args.start_line,
                    start_side: args.start_side,
                    in_reply_to: args.in_reply_to,
                    subject_type: args.subject_type,
                });
                return {
                    content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
                };
            }
            case "get_failed_jobs_for_pull_request": {
                const args = pulls.GetFailedProwJobsForPullRequestSchema.parse(request.params.arguments);
                const result = await pulls.getFailedProwJobsForPullRequest(args.owner, args.repo, args.pull_number);
                return {
                    content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
                };
            }
            case "get_prow_job_log": {
                const args = GetProwJobLogSchema.parse(request.params.arguments);
                const log = await fetchProwLog(args.url);
                return {
                    content: [{ type: "text", text: log }],
                };
            }
            // Add all other tool handlers from the public server...
            default:
                throw new Error(`Unknown tool: ${request.params.name}`);
        }
    }
    catch (error) {
        if (error instanceof z.ZodError) {
            throw new Error(`Invalid input: ${JSON.stringify(error.errors)}`);
        }
        if (isGitHubError(error)) {
            throw new Error(formatGitHubError(error));
        }
        throw error;
    }
});
async function runServer() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("Corporate GitHub MCP Server running on stdio");
}
runServer().catch((error) => {
    console.error("Fatal error in main():", error);
    process.exit(1);
});
