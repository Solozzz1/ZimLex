# Manual Word Entry - Admin Guide 📝

## Overview
The Manual Entry feature allows administrators to add individual vocabulary words directly through a form, without needing to create or upload JSON files.

---

## 🎯 When to Use Manual Entry

**Perfect for:**
- ✅ Adding a single word or small number of words
- ✅ Quick vocabulary additions
- ✅ Testing new entries
- ✅ When you don't have a JSON file ready
- ✅ Learning the system data structure

**Not ideal for:**
- ❌ Bulk imports (100+ words) - use File Upload instead
- ❌ Complete glossaries - use Pre-defined Files

---

## 📋 How to Access

1. Login to admin dashboard
2. Navigate to **"Import Data"**
3. Select **"Manual Entry"** mode (third option)
4. Fill out the form

**URL:** `http://localhost:3000/admin/import` → Manual Entry

---

## 📝 Form Fields Explained

### **Required Fields** (marked with *)

#### 1. Word (Lemma) *
- **What:** The word in English
- **Length:** 1-500 characters
- **Example:** `Science`, `Water`, `Experiment`
- **Note:** This is the primary word being defined

#### 2. Language *
- **What:** The language for the translation
- **Options:** 
  - English (en)
  - Shona (sn)
  - Chewa (ny)
  - Xhosa (xh)
- **Example:** Select "Shona (sn)"
- **Note:** Must select from dropdown

#### 3. Translation *
- **What:** The word translated into the selected language
- **Length:** 1-1000 characters
- **Example:** `Sainzi` (Science in Shona)
- **Note:** This is what users will see when searching

---

### **Optional Fields**

#### 4. Part of Speech
- **What:** The grammatical category of the word
- **Options:** 
  - noun
  - verb
  - adjective
  - adverb
  - pronoun
  - preposition
  - conjunction
  - interjection
- **Example:** `noun`
- **Note:** Helps users understand word usage

#### 5. Glossary Category
- **What:** The subject area or category
- **Default:** `science`
- **Examples:** `science`, `mathematics`, `biology`
- **Length:** No strict limit
- **Note:** Used for filtering and organization

#### 6. Definition
- **What:** A clear explanation of the word's meaning
- **Length:** Up to 2000 characters
- **Example:** `The systematic study of the natural world through observation and experiment`
- **Note:** Helps provide context

#### 7. Example Sentence
- **What:** A sentence showing the word in use
- **Length:** Up to 1000 characters
- **Example:** `Science helps us understand how the world works.`
- **Note:** Shows practical usage

---

## ✅ Step-by-Step Process

### Step 1: Fill Required Fields
```
Word (Lemma): Water
Language: Shona (sn)
Translation: Mvura
```

### Step 2: Add Optional Information (Recommended)
```
Part of Speech: noun
Definition: A clear liquid essential for all forms of life
Example: Drink water every day to stay healthy.
Glossary: science
```

### Step 3: Review
- Check spelling
- Verify language code is correct
- Ensure translation is accurate

### Step 4: Submit
- Click "Add Word to Dictionary"
- Wait for success message
- Form resets automatically on success

### Step 5: Verify
- Click "View Vocabulary" link
- Search for your new word
- Confirm it appears correctly

---

## 🎨 Form Layout

The form is organized into **two columns**:

### Left Column: Word Information
- Word (Lemma) *
- Part of Speech
- Glossary Category

### Right Column: Translation Information
- Language *
- Translation *
- Definition
- Example Sentence

This layout makes it easy to see the relationship between the word and its translation.

---

## 💡 Best Practices

### 1. **Be Accurate**
- Double-check spelling in both languages
- Verify translations with native speakers
- Use proper capitalization

### 2. **Provide Context**
- Always add a definition when possible
- Include example sentences
- Select the correct part of speech

### 3. **Use Consistent Formatting**
- Capitalize proper nouns
- Use standard punctuation
- Keep formatting simple

### 4. **One Word at a Time**
- Manual entry is for single words
- For multiple words, consider JSON upload
- Take time to ensure quality

### 5. **Verify Before Submitting**
- Review all fields
- Check required fields are filled
- Ensure language code matches translation

---

## ⚠️ Common Mistakes & Solutions

### Error: "Word (Lemma) is required"
**Cause:** Empty word field  
**Solution:** Enter the word in English

### Error: "Language is required"
**Cause:** No language selected  
**Solution:** Select a language from the dropdown

### Error: "Translation is required"
**Cause:** Empty translation field  
**Solution:** Enter the translated word

### Button Disabled
**Cause:** Missing required fields  
**Solution:** Fill in all fields marked with *

### Form Doesn't Reset
**Cause:** Import failed  
**Solution:** Check error message, fix issue, resubmit

---

## 📊 After Submission

### Success Indicators:
- ✅ Green success message appears
- ✅ Statistics show: "1 Word Added", "1 Translation Added"
- ✅ Form fields clear automatically
- ✅ Ready to add another word

### What Happens:
1. Word is added to database
2. Translation is linked to word
3. Search index is updated
4. Word is immediately searchable

### Verification:
- Click "View Vocabulary" → See your word in the list
- Go to main dictionary → Search for your word
- Check translation appears correctly

---

## 🔄 Re-importing Same Word

**What happens if you add the same word again?**

