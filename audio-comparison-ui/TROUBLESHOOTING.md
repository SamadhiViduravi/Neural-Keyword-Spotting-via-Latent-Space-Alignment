# Audio Comparison Tool - Troubleshooting Guide

## Quick Diagnostic Checklist

Before diving into solutions, run through this checklist:

```
Frontend (http://localhost:3000)
□ Page loads (retro black UI visible)
□ Can grant microphone permission
□ Buttons respond to clicks
□ Recording timer increments

Backend (Flask in Google Colab)
□ All 5 code cells executed without errors
□ Last cell shows API URL with ngrok
□ No "Address already in use" errors

Configuration
□ API URL copied to .env.local
□ Frontend reloaded after .env change
□ Using HTTPS or localhost for microphone
□ Microphone hardware working
```

If any are ☐, follow the relevant section below.

---

## Frontend Issues

### ❌ Page Won't Load / Blank Screen

**Check 1: Is the dev server running?**
```bash
# Terminal should show:
# - ▲ Next.js 16.x
# - ✓ Compiled in 1.2s
```

**Fix:**
```bash
npm run dev
# Visit http://localhost:3000
```

**Check 2: Port 3000 already in use**
```bash
# Try different port
npm run dev -- -p 3001
# Visit http://localhost:3001
```

**Check 3: Build errors**
Look for red error messages in terminal. Common ones:

```
"Cannot find module '@/components/...'"
→ Missing import path
→ Check component files exist

"ReferenceError: window is not defined"
→ Using browser API in server component
→ Add 'use client' at top of file

"Type error: Property X not found"
→ TypeScript error
→ Check prop types match
```

**Fix:** Run `npm run build` to see full errors

---

### ❌ Microphone Permission Not Requested

**Issue:** Click "START RECORDING" but no permission dialog

**Cause 1: HTTP without localhost**
- Microphone only works on HTTPS or localhost
- Not on http://192.168.x.x (except localhost)

**Fix:**
```bash
# Use localhost
npm run dev
# Visit http://localhost:3000 (not IP address)
```

**Cause 2: Browser already denied permission**
- Chrome: Site settings → Microphone → Reset
- Firefox: Preferences → Permissions → Microphone
- Safari: System Preferences → Security & Privacy

**Cause 3: No microphone hardware**
- Check System Preferences → Sound → Input device

---

### ❌ Audio Recording Doesn't Work

**Issue:** "START RECORDING" button doesn't respond

**Step 1: Check browser console**
```
F12 or Ctrl+Shift+I → Console tab
Look for red error messages
```

**Common errors:**

```
"NotAllowedError: Permission denied"
→ Microphone permission not granted
→ Fix: Restart browser, check microphone settings

"NotFoundError: No microphone found"
→ No microphone hardware or not detected
→ Fix: Plug in microphone, restart browser

"SecurityError: getUserMedia not available"
→ Not HTTPS or not localhost
→ Fix: Use http://localhost:3000

"ReferenceError: MediaRecorder is not defined"
→ Browser too old
→ Fix: Use Chrome, Firefox, or Safari
```

**Step 2: Test microphone on computer**
- Windows: Settings → Sound → Input device check
- Mac: System Preferences → Sound → Input
- Linux: pavucontrol or alsamixer

**Step 3: Test in other site**
- Try https://www.voicerecorder.com
- If that works, issue is with our app
- Check browser console for specific errors

---

### ❌ Audio Recording Works But File Doesn't Save

**Issue:** Recording stops but file doesn't appear in panel

**Check 1: Is .env.local correct?**
```
NEXT_PUBLIC_API_URL=http://localhost:5000
(Or your Flask API URL)
```
Restart dev server after changing.

**Check 2: Is `public/audio/` folder created?**
```
Frontend root folder should have:
public/
  └── audio/
      ├── recording-keyword-xxx.wav
      └── recording-phrase-xxx.wav
```

**Fix:** Create folder if missing
```bash
mkdir -p public/audio
```

**Check 3: Check API is running**
```bash
curl http://localhost:3000/api/audio-files
# Should return JSON with files array
```

