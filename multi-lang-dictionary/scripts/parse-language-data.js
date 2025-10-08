const fs = require('fs');
const path = require('path');

// Function to parse Shona glossary entries
function parseShonaEntries(content) {
    const entries = [];
    const lines = content.split('\n');

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();

        // Look for pattern: English Word <Shona Translation> Tsan. Definition
        const match = line.match(/^([A-Z][A-Za-z\s\(\)]+)\s*<([^>]+)>\s*Tsan\.\s*(.+)$/);

        if (match) {
            const [, englishWord, shonaTranslation, definition] = match;

            // Extract part of speech if present
            let pos = null;
            const posMatch = englishWord.match(/\(([^)]+)\)/);
            if (posMatch) {
                pos = posMatch[1];
            }

            // Clean up the lemma (remove part of speech)
            const lemma = englishWord.replace(/\s*\([^)]+\)/, '').trim();

            entries.push({
                lemma: lemma,
                pos: pos,
                language_code: 'sn',
                translation: shonaTranslation.trim(),
                definition: definition.trim(),
                example: null,
                glossary: 'science'
            });
        }
    }

    return entries;
}

// Function to parse Chewa glossary entries
function parseChewaEntries(content) {
    const entries = [];
    const lines = content.split('\n');

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();

        // Look for pattern: English Word <Chewa Translation> Fot. Definition
        const match = line.match(/^([A-Z][A-Za-z\s\(\)]+)\s*<([^>]+)>\s*Fot\.\s*(.+)$/);

        if (match) {
            const [, englishWord, chewaTranslation, definition] = match;

            // Extract part of speech if present
            let pos = null;
            const posMatch = englishWord.match(/\(([^)]+)\)/);
            if (posMatch) {
                pos = posMatch[1];
            }

            // Clean up the lemma (remove part of speech)
            const lemma = englishWord.replace(/\s*\([^)]+\)/, '').trim();

            entries.push({
                lemma: lemma,
                pos: pos,
                language_code: 'ny', // Chewa language code
                translation: chewaTranslation.trim(),
                definition: definition.trim(),
                example: null,
                glossary: 'science'
            });
        }
    }

    return entries;
}

// Function to parse Xhosa glossary entries
function parseXhosaEntries(content) {
    const entries = [];
    const lines = content.split('\n');

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();

        // Look for pattern: English Word <Xhosa Translation> Ingc. Definition
        const match = line.match(/^([A-Z][A-Za-z\s\(\)]+)\s*<([^>]+)>\s*Ingc\.\s*(.+)$/);

        if (match) {
            const [, englishWord, xhosaTranslation, definition] = match;

            // Extract part of speech if present
            let pos = null;
            const posMatch = englishWord.match(/\(([^)]+)\)/);
            if (posMatch) {
                pos = posMatch[1];
            }

            // Clean up the lemma (remove part of speech)
            const lemma = englishWord.replace(/\s*\([^)]+\)/, '').trim();

            entries.push({
                lemma: lemma,
                pos: pos,
                language_code: 'xh', // Xhosa language code
                translation: xhosaTranslation.trim(),
                definition: definition.trim(),
                example: null,
                glossary: 'science'
            });
        }
    }

    return entries;
}

// Main parsing function
async function parseLanguageFiles() {
    try {
        // Create data directory
        const dataDir = path.join(__dirname, '..', 'data');
        if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
        }

        // Parse Shona data
        console.log('📖 Parsing Shona glossary...');
        const shonaContent = fs.readFileSync(
            path.join(__dirname, '..', '..', 'COMPLETED Shona - Elementary Science Glossary.md'),
            'utf8'
        );
        const shonaEntries = parseShonaEntries(shonaContent);
        fs.writeFileSync(
            path.join(dataDir, 'shona.json'),
            JSON.stringify(shonaEntries, null, 2)
        );
        console.log(`✅ Parsed ${shonaEntries.length} Shona entries`);

        // Parse Chewa data
        console.log('📖 Parsing Chewa glossary...');
        const chewaContent = fs.readFileSync(
            path.join(__dirname, '..', '..', 'CHEWA GLOSSARIES.md'),
            'utf8'
        );
        const chewaEntries = parseChewaEntries(chewaContent);
        fs.writeFileSync(
            path.join(dataDir, 'chewa.json'),
            JSON.stringify(chewaEntries, null, 2)
        );
        console.log(`✅ Parsed ${chewaEntries.length} Chewa entries`);

        // Parse Xhosa data
        console.log('📖 Parsing Xhosa glossary...');
        const xhosaContent = fs.readFileSync(
            path.join(__dirname, '..', '..', 'ELEMENTARY GLOSSARY OF TERMS-XHOSA.md'),
            'utf8'
        );
        const xhosaEntries = parseXhosaEntries(xhosaContent);
        fs.writeFileSync(
            path.join(dataDir, 'xhosa.json'),
            JSON.stringify(xhosaEntries, null, 2)
        );
        console.log(`✅ Parsed ${xhosaEntries.length} Xhosa entries`);

        // Create a combined English entries file (extract unique lemmas)
        console.log('📖 Creating English entries...');
        const allEntries = [...shonaEntries, ...chewaEntries, ...xhosaEntries];
        const uniqueLemmas = [...new Set(allEntries.map(entry => entry.lemma))];

        const englishEntries = uniqueLemmas.map(lemma => {
            // Find the first definition for this lemma
            const firstEntry = allEntries.find(entry => entry.lemma === lemma);
            return {
                lemma: lemma,
                pos: firstEntry?.pos || null,
                language_code: 'en',
                translation: lemma, // English word is its own translation
                definition: firstEntry?.definition || null,
                example: null,
                glossary: 'science'
            };
        });

        fs.writeFileSync(
            path.join(dataDir, 'english.json'),
            JSON.stringify(englishEntries, null, 2)
        );
        console.log(`✅ Created ${englishEntries.length} English entries`);

        console.log('\n🎉 All language files parsed successfully!');
        console.log(`📊 Total entries: ${allEntries.length + englishEntries.length}`);

    } catch (error) {
        console.error('❌ Error parsing language files:', error);
    }
}

// Run the parser
parseLanguageFiles();
