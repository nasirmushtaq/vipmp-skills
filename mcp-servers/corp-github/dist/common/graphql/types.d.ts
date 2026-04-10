export interface GraphQlCommentIdNode {
    databaseId: number;
}
export interface GraphQlResolutionThreadNode {
    isResolved: boolean;
    comments: {
        nodes: GraphQlCommentIdNode[];
    };
}
export interface GraphQlPullRequestResolutionResponse {
    repository?: {
        pullRequest?: {
            reviewThreads: {
                nodes: GraphQlResolutionThreadNode[];
            };
        };
    };
}
