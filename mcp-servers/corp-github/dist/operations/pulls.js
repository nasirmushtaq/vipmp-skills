import { z } from "zod";
import { githubRequest, buildUrl, githubGraphqlRequest } from "../common/utils.js";
import { GitHubPullRequestSchema, GitHubIssueAssigneeSchema } from "../common/types.js";
import { GET_PULL_REQUEST_COMMENT_RESOLUTION } from "../common/graphql/queries.js";
// Schema definitions
export const PullRequestFileSchema = z.object({
    sha: z.string(),
    filename: z.string(),
    status: z.enum(['added', 'removed', 'modified', 'renamed', 'copied', 'changed', 'unchanged']),
    additions: z.number(),
    deletions: z.number(),
    changes: z.number(),
    blob_url: z.string(),
    raw_url: z.string(),
    contents_url: z.string(),
    patch: z.string().optional()
});
export const StatusCheckSchema = z.object({
    url: z.string(),
    state: z.enum(['error', 'failure', 'pending', 'success']),
    description: z.string().nullable(),
    target_url: z.string().nullable(),
    context: z.string(),
    created_at: z.string(),
    updated_at: z.string()
});
export const CombinedStatusSchema = z.object({
    state: z.enum(['error', 'failure', 'pending', 'success']),
    statuses: z.array(StatusCheckSchema),
    sha: z.string(),
    total_count: z.number()
});
export const PullRequestCommentSchema = z.object({
    url: z.string(),
    id: z.number(), // This is the REST API ID, corresponds to databaseId in GraphQL
    node_id: z.string(),
    pull_request_review_id: z.number().nullable(),
    diff_hunk: z.string(),
    path: z.string().nullable(),
    position: z.number().nullable(),
    original_position: z.number().nullable(),
    commit_id: z.string(),
    original_commit_id: z.string(),
    user: GitHubIssueAssigneeSchema, // Keep using the REST API user schema here
    body: z.string(),
    created_at: z.string(),
    updated_at: z.string(),
    html_url: z.string(),
    pull_request_url: z.string(),
    author_association: z.string(),
    _links: z.object({
        self: z.object({ href: z.string() }),
        html: z.object({ href: z.string() }),
        pull_request: z.object({ href: z.string() })
    }),
    isResolved: z.boolean().optional().describe("Indicates if the comment thread is resolved. Fetched separately via GraphQL."),
});
export const PullRequestReviewSchema = z.object({
    id: z.number(),
    node_id: z.string(),
    user: GitHubIssueAssigneeSchema,
    body: z.string().nullable(),
    state: z.enum(['APPROVED', 'CHANGES_REQUESTED', 'COMMENTED', 'DISMISSED', 'PENDING']),
    html_url: z.string(),
    pull_request_url: z.string(),
    commit_id: z.string(),
    submitted_at: z.string().nullable(),
    author_association: z.string()
});
// Input schemas
export const CreatePullRequestSchema = z.object({
    owner: z.string().describe("Repository owner (username or organization)"),
    repo: z.string().describe("Repository name"),
    title: z.string().describe("Pull request title"),
    body: z.string().optional().describe("Pull request body/description"),
    head: z.string().describe("The name of the branch where your changes are implemented"),
    base: z.string().describe("The name of the branch you want the changes pulled into"),
    draft: z.boolean().optional().describe("Whether to create the pull request as a draft"),
    maintainer_can_modify: z.boolean().optional().describe("Whether maintainers can modify the pull request")
});
export const GetPullRequestSchema = z.object({
    owner: z.string().describe("Repository owner (username or organization)"),
    repo: z.string().describe("Repository name"),
    pull_number: z.number().describe("Pull request number")
});
export const ListPullRequestsSchema = z.object({
    owner: z.string().describe("Repository owner (username or organization)"),
    repo: z.string().describe("Repository name"),
    state: z.enum(['open', 'closed', 'all']).optional().describe("State of the pull requests to return"),
    head: z.string().optional().describe("Filter by head user or head organization and branch name"),
    base: z.string().optional().describe("Filter by base branch name"),
    sort: z.enum(['created', 'updated', 'popularity', 'long-running']).optional().describe("What to sort results by"),
    direction: z.enum(['asc', 'desc']).optional().describe("The direction of the sort"),
    per_page: z.number().optional().describe("Results per page (max 100)"),
    page: z.number().optional().describe("Page number of the results")
});
export const CreatePullRequestReviewSchema = z.object({
    owner: z.string().describe("Repository owner (username or organization)"),
    repo: z.string().describe("Repository name"),
    pull_number: z.number().describe("Pull request number"),
    commit_id: z.string().optional().describe("The SHA of the commit that needs a review"),
    body: z.string().describe("The body text of the review"),
    event: z.enum(['APPROVE', 'REQUEST_CHANGES', 'COMMENT']).describe("The review action to perform"),
    comments: z.array(z.object({
        path: z.string().describe("The relative path to the file being commented on"),
        position: z.number().describe("The position in the diff where you want to add a review comment"),
        body: z.string().describe("Text of the review comment")
    })).optional().describe("Comments to post as part of the review")
});
export const CreatePullRequestCommentSchema = z.object({
    owner: z.string().describe("Repository owner (username or organization)"),
    repo: z.string().describe("Repository name"),
    pull_number: z.number().describe("Pull request number"),
    body: z.string().describe("The text of the review comment"),
    commit_id: z.string().describe("The SHA of the commit needing a comment"),
    path: z.string().describe("The relative path to the file that necessitates a comment"),
    side: z.enum(['LEFT', 'RIGHT']).optional().describe("In a split diff view, the side of the diff that the pull request's changes appear on"),
    line: z.number().optional().describe("The line of the blob in the pull request diff that the comment applies to"),
    start_line: z.number().optional().describe("The first line in the pull request diff for multi-line comments"),
    start_side: z.enum(['LEFT', 'RIGHT']).optional().describe("The starting side of the diff for multi-line comments"),
    in_reply_to: z.number().optional().describe("The ID of the review comment to reply to"),
    subject_type: z.enum(['line', 'file']).optional().describe("The level at which the comment is targeted")
}).refine((data) => {
    // If in_reply_to is provided, only body is required
    if (data.in_reply_to !== undefined) {
        return true;
    }
    // If subject_type is 'file', line is not required
    if (data.subject_type === 'file') {
        return true;
    }
    // Otherwise, line is required
    return data.line !== undefined;
}, {
    message: "Either 'in_reply_to' must be provided, subject_type must be 'file', or 'line' must be specified"
}).refine((data) => {
    // If start_line is provided, start_side must also be provided (for multi-line comments)
    if (data.start_line !== undefined) {
        return data.start_side !== undefined || data.in_reply_to !== undefined;
    }
    return true;
}, {
    message: "start_side is required when using start_line for multi-line comments"
});
export const MergePullRequestSchema = z.object({
    owner: z.string().describe("Repository owner (username or organization)"),
    repo: z.string().describe("Repository name"),
    pull_number: z.number().describe("Pull request number"),
    commit_title: z.string().optional().describe("Title for the automatic commit message"),
    commit_message: z.string().optional().describe("Extra detail to append to automatic commit message"),
    merge_method: z.enum(['merge', 'squash', 'rebase']).optional().describe("Merge method to use")
});
export const GetPullRequestFilesSchema = z.object({
    owner: z.string().describe("Repository owner (username or organization)"),
    repo: z.string().describe("Repository name"),
    pull_number: z.number().describe("Pull request number")
});
export const GetPullRequestStatusSchema = z.object({
    owner: z.string().describe("Repository owner (username or organization)"),
    repo: z.string().describe("Repository name"),
    pull_number: z.number().describe("Pull request number")
});
export const UpdatePullRequestBranchSchema = z.object({
    owner: z.string().describe("Repository owner (username or organization)"),
    repo: z.string().describe("Repository name"),
    pull_number: z.number().describe("Pull request number"),
    expected_head_sha: z.string().optional().describe("The expected SHA of the pull request's HEAD ref")
});
export const GetPullRequestCommentsSchema = z.object({
    owner: z.string().describe("Repository owner (username or organization)"),
    repo: z.string().describe("Repository name"),
    pull_number: z.number().describe("Pull request number")
});
export const GetPullRequestReviewsSchema = z.object({
    owner: z.string().describe("Repository owner (username or organization)"),
    repo: z.string().describe("Repository name"),
    pull_number: z.number().describe("Pull request number")
});
export const GetFailedProwJobsForPullRequestSchema = z.object({
    owner: z.string(),
    repo: z.string(),
    pull_number: z.number()
});
// Function implementations
export async function createPullRequest(params) {
    const { owner, repo, ...options } = CreatePullRequestSchema.parse(params);
    const response = await githubRequest(buildUrl(`repos/${owner}/${repo}/pulls`, {}), {
        method: "POST",
        body: options,
    });
    return GitHubPullRequestSchema.parse(response);
}
export async function getPullRequest(owner, repo, pullNumber) {
    const response = await githubRequest(buildUrl(`repos/${owner}/${repo}/pulls/${pullNumber}`, {}));
    return GitHubPullRequestSchema.parse(response);
}
export async function listPullRequests(owner, repo, options) {
    const params = {
        state: options.state,
        head: options.head,
        base: options.base,
        sort: options.sort,
        direction: options.direction,
        per_page: options.per_page,
        page: options.page
    };
    const response = await githubRequest(buildUrl(`repos/${owner}/${repo}/pulls`, params));
    return z.array(GitHubPullRequestSchema).parse(response);
}
export async function createPullRequestReview(owner, repo, pullNumber, options) {
    const response = await githubRequest(buildUrl(`repos/${owner}/${repo}/pulls/${pullNumber}/reviews`, {}), {
        method: 'POST',
        body: options,
    });
    return PullRequestReviewSchema.parse(response);
}
export async function addPullRequestComment(owner, repo, pullNumber, options) {
    const response = await githubRequest(buildUrl(`repos/${owner}/${repo}/pulls/${pullNumber}/comments`, {}), {
        method: 'POST',
        body: options,
    });
    return PullRequestCommentSchema.parse(response);
}
export async function mergePullRequest(owner, repo, pullNumber, options) {
    return githubRequest(buildUrl(`repos/${owner}/${repo}/pulls/${pullNumber}/merge`, {}), {
        method: 'PUT',
        body: options,
    });
}
export async function getPullRequestFiles(owner, repo, pullNumber) {
    const response = await githubRequest(buildUrl(`repos/${owner}/${repo}/pulls/${pullNumber}/files`, {}));
    return z.array(PullRequestFileSchema).parse(response);
}
export async function updatePullRequestBranch(owner, repo, pullNumber, expectedHeadSha) {
    await githubRequest(buildUrl(`repos/${owner}/${repo}/pulls/${pullNumber}/update-branch`, {}), {
        method: 'PUT',
        body: expectedHeadSha ? { expected_head_sha: expectedHeadSha } : undefined,
    });
}
export async function getPullRequestComments(owner, repo, pullNumber) {
    // 1. Fetch comments using the original REST API call
    const restResponse = await githubRequest(buildUrl(`repos/${owner}/${repo}/pulls/${pullNumber}/comments`, {}));
    let comments = z.array(PullRequestCommentSchema.omit({ isResolved: true })).parse(restResponse);
    if (comments.length === 0) {
        return [];
    }
    // 2. Fetch resolution status using the helper function
    const resolutionMap = await _fetchCommentResolutionStatus(owner, repo, pullNumber);
    // 3. Augment the comments with the resolution status
    comments = comments.map(comment => {
        const resolvedStatus = resolutionMap.get(comment.id);
        return {
            ...comment,
            isResolved: resolvedStatus,
        };
    });
    // 4. Validate the final structure
    return z.array(PullRequestCommentSchema).parse(comments);
}
async function _fetchCommentResolutionStatus(owner, repo, pullNumber) {
    // Use the imported query constant
    const resolutionQuery = GET_PULL_REQUEST_COMMENT_RESOLUTION;
    const variables = {
        owner: owner,
        repo: repo,
        prNumber: pullNumber,
    };
    // Use the imported type for the response
    const graphqlResponse = await githubGraphqlRequest(resolutionQuery, variables);
    // Create a map from comment ID (databaseId) to resolution status
    const resolutionMap = new Map();
    const threads = graphqlResponse.repository?.pullRequest?.reviewThreads?.nodes ?? [];
    for (const thread of threads) {
        const isResolved = thread.isResolved;
        const threadCommentNodes = thread.comments?.nodes ?? [];
        for (const commentNode of threadCommentNodes) {
            if (commentNode.databaseId !== undefined) {
                resolutionMap.set(commentNode.databaseId, isResolved);
            }
        }
    }
    return resolutionMap;
}
export async function getPullRequestReviews(owner, repo, pullNumber) {
    const response = await githubRequest(buildUrl(`repos/${owner}/${repo}/pulls/${pullNumber}/reviews`, {}));
    return z.array(PullRequestReviewSchema).parse(response);
}
export async function getPullRequestStatus(owner, repo, sha) {
    const response = await githubRequest(buildUrl(`repos/${owner}/${repo}/commits/${sha}/status`, {}));
    return CombinedStatusSchema.parse(response);
}
export async function getFailedProwJobsForPullRequest(owner, repo, pullNumber) {
    const pr = await getPullRequest(owner, repo, pullNumber);
    const headSha = pr.head.sha;
    const checkRunsResp = await githubRequest(buildUrl(`repos/${owner}/${repo}/commits/${headSha}/check-runs`, {}));
    const checkRuns = checkRunsResp.check_runs || [];
    const statusesResp = await githubRequest(buildUrl(`repos/${owner}/${repo}/commits/${headSha}/status`, {}));
    const statuses = statusesResp.statuses || [];
    const failed_check_runs = checkRuns.filter((run) => run.conclusion === 'failure' ||
        run.conclusion === 'timed_out' ||
        run.conclusion === 'cancelled');
    const failed_statuses = statuses.filter((status) => status.state === 'failure' || status.state === 'error');
    return { failed_check_runs, failed_statuses };
}
