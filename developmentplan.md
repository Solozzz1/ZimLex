A single-machine Next.js web app (development server on localhost) that provides:

searchable multi-language dictionary focused on Zimbabwean indigenous languages.

store words, glosses/definitions, part of speech, contextual examples, synonyms, and translations into multiple languages (Shona, Chewa, etc).

fast fuzzy/full-text search (local, using SQLite FTS5).

simple admin/import interface to load your existing translation files (JSON/CSV).

clean, responsive UI for demonstrations (search box, results list, word detail with side-by-side language columns).

lightweight tech suitable for a final-year demo.

2 — Tech stack & rationale

Frontend + backend: Next.js (App Router or Pages — I recommend App Router if you’re comfortable, but Pages is fine too). Provides server routes and SSR if needed.

Database: SQLite with FTS5 for full text search (no extra services; file stored in project).

DB access: better-sqlite3 (synchronous, easy to use) OR Prisma with SQLite (Prisma adds type safety/migrations).

Recommendation: use Prisma + SQLite if you want typed models & migrations; use better-sqlite3 if you want minimal setup. I include both options in places below—pick one.

UI: React components (Tailwind CSS recommended for quick, clean styling).

i18n (UI strings): next-translate or Next.js built-in i18n for UI.

Dictionary data translations: stored in DB (translation rows per language), not in i18n files.

Search: SQLite FTS5 virtual table + trigram / fuzzy matching fallback.

Dev environment: Node 18+, pnpm or npm.

Tests: Jest + React Testing Library for a couple of critical tests (search returns expected results).

3 — Data model (SQL / Prisma schema)
3.1 Minimal relational schema (works for SQLite; supports multiple languages)
-- core tables
CREATE TABLE languages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE, -- e.g. "en", "sn", "ny"
  name TEXT NOT NULL
);

CREATE TABLE words (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  lemma TEXT NOT NULL, -- canonical form in a "base" language (choose English or a canonical language)
  pos TEXT,            -- part of speech: noun, verb, adj...
  glossary TEXT,       -- optional domain, e.g. "science"
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE translations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  word_id INTEGER NOT NULL REFERENCES words(id) ON DELETE CASCADE,
  language_id INTEGER NOT NULL REFERENCES languages(id),
  text TEXT NOT NULL,   -- the translated word/phrase
  definition TEXT,      -- fuller definition / contextual notes
  example TEXT,         -- sample sentence in that language
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(word_id, language_id)
);

-- synonyms relation (optional)
CREATE TABLE synonyms (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  translation_id INTEGER NOT NULL REFERENCES translations(id),
  synonym_text TEXT NOT NULL
);

3.2 FTS5 table for fast search (recommended)
-- will be used for search across lemma + translations + definitions
CREATE VIRTUAL TABLE word_search USING fts5(
  words_lemma,
  translations_text,
  translations_definition,
  content=''
);
-- Every time you insert/update words/translations, update this table accordingly.

3.3 Prisma schema (if you choose Prisma)
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = "file:./dev.db"
}

model Language {
  id   Int    @id @default(autoincrement())
  code String @unique
  name String
  translations Translation[]
}

model Word {
  id        Int         @id @default(autoincrement())
  lemma     String
  pos       String?
  glossary  String?
  createdAt DateTime    @default(now())
  translations Translation[]
}

model Translation {
  id         Int      @id @default(autoincrement())
  word       Word     @relation(fields: [wordId], references: [id], onDelete: Cascade)
  wordId     Int
  language   Language @relation(fields: [languageId], references: [id], onDelete: Cascade)
  languageId Int
  text       String
  definition String?
  example    String?
  createdAt  DateTime @default(now())

  @@unique([wordId, languageId])
}

4 — Project file structure (recommended)
/my-dictionary/
├─ package.json
├─ prisma/ (if using Prisma)
│   └─ schema.prisma
├─ db/ dev.db        (SQLite file)
├─ scripts/
│   └─ seed.js
├─ app/ or pages/    (Next.js app)
│   ├─ layout.tsx
│   ├─ page.tsx      (home)
│   ├─ search/route.ts (API)
│   └─ words/[id]/page.tsx
├─ components/
│   ├─ SearchBox.tsx
│   ├─ WordCard.tsx
│   └─ LanguageSelector.tsx
├─ lib/
│   ├─ db.ts         (db access wrapper; prisma client or better-sqlite3)
│   └─ search.ts
├─ public/
└─ README.md