**If error:** API route not working
- Check file: `/app/api/audio-files/route.ts`
- Verify syntax is correct
- Restart dev server: Ctrl+C then `npm run dev`

**Step 4: Check browser console**
Open DevTools → Console → Look for errors when saving
```javascript
// Should see messages like:
"Recording saved: recording-keyword-1704067200000.wav"
// Or error:
"Error saving recording: [error details]"
```

---

### ❌ Can't Select .wav Files / File Input Not Working

**Issue:** Click "SELECT .WAV FILE" button, nothing happens

**Cause 1: Hidden input element**
- Input is hidden by design (styled as label)
- May be blocked by browser security

**Fix:**
```jsx
// In AudioRecorder.tsx, check line ~150:
<input type="file" accept=".wav" 
  style={{ display: 'none' }}
  id={`file-input-${recordingType}`} />
```

**Cause 2: Accept attribute too strict**
- Browser doesn't allow .wav selection

**Fix:** Modify to allow audio types
```jsx
<input type="file" 
  accept=".wav,audio/wav,audio/*"
  ...
```

**Cause 3: File system access blocked**
- Browser security issue

**Fix:**
- Clear browser cache: Ctrl+Shift+Delete
- Try different browser
- Check browser console for security errors

---

### ❌ Audio Playback Not Working

**Issue:** Click "PLAY AUDIO" but no sound

**Check 1: Audio format**
Only .wav (PCM) supported. Check file:
```bash
# On Mac/Linux:
file recording-keyword-xyz.wav
# Should say: "WAVE audio data, 16 bit, ..."

# With ffprobe:
ffprobe recording-keyword-xyz.wav
```

**Cause 1: Wrong format**
Convert to WAV:
```bash
ffmpeg -i input.mp3 -acodec pcm_s16le -ar 16000 output.wav
```

**Cause 2: Browser blocking autoplay**
Audio autoplay is restricted in some browsers
- Chrome: May work if audio was user-initiated
- Firefox: Usually works
- Safari: Requires user gesture

**Check 2: Speaker volume**
- System volume up
- Browser volume not muted (🔇 next to tab)
- Application volume up

**Check 3: Browser console errors**
```
F12 → Console
Look for audio playback errors
```

**Common audio errors:**
```
"NotSupportedError: The operation is not supported"
→ Audio format not supported
→ Use .wav PCM 16-bit

"NotAllowedError: play() can only be triggered..."
→ Browser blocked autoplay
→ Check browser permissions

"Uncaught (in promise) DOMException: The user aborted..."
→ User blocked audio
→ Check browser settings
```

---

## Backend Issues

### ❌ Flask Server Won't Start

**Issue:** Errors when running Flask cells in Colab

**Error 1: "Address already in use"**
```
OSError: [Errno 48] Address already in use
```
**Fix:**
```python
# Restart Colab runtime
# Runtime → Restart runtime
# Then re-run all cells in order
```

**Error 2: "authtoken not found"**
```
pyngrok.exceptions.PyngrokNgrokError: authtoken not found
```
**Fix:**
```python
# Get token from https://dashboard.ngrok.com/auth
# Replace in code:
NGROK_TOKEN = "YOUR_ACTUAL_TOKEN"
ngrok.set_auth_token(NGROK_TOKEN)
```

**Error 3: "pip install" fails**
```
ERROR: Could not find a version that satisfies the requirement...
```
**Fix:**
```python
# Try these installations:
!pip install --upgrade pip
!pip install flask flask-cors pyngrok numpy scipy librosa
```

**Error 4: "ModuleNotFoundError: No module named 'flask'"**
```
Forgot to install dependencies
```
**Fix:**
```python
# Run Cell 1 first (pip install)
# Then run Cell 2, 3, 4, 5 in order
```

---

### ❌ API URL Prints But Doesn't Work

**Issue:** API URL appears in Colab but frontend can't reach it

**Check 1: Is ngrok running?**
- Last cell output should show:
```
✓ AUDIO COMPARISON SERVER STARTED
📡 API URL: https://xxxx-xxxx-xxxx-xxx.ngrok.io
```

**If URL doesn't appear:**
- Cell 5 is still running
- Wait for Flask to start
- Check terminal output

