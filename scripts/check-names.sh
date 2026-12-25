#!/usr/bin/env bash
# Checks the names in a pull request: TITLE, BRANCH, and the commits since BASE.
set -euo pipefail

conventional='^(feat|fix|docs|refactor|test|chore|perf|ci|build|revert)(\([a-z0-9., /@_-]+\))?!?: .+'
failed=0

fail() {
  echo "::error::$1"
  failed=1
}

[[ $TITLE =~ $conventional ]] || fail "The title is not a Conventional Commit, such as \"feat: read files in a step\": $TITLE"

[[ $BRANCH =~ ^(feat|fix|docs|refactor|test|chore|perf|ci|build|revert|dependabot)/ ]] ||
  fail "Name the branch after the change, such as feat/read-files: $BRANCH"

for commit in $(git rev-list --no-merges "$BASE"..HEAD); do
  subject=$(git log -1 --format=%s "$commit")
  [[ $subject =~ $conventional ]] || fail "The commit ${commit:0:7} is not a Conventional Commit: $subject"
  if git log -1 --format=%B "$commit" | grep -qiE '^co-authored-by:.*(claude|anthropic|copilot|cursor|codex|openai|gemini)|generated (with|by) .*(claude|copilot|cursor|codex|gemini)|claude\.ai/code'; then
    fail "The commit ${commit:0:7} has the signature of an AI tool"
  fi
done

exit $failed
