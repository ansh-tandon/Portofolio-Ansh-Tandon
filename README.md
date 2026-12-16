# Ansh Tandon · Portfolio

**My career, as an album.** A portfolio built as a music player. Each job and project is a track, and pressing play reads out what it achieved. Recruiters can also ask an AI version of me anything, or paste a job description and get an honest match against my record.

Built with Vue 3 and Vite. The two AI features call Claude through small serverless functions, and the API key never reaches the browser.

![Home: the artist page, with the Now Playing panel and the player bar](docs/screenshots/home.jpg)

---

## Contents

- [The idea](#the-idea)
- [Features](#features)
- [Tech stack](#tech-stack)
- [How it works](#how-it-works)
- [Share links](#share-links)
- [Project structure](#project-structure)
- [Running it locally](#running-it-locally)
- [Environment variables](#environment-variables)
- [Editing the content](#editing-the-content)
- [API reference](#api-reference)
- [Deploying to Vercel](#deploying-to-vercel)
- [Privacy and security](#privacy-and-security)
- [Accessibility](#accessibility)
- [Keyboard shortcuts](#keyboard-shortcuts)
- [Credits](#credits)

---

## The idea

A résumé is a list. A music player is a list you want to press play on. The site maps one onto the other:

| Music player | Portfolio |
| --- | --- |
| Album | A stage of my career: *In Production* (work), *After Hours* (thesis and side projects), *B-Sides* (papers, hackathons and awards) |
| Track | One job or project |
| Duration column | The headline number, for example `580 ms` p95 latency or `5.03M` rows migrated |
| Lyrics | What I built and what it achieved, one line at a time as the track plays |
| Credits | The tech stack |
| Playlist | The same tracks, reordered for a role (AI engineer, backend, ML research) |

Pressing play starts a small synth made in the browser with Web Audio (no audio files), and the lyrics move along with it.

## Features

| Page | Route | What it does |
| --- | --- | --- |
| **Home** | `#/` | Artist page: portrait, headline numbers, the companies I've worked for, a career timeline laid out like DAW lanes, and a latency lab you can play with. |
| **30-second tour** | `#/tour` | Three projects, ten seconds each, for anyone who won't explore: a call being answered, a deal coach learning to agree with reviewers, and 5.03M rows changing database. |
| **Albums** | `#/album/<id>` | The tracklists. Each track has a metric, a summary, lyrics and credits. |
| **Track** | `#/track/<id>` | One project on its own page: what I did, how it works and what it's built with. Shared project links open here. |
| **Now Playing** | side panel | The current track, with a **live system diagram** of how it's built that lights up step by step as the track plays. |
| **Ask the Artist** | `#/ask` | Ask anything about my work by typing or by voice. Claude answers live, only from my record, and suggests tracks to play. With no API key it falls back to a local answer engine. |
| **Match a job** | `#/match` | Paste a job description. Each requirement is marked *strong*, *partial* or *not on record*, with evidence. You also get a setlist of my most relevant work and a short note a recruiter can forward. It works offline too, as a simpler skill match. |
| **Hiring playlists** | `#/playlist/<id>` | Ready-made playlists for common roles. |
| **Press kit** | `#/presskit` | A one-page summary that prints cleanly to A4. |
| **Career Wrapped** | `#/wrapped` | A year-in-review style story, worked out from the same data as the rest of the site. |
| **Backstage** | `#/backstage` | A cinematic photo reel in date order, from the 2023 hackathon to today: letterboxed, with film grain, ambient light and a filmstrip grouped by chapter. It plays on its own and pauses on hover, on focus, when scrolled away or when the tab is hidden. |
| **Publications** | `#/publications` | My two published papers, shown as singles: key results, abstract, a ready-to-copy citation and a link to the publisher. |
| **Writing** | `#/writing` | My Medium articles. |
| **Liner notes / Contact** | `#/notes`, `#/contact` | About me, education and skills, and how to reach me. |
| **Skill search** | <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>K</kbd> | A command palette that searches skills, tracks, pages, papers and articles. |
| **Hidden track** | ? | Type `sudo hire ansh` anywhere on the site. |

<table>
  <tr>
    <td><img src="docs/screenshots/backstage.jpg" alt="Backstage: a letterboxed photo reel with a title card and transport controls"></td>
    <td><img src="docs/screenshots/match.jpg" alt="Match a job: paste a job description to get a requirement-by-requirement match"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/publications.jpg" alt="Publications: papers shown as singles with key results"></td>
    <td><img src="docs/screenshots/presskit.jpg" alt="Press kit: a one-page printable summary"></td>
  </tr>
</table>

<p align="center"><img src="docs/screenshots/mobile.jpg" width="300" alt="The home page on a phone"></p>

## Tech stack

- **Frontend:** Vue 3 (`<script setup>`, Composition API) and Vite 6. There's no router library and no CSS framework: hash routing is about 20 lines in `usePlayer.js`, and styling is plain CSS with custom properties and container queries.
- **Audio and voice:** the Web Audio API for the synth; the Web Speech API for voice input and spoken answers in Ask the Artist.
- **AI:** the Anthropic TypeScript SDK (`@anthropic-ai/sdk`) on the server, using `claude-opus-5-5` by default.
  - Ask the Artist streams its answers.
  - Match a job uses structured outputs, so the reply always matches a JSON schema.
  - The system prompt is cached, so repeat questions cost less.
- **Hosting:** Vercel. The `api/` folder becomes serverless functions, and everything else is static files.
- **Fonts:** Geist and Geist Mono.

## How it works

```mermaid
flowchart LR
  subgraph Browser
    UI[Vue app<br/>src/components] --> Data[(src/data/*.js<br/>all the content)]
    UI -->|POST /api/ask| AskC[useLiveAsk]
    UI -->|POST /api/match| MatchC[useMatch]
    AskC -. no key / static host .-> Local[Local answer engine<br/>src/data/ask.js]
    MatchC -. no key / static host .-> Skill[Offline skill match]
  end
  subgraph Server["Vercel functions (or the Vite dev server)"]
    AskH[server/ask-handler.js] --> K[server/knowledge.js<br/>system prompt built from src/data]
    MatchH[server/match-handler.js] --> K
  end
  AskC --> AskH
  MatchC --> MatchH
  AskH -->|stream| Claude[(Claude API)]
  MatchH -->|structured output| Claude
```

- **One source of truth.** The career content lives in `src/data/`. `server/knowledge.js` builds the AI's system prompt from the same files (`portfolio.js`, `ask.js` and `writing.js`), so the AI can't drift away from what the page says.
- **The same handlers everywhere.** The handlers in `server/` are plain Node `(req, res)` functions. On Vercel, `api/ask.js` and `api/match.js` wrap them. During `npm run dev` and `npm run preview`, a small Vite plugin in `vite.config.js` mounts them at the same paths. So the AI features work locally exactly as they do in production.
- **It degrades gracefully.** If `/api/*` is missing (a static host) or has no key, the client says so once and switches to the offline engines. The site never breaks.
- **The key stays on the server.** `vite.config.js` copies `ANTHROPIC_API_KEY` from `.env` into `process.env` for the server only. Nothing with a `VITE_` prefix exists, so the key can't end up in the client bundle.

## Share links

Everything after `#` is invisible to LinkedIn, Slack and WhatsApp, so a plain `/#/track/voice-agent` link always shows the general preview. Each project, playlist and paper, plus the tour and the job matcher, therefore has a real address with its own preview card:

| Address | Opens |
| --- | --- |
| `/track/<id>/` | a project |
| `/playlist/<id>/` | a hiring playlist |
| `/paper/<id>/` | a paper |
| `/tour/`, `/match/` | the tour, the job matcher |

The **Share** buttons on the site copy these addresses. Post those, not the address bar.

- **The list** is `src/data/share.js`, built from the content files, so a new track gets its address automatically.
- **The pages** are written by a small plugin in `vite.config.js` at build time: each holds its own preview tags and sends people on to the app.
- **The images** are drawn by `npm run og` into `public/og/`, using the same cover-art code as the site. Run it after adding or changing a track, playlist or paper, and commit the result. It needs Node 22 or later and Chrome or Edge.

Previews need the site's full address. Vercel fills it in; on other hosts, set `SITE_URL`. After a change, refresh LinkedIn's saved copy with its [Post Inspector](https://www.linkedin.com/post-inspector/).

## Project structure

```
.
├── api/                    Vercel serverless entry points
│   ├── ask.js              → server/ask-handler.js
│   └── match.js            → server/match-handler.js
├── server/                 Node handlers, shared by Vercel and the Vite dev server
│   ├── ask-handler.js      POST /api/ask: streams NDJSON
│   ├── match-handler.js    POST /api/match: structured JSON
│   ├── knowledge.js        builds the system prompt from src/data
│   └── common.js           Claude client, rate limit, body parsing, error mapping
├── src/
│   ├── App.vue             app shell: sidebar, main view, Now Playing, player bar
│   ├── main.js
│   ├── style.css           design tokens (CSS custom properties) and base styles
│   ├── components/         one file per view or widget
│   ├── composables/        state and logic (player, synth, voice, ask, match, egg, wrapped, palette)
│   └── data/               ALL the content (see "Editing the content")
├── public/                 served as-is: résumé PDF, portrait, logos/, backstage/, og/ (link previews)
├── scripts/og.mjs          draws the link-preview images
├── docs/screenshots/       images for this README
├── _radio-v1/              the first prototype (an FM-radio tuner), kept for reference
├── index.html              meta tags and link previews (__SITE__ is filled in at build time)
├── vite.config.js          Vue plugin, the local /api routes, share pages and link-preview URLs
├── vercel.json             function time limits
└── .env.example            the environment variables, documented
```

## Running it locally

**You need:** Node.js 18 or later, and npm.

```bash
git clone https://github.com/ansh-tandon/Portofolio-Ansh-Tandon.git
cd Portofolio-Ansh-Tandon
npm install
npm run dev          # http://localhost:5173
```

The site runs without an API key. Ask the Artist and Match a job then use their offline engines. To turn on the live AI:

```bash
cp .env.example .env
# open .env and set ANTHROPIC_API_KEY=...
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server with hot reload, plus `/api/ask` and `/api/match` (edits to `server/` apply without a restart). |
| `npm run build` | Production build into `dist/` (static files). |
| `npm run preview` | Serves `dist/` locally, with the API routes, to check the production build. |
| `npm run og` | Redraws the link-preview images (see [Share links](#share-links)). |

## Environment variables

All of these are optional. Without them the site still works, using the offline fallbacks.

| Variable | Default | What it's for |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | none | Turns on the live AI in Ask the Artist and Match a job. Server-side only. |
| `ASK_MODEL` | `claude-opus-5-5` | The Claude model both features use. `claude-haiku-5-5` is much cheaper per question. |
| `SITE_URL` | Vercel's production URL | The public address used in link previews (`og:url`, `og:image`). |

Locally they go in `.env`, which is gitignored. On Vercel they go in **Project → Settings → Environment Variables**.

## Editing the content

Never edit the components to change what the site says. Everything is in `src/data/`:

| File | What's in it |
| --- | --- |
| `portfolio.js` | `profile` (name, role, links, headline stats), `orgs` (company logos), `career` (timeline), `albums` → `tracks` (each with `metric`, `summary`, `lyrics`, `credits`), the hidden `bonusAlbum`, and `linerNotes` (about me, education, skills). |
| `diagrams.js` | The system diagram for each track, keyed by track id. |
| `playlists.js` | Hiring playlists: a role, a pitch and an ordered list of track ids. |
| `publications.js` | Papers: authors, venue, DOI, key numbers, abstract and the track each one plays. |
| `writing.js` | Medium articles. |
| `tour.js` | The 30-second tour: which three tracks, and their captions. Each scene's animation is drawn in `TourView.vue`, so a new track needs a new scene there. |
| `share.js` | Which pages get their own share link and preview. |
| `backstage.js` | Backstage photos, in date order, each with a `chapter` and an optional `track`. |
| `ask.js` | Topics and answers for the offline Ask engine. |

**To add a track:** add an object to an album's `tracks` in `portfolio.js` with a unique `id`. Optionally add a diagram under the same id in `diagrams.js`, list the id in any playlists, and run `npm run og` to draw its preview image. The AI picks it up automatically, because its prompt is built from these files.

**To add a Backstage photo:** resize it to about 800 px wide, blur anything private (ID numbers, QR codes, signatures), save it in `public/backstage/`, and add an entry to `backstage.js` in date order.

## API reference

Both endpoints take JSON, are rate-limited per IP in memory, and return `{ "error": "<code>" }` on failure. Both can return `method`, `bad-request`, `busy`, `not-configured`, `api` and `network`. Ask adds `empty`; Match adds `too-short`, `refusal` and `incomplete`. If Ask fails after it has started streaming, the code arrives as an `error` line instead.

### `POST /api/ask`

Streams an answer as **newline-delimited JSON** (`application/x-ndjson`).

```jsonc
// request
{ "question": "What did you build at IBM?",
  "history": [{ "role": "user", "text": "…" }, { "role": "assistant", "text": "…" }] }

// response: one JSON object per line
{"t":"meta","ms":412,"model":"claude-opus-5-5"}   // time to first word
{"t":"text","v":"At IBM I built…"}                // a piece of the answer (repeats)
{"t":"reset"}                                     // drop what was shown so far; a fallback answer follows
{"t":"done","model":"…","stop":"end_turn","ms":2310}
{"t":"error","code":"busy"}                       // in place of "done" if something failed
```

- **Limits:** the question is capped at 600 characters and the history at the last 8 turns. Each IP gets 20 questions per 10 minutes.
- **Track suggestions:** the answer ends with a tag such as `[[voice-agent, hybrid-rag]]`. The client strips it from the text and shows those tracks as buttons to play.

### `POST /api/match`

```jsonc
// request: the job description: at least 80 characters, cut off at 12,000
{ "jd": "Senior AI Engineer…" }

// response
{ "result": {
    "role": "Senior AI Engineer", "company": "…", "summary": "…",
    "requirements": [{ "requirement": "LangGraph", "status": "strong", "evidence": "…", "tracks": ["agentic-sales"] }],
    "setlist": [{ "track": "agentic-sales", "why": "…" }],
    "pitch": "…" },
  "model": "claude-opus-5-5", "ms": 8400 }
```

- **The schema is enforced.** It's checked with structured outputs, and track ids must be real ids from the site.
- **Honest by design.** The prompt tells the model to prefer an honest *partial* over an inflated *strong*, and to count years of experience from the actual dates.
- **Limits:** 6 requests per IP per 10 minutes.

The per-instance rate limit only stops one visitor from hammering a warm function. For a hard spending cap, set a limit on the API key in the Claude Console.

## Deploying to Vercel

1. Import the repo at [vercel.com/new](https://vercel.com/new). Vercel detects Vite, so leave the build command as `npm run build` and the output directory as `dist`.
2. Under **Settings → Environment Variables**, add `ANTHROPIC_API_KEY` (and `ASK_MODEL` if you want a different model).
3. Deploy. The files in `api/` become serverless functions. `vercel.json` gives `ask` up to 60 s and `match` up to 120 s.

Any other static host (Netlify, GitHub Pages) works for the static build: run `npm run build` and serve `dist/`. The AI features will use their offline modes there.

## Privacy and security

- **The API key** lives only in server environment variables. `.env` is gitignored.
- **Personal documents are redacted before they're added.** Only redacted copies are in the repo:
  - the degree certificate: registration number, ABC ID and QR code blurred;
  - the student ID: front only, with the roll number, QR code and signature blurred.

  The original photos stay in a gitignored `photos/` folder.
- **No tracking.** There's no analytics and there are no cookies. Two small things are kept in the visitor's own browser: whether the hidden track is unlocked (`localStorage`) and the last job match (`sessionStorage`).
- **The AI only knows what's public.** Its prompt contains only what the site already shows. It's told to answer from that record and to say so when something isn't on it.

## Accessibility

- Every control can be reached by keyboard, with visible focus styles.
- Live regions announce state changes, and images have alt text.
- `prefers-reduced-motion` is respected: the Backstage reel starts paused, and the grain and drift effects stop.
- Phones get their own layout: a scrolling tab bar at the top and a full-screen Now Playing sheet.
- The press kit has a print stylesheet that fits on one A4 page.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| <kbd>Space</kbd> | Play or pause |
| <kbd>N</kbd> / <kbd>P</kbd> | Next or previous track |
| <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>K</kbd>, or <kbd>/</kbd> | Skill search |
| <kbd>←</kbd> <kbd>→</kbd> | Previous or next photo in Backstage, or scene in the tour |
| <kbd>Esc</kbd> | Close a sheet, dialog or photo |

## Credits

- **Company and university logos** (ValueLabs, IBM, HyperVerge, SRM Institute of Science and Technology, IIIT Dharwad) are trademarks of their owners. They appear only to show where I've worked and studied.
- **Papers:** *LionSense* is published by Springer (Lecture Notes in Electrical Engineering, 2024). *Illuminating the Black Box* is published in IJACEN. Both are linked from the Publications page.
- **Fonts:** [Geist](https://vercel.com/font) by Vercel, under the SIL Open Font License.

---

**Ansh Tandon** · Software Engineer (AI), ValueLabs · M.Tech (Data Science & AI) at IIIT Dharwad
[LinkedIn](https://www.linkedin.com/in/ansh-tandon-a94639221/) · [GitHub](https://github.com/ansh-tandon) · [Medium](https://medium.com/@anshtandon1503) · [Résumé](public/Ansh_Tandon_Resume.pdf)