**Check 2: Is .env.local updated?**
```
NEXT_PUBLIC_API_URL=https://xxxx-xxxx-xxxx-xxx.ngrok.io
```
(Not just copied, actually pasted)

**Check 3: Is frontend restarted?**
After changing .env.local:
```bash
# Restart dev server
Ctrl+C
npm run dev
```

**Check 4: Test API directly**
```bash
# Try in browser or terminal:
curl https://xxxx-xxxx-xxxx-xxx.ngrok.io/health

# Should return:
{"status":"ok","service":"audio-comparison"}
```

If curl works but frontend doesn't → See CORS issues below.

---

### ❌ CORS Error / "Access to XMLHttpRequest blocked"

**Error message:**
```
Access to XMLHttpRequest at 'https://...' from origin 'http://localhost:3000' 
has been blocked by CORS policy
```

**Cause:** Flask not allowing requests from frontend

**Check Flask code:**
```python
# Cell 3 should have:
from flask_cors import CORS
app = Flask(__name__)
CORS(app)  # This enables CORS
```

**Fix: If CORS(app) is missing**
```python
# Add after app = Flask(__name__):
from flask_cors import CORS
CORS(app, resources={r"/*": {"origins": "*"}})
```

**Then:**
1. Restart Colab runtime
2. Re-run Flask cells
3. Refresh frontend

---

### ❌ Files Not Saving to public/audio/

**Issue:** React API route runs but files don't save

**Check 1: Does public/audio/ folder exist?**
```bash
# In frontend root:
ls -la public/audio/
# Should exist even if empty
```

**Fix: Create it**
```bash
mkdir -p public/audio
```

**Check 2: File permissions**
```bash
# Linux/Mac - check write permissions:
ls -la public/
# Should see: drwxr-xr-x (or similar with 'w')

# Fix permissions:
chmod 755 public/
chmod 755 public/audio/
```

**Check 3: Check API route syntax**
File: `/app/api/save-audio/route.ts`
- Should have `export async function POST`
- Should use `fs.writeFile()`
- Should return JSON response

**Check 4: Restart dev server**
```bash
# Stop and restart:
Ctrl+C
npm run dev
```

---

### ❌ Comparison Takes Forever or Times Out

**Issue:** Click [COMPARE] and nothing happens for 2+ minutes

**Step 1: Check Flask is still running**
- Look at Colab notebook cell 5
- Should show ongoing logs
- If disconnected, restart cell

**Step 2: Check browser console**
```
F12 → Network → Click COMPARE
Look for hanging request
```
If request stays pending for 60+ seconds → Backend processing too slow

**Step 3: Check audio file sizes**
Large files take longer:
- Keyword: Should be ~20KB (2s at 16kHz)
- Phrase: Should be ~200-500KB (40-90s)

If files are huge (>5MB):
- Re-record with lower quality
- Or sample shorter portion

**Step 4: Reduce MFCC coefficients**
In Flask backend, modify to_matrix():
```python
def to_matrix(audio_data, sr=16000):
    # Change n_mfcc from 13 to 8 for speed
    mfcc = librosa.feature.mfcc(y=audio_data, sr=sr, n_mfcc=8)
    return mfcc.T
```

**Step 5: Check backend logs**
- Look at Colab cell 5 output
- Should show processing steps
- Look for errors

---

### ❌ "Error: Failed to load audio files"

**Issue:** Comparison fails with this error

**Check 1: File formats**
Only .wav (PCM) supported. Check both files:
```bash
file keyword.wav phrase.wav
# Both should say "WAVE audio"
```

**Check 2: Audio is valid**
```bash
# Try playing on computer
open keyword.wav  # Mac
start keyword.wav  # Windows
```

**Check 3: File not corrupted**
Re-record both audio files fresh

**Check 4: Microphone sample rate**
- Recording should be 16kHz minimum
- Check in to_matrix() function

---

## Network Issues

### ❌ "Cannot POST /compare"

**Issue:** 404 error when clicking COMPARE

**Cause:** API endpoint not found on Flask backend