5 — API design (minimal endpoints for demo)

Implement Next.js API Route Handlers (server functions) or App Router route.ts files.

GET /api/languages — list available languages.

POST /api/import — upload JSON/CSV translation file (admin, local only).

GET /api/search?q=...&lang=sn&page=1 — search across lemma & translations (supports fuzzy & FTS).

Returns list of matches with highlights and language snippets.

GET /api/words/:id — get full word + translations in all languages.

POST /api/words — (admin) create new word + translations (for seeding/demo).

PUT /api/words/:id — update.

DELETE /api/words/:id — delete.

Security: Since app runs on localhost for demo, keep API open but hide admin pages behind a simple password stored in an .env.local (not required for grading but good practice).

6 — Search & fuzzy matching approach

Primary: SQLite FTS5 table word_search. Populate rows that combine lemma + all translations text + definitions.

Secondary: For fuzzy queries or misspellings, use LIKE queries and/or the edit distance approach:

Compute levenshtein in JS (on small dataset OK) or use soundex/LIKE '%...%'.

Sorting: rank by FTS BM25 score (FTS5 has bm25() functions if compiled) or by heuristic: exact lemma match first, then translations exact, then FTS phrase match, then fuzzy matches.

7 — Import plan for your existing translation files

You said you already have translation files in different languages (Shona, Chewa...). Here's how to import:

Decide file format: prefer JSON or CSV with columns:

lemma (or original word)

language_code (e.g., sn, ny, en)

translation

definition (optional)

example (optional)

pos (optional)

glossary (optional)

Add import API or script:

scripts/import-json.js:

parse the JSON

for each entry: upsert languages (if not exist), upsert words (by lemma), upsert translations.

update word_search FTS table for the word.

Example import invocation (node):

node scripts/import-json.js data/shona.json


Also build a small admin page /admin/import that accepts a local file upload and calls /api/import (fine for local demo).

8 — UI pages & components (priority order for demo)

Home / Search (/) — big search bar, language selector, recent/popular words.

Search Results (/search?q=...&lang=sn) — list of results with snippet & confidence.

Word Detail (/words/:id) — show lemma, POS, then a side-by-side table of translations for each selected language (columns for each language), examples, synonyms.

Admin/Import (/admin/import) — local-only interface to load JSON/CSV seed files.

About / Project Info — include objectives and documentation for assessors.

UI quick wins:

Use Tailwind for quick styling.

Keep layout simple: left column filters (language), right column results.

Pagination: simple "Load more".

9 — Implementation steps (concrete commands & minimal code snippets)
9.1 Quick setup (Prisma + Next)
# create project
mkdir multi-dict && cd multi-dict
npm init -y
npm i next react react-dom prisma @prisma/client tailwindcss postcss autoprefixer
npx prisma init --datasource-provider sqlite
# update prisma/schema.prisma with model above
npx prisma migrate dev --name init
# create dev.db automatically with migration

9.2 Example: lib/db (Prisma)
// lib/db.ts
import { PrismaClient } from '@prisma/client';
const prisma = globalThis.__prisma ?? new PrismaClient();
if (process.env.NODE_ENV === 'development') globalThis.__prisma = prisma;
export default prisma;

9.3 Example: API search route (simplified)
// app/api/search/route.ts (Next.js app router)
import prisma from '@/lib/db';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = url.searchParams.get('q') || '';
  const lang = url.searchParams.get('lang') || 'en';

  // simple search example (prisma)
  const matches = await prisma.translation.findMany({
    where: {
      text: { contains: q, mode: 'insensitive' },
      language: { code: lang }
    },
    include: { word: true, language: true },
    take: 50
  });
  return new Response(JSON.stringify(matches), { status: 200 });
}


For production-like FTS: run raw SQL on SQLite FTS5 table or use Prisma $queryRaw to leverage FTS.

9.4 Seed script (example)
// scripts/seed.js (node)
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main(){
  const en = await prisma.language.upsert({ where: { code: 'en' }, update:{}, create: { code: 'en', name: 'English' }});
  const sn = await prisma.language.upsert({ where: { code: 'sn' }, update:{}, create: { code: 'sn', name: 'Shona' }});
  const w = await prisma.word.create({ data: { lemma: 'water', pos: 'noun' }});
  await prisma.translation.create({ data: { wordId: w.id, languageId: en.id, text: 'water', definition: 'Liquid H2O' }});
  await prisma.translation.create({ data: { wordId: w.id, languageId: sn.id, text: 'mvura', definition: 'mvura - shona for water' }});
}
main().catch(e=>{console.error(e);process.exit(1)}).finally(()=>prisma.$disconnect());

