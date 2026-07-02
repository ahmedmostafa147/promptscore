# PromptScore — UX Simplification Spec

## Context
Live site: https://promptscore-omega.vercel.app/en
Current problem: the tool page front-loads too many decisions before the user can take the core action (submit a prompt and get a score). This makes the product feel complex and hard to use on first visit.

## Goal
A first-time visitor should be able to: **land → paste a prompt → click one button → see a score**, in under 10 seconds, with zero required configuration. All customization must still exist, but hidden behind progressive disclosure.

---

## 1. Fix the trust-killer: stats bar

**Current:** Top of page shows live counters — `+0 Users Tried`, `+0 Prompts Processed`, `+0% Average Improvement`.

**Problem:** Showing real zeros looks broken/dead, not "early stage."

**Fix:**
- Remove the stats bar entirely until there is real non-zero data to show, **or**
- Replace with static value-prop text (no numbers), e.g. "Instant AI-powered prompt scoring — free during beta."
- Do not show any counter that can currently render as `0`.

---

## 2. Restructure the tool into two layers: Primary + Advanced

### Layer A — Primary view (visible by default, above the fold)
Keep only:
1. Content-type tabs: **Text / Image / Video** (these change the whole tool mode, so they stay visible).
2. One large textarea/input for the prompt (with placeholder example text already filled in, greyed out).
3. One primary button: **"Score My Prompt"** — high contrast, largest visual element on the page.
4. One secondary link: **"Load example"**.
5. A single collapsed row: **"Advanced options ⌄"** (closed by default).

Everything else currently visible by default must move into Layer B.

### Layer B — Advanced options (collapsed accordion, closed by default)
Move these fields here, in this order:
1. Use case selector
2. Target model selector
3. Primary objective
4. Must-have constraints (rename to: **"Any rules the prompt must follow?"**, optional free text)
5. Optimization focus — reduce from 6 equal-weight toggle tags (Clarity, Guardrails, Structure, Reasoning, Creativity, Conversion) to **max 2 selectable priorities**, framed as "What matters most?" This forces a decision instead of presenting six flat options with no default.

Behavior:
- Accordion is closed on page load, every time, for new sessions.
- Opening it must not reset or hide the prompt the user already typed in Layer A.
- If the user never opens Advanced, the tool must run with sensible defaults (pick the most common use case / most common target model as default values internally).

---

## 3. Visual hierarchy rules
- Primary CTA ("Score My Prompt") = one solid brand color, large touch target, only button of that visual weight on the page.
- Advanced options panel = smaller font, muted/secondary color, lower contrast than the primary CTA — it should visually read as "optional," not equal to the main flow.
- Never show more than one decision layer at the same visual weight at the same time.

---

## 4. Results view (after clicking "Score My Prompt")
No major structural problems reported here — keep as is, but ensure:
- The score/grade is the largest element on the results screen.
- Breakdown and optimized-prompt suggestion appear below the score, not beside it, so the eye has one clear entry point.

---

## 5. Copy changes summary
| Old label | New label |
|---|---|
| Must-have constraints | Any rules the prompt must follow? (optional) |
| Optimization focus (6 tags, all equal) | What matters most? (pick up to 2) |
| Hide strategy controls | Advanced options ⌄ / ⌃ |

---

## 6. Implementation notes for the coding agent
- Wrap the existing "Use case / Target model / Primary objective / Must-have constraints / Optimization focus" block in a single collapsible component. Default state: `collapsed = true`.
- Do not persist form values across the collapse/expand toggle — only visibility changes.
- Content-type tabs (Text/Image/Video) stay outside the accordion, always visible.
- Stats bar: either delete the component or replace its data source with static copy — do not ship a state where the counters can display `0`.
- No other functional logic needs to change — this is a layout/information-architecture pass, not a feature change.

## Success criteria
- Time-to-first-score for a new user: paste + 1 click, no other required input.
- Advanced users can still access every existing control, just one click away instead of on by default.
- No visible "0" values anywhere on first load.
