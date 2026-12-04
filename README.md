
# ZimLex
### Multilingual Indigenous Language Dictionary & Digital Knowledge Platform

**Bridging Languages. Preserving Knowledge. Connecting Communities.**

ZimLex is a web-based multilingual dictionary and digital language knowledge management platform designed to document, organise, preserve and improve access to Zimbabwean indigenous languages through technology.

The platform provides a centralised, searchable environment where users can discover words, explore translations, understand definitions, examine contextual examples and access linguistic information across multiple supported languages.

Initially focusing on Zimbabwean indigenous languages, ZimLex is designed to support multilingual communication, educational research, terminology development and the preservation of linguistic knowledge.

Built with Next.js, React, SQLite and SQLite FTS5, the initial implementation prioritises simplicity, performance, data integrity and local deployment without requiring complex external infrastructure.

---

## 1. Project Overview

Languages are important carriers of cultural identity, knowledge, history and communication. However, accessing reliable digital dictionaries and structured multilingual resources for many indigenous African languages remains challenging.

ZimLex seeks to address this challenge by providing a modern digital platform for organising and retrieving multilingual linguistic information.

Rather than functioning as a conventional static dictionary, ZimLex uses a structured relational database to associate words with their translations, definitions, grammatical classifications, synonyms and contextual examples.

The platform also provides data administration and bulk-import capabilities, making it possible to integrate existing translation datasets and progressively expand its dictionary.

### Project Vision

To establish an accessible digital knowledge platform that contributes to the preservation, documentation and technological advancement of Zimbabwean indigenous languages.

### Project Mission

To simplify multilingual communication and knowledge access through a structured, searchable and extensible digital dictionary connecting indigenous languages with one another and with internationally used languages.

### Core Objectives

- Preserve and digitally document Zimbabwean indigenous language vocabulary.
- Improve access to multilingual translations and definitions.
- Provide efficient full-text and fuzzy dictionary search.
- Support contextual understanding through example sentences and synonyms.
- Facilitate research involving indigenous languages and specialised terminology.
- Simplify dictionary expansion through structured JSON and CSV imports.
- Provide an intuitive and accessible user experience.
- Establish a foundation for future language technology innovations.

---

## 2. Core Features

ZimLex is organised around the following functional capabilities.

### 2.1 Multilingual Dictionary

- Search and retrieve words across supported languages.
- Display corresponding translations in multiple languages.
- Access word definitions and contextual explanations.
- Display grammatical classifications (parts of speech).
- Explore synonyms and alternative expressions.
- View example sentences demonstrating contextual usage.

### 2.2 Intelligent Search and Retrieval

The search engine is designed to provide efficient dictionary retrieval through:

- Exact word matching.
- Partial word matching.
- Full-text search across dictionary entries.
- Search across translations and definitions.
- Fuzzy matching for minor spelling mistakes.
- Search relevance ranking.
- Highlighted search results and contextual snippets.

SQLite FTS5 serves as the primary full-text search engine, with JavaScript-based fuzzy matching providing supplementary retrieval capabilities.

### 2.3 Language Management

The system supports a flexible language registration structure.

Each language is identified by a unique language code and associated with its translations.

Initial language examples include:

| Language | Code |
|---|---|
| English | en |
| Shona | sn |
| Chewa | ny |
| Ndebele | nd |

Additional languages can be registered without creating separate database tables.

### 2.4 Dictionary Administration

Administrative capabilities are intended to support:

- Creating dictionary entries.
- Updating existing words and translations.
- Managing supported languages.
- Editing definitions and contextual examples.
- Managing synonyms.
- Organising domain-specific terminology.
- Removing incorrect or duplicate entries.

### 2.5 Bulk Data Import

ZimLex supports structured dictionary data integration through:

- JSON files.
- CSV files.
- Automated language registration.
- Word and translation insertion.
- Duplicate detection.
- Data validation.
- Import error reporting.

### 2.6 Research and Knowledge Support

The platform is designed to accommodate specialised terminology and research-related vocabulary.

Possible terminology categories include:

- Science and technology.
- Education.
- Agriculture.
- Health.
- Engineering.
- Information technology.
- General communication.

These categories make it easier to organise and retrieve terminology relevant to different academic and professional disciplines.

---

## 3. Technology Stack

ZimLex uses a lightweight JavaScript-based technology stack.

