# Pronunciation Guide - User Documentation

## 🔊 How to Use Pronunciation

### Finding the Speaker Icons

Look for the **speaker icon** (🔊) next to words and translations throughout the dictionary:

1. **Search Results** - Small icons next to each translation
2. **Word Details** - Large "Pronounce" button + icons for each translation
3. **Glossary Page** - Icons next to every translation

### Playing Pronunciation

1. **Click** the speaker icon
2. **Listen** to the pronunciation
3. **Icon turns green** while speaking
4. **Click again** to stop if needed

### Tips for Best Results

#### Get Better Voices

**Windows 10/11:**
1. Go to Settings → Time & Language → Speech
2. Click "Manage voices"
3. Download additional languages:
   - English (United Kingdom)
   - English (South Africa)
   - Xhosa (if available)
   - Zulu (for Shona/Chewa fallback)

**macOS:**
1. System Preferences → Accessibility → Speech
2. Click "System Voice" → "Customize"
3. Download additional voices

**Linux:**
```bash
# Install espeak-ng
sudo apt-get install espeak-ng

# Install African language support
sudo apt-get install espeak-ng-data
```

#### Browser Recommendations

**Best Experience:**
- ✅ Chrome / Edge (Windows) - Excellent voices
- ✅ Safari (macOS) - High quality
- ⚠️ Firefox - Works but limited voices

## Language-Specific Pronunciation

### English (en)
- **Voice Quality**: ⭐⭐⭐⭐⭐ Excellent
- **Availability**: All systems
- **Accents**: US, British, South African
- **Notes**: Most reliable pronunciation

### Xhosa (xh)
- **Voice Quality**: ⭐⭐⭐⭐ Very Good (when available)
- **Availability**: South African voice packs
- **Features**: Click consonants, tonal accuracy
- **Notes**: Install "xh-ZA" voice for best results

### Shona (sn)
- **Voice Quality**: ⭐⭐⭐ Good (via fallback)
- **Availability**: Limited native voices
- **Fallback**: Zulu (zu-ZA) or Xhosa (xh-ZA)
- **Notes**: Related Bantu language approximation

### Chewa (ny)
- **Voice Quality**: ⭐⭐⭐ Good (via fallback)
- **Availability**: Limited native voices
- **Fallback**: Zulu (zu-ZA) or Xhosa (xh-ZA)
- **Notes**: Related Bantu language approximation

## Troubleshooting

### No Speaker Icons Visible

**Cause**: Browser doesn't support speech synthesis

**Solution**:
- Update to latest browser version
- Try Chrome, Edge, or Safari
- Check browser compatibility

### Poor Pronunciation Quality

**Cause**: Using default/fallback voice

**Solution**:
- Install additional language packs (see above)
- Download higher quality voices
- Use recommended browsers

### No Sound Playing

**Check**:
1. Volume is turned up on your device
2. Browser has permission to play audio
3. Not muted in browser settings
4. Try clicking again

**Fix**:
- Refresh the page
- Check system sound settings
- Try different browser

### Wrong Language/Accent

**Cause**: System doesn't have preferred voice

**Solution**:
- Download language-specific voices
- Install South African English for better African language support
- Use system voice settings to set preferred voice

## Educational Use Cases

### Classroom Teaching

1. **Demonstrate Pronunciation**
   - Click pronunciation during lessons
   - Students hear correct form
   - Repeat together as class

2. **Independent Practice**
   - Students use at own pace
   - Headphones for individual learning
   - Self-assessment tool

3. **Assessment**
   - Students can verify pronunciation
   - Practice before presentations
   - Build confidence

### Self-Study

1. **Vocabulary Building**
   - Listen to new words
   - Practice pronunciation
   - Memorize with audio cues

2. **Language Comparison**
   - Hear same word in different languages
   - Understand phonetic differences
   - Cross-cultural learning

3. **Pronunciation Practice**
   - Listen repeatedly
   - Mimic native pronunciation
   - Develop language skills

## Accessibility Features

### For Visual Impairments

- Screen reader announces: "Pronounce [word] in [language]"
- Keyboard accessible (Tab → Enter)
- Clear audio feedback

### For Hearing Impairments

- Visual feedback (icon color changes)
- Text always visible alongside audio
- Optional - can use without audio

### For Learning Disabilities

- Slower speech rate for clarity
- Unlimited repetitions
- Visual + audio reinforcement
- Self-paced learning

## Privacy & Safety

### What We DO

- ✅ Use browser-native speech API
- ✅ Process everything locally
- ✅ No data collection
- ✅ No network requests for speech
- ✅ No recording or storage

### What We DON'T DO

- ❌ Record your voice
- ❌ Send data to servers
- ❌ Track pronunciation usage
- ❌ Store audio files
- ❌ Require permissions

## Advanced Tips

### Speed Control (Manual)

While we don't have a UI control yet, developers can adjust:
```typescript
// In lib/speech.ts, modify:
rate: 0.85  // Slower (0.5-1.0)
rate: 1.0   // Normal
rate: 1.2   // Faster (1.0-2.0)
```

### Voice Selection

To see available voices:
1. Open browser console (F12)
2. Type: `speechSynthesis.getVoices()`
3. See list of available voices
4. Note preferred voice names

### Keyboard Shortcuts

- **Tab**: Navigate to speaker icon
- **Enter/Space**: Activate pronunciation
- **Esc**: (future) Stop all speech

## Learning Strategies

### Effective Use

1. **First Exposure**
   - Click pronunciation when seeing new word
   - Listen 2-3 times
   - Try to repeat aloud

2. **Active Practice**
   - Say word before clicking
   - Compare your pronunciation
   - Adjust and try again

3. **Spaced Repetition**
   - Review words periodically
   - Use pronunciation as reminder
   - Build long-term retention

### Study Patterns

**Beginner**: Listen to every word, repeat 3x  
**Intermediate**: Listen once, practice, verify  
**Advanced**: Listen only to unfamiliar words

## Support

### Getting Help

**Issue**: Feature not working
- Check browser compatibility
- Update browser to latest version
- Try different browser

**Issue**: Poor pronunciation
- Install additional voices
- Use recommended browser
- Check language pack availability

**Issue**: No voices for my language
- Install Bantu language packs (zu-ZA, xh-ZA)
- Use English as learning aid
- Consider contributing native audio (future feature)

## Contributing

### Future: Native Speaker Recordings

We plan to add authentic native speaker recordings. If you're interested in contributing:

1. Native speakers of Shona, Chewa, or Xhosa
2. Clear recording equipment
3. Willingness to record scientific terms
4. Contact MSUNLI for guidelines

### Feedback

Help us improve pronunciation:
- Report mispronunciations
- Suggest better fallback languages
- Share voice quality experiences
- Request additional features

## Technical Notes

### Browser API Used

**Web Speech API**
- Part of HTML5 standard
- Supported by major browsers
- No installation required
- Offline capable

### Performance

- **CPU Usage**: Minimal
- **Memory**: < 5MB
- **Network**: 0 bytes (offline)
- **Battery Impact**: Low

### Security

- **Permissions**: None required
- **Data**: Processed locally
- **Privacy**: Fully private
- **Sandboxed**: Browser security model

---

**Last Updated**: October 8, 2025  
**Feature Version**: 1.0  
**Status**: Production Ready 🎉

