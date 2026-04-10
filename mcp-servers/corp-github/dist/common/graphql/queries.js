// Contains reusable GraphQL query strings
export const GET_PULL_REQUEST_COMMENT_RESOLUTION = `
  query GetPullRequestCommentResolution($owner: String!, $repo: String!, $prNumber: Int!) {
    repository(owner: $owner, name: $repo) {
      pullRequest(number: $prNumber) {
        reviewThreads(last: 100) {
          nodes {
            isResolved
            comments(last: 100) {
              nodes {
                databaseId # Corresponds to the REST API 'id'
              }
            }
          }
        }
      }
    }
  }
`;
// Add other GraphQL queries here as needed