10 — Local run & demo instructions

npm install

(If Prisma) npx prisma migrate dev --name init and npx prisma generate

node scripts/seed.js (or run import)

npm run dev (Next starts on http://localhost:3000)

Open browser, demo search and word detail, show import page and seed.

11 — Testing & validation (what assessors want)

Create a short test checklist and small automated tests:

Manual checklist for demo:

 Can search English lemma and get Shona/others side-by-side.

 Fuzzy search returns results for small typo (e.g. watr → water).

 Import page successfully imports one JSON file and new words appear.

 Word detail page shows example sentences and definitions.

 UI language selector toggles interface strings (optional).

Automated tests (optional but nice):

Jest test that GET /api/search?q=water returns at least one result.

Unit test that scripts/import-json.js increases translation counts.

12 — Timeline / Milestones (for project report — local development)

This is a suggested schedule you can include in your Chapter 3/Methodology. (Assume single developer; adjust to semester dates.)

Week 1: Project setup, schema design, choose DB approach, seed minimal data.

Week 2: Implement backend API endpoints (languages, search, words CRUD).

Week 3: Implement FTS search and fuzzy fallback; seed more data.

Week 4: Build main UI pages (Search, Word detail, Admin import).

Week 5: Polish UI, add i18n for interface, prepare demo dataset.

Week 6: Testing, documentation, write up methodology and evaluation.

Buffer/Presentation week: Prepare slides & live demo.

(Keep timeline in your report as a Gantt chart if required — simple 6-week plan is fine for college demo.)

13 — Mapping to your stated objectives (useful for defense)

Multilingual Access — DB design supports many languages via languages + translations.

Adaptation to Tech — modern stack (Next.js + SQLite) and search (FTS5).

24/7 Availability — it’s local; for demonstration mention 'always available while dev server running'.

User-Friendly Interface — UI pages list and word detail with examples.

Support for Researchers — import and search features allow quick retrieval of scientific and technical glossaries.

Reduce Paperwork — easy import from existing files and searchable DB.

14 — Demonstration & evaluation plan (for viva)

Prepare 4 short tasks you’ll execute live (each 1–2 minutes):

Show search for English lemma → display Shona + Chewa translations and examples.

Show fuzzy search for misspelt word returning correct result.

Upload a small JSON through the admin import and show new word appears.

Show how a researcher could add domain glossary tag (e.g. “science”) and filter results by glossary.

Include screenshots in your report and a short how to run in README.md.

15 — Risks & mitigation

Risk: SQLite FTS not enabled in some Node builds. Mitigation: use Prisma raw queries or fallback to JS-based search & LIKE.

Risk: Large dataset → SQLite performance degrade. But for a college demo with thousands of rows SQLite is fine.

Risk: Time — keep minimal MVP: search + word detail + import. Extras only if time allows.

16 — Deliverables you should produce

Fully working Next.js app on localhost:3000.

dev.db seeded with sample dataset.

README.md with run instructions and short demo script.

scripts/import-json.js to import translation files.

Short test suite + sample dataset.

Project report linking CHAP 1 objectives to implemented features.

17 — Example README.md quick start (put in project)
# Multi-Language Dictionary (Local Demo)

## Requirements
- Node 18+
- npm / pnpm

## Setup
1. `npm install`
2. (Prisma) `npx prisma migrate dev --name init`
3. `node scripts/seed.js`
4. `npm run dev`
5. Open `http://localhost:3000`

## Import
Use `/admin/import` to import JSON/CSV files.

18 — Small code snippets you can copy (FTS update function)

If you use raw SQLite for FTS, run this after adding word/translations:

INSERT INTO word_search(rowid, words_lemma, translations_text, translations_definition)
VALUES(?, ?, ?, ?);
-- or use REPLACE INTO when updating


In Node (better-sqlite3):

const db = new Database('./db/dev.db');
const stmt = db.prepare(`REPLACE INTO word_search(rowid, words_lemma, translations_text, translations_definition) VALUES(?, ?, ?, ?)`);
stmt.run(wordId, lemma, translationsConcat, definitionsConcat);