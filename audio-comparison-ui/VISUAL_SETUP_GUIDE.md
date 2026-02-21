# Visual Setup Guide - Step by Step

This guide uses ASCII diagrams and screenshots descriptions to walk you through the complete setup.

---

## Step 1: Download & Install Frontend

### 1.1 Open Terminal/Command Prompt
```
Windows: Press Windows + R, type "cmd"
Mac: Press Cmd + Space, type "terminal"
Linux: Open Terminal from applications
```

### 1.2 Navigate to Project Directory
```bash
cd path/to/audio-comparison-tool
```

Example output:
```
C:\Users\YourName\Projects\audio-comparison-tool>
```

### 1.3 Install Dependencies
```bash
npm install
```

This should show:
```
added 350 packages in 2m
```

**If error:** Check Node.js is installed: `node --version` → v18+

### 1.4 Folder Structure After Install
```
audio-comparison-tool/
├── node_modules/          ← Created by npm install
├── .next/                 ← Will be created by npm
├── public/
│   ├── audio/            ← Will store recordings here
│   └── ...
├── app/
│   ├── page.tsx          ← Main app
│   ├── layout.tsx
│   ├── globals.css
│   └── api/
├── components/
│   ├── AudioRecorder.tsx
│   └── ResultsDisplay.tsx
├── .env.local            ← You'll create this next
├── package.json
└── ...
```

---

## Step 2: Configure Environment

### 2.1 Copy Template File
```bash
# Copy env.example to .env.local
cp env.example .env.local

# Windows:
copy env.example .env.local
```

### 2.2 Edit .env.local
**Open in any text editor:**
- Visual Studio Code (recommended)
- Notepad
- Any text editor

**Current content:**
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

