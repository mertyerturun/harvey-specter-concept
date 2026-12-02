<div align="center">

# Harvey Specter — Personal Attorney Website

An editorial, motion-driven personal website for Harvey Specter, the senior partner from _Suits_,
designed as if he were a real Manhattan attorney with a real web presence.

**[Live site →](https://harvey-specter-concept.vercel.app)**

[![CI/CD](https://github.com/mertyerturun/harvey-specter-concept/actions/workflows/ci.yml/badge.svg)](https://github.com/mertyerturun/harvey-specter-concept/actions/workflows/ci.yml)
![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8?logo=tailwindcss&logoColor=white)
![Motion](https://img.shields.io/badge/Motion-14-ff4d8d)
![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres-3ecf8e?logo=supabase&logoColor=white)
![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?logo=vercel&logoColor=white)

</div>

![Opening sequence, ink spotlight cursor, self-writing memo and the 3D case file opening](docs/demo.gif)

<sub>Opening sequence → ink spotlight and depth on the cursor → the memo typing, stamping and sealing → a case file opening. Recorded from the live site.</sub>

## Overview

The brief: take a fictional character with a very strong personality and answer one question,
_what would his website look like if he were real?_ Harvey Specter is confident, precise and
expensive, so the site is built around the same ideas: oversized editorial type, a quiet-luxury
palette drawn from his navy suits and his Manhattan corner office, and motion that feels deliberate
rather than decorative.

The page is a single-page experience with five parts:

| Section       | What it does                                                                                                        |
| ------------- | ------------------------------------------------------------------------------------------------------------------- |
| **Hero**      | Ink splash intro, a giant split name, a cut-out portrait, an interactive case-file carousel and a self-typing memo. |
| **Practice**  | Four practice areas presented as an editorial index.                                                                |
| **Record**    | Credentials as a compact, scannable grid.                                                                           |
| **Rules**     | "The Specter rules": signature lines set as large pull quotes.                                                      |
| **Contact**   | A working retainer request form backed by a serverless API, a Postgres table and email notifications.               |

## Features

- **Opening sequence**: the name is traced in outline on a page of ink, flooded with light and
  then opened onto the hero through an expanding mask. Any key or click skips it.
- **Ink spotlight cursor**: on pointer devices a custom cursor follows the mouse. Inside its
  radius the name switches to outlined type and the portrait to an ink-and-gold duotone.
- **Depth parallax**: the name and the portrait drift on separate spring-driven layers.
- **3D case files**: each case is a hardcover built entirely in CSS (cover, spine, page edge,
  back). It tilts toward the cursor, opens on click to show the closing argument and rotates
  automatically.
- **Self-writing memo**: a typewriter loop that types, stamps "Served", seals the envelope with
  a wax monogram and postmarks it.
- **Responsive composition**: a dedicated wide-screen layout measured on a 1280-unit grid with
  container queries, and a stacked layout for tablets and phones.

![Mobile views](docs/screenshots/mobile.png)

## Visual identity

Quiet luxury, old-money restraint and Manhattan corporate elegance. Navy carries the page, charcoal
the surfaces and ivory the type. Champagne gold is reserved for the few details that should catch
the eye, so the site never reads as a generic black-and-gold luxury template.

| Token          | Hex       | Share | Role                                               |
| -------------- | --------- | ----- | -------------------------------------------------- |
| Midnight Navy  | `#101820` | ~55%  | Page background and the strongest surfaces         |
| Charcoal       | `#202326` | ~20%  | Cards, practice section, secondary surfaces        |
| Ivory          | `#F2F0EB` | ~15%  | Headlines, body type, the memo and the rules page  |
| Champagne Gold | `#B99A62` | ~7%   | Calls to action, hairlines, active and hover states |
| Steel Blue     | `#53616D` | ~3%   | Dividers, captions on ivory, cover details         |

Supporting tones: Muted Gray `#92999F` for secondary text on dark surfaces, where it meets WCAG AA
contrast, and Deep Black `#0B0E11` for the opening splash and the footer. Gold is always a flat
colour: no gradients, metallic sheens or glows.

## Engineering highlights

- **Content separated from presentation.** All copy, case files, credentials and theme tokens
  live in [`src/content/harvey.ts`](src/content/harvey.ts). Editing the site never touches layout
  code.
- **Reusable, typed hero component.** [`elias-author-hero.tsx`](src/components/ui/elias-author-hero.tsx)
  is a fully prop-driven component. I extended it with:
  - a `theme` prop that drives every colour through CSS custom properties, including the SVG
    duotone filter, whose colour tables are computed from the theme at runtime;
  - a `nameScale` prop so names of any length fit the composition, with everything placed below
    the name repositioning from the real line heights;
  - an aspect-ratio-aware portrait layout, so any cut-out image sits correctly;
  - four new code-drawn SVG cover illustrations.
- **Performance-minded animation.**
  - Motion is loaded through `LazyMotion` with the `domAnimation` feature set.
  - Animations run on transforms, opacity and clip-path.
  - The self-running loops pause when the hero leaves the viewport or the tab is hidden, using
    `IntersectionObserver` and the Page Visibility API, and resume exactly where they stopped.
- **Accessibility built in.**
  - Every animation respects `prefers-reduced-motion`: the hero renders in its final state and
    the splash is skipped.
  - Decorative layers are `aria-hidden`.
  - Animated text has screen-reader equivalents, and the opened case file is announced through
    an `aria-live` region.
  - Focus states are visible, and the case file can be closed with <kbd>Esc</kbd>.
- **Type-safe end to end.** Strict TypeScript throughout, one validation schema shared by the browser
  and the API, and a CI pipeline that lints, tests, type-checks and builds every push and pull request.

## Retainer API

The contact form posts to `POST /api/retain`, a serverless function that validates the request,
stores it in Postgres and emails a notification.

```
Browser form ──POST /api/retain──► Serverless function
                                     ├─ zod validation (same schema as the form)
                                     ├─ honeypot field and payload size limit
                                     ├─ rate limit: 3 requests / 10 min per visitor
                                     ├─ Supabase ─► retainer_requests (row level security, no public access)
                                     └─ Resend ───► notification email (reply goes to the sender)
```

- **Framework-agnostic core.** [`server/retain/handler.ts`](server/retain/handler.ts) takes a standard
  `Request` and returns a `Response`. Storage and email are injected, so the same code runs as a
  Vercel Function ([`api/retain.ts`](api/retain.ts)), inside the Vite dev server and in unit tests.
- **Shared validation.** [`src/shared/retain.ts`](src/shared/retain.ts) defines the schema once. The
  form uses it for instant feedback and the API for enforcement. Its limits match the database
  constraints.
- **Privacy by design.** The visitor's IP address is never stored: the rate limit works on a salted
  SHA-256 hash. The table has row level security enabled and no policies, so only the server's
  service role can read or write it.
- **Resilient by default.** A request is safe once stored. If the email fails, it is logged and the
  visitor still gets a success response. A storage failure returns `500` and the form says so
  honestly.
- **Explicit responses.** `201` created, `400` malformed JSON, `405` wrong method, `413` payload too
  large, `415` not JSON, `422` field errors, `429` rate limited (with `Retry-After`), `503` not
  configured.
- **Tested.** [Vitest](https://vitest.dev) covers every response path, the honeypot, the per-visitor
  rate limit, failure handling and HTML escaping in the notification email.

## Deployment

Every change ships through one GitHub Actions pipeline,
[`.github/workflows/ci.yml`](.github/workflows/ci.yml). Nothing deploys unless lint, tests,
type-check and build pass first.

```
pull request ──► verify ──► deploy preview ──► preview link posted on the pull request
push to main ──► verify ──► deploy production ──► harvey-specter-concept.vercel.app
```

- **Build once, deploy that build.** The runner builds with `vercel build` and uploads the result
  with `vercel deploy --prebuilt`, so the deployed artefact is exactly what the pipeline built.
- **GitHub Environments.** Preview and production deployments are recorded as `preview` and
  `production` environments with their URLs, visible on the repository page.
- **Safe by default.**
  - Deploy jobs never run for pull requests from forks, which have no access to secrets.
  - The Vercel token is read from the environment, never passed on the command line.
  - The CLI version is pinned, so a new release cannot change the pipeline unannounced.
  - A newer push to the same pull request cancels the outdated run.
- **No double deploys.** Vercel's own Git deployments are disabled in
  [`vercel.json`](vercel.json); the pipeline is the only path to production.
- **Hardened responses.** `vercel.json` adds security headers (HSTS, `X-Frame-Options`,
  `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) and caches fingerprinted
  assets for a year.

Required repository secrets: `VERCEL_TOKEN`, `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID`. The API's
variables (see above) are set in the Vercel project for the Production and Preview environments.

## Tech stack

| Area      | Choice                                                         |
| --------- | -------------------------------------------------------------- |
| Framework | React 19                                                       |
| Language  | TypeScript (strict)                                            |
| Styling   | Tailwind CSS v4 with CSS custom properties, container queries  |
| Animation | Motion (`motion/react`)                                        |
| Icons     | lucide-react                                                   |
| API       | Vercel Functions (Web `Request` / `Response`), zod             |
| Data      | Supabase (Postgres, row level security)                        |
| Email     | Resend                                                         |
| Testing   | Vitest                                                         |
| Tooling   | Vite 8, Oxlint, GitHub Actions                                 |
| Hosting   | Vercel, deployed from GitHub Actions with prebuilt output      |
| UI setup  | shadcn/ui project structure (`components.json`, `@/` aliases)  |

## Project structure

```
api/
└── retain.ts                       # Vercel Function entry: POST /api/retain
server/
├── dev/
│   └── retain-api-plugin.ts        # Serves the same handler from the Vite dev server
└── retain/
    ├── handler.ts                  # Request handling: validation, rate limit, storage, email
    ├── adapters.ts                 # Supabase store, Resend notifier, in-memory fallbacks
    ├── config.ts                   # Environment validation and wiring
    ├── email.ts                    # Notification email (escaped HTML and plain text)
    └── handler.test.ts
src/
├── components/
│   ├── ui/
│   │   └── elias-author-hero.tsx   # Hero: splash, name, portrait, case files, memo, cursor
│   ├── retain-form.tsx             # Contact form: validation, states, accessible errors
│   └── site-sections.tsx           # Practice, Record, Rules, Contact and Footer
├── content/
│   └── harvey.ts                   # All copy, case files, credentials and theme tokens
├── lib/
│   ├── retain-client.ts            # Typed API client
│   └── utils.ts                    # cn() class name helper
├── shared/
│   └── retain.ts                   # Validation schema shared by the form and the API
├── App.tsx
├── main.tsx
└── index.css                       # Tailwind v4 theme tokens and base styles
supabase/
└── migrations/                     # retainer_requests table, constraints and RLS
public/
└── images/                         # Optimised WebP portrait cut-out
```

## Getting started

Requires Node.js 20.19 or newer.

```bash
git clone https://github.com/mertyerturun/harvey-specter-concept.git
cd harvey-specter-concept
npm install
npm run dev
```

The site runs at `http://localhost:5173`. The contact form works straight away: without credentials,
requests are kept in memory and the notification email is printed to the terminal.

### Connecting the real services

1. Create a [Supabase](https://supabase.com) project and run the files in
   [`supabase/migrations`](supabase/migrations) in order in the SQL editor, or apply them with
   `supabase db push`. They create the table with its constraints and row level security, and grant
   the server role only the `select` and `insert` rights it needs.
2. Create a [Resend](https://resend.com) API key.
3. Copy [`.env.example`](.env.example) to `.env.local` and fill in the values.

| Variable                    | Purpose                                                   |
| --------------------------- | --------------------------------------------------------- |
| `SUPABASE_URL`              | Project URL, e.g. `https://<ref>.supabase.co`             |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only key that bypasses RLS; never exposed to the browser |
| `RESEND_API_KEY`            | Sends the notification email                              |
| `RETAIN_FROM_EMAIL`         | Sender, on a domain verified in Resend                    |
| `RETAIN_NOTIFY_EMAIL`       | Where new requests are sent                               |
| `IP_HASH_SALT`              | Random string (16+ characters) for hashing IP addresses   |

In production every variable is required. If one is missing, the API answers `503` and logs which
variable it needs.

| Script              | Description                                  |
| ------------------- | -------------------------------------------- |
| `npm run dev`       | Start the development server                 |
| `npm run build`     | Type-check and build for production          |
| `npm run preview`   | Preview the production build locally         |
| `npm run lint`      | Lint the source with Oxlint                  |
| `npm run typecheck` | Run the TypeScript compiler                  |
| `npm test`          | Run the unit tests                           |

## Customising

The component is not tied to this character. To turn it into a different person's site, edit
[`src/content/harvey.ts`](src/content/harvey.ts):

```ts
export const HERO: EliasProps = {
  theme: { page: '#101820', accent: '#b99a62', ink: '#f2f0eb', muted: '#92999f', paper: '#202326' },
  nameScale: { first: 0.68, last: 0.92 },
  name: { first: 'Harvey', last: 'Specter' },
  // intro, portrait, books (case files), letter (memo), navigation…
}
```

## Screenshots

![Desktop hero](docs/screenshots/hero-desktop.png)

| Practice                                              | Record                                            |
| ----------------------------------------------------- | ------------------------------------------------- |
| ![Practice](docs/screenshots/section-practice.png)    | ![Record](docs/screenshots/section-record.png)    |
| **Rules**                                             | **Contact**                                       |
| ![Rules](docs/screenshots/section-rules.png)          | ![Contact](docs/screenshots/section-contact.png)  |

## Credits

- **Concept, design adaptation and development:** Mert Yerturun.
- **Hero component:** adapted and extended from the open-source _Elias_ editorial author hero.
- **Portrait:** model photograph by [Jeremy McGilvrey](https://unsplash.com/photos/man-in-black-suit-jacket-Mum-4dB0VsE)
  on Unsplash, used under the Unsplash License. The background was removed locally.
- **Typefaces:** Inter, Figtree and IBM Plex Mono via Google Fonts.

_Harvey Specter_ and _Suits_ belong to their respective rights holders. This is an independent,
non-commercial portfolio piece. It is not affiliated with or endorsed by the show's creators,
network or cast, and it offers no legal services.

## License

The source code is released under the [MIT License](LICENSE).