- ✅ **System uses UPSERT** (Update or Insert)
- ✅ If word exists: **Translation is updated**
- ✅ If word is new: **New entry is created**
- ✅ **No duplicates** are created
- ✅ Safe to re-submit with corrections

---

## 🎯 Example Entries

### Example 1: Basic Science Term
```
Word: Atom
Language: Shona (sn)
Translation: Atomu
Part of Speech: noun
Definition: The smallest unit of matter
Example: An atom consists of protons, neutrons, and electrons.
Glossary: science
```

### Example 2: Verb
```
Word: Observe
Language: Chewa (ny)
Translation: Onera
Part of Speech: verb
Definition: To watch carefully and attentively
Example: Scientists observe natural phenomena.
Glossary: science
```

### Example 3: Simple Entry (Required Only)
```
Word: Light
Language: Xhosa (xh)
Translation: Ukukhanya
```

---

## 📈 Performance

### Speed:
- **Form fill time:** 30 seconds - 2 minutes
- **Submission time:** 1-2 seconds
- **Immediate availability:** Word searchable right away

### Capacity:
- **Words per session:** Unlimited
- **Recommended:** 1-10 words (for manual entry)
- **For more:** Switch to file upload mode

---

## 🔐 Security

### Access Control:
- ✅ Admin login required
- ✅ Session validation on every action
- ✅ Automatic redirect if not authenticated

### Data Validation:
- ✅ All inputs sanitized
- ✅ Length limits enforced
- ✅ Required field validation
- ✅ Language code verification

---

## 💻 Technical Details

### API Endpoint Used:
```
POST /api/import/upload
```

### Data Format:
```json
{
  "data": [{
    "lemma": "Word",
    "pos": "noun",
    "language_code": "sn",
    "translation": "Shoko",
    "definition": "...",
    "example": "...",
    "glossary": "science"
  }],
  "fileName": "manual-entry"
}
```

### Response:
```json
{
  "success": true,
  "importedWords": 1,
  "importedTranslations": 1,
  "fileName": "manual-entry"
}
```

---

## 🚀 Quick Start Checklist

**First Time Using Manual Entry?**

- [ ] Login as admin
- [ ] Navigate to Import Data
- [ ] Click "Manual Entry" mode
- [ ] Read field descriptions
- [ ] Fill required fields (Word, Language, Translation)
- [ ] Add optional fields for better quality
- [ ] Review all entries
- [ ] Click "Add Word to Dictionary"
- [ ] Wait for success message
- [ ] Verify in vocabulary list

---

## 🆘 Troubleshooting

### Problem: Can't access import page
**Solution:** Login at `/admin/login` first

### Problem: Button stays disabled
**Solution:** Fill all required fields (marked with *)

### Problem: Error after submission
**Solution:** Read error message, fix issue, try again

### Problem: Word doesn't appear
**Solution:** 
1. Check for error messages
2. Verify success message appeared
3. Check "View Vocabulary" link
4. Search for the word

### Problem: Want to edit after submission
**Solution:** Go to "Manage Vocabulary", find word, click edit

---

## 📚 Related Features

### After Adding Words:
1. **View Vocabulary** - See all words in database
2. **Search** - Test your new entries
3. **Edit** - Modify entries from vocabulary page
4. **Export** - Download as JSON or CSV

### Alternative Import Methods:
1. **Pre-defined Files** - For complete glossaries
2. **Upload Custom File** - For bulk additions (10+ words)
3. **Manual Entry** - For single words (you are here)

---

## ✨ Tips for Efficiency

### Adding Multiple Words:
1. Prepare list in advance (Word, Translation, Definition)
2. Use consistent glossary category
3. Keep part of speech handy
4. Copy-paste from reliable sources
5. Verify each before submitting

### Quality Over Quantity:
- Better to add 5 high-quality entries than 20 incomplete ones
- Always include definitions when possible
- Provide examples for clarity
- Double-check translations

---

## 🎓 Training Exercise

**Practice adding this word:**

```
Word: Photosynthesis
Part of Speech: noun
Language: Shona (sn)
Translation: Fotosinzesi
Definition: The process by which plants use sunlight to make food
Example: Photosynthesis requires sunlight, water, and carbon dioxide.
Glossary: science
```

**Expected result:**
- Success message with 1 word added
- Find "Photosynthesis" in vocabulary
- See Shona translation: "Fotosinzesi"

---

## 📞 Support

### For Help:
- Check error messages (they're specific)
- Review this guide
- Check main `ADMIN-IMPORT-QUICK-GUIDE.md`
- Contact system administrator

### Documentation:
- `ADMIN-IMPORT-QUICK-GUIDE.md` - All import modes
- `TEST-IMPORT-SYSTEM.md` - Technical details
- `IMPORT-SYSTEM-EVALUATION.md` - Complete evaluation

---

## ✅ Summary

**Manual Entry is:**
- ✅ Easy to use (no file needed)
- ✅ Fast for single words
- ✅ Beginner-friendly
- ✅ Immediately effective
- ✅ Safe (non-destructive)
- ✅ Validated automatically

**Perfect for:**
- Quick additions
- Learning the system
- Small updates
- Testing entries
- One-off additions

---

**Last Updated:** October 14, 2025  
**Feature Version:** 1.0  
**Status:** Production Ready

---

**Happy word adding! 📖✨**