**Keep it as is for now** (we'll update later with Flask URL)

### 2.3 Verify File Exists
```bash
ls .env.local              # Mac/Linux
dir .env.local             # Windows
```

Should show the file exists (not command not found)

---

## Step 3: Start Frontend Development Server

### 3.1 Start Dev Server
```bash
npm run dev
```

### 3.2 Expected Output
```
  ▲ Next.js 16.x.x
  - Local:        http://localhost:3000
  - Environments: .env.local

 ✓ Ready in 1.2s
```

**If you see this, it worked!** ✓

### 3.3 Open in Browser
- Click the link or
- Type: `http://localhost:3000`

### 3.4 You Should See
```
┌─────────────────────────────────────────────┐
│                                             │
│ [AUDIO COMPARISON SYSTEM]                   │
│ ─────────────────────────────────────────   │
│                                             │
│  [KEYWORD AUDIO]  │  [PHRASE AUDIO]        │
│  ┌─────────────┐  │  ┌─────────────┐       │
│  │  START      │  │  │  START      │       │
│  │  RECORDING  │  │  │  RECORDING  │       │
│  └─────────────┘  │  └─────────────┘       │
│                                             │
│  [COMPARISON CONTROL] | [RESULTS]          │
│  ┌──────────────────┐   ┌─────────────┐    │
│  │ [COMPARE]        │   │ Awaiting... │    │
│  └──────────────────┘   └─────────────┘    │
│                                             │
└─────────────────────────────────────────────┘
```

**Black background, white text, monospace font** ✓

If not: Check browser console (F12 → Console) for errors

---

## Step 4: Setup Backend in Google Colab

### 4.1 Create NGROK Account
1. Go to https://dashboard.ngrok.com/signup
2. Sign up with email
3. Verify email
4. Login

### 4.2 Get NGROK Auth Token
1. Go to https://dashboard.ngrok.com/auth
2. See your auth token (looks like): `2QXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX`
3. **Copy and save it** (we'll need it in Colab)
4. Don't share this token!

### 4.3 Open Google Colab
1. Go to https://colab.research.google.com
2. Click "New notebook"
3. Rename it to "Audio-Comparison-Backend"

### 4.4 Create Colab Structure
```
Google Colab Notebook:
├── Cell 1: Install packages
├── Cell 2: Set NGROK token
├── Cell 3: Import & define functions
├── Cell 4: Flask routes
└── Cell 5: Start server
```

### 4.5 Copy Cell 1 into Colab
Open `FLASK_BACKEND_SETUP.md` and find:
```python
# ============================================
# CELL 1: Install Dependencies
# ============================================
!pip install flask flask-cors pyngrok numpy scipy librosa
```

1. Click in Colab (empty cell appears)
2. Copy this code
3. Paste into cell
4. Click Run (▶ button) or Ctrl+Enter

**Expected output:**
```
Successfully installed flask flask-cors pyngrok ...
```

### 4.6 Copy Cell 2 into Colab
```python
# ============================================
# CELL 2: Set NGROK Token
# ============================================
from pyngrok import ngrok

NGROK_TOKEN = "PASTE_YOUR_TOKEN_HERE"  # ← Replace this!
ngrok.set_auth_token(NGROK_TOKEN)
```

**Important:** Replace `PASTE_YOUR_TOKEN_HERE` with your actual token from Step 4.2

Example:
```python
NGROK_TOKEN = "2QZXABCDxyz123..."  # Real token
```

Run this cell → Should have no output (or short confirmation)

### 4.7 Copy Cell 3 into Colab
This cell defines the audio processing functions.

From `FLASK_BACKEND_SETUP.md`, copy everything in Cell 3

**Expected:** No output, just loading functions

### 4.8 Copy Cell 4 into Colab
This defines the Flask routes.

From `FLASK_BACKEND_SETUP.md`, copy everything in Cell 4

**Expected:** No output, just loading routes

### 4.9 Copy Cell 5 into Colab (START SERVER)
This is the final cell that starts the server:

```python
# ============================================
# CELL 5: Start Flask Server with NGROK
# ============================================
if __name__ == '__main__':
    try:
        # Create tunnel
        public_url = ngrok.connect(5000)
        print("=" * 60)
        print("✓ AUDIO COMPARISON SERVER STARTED")
        print("=" * 60)
        print(f"\n📡 API URL: {public_url}")
        # ... rest of code
```

Run this cell.

### 4.10 Find Your API URL
**Expected output in Colab:**
```
============================================================
✓ AUDIO COMPARISON SERVER STARTED
============================================================

📡 API URL: https://1a2b-12-345-678-901.ngrok.io

🔗 Copy this URL to your React .env.local file:
   NEXT_PUBLIC_API_URL=https://1a2b-12-345-678-901.ngrok.io

============================================================
```

**Copy the URL** (something like `https://1a2b-12-345-678-901.ngrok.io`)

---

## Step 5: Connect Frontend to Backend

### 5.1 Update .env.local
**In your text editor:**

Replace:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

With:
```env
NEXT_PUBLIC_API_URL=https://1a2b-12-345-678-901.ngrok.io
```
(Use your actual URL from Step 4.10)

### 5.2 Save File
- Ctrl+S (Windows/Linux)
- Cmd+S (Mac)

### 5.3 Restart Frontend Dev Server
**In terminal where npm run dev is running:**

1. Press: Ctrl+C (stops the server)
2. Run: `npm run dev` (starts it again)

**Expected:**
```
 ✓ Ready in 0.8s
```

### 5.4 Refresh Browser
Go to http://localhost:3000 and refresh (Ctrl+R or Cmd+R)

**Check browser console:** Should not show CORS errors

---

## Step 6: Test Everything

### 6.1 Test Recording (Keyword)

**Left panel:**
1. Click `[START RECORDING]`
2. **Grant microphone permission** when browser asks
3. Say something (e.g., "Hello")
4. Click `[STOP RECORDING]`
5. You should see: `FILE: recording-keyword-1704067200000.wav`

✓ **Success:** File appears and saves to disk

### 6.2 Test Recording (Phrase)

**Right panel:**
1. Click `[START RECORDING]`
2. Say a longer sentence (e.g., "The quick brown fox jumps")
3. Click `[STOP RECORDING]`
4. You should see: `FILE: recording-phrase-1704067200000.wav`

✓ **Success:** Both panels now have files

### 6.3 Test Playback

**Left panel:**
1. Click `[PLAY AUDIO]`
2. Should hear the keyword audio you recorded
3. After finished, button returns to `[PLAY AUDIO]`

✓ **Success:** Audio plays through speakers

### 6.4 Test Comparison

**Comparison Panel:**
1. Both files should show in `[COMPARISON CONTROL]`
2. Click `[COMPARE]` button
3. Button shows `[COMPARING...]`
4. Wait 10-30 seconds...
5. Results appear in `[ANALYSIS RESULTS]` panel

**Expected result:**
```
CONFIDENCE LEVEL: 78%
████████████████░░░░

DIAGNOSIS
KEYWORD LIKELY PRESENT

✓ COMPARISON COMPLETE
14:32:15
```

✓ **Success:** First comparison works!

---

## Architecture Diagram

### Visual Flow

```
┌────────────────────────────────────────────────────────────┐
│                    YOUR COMPUTER                           │
│                                                             │
│  Browser (http://localhost:3000)                           │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ [RETRO AUDIO INTERFACE]                               │ │
│  │ ├─ Record keyword (~2s)                                │ │
│  │ ├─ Record phrase (~40-90s)                             │ │
│  │ ├─ Select files                                         │ │
│  │ ├─ Play audio preview                                   │ │
│  │ └─ Click [COMPARE]                                      │ │
│  └───────────────────────────────────────────────────────┘ │
│                 │                                            │
│                 │ HTTP POST                                  │
│                 ↓                                            │
│  /public/audio/ folder                                      │
│  ├─ recording-keyword-xxx.wav                              │
│  └─ recording-phrase-xxx.wav                               │
│                                                             │
└────────────────────────────────────────────────────────────┘
         │
         │ NGROK Tunnel (encrypted)
         │
┌────────↓────────────────────────────────────────────────────┐
│              GOOGLE COLAB (Your Notebook)                   │
│                                                             │
│  Python Flask Server (https://xxx.ngrok.io)                │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ Receives POST /compare                                │ │
│  │ ├─ Load keyword.wav                                    │ │
│  │ ├─ Load phrase.wav                                     │ │
│  │ ├─ Extract MFCC features                               │ │
│  │ ├─ Search for keyword pattern                          │ │
│  │ ├─ Calculate confidence %                              │ │
│  │ └─ Return JSON result                                  │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
└────────────────────────────────────────────────────────────┘
         │
         │ NGROK Tunnel (encrypted)
         │
┌────────↓────────────────────────────────────────────────────┐
│                    YOUR COMPUTER                           │
│                                                             │
│  Browser receives result                                   │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ [ANALYSIS RESULTS]                                    │ │
│  │ CONFIDENCE: 78%                                        │ │
│  │ STATUS: KEYWORD LIKELY PRESENT                         │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
└────────────────────────────────────────────────────────────┘
```

---

## Directory Structure After Setup

```
audio-comparison-tool/
│
├── app/
│   ├── page.tsx              ✓ Main component
│   ├── layout.tsx            ✓ Layout with fonts
│   ├── globals.css           ✓ Retro styling
│   └── api/
│       ├── save-audio/
│       │   └── route.ts      ✓ Save audio API
│       └── audio-files/
│           └── route.ts      ✓ List files API
│
├── components/
│   ├── AudioRecorder.tsx     ✓ Recording component
│   ├── ResultsDisplay.tsx    ✓ Results display
│   └── ui/                   ✓ shadcn/ui
│
├── public/
│   └── audio/                ✓ Created after first recording
│       ├── recording-keyword-1704067200000.wav
│       └── recording-phrase-1704067205000.wav
│
├── node_modules/             ✓ Created after npm install
├── .next/                    ✓ Created after npm run dev
│
├── .env.local                ✓ You created this
│   └── NEXT_PUBLIC_API_URL=https://xxx.ngrok.io
│
├── QUICKSTART.md             ✓ Quick setup (5 min)
├── SETUP_GUIDE.md            ✓ Detailed setup
├── FLASK_BACKEND_SETUP.md    ✓ Backend code
├── ARCHITECTURE.md           ✓ System design
├── TROUBLESHOOTING.md        ✓ Problem solving
├── README.md                 ✓ Overview
├── PROJECT_SUMMARY.md        ✓ Project details
└── IMPLEMENTATION_CHECKLIST.md ✓ Verification
```

---

## Common Screens & What They Mean

### ✓ Screen 1: Frontend Loading
```
[AUDIO COMPARISON SYSTEM]
─────────────────────────────────────────
> FIND KEYWORD IN PHRASE SEQUENCE
>>> LOAD AUDIO FILES AND COMPARE
```
**Meaning:** Frontend loaded successfully ✓

### ✓ Screen 2: Colab Backend Running
```
============================================================
✓ AUDIO COMPARISON SERVER STARTED
============================================================

📡 API URL: https://1a2b-12-345-678-901.ngrok.io

🔗 Copy this URL to your React .env.local file:
   NEXT_PUBLIC_API_URL=https://1a2b-12-345-678-901.ngrok.io

============================================================
```
**Meaning:** Backend is running and tunnel is active ✓

### ✓ Screen 3: Recording Active
```
> REC STATUS: [ACTIVE]
> REC TIME: 00:02
```
**Meaning:** Microphone is recording ✓

### ✓ Screen 4: Comparison Results
```
CONFIDENCE LEVEL
78%

████████████████░░░░

DIAGNOSIS
KEYWORD LIKELY PRESENT

✓ COMPARISON COMPLETE
```
**Meaning:** Comparison successful ✓

---

## Troubleshooting Visual Reference

### ❌ Error 1: Blank Page at localhost:3000
```
Browser shows blank white page, no UI
```
**Fix:**
1. Check terminal: `npm run dev` is running?
2. Check console (F12): Any red errors?
3. If error: Read the error message
4. Restart: Ctrl+C then `npm run dev`

### ❌ Error 2: "Cannot POST /compare"
```
Browser console shows 404 error
```
**Fix:**
1. Is Colab cell 5 still running?
2. Is .env.local URL correct?
3. Is frontend restarted after .env change?
4. Try: npm run dev again

### ❌ Error 3: "Permission denied" (Microphone)
```
Recording button doesn't work, no permission dialog
```
**Fix:**
1. Browser must ask for permission first time
2. Use http://localhost:3000 (not IP address)
3. Chrome: Settings → Privacy → Site settings → Microphone → Reset
4. Try different browser

### ❌ Error 4: "Address already in use" (Colab)
```
Python error: Address already in use
```
**Fix:**
1. Runtime → Restart runtime
2. Then re-run all cells

---

## Success Indicators Checklist

When you can check all these ✓, you're ready!

```
✓ npm install completed
✓ Frontend runs: npm run dev
✓ Frontend loads: http://localhost:3000
✓ Retro UI visible (black background, white text)
✓ Microphone records keyword (~2s)
✓ Microphone records phrase (~40-90s)
✓ Files appear in panels
✓ Audio playback works
✓ NGROK auth token set in Colab
✓ All 5 Colab cells run without errors
✓ Flask server shows API URL
✓ .env.local updated with API URL
✓ Frontend restarted after .env change
✓ [COMPARE] button works
✓ Results display with confidence %
✓ Diagnosis message shows
✓ Visual bar displays
```

**If all ✓, congratulations! Everything works!** 🎉

---

## Next Steps

1. **Explore:** Try different audio combinations
2. **Record:** Create sample audio files
3. **Test:** Run multiple comparisons
4. **Deploy:** When ready, deploy to Vercel
5. **Share:** Share with others

---

## Quick Reference Commands

```bash
# Start frontend dev server
npm run dev

# Stop server
Ctrl+C

# Build for production
npm run build

# Run production build
npm start

# Check Node version
node --version

# Check npm version
npm --version
```

---

**You're all set! Enjoy your retro audio comparison tool!** 🎙️✨

For detailed help: See README.md or TROUBLESHOOTING.md
