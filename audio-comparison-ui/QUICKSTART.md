# Audio Comparison Tool - Quick Start (5 Minutes)

## 🚀 In 5 Steps

### Step 1: Setup Frontend (2 min)
```bash
npm install
cp env.example .env.local
npm run dev
```
Open http://localhost:3000 in your browser

### Step 2: Get NGROK Token (1 min)
1. Go to https://dashboard.ngrok.com/auth
2. Sign up free (takes 30 seconds)
3. Copy your auth token

### Step 3: Setup Flask Backend in Colab (1 min)
1. Open Google Colab: https://colab.research.google.com
2. Create new notebook
3. Copy the code from `/FLASK_BACKEND_SETUP.md`
4. Replace NGROK token and run cells
5. Copy the API URL that appears

### Step 4: Update Frontend Config (30 sec)
Edit `.env.local`:
```
NEXT_PUBLIC_API_URL=https://xxxx-xxxx-xxxx-xxx.ngrok.io
```
(Paste the API URL from Step 3)

### Step 5: Test & Use (30 sec)
1. Refresh frontend (http://localhost:3000)
2. Grant microphone permission
3. Record or select audio files
4. Click [COMPARE]
5. See confidence percentage result!

---

## 📝 What You Can Do

✅ Record two audio files (keyword ~2s, phrase ~40-90s)
✅ Select existing .wav files from public folder  
✅ Play audio to preview before comparison
✅ Save recorded audio automatically
✅ See probability that keyword appears in phrase
✅ Get visual confidence bar and status message

---

## 🎯 Features at a Glance

| Feature | Keyboard/UI | Result |
|---------|------------|--------|
| Record | Click [START RECORDING] | Saves to public/audio/ |
| Select File | Click [SELECT .WAV FILE] | Loads file for comparison |
| Play Audio | Click [PLAY AUDIO] | Listen before comparing |
| Compare | Click [COMPARE] | Shows confidence % |
| Results | View [ANALYSIS RESULTS] | Diagnosis + visual bar |

---

## 🐛 If Something Goes Wrong

**"Cannot reach API"**
- Make sure Flask is still running in Colab
- Refresh the page
- Check API URL in .env.local

**"Microphone not working"**
- Grant browser permission when prompted
- Try Chrome or Firefox
- Check browser console for errors

**"No .wav files appear"**
- Record first to create the public/audio folder
- Manually add .wav files to public/audio/
- Refresh the page

---

## 📂 Key Files

```
Frontend:
  /app/page.tsx              ← Main interface
  /components/AudioRecorder.tsx ← Recording logic
  /app/api/save-audio        ← Save recordings

Backend (in Google Colab):
  FLASK_BACKEND_SETUP.md     ← Copy this code

Configuration:
  .env.local                 ← Set API URL here
```

---

## 🎮 How to Use

### Recording a Keyword (~2 seconds)
```
Left Panel → [START RECORDING] → Say your word → [STOP RECORDING] → Auto-saves
```

### Recording a Phrase (40-90 seconds)  
```
Right Panel → [START RECORDING] → Say your sentence → [STOP RECORDING] → Auto-saves
```

### Selecting Existing Files
```
Click [SELECT .WAV FILE] → Choose .wav from computer → File appears in panel
```

### Comparing Audio
```
[COMPARISON CONTROL] panel → [COMPARE] button → Wait 10-30 seconds → See result
```

### Understanding Results
```
[ANALYSIS RESULTS] shows:
  • CONFIDENCE LEVEL: 0-100%
  • Visual bar: ████████░░░░░░░░░░░░
  • DIAGNOSIS: "KEYWORD FOUND - HIGH CONFIDENCE" (or similar)
```

---

## 📊 Confidence Meanings

| Range | Message | Meaning |
|-------|---------|---------|
| 80-100% | KEYWORD FOUND - HIGH CONFIDENCE | Definitely found |
| 60-79% | KEYWORD LIKELY PRESENT | Very likely found |
| 40-59% | KEYWORD POSSIBLY DETECTED | Maybe found |
| 20-39% | KEYWORD UNLIKELY | Probably not found |
| 0-19% | NO MATCH DETECTED | Not found |

---

## ⚙️ Requirements

- **Node.js 18+** (for frontend)
- **Modern browser** (Chrome, Firefox, Edge, Safari)
- **Microphone** (for recording)
- **Google Colab account** (free, for backend)
- **NGROK account** (free, for tunnel)

---

## 🔧 Customization

### Change Audio Length Limits
Edit in `/components/AudioRecorder.tsx`:
```tsx
// Max recording time in seconds
const MAX_KEYWORD_TIME = 3; // ~2s
const MAX_PHRASE_TIME = 120; // ~40-90s
```

### Adjust Confidence Colors
Edit in `/components/ResultsDisplay.tsx`:
```tsx
const getStatusMessage = (confidence: number) => {
  if (confidence >= 90) return 'PERFECT MATCH';
  // ... adjust thresholds
}
```

### Change Retro Style
Edit colors in `/app/globals.css`:
```css
--background: #000000;  /* Black */
--foreground: #ffffff;  /* White */
--accent: #00ff00;      /* Green */
```

---

## 🌐 Deployment

### Deploy Frontend to Vercel
```bash
git push                    # Push to GitHub
# In Vercel dashboard, connect your repo
# Set NEXT_PUBLIC_API_URL env var
```

### Keep Backend Running 24/7
- Use Colab Pro ($9/month) for longer sessions
- Or deploy Flask to Heroku/Railway
- Or run on home server with static ngrok address

---

## 💡 Pro Tips

1. **Better accuracy**: Use clear audio in quiet environment
2. **Faster results**: Use shorter audio samples
3. **Multiple tests**: Batch multiple comparisons together
4. **Save results**: Screenshot the results for records

---

## 🎓 How It Works (Technical)

```
User Records Audio
        ↓
Frontend saves .wav to public/audio/
        ↓
User clicks [COMPARE]
        ↓
Frontend sends both .wav files to Flask API
        ↓
Flask extracts audio features (MFCC)
        ↓
Flask searches for keyword pattern in phrase
        ↓
Flask returns similarity score (0-100%)
        ↓
Frontend displays confidence & diagnosis
```

---

## 📞 Support

**Something not working?**
1. Check the full guides:
   - SETUP_GUIDE.md (detailed)
   - FLASK_BACKEND_SETUP.md (backend)
   - QUICKSTART.md (this file - quick)

2. Common fixes:
   - Restart Colab runtime
   - Refresh browser page
   - Check console for errors

3. Verify:
   - Flask backend is running
   - NGROK token is valid
   - API URL is correct in .env.local
   - Files are .wav format

---

## 🎉 You're Ready!

1. ✅ Follow 5 steps above
2. ✅ Open http://localhost:3000
3. ✅ Record or select audio
4. ✅ Click [COMPARE]
5. ✅ See the magic happen!

**Total time: ~5 minutes** ⏱️

---

## 📚 Next: Full Documentation

For detailed info, see:
- `SETUP_GUIDE.md` - Complete setup & troubleshooting
- `FLASK_BACKEND_SETUP.md` - Backend configuration & customization
- Code comments in components for additional details