| Technology | Purpose |
|---|---|
| Next.js | Full-stack web application framework |
| React | User interface development |
| TypeScript | Type-safe application development |
| Tailwind CSS | Responsive interface styling |
| SQLite | Relational database |
| SQLite FTS5 | Full-text search and indexing |
| Prisma ORM | Database access and migrations |
| JavaScript | Fuzzy matching and application logic |
| Node.js | Application runtime |
| Jest | Automated testing |
| React Testing Library | Component testing |

### Technology Architecture

The system follows a layered architecture:

1. **Presentation Layer:** Provides the user-facing dictionary, search interface and administrative dashboard.
2. **Application Layer:** Handles business logic, API endpoints, validation and dictionary operations.
3. **Data Access Layer:** Manages database interactions through Prisma and dedicated SQL queries.
4. **Database Layer:** Stores dictionary entries, languages, translations and associated information.
5. **Search Layer:** Uses SQLite FTS5 and supplementary fuzzy matching for efficient retrieval.

### Database Design

The initial relational database consists of the following principal entities:

| Entity | Description |
|---|---|
| Language | Stores supported languages and their codes. |
| Word | Stores canonical dictionary entries. |
| Translation | Stores language-specific translations, definitions and examples. |
| Synonym | Stores alternative expressions associated with translations. |
| WordSearch | FTS5 virtual table supporting full-text retrieval. |

The database is designed to support multiple languages through relational associations rather than language-specific database structures.

---

## 4. Project Structure

The recommended project organisation is:

```text
zimlex/
│
├── app/
│   ├── api/
│   │   ├── languages/
│   │   │   └── route.ts
│   │   ├── search/
│   │   │   └── route.ts
│   │   ├── words/
│   │   │   ├── route.ts
│   │   │   └── [id]/
│   │   │       └── route.ts
│   │   └── import/
│   │       └── route.ts
│   │
│   ├── admin/
│   │   ├── page.tsx
│   │   ├── words/
│   │   └── import/
│   │
│   ├── search/
│   │   └── page.tsx
│   │
│   ├── words/
│   │   └── [id]/
│   │       └── page.tsx
│   │
│   ├── languages/
│   ├── about/
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
│
├── components/
│   ├── SearchBox.tsx
│   ├── SearchResults.tsx
│   ├── WordCard.tsx
│   ├── WordDetails.tsx
│   ├── LanguageSelector.tsx
│   └── admin/
│
├── lib/
│   ├── db.ts
│   ├── search.ts
│   ├── validation.ts
│   └── import.ts
│
├── prisma/
│   └── schema.prisma
│
├── db/
│   └── dev.db
│
├── scripts/
│   ├── seed.js
│   └── import-json.js
│
├── data/
│   └── samples/
│
├── tests/
│
├── public/
│
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
├── next.config.ts
├── README.md
└── LICENSE
```

The structure may evolve as implementation progresses, but application logic, database access, UI components and import utilities should remain logically separated.

---

## 5. System Requirements

Before setting up ZimLex, ensure that the development environment has the following:

- Node.js and npm.
- Git.
- A code editor such as Visual Studio Code.
- A modern web browser.
- An operating system supporting Node.js.

Recommended development tools:

- Node.js 18+ as specified in the initial project requirements.
- npm or pnpm.
- Prisma CLI.
- SQLite database inspection utility (optional).

Check your installations:

```bash
node --version
npm --version
git --version
```

---

## 6. Installation and Setup

### Step 1: Clone the Repository

```bash
git clone <repository-url>
```

Navigate into the project directory:

```bash
cd zimlex
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file in the project root.

Example:

```env
DATABASE_URL="file:./dev.db"

ADMIN_PASSWORD="change-this-password"

