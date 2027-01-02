# Report data contract (v1)

Status: documents the payload as produced by the bot and read by `index.html` on 2026-12-22. Version field `v` = 1.

## Transport
- The bot opens the page as a Telegram `web_app`: `<page URL>?v=<cache version>&d=<payload>`.
- `<cache version>` only forces Telegram's webview to reload the page after an update. The page ignores it.
- `<payload>` = UTF-8 JSON (no spaces) → raw DEFLATE (no zlib header) → base64url without `=` padding.
- The page decodes with `DecompressionStream("deflate-raw")`, falling back to pako from cdnjs (see issue #5).
- Telegram refuses `web_app` links somewhere between 8 192 characters (accepted) and 12 000 (refused). The bot caps the whole link at 7 500 characters and trims optional parts until it fits (order below). If it still does not fit, the bot sends no app button and the student gets the full feedback in the chat.
- Privacy note: the query string reaches the page host's logs. Moving `d` to the URL fragment is tracked in issue #3.

## Top level

| Field | Type | Required | Meaning |
|---|---|---|---|
| `v` | int | yes | Contract version, currently 1. Not yet checked by the page (issue #4). |
| `b` | string | yes | Bot username, used for `https://t.me/<b>?start=…` links. |
| `l` | string | yes | Second language: `uz`, `ru`, or `en` (English only, no second language; used for the demo example). Anything else is treated as `uz`. |
| `h` | array of history rows | yes (may be empty in future; today the page needs ≥ 1 row) | Last ≤ 30 checks, oldest first. |
| `m` | array of `[type, count]` | yes, may be empty | Mistake types across all checks, most frequent first. |
| `f` | object or null | yes | The check shown on the Feedback tab (see below). |
| `k` | array of practice cards | yes, may be empty | Up to 10 cards from the last 5 checks. |
| `o` | object | yes, may be empty | Prices and offers for the bottom button. |

History row `h[i]`: `[check_id:int, task:1|2, date:"YYYY-MM-DD", overall:float, ta:int, cc:int, lr:int, gra:int]`.

Practice card `k[i]`: `[type, original, corrected, why_en, why_l2]`. `type` is a mistake-type key (for example `articles`, `word_choice`, `sv_agreement`); the page shows a readable name from a built-in list.

## Focus check `f`

| Field | Type | Meaning |
|---|---|---|
| `id` | int | Check id (used for the rewrite link `rw_<id>`). |
| `t` | 1 or 2 | Task. |
| `o` | float | Overall band (estimated practice score). |
| `dt` | "YYYY-MM-DD" | Date. |
| `wc` | int | Word count (page warns under 150 / 250). |
| `c` | 4 × `[band:int, short_en, short_l2, long_en, long_l2]` | TA, CC, LR, GRA, in that order. Older checks: only the first 3 items. |
| `mf` | `[en, l2]` | "Fix this first". |
| `sm` | `[en, l2]` | Overall verdict. |
| `pn` | `[en, l2]` | Progress note. |
| `pl` | up to 4 × `[part, how_en, how_l2, model_sentence]` | Answer plan. `model_sentence` is empty when the overall band is below 6.0. |
| `rv` | object (may be `{}`) | Only after a rewrite: `p` previous check id; `c` up to 6 × `[status, en, l2]` with status `fixed`/`partly`/`not_fixed`; `n` up to 2 × `[en, l2]` new issues; `sn` `[en, l2]` why this score; `ns` `[en, l2]` next step. |
| `tf` | up to 3 × `[en, l2]` | Top fixes. |
| `s` | up to 3 × `[en, l2]` | Strengths. |
| `e` | up to 12 × `[type, original, corrected, why_en, why_l2]` | Corrected mistakes. |
| `w` | up to 8 × `[phrase, l2, example]` | Topic words. |
| `p` | `[]` or `[which_en, which_l2, text]` | Improved paragraph. |

Every `l2` string may be empty (English-only payloads, older checks, or trimmed links). The page hides empty `l2` lines.

## Offer `o`
`fo` (bool, first paid check discount open), `p1`/`p2` (discounted first-check prices), `f1`/`f2` (full prices), `r1`/`r2` (rewrite prices; 0 = no rewrite button, the page shows "Check a new essay"), `off` (rewrite discount %), `ffo` (first-check discount %). Prices are in so'm.

## Trimming order (bot side, when the link is too long)
1. Improved paragraph. 2. Model sentences in the plan. 3. Topic words down to 3. 4. Practice-card reasons. 5. Practice cards down to 5. 6. All topic words. 7. Full score reasons: English only. 8. Plan. 9. Full score reasons. 10. Mistake reasons: English only. 11. Mistakes down to 6. 12. All practice cards. 13. History down to the last 12 checks. 14. Mistake reasons. 15. Strengths down to 1.

## Fixtures
`fixtures/` holds synthetic payloads only (no real student data):
- `demo_en.json`: the made-up demo student shown by the bot's "See an example" button (Task 2, five checks, English only).
- `minimal.json`: one check with bands only, every optional field empty.

To turn a fixture into a test link: compact JSON → `zlib.compressobj(9, zlib.DEFLATED, -15)` (raw deflate) → `base64.urlsafe_b64encode` → strip `=` → append as `?d=`. This is what the bot's `miniapp.encode` does. Both fixtures were rendered at 390×844 against `index.html` v5 on 2026-12-22 with no console errors (all three tabs opened).
