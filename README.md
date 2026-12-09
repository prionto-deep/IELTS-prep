# IELTS PRO — Complete IELTS Preparation Platform

**Tagline:** *Read. Learn. Practise. Achieve.*

IELTS PRO is a modular, responsive IELTS Academic and General Training preparation web platform built with semantic HTML5, modern CSS3 (Light & Dark themes), Vanilla ES6+ JavaScript modules, LocalStorage + IndexedDB persistence, and Netlify Functions for server-side RSS/API news integration and optional AI Writing & Speaking feedback.

## Features Implemented
- **Personalized Dashboard**: Greeting, date, daily quote, exam target countdown, study streak, active study timer, SVG charts, 6 daily learning tasks, and quick-access shortcuts.
- **Global Newsroom**: Bangladesh (`The Business Standard`, `The Daily Star`, `Dhaka Tribune`, `Prothom Alo English`) and International (`The New York Times`, `BBC News`, `Reuters`, `Al Jazeera`, `The Guardian`, `CNN`, `The Washington Post`, `Financial Times`, `The Economist`) source registry, category filtering, search, bookmarks, reading-completion tracking, distraction-free Reading Mode (font size, line spacing, light/sepia/dark themes, reading timer, highlights, personal notes, and 1-click Vocabulary Builder capture).
- **Vocabulary Builder**: 36+ original academic entries across 11 categories with IPA, Bengali meanings, collocations, IELTS tips, manual add/edit, custom collections, CSV export, and SM-2 spaced-repetition flashcards.
- **Reading Academy**: 6 original passages (Academic & General Training) covering all 12 official IELTS Reading question types, split-screen exam layout, text highlighting, question flagging, countdown timer, unofficial band conversion, weak-type diagnostics, and history.
- **Listening Academy**: 4 progressive sections covering 7 question types, HTML5 audio player + Interactive Demo Mode (Web Speech synthesis) + local audio file loader, post-submission transcript, and explanations.
- **Writing Academy**: 16 prompts across Academic Task 1 (SVG charts, maps, table, process diagram), General Training Task 1 letters, and Task 2 essay formats, auto-save drafts, word counter, 4 IELTS criteria reference, local structural self-check, and optional AI evaluator via Netlify Functions.
- **Speaking Academy**: Part 1 topics, 12 Part 2 Cue Cards with 1-minute prep & 2-minute speaking timers, Part 3 discussions, MediaRecorder voice recording stored in IndexedDB, and optional AI evaluation.
- **Grammar Academy**: All 14 IELTS grammar lessons + 6 scored quizzes.
- **Daily Challenge, Mock Tests, Personal Library, Study Planner, Global Search (`⌘K` / `Ctrl+K`), Profile & Settings, and Optional Supabase Adapter**.

## Running Locally
1. Ensure Node.js 18+ is installed.
2. Optionally copy `.env.example` to `.env` and add API keys if you want live AI evaluation or NYT/Guardian API keys.
3. Run the local dev server (serves static files and maps `/api/*` to `netlify/functions/*`):
   ```bash
   npm start
   ```
   Then open `http://127.0.0.1:8888`.
   *(Alternatively, if Netlify CLI is installed globally: `netlify dev`)*

## Running Tests
```bash
npm test
```

## Deploying to Netlify
1. Push this repository to GitHub/GitLab/Bitbucket (or run `netlify deploy --prod` via Netlify CLI).
2. In Netlify Site Settings, leave Build Command empty (static ES modules) and set Publish Directory to `.` and Functions Directory to `netlify/functions` (already configured in `netlify.toml`).
3. Add optional Environment Variables in **Netlify → Site configuration → Environment variables**:
   - `GEMINI_API_KEY` (and optional `GEMINI_MODEL=gemini-2.5-flash`) — enables AI Writing & Speaking Evaluation (including audio pronunciation analysis).
   - `OPENAI_API_KEY` (and optional `OPENAI_MODEL=gpt-4o-mini`) — alternative AI Writing & Speaking text evaluator.
   - `NYT_API_KEY` — optional New York Times Top Stories API metadata integration.
   - `GUARDIAN_API_KEY` — optional Guardian Open Platform API integration.
   - `NEWSAPI_KEY` — reserved for optional licensed metadata feeds.

## Adding Studio Listening Audio
Place `.mp3`, `.wav`, or `.ogg` tracks in `assets/audio/` named `section-1.mp3` through `section-4.mp3` (see `assets/audio/README.md`). When absent, Listening Academy automatically provides Interactive Demo Mode.
