![PromptScore](docs/banner.jpg)

# PromptScore

[![Tests](https://github.com/ahmedmostafa147/promptscore/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/ahmedmostafa147/promptscore/actions/workflows/tests.yml)

Score, rewrite, and compare AI prompts for text, image, and video workflows.

Paste a prompt, and PromptScore grades it across six dimensions, rewrites it, grades the
rewrite, and shows the two side by side with a structural blueprint and test cases.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · next-intl · Vitest.
No database — run history lives in the browser's `localStorage`.

## Getting started

```bash
npm install
cp .env.example .env
npm run dev
```

`GEMINI_API_KEY` is required in `.env` — get one at
[aistudio.google.com/apikey](https://aistudio.google.com/apikey). Gemini is the only
provider; `server/llm/index.ts` keeps a provider list, so adding another is one entry
there plus a class under `server/llm/providers/`.

`NEXT_PUBLIC_SITE_URL` is optional and only affects metadata, `sitemap.xml`, and `robots.txt`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest suite |

## Architecture

```
src/
├── app/                    Routes only — thin handlers, no business logic
│   ├── [locale]/           Localised page shell
│   └── api/                POST /api/optimize, GET /api/stats
├── shared/                 Domain model shared by client and server
├── server/                 Server-only code (never imported by components)
│   ├── llm/                Provider chain (Gemini), typed errors, retry-aware
│   ├── optimizer/          The pipeline: prompts, parsing, normalising, retry, cache
│   ├── http/               Rate limiting and error-to-HTTP mapping
│   └── stats/              Best-effort optimization counter
├── features/               Self-contained product features
│   └── prompt-optimizer/   components / hooks / lib
├── components/             Cross-feature UI (layout, primitives)
├── i18n/                   Locale routing and message loading
└── proxy.ts                next-intl middleware (Next 16 names it `proxy.ts`)
```

Dependencies flow one way: `app → features → components → shared`, and `app → server → shared`.
Nothing under `server/` may be imported from a component.

### The optimization pipeline

`POST /api/optimize` makes two LLM calls:

1. **Rewrite** the prompt.
2. **Judge**: score the original and the rewrite together against one rubric, and
   derive the comparative insights, blueprint, and test cases.

Scoring both prompts in a single call is a correctness requirement, not just a cost
saving. Two independent absolute scorings have no shared reference and drift apart;
in practice they also produced a clear halo effect, rating a four-times-longer
rewrite *higher* on token efficiency than the one-line original. The judge prompt
therefore states the efficiency rubric in terms of redundancy rather than length,
and instructs the model that a rewrite may legitimately score lower on a dimension.

If the judge fails or returns a sparse response, the insights degrade to a
deterministic fallback so a result is always renderable. Every model reply passes
through `server/optimizer/json.ts` (tolerant extraction) and `normalizers.ts` (shape
coercion) before reaching the UI — components never index into raw model output.

### Adding a locale

1. Add the code to `routing.locales` and `LOCALE_DIRECTIONS` in `src/i18n/routing.ts`.
2. Add `messages/<locale>.json`.

Option `value`s (tone, output format, target model) stay in English because they are
interpolated into the prompt templates; only their labels are translated.

## Operational notes

- **Rate limiting** is in-process (`server/http/rate-limit.ts`): 8 requests per minute per
  client IP. Across multiple serverless instances the effective limit is
  `8 × instances`. Swap in a shared store there if an exact global limit is needed.
- **Client IP** comes from `x-forwarded-for`, which is only trustworthy behind a proxy
  that overwrites it (Vercel, Cloudflare, most load balancers).
- **Caching** (`server/optimizer/cache.ts`) is in-process, keyed on the prompt plus
  every normalized option, with a one-hour TTL and a 200-entry cap. Repeat requests
  make zero LLM calls, and concurrent identical requests share one in-flight run.
  Like the rate limiter it is per-instance, so it lowers cost without guaranteeing a
  global hit rate.
- **Stats** are best-effort. They are held in memory and mirrored to `data/stats.json`
  when the filesystem is writable; serverless runtimes are read-only and ephemeral, so
  treat the numbers as per-instance. Use a database if durable counts matter.
- **Secrets** belong only in `.env`, which is git-ignored. Never commit it.

## Testing

The suite covers the pure logic that model output and untrusted input flow through:
JSON extraction, normalisers, request validation, rate limiting, error classification,
and formatting.

```bash
npm test
```

## License

[MIT](LICENSE)