**Check 1: Flask route exists**
In Colab, Cell 4 should have:
```python
@app.route('/compare', methods=['POST'])
def compare_audio():
    # Function code here
```

**Check 2: URL is correct**
In .env.local:
```
NEXT_PUBLIC_API_URL=https://xxxx-xxxx-xxxx-xxx.ngrok.io
# NOT: https://xxxx-xxxx-xxxx-xxx.ngrok.io/api
# Just the base URL
```

**Check 3: Test endpoint directly**
```bash
# Create test files
# Then:
curl -X POST \
  -F "keyword=@keyword.wav" \
  -F "phrase=@phrase.wav" \
  https://xxxx-xxxx-xxxx-xxx.ngrok.io/compare
```

Should return JSON, not 404

---

### ❌ "Cannot reach host" / "Connection refused"

**Issue:** Network timeout when contacting Flask

**Cause 1: ngrok tunnel down**
- Colab disconnected
- Session expired
- Runtime crashed

**Fix:**
- Check Colab cell 5 is still running
- If not, restart runtime
- Re-run all Flask cells
- Get new API URL

**Cause 2: Flask crashed**
- Look at Colab output
- Check for error messages
- Python exception?

**Fix:**
- Read error message
- Fix code or settings
- Restart cell 5

**Cause 3: VPN/Proxy blocking ngrok**
- Company network may block ngrok
- Try personal hotspot

**Fix:**
- Connect to personal WiFi
- Or deploy to permanent server

---

### ❌ Request works, but empty response

**Issue:** Comparison button doesn't show results

**Check 1: Response format**
Flask should return:
```json
{"confidence": 75.5, "status": "success"}
```

**Check 2: Frontend parsing response**
In app/page.tsx line ~40:
```typescript
const data = await response.json();
setResult(data);
```

**Check 3: Browser console**
Look for JavaScript errors parsing response

---

## Audio Quality Issues

### ❌ Low Accuracy / Always Wrong Result

**Issue:** Confidence is always very low (0-20%) even for obvious matches

**Cause 1: Poor audio quality**
- Background noise
- Low volume
- Microphone sensitivity

**Fix:**
- Record in quiet room
- Speak clearly at normal volume
- Use external microphone

**Cause 2: Too different recordings**
- Different speakers (different voices)
- Different microphones
- Different environment

**Tip:** Record both in same session, same mic, same place

**Cause 3: Algorithm too strict**
- MFCC comparison is sensitive
- Try more relaxed matching

**Fix in Flask backend:**
```python
def find_keyword_sequential(...):
    # Lower requirement for match
    similarity = np.mean([...]) * 1.5  # Boost scores
    # Or adjust in last line:
    confidence = min(100.0, max_score * 150)  # More lenient
```

**Cause 4: Audio too different in length**
- Keyword: Should be 1-3 seconds
- Phrase: Should be 40-90 seconds
- Very unbalanced = harder to match

---

### ❌ High False Positives / Always High Confidence

**Issue:** Gets 80%+ even when keyword not in phrase

**Cause:** Algorithm too loose

**Fix in Flask backend:**
```python
def find_keyword_sequential(...):
    # Make more strict
    confidence = min(100.0, max_score * 50)  # More strict
    # Or higher threshold:
    if max_score < 0.5:  # Require 50%+ similarity
        confidence = 0
```

---

## Performance Issues

### ❌ Page is Slow / Laggy

**Issue:** UI is sluggish, buttons don't respond quickly

**Cause 1: Browser has too many tabs open**
- Firefox/Chrome uses lots of RAM

**Fix:**
- Close other tabs
- Restart browser
- Check Task Manager for RAM usage

**Cause 2: Dev server rebuild slow**
- Large code changes trigger rebuild

**Fix:**
- Wait for "compiled successfully" message
- Or try production build:
```bash
npm run build
npm start
```

**Cause 3: Librosa slow import**
- Librosa takes time to initialize

**Fix in Colab:**
- Import librosa once at top
- Reuse in all function calls
- Don't re-import in each function

---

### ❌ Memory Issues / Page Crashes

**Issue:** Browser tab crashes or freezes

**Cause 1: Large audio files in memory**
- Thousands of samples in array

