#!/bin/bash
set -e

REPO_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "Setting up vipmp-skills from: $REPO_DIR"

# ── 1. Check Claude Code is installed ─────────────────────────────────────────
if ! command -v claude &>/dev/null; then
  echo "Installing Claude Code..."
  npm install -g @anthropic-ai/claude-code
else
  echo "Claude Code already installed: $(claude --version)"
fi

# ── 2. Copy skill into Claude Code ────────────────────────────────────────────
mkdir -p ~/.claude/skills
cp -r "$REPO_DIR/skills/review-pr" ~/.claude/skills/
echo "Skill installed: ~/.claude/skills/review-pr"

# ── 3. Register skill in CLAUDE.md ────────────────────────────────────────────
CLAUDE_MD="$HOME/.claude/CLAUDE.md"
touch "$CLAUDE_MD"

if grep -q "review-pr" "$CLAUDE_MD"; then
  echo "Skill already registered in CLAUDE.md — skipping"
else
  cat >> "$CLAUDE_MD" << 'EOF'

# review-pr
- **review-pr** - on-demand PR reviewer. Trigger: `/review-pr`
When the user types `/review-pr`, invoke the Skill tool with `skill: "review-pr"` before doing anything else.
EOF
  echo "Skill registered in: $CLAUDE_MD"
fi

# ── 4. Check MCP servers are configured ───────────────────────────────────────
SETTINGS="$HOME/.claude/settings.json"
if [ -f "$SETTINGS" ] && grep -q "corp-github" "$SETTINGS"; then
  echo "MCP servers already configured in settings.json"
else
  echo ""
  echo "WARNING: corp-github MCP not found in ~/.claude/settings.json"
  echo "You need to add corp-github, corp-jira, and wiki MCP servers manually."
  echo "See ~/.claude/settings.json in an existing setup for reference."
fi

# ── Done ───────────────────────────────────────────────────────────────────────
echo ""
echo "Setup complete. Open Claude Code and try:"
echo "  /review-pr owner/repo 123"