NODE_ENV="development"
```

Do not commit actual credentials or sensitive environment configuration to version control.

A `.env.example` file should be maintained to document required configuration variables.

### Step 4: Initialise the Database

If Prisma is being used:

```bash
npx prisma generate
```

Run the initial database migration:

```bash
npx prisma migrate dev --name init
```

### Step 5: Initialise Dictionary Data

Populate the database using the available seed script:

```bash
node scripts/seed.js
```

Alternatively, import an existing translation dataset using the import utility.

### Step 6: Start the Development Server

```bash
npm run dev
```

The application should become accessible at:

http://localhost:3000

---

## 7. Dictionary Data Management

ZimLex is designed to integrate existing multilingual translation datasets.

### Supported Import Formats

JSON and CSV are the initial supported data formats.

### Example JSON Structure

```json
[
  {
    "lemma": "water",
    "pos": "noun",
    "glossary": "general",
    "translations": [
      {
        "language_code": "en",
        "text": "water",
        "definition": "A liquid essential for life.",
        "example": "Water is essential for human survival."
      },
      {
        "language_code": "sn",
        "text": "mvura",
        "definition": "Mvura inodiwa pakurarama.",
        "example": "Ndinonwa mvura zuva nezuva."
      },
      {
        "language_code": "ny",
        "text": "madzi",
        "definition": "Water used for drinking and other purposes.",
        "example": "Madzi ndi ofunika pa moyo."
      }
    ]
  }
]
```

The example illustrates the proposed import structure and should be adapted to the actual import parser implementation.

### Importing a Dataset

Example:

```bash
node scripts/import-json.js data/shona.json
```

The import process should:

1. Read the selected file.
2. Validate its structure.
3. Identify the associated languages.
4. Register missing languages.
5. Create or update dictionary entries.
6. Insert associated translations.
7. Update the full-text search index.
8. Generate an import summary.

### Data Integrity

Import operations should validate records before insertion.

Duplicate entries, missing language codes, invalid translations and malformed records should be identified and reported.

Database transactions should be used to maintain consistency during bulk imports.

---

## 8. API Structure

The application exposes internal API endpoints for dictionary operations.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/languages` | Retrieve supported languages. |
| GET | `/api/search` | Search dictionary entries. |
| GET | `/api/words/[id]` | Retrieve a complete dictionary entry. |
| POST | `/api/words` | Create a dictionary entry. |
| PUT | `/api/words/[id]` | Update an existing entry. |
| DELETE | `/api/words/[id]` | Delete an entry. |
| POST | `/api/import` | Import dictionary datasets. |

### Search API Example

Request:

```http
GET /api/search?q=water&lang=en&page=1
```

Expected response structure:

```json
{
  "query": "water",
  "language": "en",
  "results": [],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 0
  }
}
```

The response above represents the proposed API contract, not a populated live response.

Administrative endpoints should require appropriate authorisation and server-side input validation.

---

## 9. Search Engine Implementation

ZimLex uses a layered search approach.

### Primary Search: SQLite FTS5

FTS5 indexes relevant dictionary information, including:

- Canonical words.
- Translated words.
- Definitions.
- Contextual information.

This allows the application to retrieve matching entries efficiently.

### Supplementary Search: Fuzzy Matching

Fuzzy matching is intended to accommodate minor spelling mistakes and variations.

Possible implementation techniques include:

- Levenshtein distance.
- Partial string matching.
- Normalised text comparison.
- Search relevance scoring.

### Search Ranking

Search results should prioritise:

1. Exact matches.
2. Exact translation matches.
3. Full-text matches.
4. Partial matches.
5. Fuzzy matches.

Search indexing must remain synchronised with dictionary insertions, updates and deletions.

---

## 10. Testing and Quality Assurance

Testing should cover the application's major functional components.

### Functional Testing

- Confirm that supported languages can be retrieved.
- Verify dictionary searches.
- Confirm translation relationships.
- Verify definitions and examples.
- Test fuzzy search using misspelt words.
- Validate JSON and CSV imports.
- Test dictionary creation and modification.
- Confirm data persistence after restarting the application.

### Automated Testing

Recommended testing areas include:

- Dictionary search functions.
- API endpoint responses.
- Database operations.
- Import validation.
- Translation relationships.
- Critical React components.

Example test command:

```bash
npm test
```

The actual test command should match the scripts configured in `package.json`.

### Quality Objectives

The application should prioritise:

- Accuracy of dictionary information.
- Reliable data relationships.
- Consistent search results.
- Responsive user interfaces.
- Maintainable source code.
- Secure administrative operations.

---

## 11. Development Roadmap

ZimLex will be developed incrementally.

| Phase | Focus | Expected Outcome |
|---|---|---|
| Phase 1 | Project foundation | Initial application and configuration |
| Phase 2 | Database architecture | Functional multilingual database |
| Phase 3 | Dictionary management | Word and translation operations |
| Phase 4 | Search implementation | Full-text and fuzzy retrieval |
| Phase 5 | Frontend development | Search and dictionary interfaces |
| Phase 6 | Data integration | JSON/CSV import functionality |
| Phase 7 | Testing and refinement | Validated application |
| Phase 8 | Documentation and demonstration | Complete MVP presentation |

### Initial MVP Priorities

The first functional release should concentrate on:

1. Multilingual dictionary search.
2. Word and translation management.
3. Dictionary detail pages.
4. JSON and CSV imports.
5. Reliable SQLite storage.
6. Full-text search.
7. Responsive user interface.

Additional features should only be introduced once these core capabilities are dependable.

---

## 12. Future Development Roadmap

ZimLex is designed with future extensibility in mind.

Potential enhancements include:

### AI-Assisted Language Support

- AI-assisted translation suggestions.
- Contextual definition generation.
- Linguistic information extraction.
- Human-reviewed terminology recommendations.

AI-generated content must be clearly distinguished from verified dictionary entries.

### Voice and Pronunciation

- Speech-to-text dictionary searches.
- Word pronunciation assistance.
- Audio recordings of indigenous language vocabulary.
- Voice-enabled language exploration.

### Educational Integration

- Vocabulary exercises.
- Interactive language learning.
- Word-of-the-day functionality.
- Language proficiency exercises.

### Offline and Mobile Access

- Progressive Web App support.
- Offline dictionary access.
- Local content caching.
- Mobile-friendly dictionary experiences.

### Research and Institutional Integration

- Public dictionary APIs.
- Research-oriented terminology collections.
- Institutional dataset integration.
- Expanded regional language support.

---

## 13. Security and Data Protection

Although the initial release is intended for local deployment, security remains an important design consideration.

Recommended practices include:

- Protecting administrative functionality.
- Validating all incoming data.
- Restricting dictionary modification endpoints.
- Using parameterised database queries.
- Protecting environment variables.
- Restricting uploaded file types and sizes.
- Maintaining database backups.
- Recording administrative changes where appropriate.

The local development configuration should not automatically be considered production-ready.

---

## 14. Project Scope and Limitations

The initial ZimLex implementation is designed as a lightweight local web application.

Its principal scope includes multilingual dictionary management, structured translations, full-text search, fuzzy matching and bulk dataset imports.

The initial release does not inherently provide:

- Automated AI translation.
- Speech recognition.
- Voice synthesis.
- Cloud-hosted synchronisation.
- A native Android or iOS application.
- A verified comprehensive dictionary for every Zimbabwean language.

The accuracy and completeness of dictionary information depend on the quality, coverage and verification of the imported linguistic datasets.

These capabilities may be considered in subsequent development phases.

---

## 15. Contribution Guidelines

Contributions are welcome, particularly those that improve dictionary coverage, linguistic accuracy, accessibility and technical reliability.

Potential contribution areas include:

- Indigenous language datasets.
- Translation verification.
- Dictionary definitions.
- Contextual example sentences.
- Search improvements.
- Interface enhancements.
- Bug fixes and testing.
- Documentation improvements.

Contributors should ensure that submitted linguistic information is accurate, appropriately sourced and properly reviewed.

Suggested contribution workflow:

1. Fork the repository.
2. Create a feature branch.
3. Implement the proposed changes.
4. Test the changes.
5. Submit a pull request with a clear description.

---

## 16. Project Philosophy

ZimLex is built around several guiding principles:

**Preservation:** Indigenous languages deserve meaningful representation in modern digital environments.

**Accessibility:** Linguistic knowledge should be easy to discover and understand.

**Accuracy:** Dictionary information should be structured, contextual and verifiable.

**Inclusivity:** The platform should accommodate multiple languages and diverse users.

**Extensibility:** The architecture should allow additional languages, datasets and technologies to be integrated over time.

**Sustainability:** The initial implementation should remain lightweight, maintainable and practical to operate.

---

## 17. Project Information

**Project Name:** ZimLex

**Full Title:** Multilingual Indigenous Language Dictionary and Digital Knowledge Platform

**Primary Focus:** Zimbabwean indigenous languages.

**Application Type:** Full-stack web application.

**Initial Deployment:** Local development environment.

**Frontend:** Next.js and React.

**Backend:** Next.js API Route Handlers.

**Database:** SQLite.

**Search Engine:** SQLite FTS5 with supplementary fuzzy matching.

**Data Integration:** JSON and CSV.

**Project Status:** Initial development / MVP.

---

## 18. Acknowledgement

ZimLex is motivated by the need to strengthen the digital representation of indigenous languages and make multilingual knowledge more accessible through practical technology.

By combining structured linguistic information, modern web technologies and efficient information retrieval, the project seeks to establish a foundation for preserving and expanding indigenous language resources.

**ZimLex — Bridging Languages. Preserving Knowledge. Connecting Communities.**

---

*For project documentation, installation guidance, technical specifications and development updates, refer to the repository documentation.*