**Fix:**
- Keep audio under 100MB
- Use shorter clips

**Cause 2: Too many recordings in public/audio/**
- Thousands of files loaded into array

**Fix:**
- Delete old recording files
- Clean public/audio/ folder
- Run: `rm public/audio/*.wav`

---

## Browser-Specific Issues

### ❌ Works in Chrome but not Firefox

**Issue:** Works fine in Chrome, breaks in Firefox

**Common Firefox issues:**

```
"getDisplayMedia not available" 
→ Use getUserMedia instead (already done)

"MediaRecorder.ondataavailable not firing"
→ Stop recording to trigger event (already done)

"CORS preflight failing"
→ Add headers to Flask
```

**Fix for CORS in Flask:**
```python
CORS(app, 
  resources={r"/*": {"origins": "*"}},
  supports_credentials=True
)
```

### ❌ Works on Desktop but not Mobile

**Issue:** Mobile browser can't record audio

**iOS Safari:**
- Requires explicit user permission
- Can't save to filesystem (browser limitation)
- Works for playback only

**Android Chrome:**
- Should work like desktop
- Check microphone permission in system settings

**Fix:**
- Use desktop for recording
- Use mobile for playback only
- Or upgrade to Progressive Web App (PWA)

---

## Last Resort Troubleshooting

### If nothing else works:

**Step 1: Clear everything**
```bash
# Frontend
rm -rf node_modules .next
npm install

# Colab
Runtime → Restart runtime
# Re-run all cells
```

**Step 2: Check all prerequisites**
```
Node.js 18+ installed: node --version
Git installed: git --version
Modern browser: Chrome 90+, Firefox 88+, Safari 14+
```

**Step 3: Start from scratch**
- Download repo fresh
- Follow QUICKSTART.md exactly
- Don't skip any steps

**Step 4: Isolate the issue**
Test each piece:
1. Can I record audio? → Test in browser DevTools
2. Can I save files? → Check /public/audio/ folder
3. Can I reach API? → Test with curl
4. Can API process? → Check Colab logs

**Step 5: Get help**
- Check error message carefully
- Read the full error traceback
- Search error message on Google
- Check GitHub issues
- Ask in relevant communities

---

## Common Error Messages Reference

| Error | Cause | Fix |
|-------|-------|-----|
| `NotAllowedError: Permission denied` | No microphone access | Grant permission in browser |
| `NotFoundError` | No microphone | Plug in microphone |
| `CORS blocked` | Backend not allowing requests | Add CORS(app) in Flask |
| `Cannot POST /compare` | Route doesn't exist | Check Flask route |
| `Cannot reach API` | ngrok down | Restart Colab |
| `No file saved` | public/audio/ doesn't exist | `mkdir -p public/audio` |
| `Invalid audio file` | Not .wav or corrupted | Re-record or convert |
| `Comparison timeout` | Processing too slow | Reduce MFCC, use shorter files |
| `Type error: X is not defined` | Wrong import or variable | Check imports at top of file |

---

## Debug Mode

Enable extra logging to see what's happening:

**Frontend debug:**
```typescript
// In app/page.tsx, add:
console.log("[v0] Comparing files:", keywordFile, phraseFile);
console.log("[v0] API URL:", process.env.NEXT_PUBLIC_API_URL);
console.log("[v0] Response:", data);
```

**Backend debug:**
```python
# In Flask, add:
import logging
logging.basicConfig(level=logging.DEBUG)
print(f"[DEBUG] Received files: {request.files.keys()}")
print(f"[DEBUG] Keyword shape: {keyword_embeddings.shape}")
print(f"[DEBUG] Best match: {best_match_idx} → {confidence}")
```

---

## Still Stuck?

1. **Read all error messages carefully** - usually tells you exact problem
2. **Check browser console** - F12 → Console tab
3. **Check Colab logs** - Scroll output of cells
4. **Read documentation** - QUICKSTART.md, SETUP_GUIDE.md, ARCHITECTURE.md
5. **Search online** - Error message usually has solutions
6. **Try minimal example** - Simplest .wav files possible
7. **Ask for help** - Include error message, steps taken, what you tried
