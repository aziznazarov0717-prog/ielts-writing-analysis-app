# IELTS Writing Analysis App — shared context

Status: frontend source inspected; end-to-end bot/backend not verified.

## Existing repository
- `index.html`: standalone Telegram Mini App result dashboard using vanilla HTML/CSS/JavaScript and Telegram WebApp SDK.
- Existing display capabilities: four task criterion scores, feedback, progress/history, recurring errors, flashcard-style practice, revision comparison, language selection for English/Uzbek/Russian, target band and navigation to the bot.
- The report UI consumes a supplied data payload. The generating bot/backend, AI provider, scoring logic, payment verification, deployment configuration and production metrics are outside the current repository and unverified.
- Preserve existing interfaces and behavior unless a reviewed change explicitly modifies them.

## Product principles
Assess writing against the correct task rubric, distinguish estimated practice results from official results, support actionable feedback and revisions, and validate changes on mobile/Telegram. Prioritize data minimization, user privacy, accessible design, and reliable tests.

For developers: see AGENTS.md, ROADMAP.md, TASKS.md and DECISIONS.md. This document contains public-safe technical context only; do not add confidential information or student records.