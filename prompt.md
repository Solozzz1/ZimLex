Build a Local Multi-Language Dictionary Web App (Next.js + SQLite) for Final-Year College Project

System Overview

You are to design and fully implement a simple but complete Multi-Language Dictionary Web Application for a final-year college project.
The app must be built using Next.js (React framework) with SQLite as the database, and it must run entirely on localhost (no external servers or cloud services).
The project should demonstrate clear architecture, modern design, and alignment with stated academic objectives, but it must remain lightweight and practical for local demonstration.

🎯 Project Purpose

To provide an easy-to-use digital dictionary platform that supports multiple indigenous Zimbabwean languages (such as Shona, Chewa, Ndebele, etc.), helping users look up word meanings, translations, parts of speech, and contextual examples across languages.

The application must:

Be intuitive and fast on localhost.

Allow search and browsing by words in multiple languages.

Display translations side-by-side.

Enable importing of language data from provided files.

Meet educational objectives of promoting indigenous languages and reducing paper-based dictionaries.

🧱 Tech Stack Requirements

Frontend + Backend: Next.js (latest version)

Database: SQLite (local file)

ORM / DB Layer: Prisma ORM (preferred) or better-sqlite3 if simpler

Styling: Tailwind CSS

Language Handling: Built-in i18n or next-translate for UI text

Search Engine: SQLite FTS5 for full-text search

Environment: Localhost only (no cloud deployment)

Language Files:
Indigenous Zimbabwean language data files (JSON or CSV) already exist and will be located in the project root directory, containing words, definitions, and translations in different languages (e.g., English–Shona, English–Chewa, etc.).
The app must include a script or admin route to import these files into the database.

📂 Expected Project Structure
/multi-lang-dictionary/
├─ app/ (Next.js app directory)
│   ├─ page.tsx (search/home)
│   ├─ words/[id]/page.tsx (word detail)
│   ├─ api/
│   │   ├─ search/route.ts
│   │   ├─ words/route.ts
│   │   └─ import/route.ts
├─ components/
│   ├─ SearchBox.tsx
│   ├─ WordCard.tsx
│   ├─ LanguageSelector.tsx
│   └─ Layout.tsx
├─ lib/
│   ├─ db.ts
│   └─ search.ts
├─ prisma/
│   └─ schema.prisma
├─ db/
│   └─ dev.db
├─ data/
│   ├─ shona.json
│   ├─ chewa.json
│   ├─ ndebele.json
│   └─ english.json
├─ scripts/
│   └─ import-json.js
├─ public/
├─ package.json
└─ README.md

🗄️ Database Schema (Prisma)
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


Also create a Virtual FTS5 Table for search:

CREATE VIRTUAL TABLE word_search USING fts5(
  lemma,
  translation,
  definition,
  content=''
);

🔌 API Endpoints
Endpoint	Method	Description
/api/search?q=word&lang=sn	GET	Search words by lemma or translation
/api/words/:id	GET	Retrieve full word details with all translations
/api/words	POST	Add new word and translations
/api/import	POST	Import JSON/CSV translation files from project root (/data/)
/api/languages	GET	List all supported languages
🧩 UI Requirements

Home/Search Page

Prominent search box.

Language selector dropdown.

Search results displayed with matching words and short definitions.

Word Detail Page

Show the lemma, part of speech, and a table of translations per language.

Display example sentences and synonyms if available.

Admin Import Page

Local-only interface for importing the JSON/CSV files.

Responsive Layout

Must look good on both desktop and mobile (simple Tailwind design).

🔍 Search Behavior

Use SQLite FTS5 for full-text search in lemma, translation, and definition fields.

If no FTS match found, fallback to simple LIKE or fuzzy search using Levenshtein (optional).

Rank results by relevance (exact matches > partial > fuzzy).

📦 Data Import Logic

The AI must create a Node script (scripts/import-json.js) that automatically imports all files in /data/ folder into the database.

Each JSON file contains structured data like:

[
  {
    "lemma": "water",
    "language_code": "sn",
    "translation": "mvura",
    "definition": "mvura - Shona for water",
    "example": "Mvura inotonhora",
    "pos": "noun"
  },
  ...
]


The script should create missing languages, insert or update words and translations, and refresh the FTS table.

🧪 Testing & Demonstration

Include a simple test script or sample data seeding:

scripts/seed.js with a few sample words for quick demo.

Verify that:

Searching “water” returns “mvura”.

Imported translations appear correctly.

🧭 Functional Requirements Summary

✅ Run entirely on localhost (npm run dev)
✅ Provide multi-language search (Shona, Chewa, etc.)
✅ Display word definitions, examples, and translations
✅ Allow import from existing data files in /data/
✅ Clean, responsive UI with Tailwind CSS
✅ Minimal dependencies — no cloud APIs or auth systems
✅ Ready for academic demonstration

🧰 Developer Tasks for the AI Agent

Initialize a new Next.js project with Tailwind CSS and Prisma (SQLite).

Define the Prisma schema above and generate migrations.

Create SQLite FTS5 table and hook it to word/translation data.

Build all API endpoints (/api/search, /api/words, /api/import, /api/languages).

Build main UI pages:

/ → search and list results

/words/[id] → full word detail view

/admin/import → import interface

Implement data import script for indigenous language files in /data/.

Seed database with a few sample records.

Include a complete README.md with setup, run, and import instructions.

Ensure app starts with npm run dev and works offline on http://localhost:3000.

Follow clean coding and readability best practices (for academic submission).

🏁 Output Expectations

At completion, the AI agent should produce:

A fully working Next.js + SQLite dictionary app (ready to run locally).

All code files organized under /multi-lang-dictionary/.

README.md with setup & demo guide.

Example data files in /data/ folder.

Basic UI ready for demo (search, results, import).

No external dependencies beyond npm packages.

🧠 Development Hints

Keep the interface simple and responsive using Tailwind.

Use TypeScript if possible for clarity.

Optimize for readability and educational grading (clean folder structure, comments, and documentation).

Mention in comments where language data files (/data/) are used.

All database interactions should handle missing data gracefully.