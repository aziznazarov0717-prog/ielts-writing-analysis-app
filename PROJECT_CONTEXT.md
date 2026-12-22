# IELTS Writing Analysis App — shared context

Status: frontend source inspected; bot/backend inspected by Claude on the owner's machine (not in this repository); end-to-end tests inside Telegram are manual.

## Existing repository
- `index.html`: standalone Telegram Mini App result dashboard using vanilla HTML/CSS/JavaScript and the Telegram WebApp SDK. Deployed with GitHub Pages.
- Existing display capabilities: four criterion scores with short and full reasons, "Fix this first", overall verdict, top fixes, strengths, corrected mistakes with filters, answer plan, topic words, improved paragraph, progress note, revision comparison ("What you fixed since last time"), progress chart and history, target band (Telegram CloudStorage, browser-storage fallback), recurring mistakes with tips, flashcard-style practice, and navigation back to the bot.
- Language: there is no language switch in the UI. The page shows English plus the second language given in the payload field `l` (`uz` or `ru`). Since v5, `l: "en"` shows English only; the bot uses it for the "See an example" demo.
- The page reads a compressed data payload from the link. The format is documented in DATA_CONTRACT.md, with synthetic fixtures in `fixtures/`.

## Outside this repository (observed, not public)
- The Telegram bot that marks essays and builds the payload: Python, python-telegram-bot, Anthropic Claude for marking, SQLite. It runs on the owner's machine. Its source, prompts, scoring logic, payment handling and metrics are not in this repository. Moving it to a private repository is an open owner decision (issue #7).
- The bot opens the page with `?v=<cache version>&d=<payload>`. It changes `v` after every page update so Telegram's webview reloads the page.
- Preserve existing interfaces and behavior unless a reviewed change explicitly modifies them.

## Product principles
Assess writing against the correct task rubric, distinguish estimated practice results from official results, support actionable feedback and revisions, and validate changes on mobile/Telegram. Prioritize data minimization, user privacy, accessible design, and reliable tests.

For developers: see AGENTS.md, DATA_CONTRACT.md, ROADMAP.md, TASKS.md and DECISIONS.md. This document contains public-safe technical context only; do not add confidential information or student records.
