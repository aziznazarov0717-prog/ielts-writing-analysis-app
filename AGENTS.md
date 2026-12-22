# Shared AI development instructions

Read PROJECT_CONTEXT.md, DECISIONS.md, ROADMAP.md, TASKS.md and CHANGELOG.md before starting. Treat them as shared project context, not authorization to change production.

- Verify existing behavior from the current code. Mark observations, assumptions, and untested claims distinctly.
- Use one scoped GitHub issue/task per change; look for open PRs to avoid conflicting edits.
- Create a separate branch for each task (for example `chatgpt/task-name` or `claude/task-name`). Never overwrite another agent's work, force-push, or merge to main without owner approval.
- Make the smallest coherent change that preserves current functionality and data compatibility.
- Include tests or a practical reproducible test plan, risk notes, rollback guidance and changed-file summary in the PR.
- Do not commit student essays, identifiable data, API keys, bot tokens, private business metrics, or credentials. Use synthetic fixtures. This repository is currently public.
- Scoring accuracy must be measured using rights-cleared benchmark samples and independent references. Do not make official IELTS or guaranteed score claims.
- Document accepted decisions and completed work after approval; report blockers honestly. Do not mark unexecuted tests as passed.
- For cross-review, one agent implements and the other reviews a specific commit/PR, based on independent evidence. Owner makes final approval and merges.
