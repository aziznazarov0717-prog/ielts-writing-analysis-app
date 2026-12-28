# Frontend reliability review — issue #9

## Acceptance and tests

Run `node --test tests/frontend.test.cjs` with Node 20+ (Node 24 used for development). Tests use the actual embedded app script, synthetic compact reports and a small DOM/Telegram test double. No account, production API, payment, or student data is needed.

Before merging, manually open a test report in Telegram Android/iOS and check light/dark themes, Uzbek/Russian/English, both tasks, old saved reports, long explanations, target storage, new essay and rewrite links. Confirm purchase confirmation and prices with the backend owner. No actual payments are performed by these tests.

The change keeps the existing compact report protocol; numeric strings are accepted where applicable. Required feedback/history bands must be finite and in 0–9. Optional malformed sections are omitted; incomplete offers are not advertised. Reports with unreadable required data get a recovery state. Input sizes are bounded (256 KiB encoded, 2 MiB decoded); verify these bounds against realistic report sizes before merging. Original ordering is preserved for same-day entries; history with valid dates is sorted. Fractional numbers received from the backend are not silently re-rounded to a different band. No new scoring formula is introduced.

Progress now compares checks by task number, not Academic versus General Training (not available in the current contract). A task estimate is not an IELTS Writing component score. Practice progress is session-only self-report, not measured mastery. Interface headings and recovery actions are localized; criterion terminology, quoted English and generated feedback retain English where appropriate.

## Backend handoff (private repository)

The next stage is a separate backend review before changing scoring or production behavior. Provide sanitized source and setup instructions in the existing private backend repository:
- Entrypoints, bot command/callback handlers, report generation and compact payload serializer.
- Prompt templates and rubric version, provider adapters/model versions, structured response schema, validation, aggregation and rounding rules.
- Question/task selection, original essay and chart handling, revision flow, storage model/migrations and authorization.
- Billing/entitlement and retry/idempotency implementations, configuration-variable **names only**, dependency manifests/lockfiles, test commands and synthetic data.
- Synthetic example reports covering both tasks, old/new protocol variants, incomplete data, and scoring failure/timeout.

Never upload credentials, .env files, tokens, student essays or identifiers, production logs, databases, or payment records. Use artificial examples. Confirm the exact field definitions and supported dates/IDs, allowed report sizes, offer flags, and historical ordering before release.

After source review: baseline the current scoring with independent human-marked permitted samples, assess rubric/criterion error, score consistency, feedback evidence and failure handling, then propose scoring changes in an isolated PR. Do not equate front-end regression success with examiner-level accuracy.

Rollback: before merging, close the PR or leave it unmerged. If later approved and deployed, revert the merge commit through another reviewed PR. No change to live production or backend is required for this frontend review.
