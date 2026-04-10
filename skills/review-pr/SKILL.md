---
name: review-pr
description: On-demand PR reviewer - validates Jira ticket + wiki link, reviews code diff, posts structured GitHub comment
trigger: /review-pr
---

# /review-pr

Review a GitHub pull request on demand. Validates that the PR description contains a Jira ticket and wiki/Confluence link, fetches wiki content if present, reviews the code diff, and posts a structured review comment.

## Team Setup (one-time per person)

```bash
# Clone the skills repo
git clone git@git.corp.adobe.com:partner-center/vipmp-skills.git

# Link the skill into Claude Code
ln -s ~/path/to/vipmp-skills/skills/review-pr ~/.claude/skills/review-pr
```

Then add this to your `~/.claude/CLAUDE.md`:
```
# review-pr
- **review-pr** - on-demand PR reviewer. Trigger: `/review-pr`
When the user types `/review-pr`, invoke the Skill tool with `skill: "review-pr"` before doing anything else.
```

Requires: GitHub MCP, Jira MCP, and Wiki MCP configured in your `~/.claude/settings.json`.

## Usage

```
/review-pr owner/repo 123          # review PR #123 in owner/repo
/review-pr owner/repo#123          # alternate format
/review-pr 123                     # if repo is clear from context
```

## Instructions

When `/review-pr` is invoked, execute these steps in order:

### Step 1 — Parse arguments

Extract `owner`, `repo`, and `pr_number` from the arguments. Support formats:
- `owner/repo 123`
- `owner/repo#123`
- Just `123` if the repo is already clear from context (ask user if ambiguous)

### Step 2 — Fetch PR data

Use these GitHub MCP tools in parallel:
- `mcp__github__get_pull_request` → get title, body/description, author, head branch, base branch, state
- `mcp__github__get_pull_request_files` → get list of changed files with additions/deletions

### Step 3 — Validate description

Scan the PR body for:

**Jira ticket** — regex: `[A-Z]{2,10}-\d+` (e.g. `PROJ-123`, `ENG-456`, `ABC-1`)
- Record all matches found
- Flag as MISSING if none found

**Wiki / Confluence link** — look for:
- URLs containing `confluence`, `wiki`, or `atlassian.net`
- Markdown links like `[Design Doc](https://...)`
- Plain URLs
- Flag as MISSING if none found

### Step 4 — Fetch wiki content (if link found)

If a Confluence/wiki URL was found:
- Use `mcp__wiki__search_wiki_content` with relevant keywords from the PR title to find the page
- Or use `mcp__wiki__get_wiki_content` if you can extract the page ID/slug from the URL
- Extract: purpose, design decisions, acceptance criteria, out-of-scope items

If wiki fetch fails or is not accessible, note it but continue.

### Step 5 — Review the code changes

For each changed file in the PR:
- Use `mcp__github__get_file_contents` to read key files if needed for full context
- Focus review on: logic correctness, security issues, breaking changes, edge cases, code quality

**Prioritize catching:**
- Null/undefined errors, off-by-one, wrong conditions
- Hardcoded secrets or credentials
- SQL injection, XSS, command injection
- Missing error handling for external calls
- Breaking API or schema changes
- Logic that contradicts the wiki/Jira intent (if fetched)

**Note but don't block on:**
- Style preferences
- Minor naming issues
- Performance micro-optimizations

### Step 6 — Post structured review comment

Use `mcp__github__create_pull_request_review` or `mcp__github__add_pull_request_comment` to post this exact structure:

---

```markdown
## PR Review

### Checklist
| Check | Status | Detail |
|-------|--------|--------|
| Jira Ticket | ✅ / ❌ | `PROJ-123` / NOT FOUND |
| Wiki / Design Doc | ✅ / ❌ | [link] / NOT FOUND |

> ⚠️ If either check fails, add a note: "Please add [Jira ticket / wiki link] to the PR description before merging."

---

### Summary
[2-3 sentences: what this PR does, what it changes]

---

### Blocking Issues
[List bugs, security issues, breaking changes — or write "None found"]

- **[filename:line]** — description of issue

---

### Suggestions
[Non-blocking improvements — or write "None"]

- **[filename:line]** — description

---

### Verdict
**APPROVE** / **REQUEST CHANGES** / **COMMENT**

[One line reason]

---
*Reviewed by Claude (`/review-pr`) · [timestamp]*
```

---

## Behavior rules

- If the PR is already merged or closed, still review it but note the state at the top
- If the diff is very large (>100 files), review the most critical files and note that full diff was skipped
- Never post an empty review — always include at least the checklist + verdict
- If Jira or Wiki is missing, set verdict to **REQUEST CHANGES** regardless of code quality
- Keep blocking issues short and actionable — include file + line where possible
