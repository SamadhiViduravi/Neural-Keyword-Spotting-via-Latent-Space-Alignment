# Quick Fix - Get It Working Now

## 🚀 3 Steps to Integration

### Step 1: Update Environment Variable
Your VS Code project needs to know where the Flask backend is.

**File: `.env.local` (in your React project root)**
```
NEXT_PUBLIC_API_URL=https://gaslighted-huskily-angelo.ngrok-free.dev
```

**How to create it:**
- In your project root directory (where package.json is)
- Create a new file called `.env.local`
- Paste the line above
- Save the file

### Step 2: Restart Next.js Server
After updating `.env.local`, restart your dev server:

```bash
# In VS Code terminal where npm run dev is running:
# Press Ctrl+C to stop
# Then run:
npm run dev
```

### Step 3: Test It
1. Open http://localhost:3000 in browser
2. Record or upload a keyword audio (~2 seconds)
3. Record or upload a phrase audio (~40-90 seconds)
4. Click "[COMPARE]"
5. Wait for results

---

## 🔍 Verify It's Working

### Check Frontend
- [ ] Page loads (black background, white text)
- [ ] Can record audio (microphone permission)
- [ ] Can select .wav files
- [ ] "[COMPARE]" button is clickable

### Check Backend (Google Colab)
- [ ] Flask terminal shows: `Running on http://127.0.0.1:5001`
- [ ] NGROK shows: `* API is live at: https://gaslighted-huskily-angelo.ngrok-free.dev`

### Check Connection
Open browser DevTools (F12):
1. Go to Console tab
2. Click "[COMPARE]" button
3. Look for "[v0]" messages:
   ```
   [v0] Sending comparison request to: https://gaslighted-huskily-angelo.ngrok-free.dev
   [v0] Response status: 200
   [v0] Comparison result: { confidence: 85, status: 'success' }
   ```

---

## ⚠️ Common Issues & Fixes

### Issue: "Failed to fetch" or Network Error

**Fix 1: Check NGROK URL is Current**
- NGROK URLs change when you restart Flask
- Your current URL: `https://gaslighted-huskily-angelo.ngrok-free.dev`
- If Flask was restarted, get the new URL from Colab output
- Update `.env.local` with new URL
- Restart Next.js

**Fix 2: Check .env.local File Exists**
```bash
# In your project root, should see:
ls .env.local
# If file doesn't exist, create it with the NEXT_PUBLIC_API_URL line
```

**Fix 3: NGROK Connection**
- In Google Colab, is Flask still running?
- Look for: `* Running on http://127.0.0.1:5001`
- If not, re-run the Flask cell

### Issue: "CORS Error" or "Access-Control-Allow-Origin"

**Fix:**
- In Google Colab, ensure `CORS(app)` is in your Flask code
- It should be right after `app = Flask(__name__)`
- Verify: `from flask_cors import CORS`

### Issue: Button is Grayed Out

**Fix:**
- Both audio files must be selected
- One for keyword (~2s)
- One for phrase (~40-90s)
- If you recorded them, they auto-select
- If uploading, use file selector buttons

### Issue: Results Show "No Match" Even Though Word is There

**This is normal** - Audio comparison can be tricky:
- Accents/pronunciation differences
- Background noise
- Recording quality
- File length/timing

Try:
- Recording in quiet environment
- Speaking clearly
- Using better microphone

---

## 📋 File Structure

```
your-project/
├── .env.local                    ← MUST CREATE THIS
│   └── NEXT_PUBLIC_API_URL=https://...
├── app/
│   ├── page.tsx                  ← Main page (ready to use)
│   ├── layout.tsx                ← Layout (already configured)
│   └── api/
│       ├── save-audio/           ← Saves recordings locally
│       └── audio-files/          ← Lists saved files
├── components/
│   ├── AudioRecorder.tsx         ← Recording UI (ready)
│   └── ResultsDisplay.tsx        ← Results UI (ready)
├── package.json
└── ...
```

---

## 🎯 Exact Steps to Get Working

### On VS Code (Your Local Machine)

1. **Open VS Code Terminal**
   ```bash
   # Navigate to project (if not already there)
   cd "D:\final repo\audio-comparison-ui"
   ```

2. **Check if .env.local exists**
   ```bash
   # On Windows
   type .env.local
   
   # If it shows "The system cannot find the file specified"
   # Create it with the next step
   ```

3. **Create .env.local file**
   ```bash
   # Create the file with the correct API URL
   echo NEXT_PUBLIC_API_URL=https://gaslighted-huskily-angelo.ngrok-free.dev > .env.local
   ```

4. **Verify it was created**
   ```bash
   type .env.local
   # Should show the NEXT_PUBLIC_API_URL line
   ```

5. **Restart Next.js**
   - If running: Press Ctrl+C
   - Then: `npm run dev`

6. **Wait for startup message**
   ```
   ✓ Ready in 11.4s
   - Local: http://localhost:3000
   ```

### On Google Colab (Backend)

1. **Keep Flask running**
   - Don't close the cell
   - Keep seeing: `* Running on http://127.0.0.1:5001`

2. **Keep NGROK tunnel open**
   - Terminal should show: `* API is live at: https://gaslighted-huskily-angelo.ngrok-free.dev`

3. **Check for errors**
   - Look at terminal output
   - If you see red errors, fix them

---

## 🧪 Test the Connection

### Method 1: Use Browser Console

Open `http://localhost:3000` in browser, press F12, go to Console, paste:

```javascript
const apiUrl = 'https://gaslighted-huskily-angelo.ngrok-free.dev';
fetch(`${apiUrl}/compare`, {
  method: 'POST',
  body: new FormData()
})
.then(r => {
  console.log('Status:', r.status);
  return r.json();
})
.then(d => console.log('Response:', d))
.catch(e => console.error('Error:', e));
```

**Expected output:**
```
Status: 400
Response: { error: "Missing audio files" }
```

This means connection works! (400 is expected because we didn't send files)

### Method 2: Use the UI

1. Record keyword audio (or upload .wav file)
2. Record phrase audio (or upload .wav file)
3. Click "[COMPARE]" button
4. Open DevTools (F12) Console
5. Watch for "[v0]" messages
6. Results should appear in ~5-10 seconds

---

## 📞 If Still Not Working

**Check these in order:**

1. **Is Flask running?**
   - Google Colab: See `Running on http://127.0.0.1:5001`?
   - If no: Run the Flask cell again

2. **Is NGROK tunnel active?**
   - Google Colab: See `API is live at: https://...`?
   - If no: Flask wasn't running when NGROK started

3. **Is .env.local created?**
   - VS Code: Can you see the file?
   - `type .env.local` should show the content
   - If not: Create it manually

4. **Did you restart Next.js?**
   - After creating/updating .env.local
   - Press Ctrl+C and run `npm run dev` again

5. **Is the NGROK URL current?**
   - NGROK URL changes each time you restart Flask
   - Check latest URL in Colab output
   - Update .env.local if different

6. **Are both audio files selected?**
   - Both sections must show a file name
   - "[COMPARE]" button must not be grayed out

---

## ✅ Success!

When it works, you'll see:
- Percentage displayed (e.g., "85%")
- Color bar (green, yellow, orange, or red)
- Status message (e.g., "KEYWORD FOUND - HIGH CONFIDENCE")
- No console errors
- All "[v0]" logs successful

**That's it! 🎉**
