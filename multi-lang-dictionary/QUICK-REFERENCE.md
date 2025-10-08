# Quick Reference Guide

## npm Scripts

### Development
```bash
npm run dev              # Start development server
npm run build            # Build for production
npm start                # Start production server
npm run lint             # Run linter
```

### Database & Search
```bash
npm run rebuild-index    # Rebuild FTS5 search index
npm run test-search      # Test search accuracy
npm run import           # Import language data
npm run prisma:studio    # Open database viewer
npm run db:migrate       # Run database migrations
```

### Testing
```bash
npm run test             # Run tests in watch mode
npm run test:once        # Run tests once
```

## Common Tasks

### Rebuild Search Index
When to use: After importing new data or if search isn't working properly
```bash
npm run rebuild-index
```

### Test Search Functionality
```bash
npm run test-search
```

### Import Language Data
```bash
npm run import
```

## File Structure

```
multi-lang-dictionary/
├── app/                    # Next.js pages and API routes
│   ├── api/               # API endpoints
│   │   ├── search/        # Search API
│   │   ├── words/         # Word CRUD
│   │   └── import/        # Data import
│   ├── page.tsx           # Home page
│   ├── about/             # About page
│   └── admin/import/      # Import interface
├── lib/                   # Utility libraries
│   ├── search.ts          # Enhanced search logic
│   ├── db.ts              # Database client
│   └── validation.ts      # Input validation
├── scripts/               # Maintenance scripts
│   ├── rebuild-fts5-index.js     # Rebuild search
│   ├── test-search-accuracy.js   # Test search
│   └── import-json.js            # Import data
├── prisma/                # Database
│   ├── schema.prisma      # Database schema
│   └── db/dev.db          # SQLite database
└── data/                  # Language JSON files
```

## Troubleshooting

### Search Not Finding Results
1. Rebuild the FTS5 index: `npm run rebuild-index`
2. Test search: `npm run test-search`
3. Check if word exists in database

### Server Won't Start
1. Kill Node processes: `taskkill /F /IM node.exe`
2. Delete .next folder: `Remove-Item -Recurse -Force .next`
3. Restart: `npm run dev`

### Database Issues
1. Open Prisma Studio: `npm run prisma:studio`
2. Check database integrity
3. Run migrations: `npm run db:migrate`

## URLs

- **Home:** http://localhost:3000
- **About:** http://localhost:3000/about
- **Import:** http://localhost:3000/admin/import
- **API Docs:** See `/app/api/` folder

## Search Features

### Single Word Search
- Exact match
- Prefix matching (word*)
- Searches lemma and translations

### Multi-Word Search
- Phrase matching ("exact phrase")
- All words (word1 AND word2)
- Any word (word1 OR word2)

### Language Filtering
- Filter by language code (en, sn, ny, xh)
- Searches in selected language translations

### Fuzzy Search (Automatic Fallback)
- Activates when FTS5 finds no results
- Uses Levenshtein distance
- Searches lemma, translation, and definition

