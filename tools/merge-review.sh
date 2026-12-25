#!/bin/bash
# lead only: takes the reviewer's text and tools from the branch `review` into main
set -e; cd "$(dirname "$0")/.."; git fetch -q origin review; git checkout -q origin/review -- docs/REVIEW.md tools/review; git diff --cached --quiet -- docs/REVIEW.md tools/review || git commit -qm "Review: ${1:-next part}

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01GKuymkQcHmXGUT6awwqjqh" -- docs/REVIEW.md tools/review; git push -q
