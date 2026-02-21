# Fix: "Failed to Fetch" Error - Complete Solution

## The Problem
Your frontend gets `Failed to fetch` when trying to send audio to Flask backend. This is almost always a **CORS issue**.

## The Solution (3 Steps)

### Step 1: Update Flask Backend (Google Colab)

**Go to your Google Colab notebook and replace your Flask code with this:**

```python
from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.utils import secure_filename
import librosa
import numpy as np
import os
from scipy.spatial.distance import cosine
from datetime import datetime

app = Flask(__name__)

# ✅ THIS IS THE KEY LINE - ENABLES CORS
CORS(app, resources={
    r"/*": {
        "origins": ["http://localhost:3000", "http://127.0.0.1:3000", "*"],
        "methods": ["GET", "POST", "OPTIONS"],
        "allow_headers": ["Content-Type"],
        "supports_credentials": False
    }
})

UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'wav', 'mp3', 'ogg'}

if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def extract_mfcc(audio_path, n_mfcc=13):
    try:
        y, sr = librosa.load(audio_path, sr=None)
        mfcc = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=n_mfcc)
        return np.mean(mfcc, axis=1)
    except Exception as e:
        print(f"Error extracting MFCC: {e}")
        raise

def calculate_similarity(keyword_features, phrase_features):
    distance = cosine(keyword_features, phrase_features)
    similarity = 1 - distance
    confidence = max(0, min(100, similarity * 100))
    return confidence

@app.before_request
def handle_preflight():
    if request.method == "OPTIONS":
        response = app.make_default_options_response()
        response.headers["Access-Control-Allow-Origin"] = request.headers.get("Origin", "*")
        response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
        response.headers["Access-Control-Allow-Headers"] = "Content-Type"
        return response

@app.route('/compare', methods=['POST', 'OPTIONS'])
def compare_audio():
    try:
        if 'keyword' not in request.files or 'phrase' not in request.files:
            return jsonify({'error': 'Missing keyword or phrase file'}), 400
        
        keyword_file = request.files['keyword']
        phrase_file = request.files['phrase']
        
        if keyword_file.filename == '' or phrase_file.filename == '':
            return jsonify({'error': 'No selected file'}), 400
        
        if not (allowed_file(keyword_file.filename) and allowed_file(phrase_file.filename)):
            return jsonify({'error': 'Invalid file type'}), 400
        
        keyword_filename = secure_filename(f"keyword_{datetime.now().timestamp()}_{keyword_file.filename}")
        phrase_filename = secure_filename(f"phrase_{datetime.now().timestamp()}_{phrase_file.filename}")
        
        keyword_path = os.path.join(app.config['UPLOAD_FOLDER'], keyword_filename)
        phrase_path = os.path.join(app.config['UPLOAD_FOLDER'], phrase_filename)
        
        keyword_file.save(keyword_path)
        phrase_file.save(phrase_path)
        
        keyword_features = extract_mfcc(keyword_path)
        phrase_features = extract_mfcc(phrase_path)
        
        confidence = calculate_similarity(keyword_features, phrase_features)
        
        os.remove(keyword_path)
        os.remove(phrase_path)
        
        return jsonify({
            'success': True,
            'confidence': float(confidence),
            'message': f'Confidence: {confidence:.1f}%'
        }), 200
        
    except Exception as e:
        print(f"Error: {e}")
        return jsonify({'error': str(e), 'success': False}), 500

@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok', 'message': 'Flask server running'}), 200

if __name__ == '__main__':
    app.run(host='127.0.0.1', port=5001, debug=False)
```

**Then in Google Colab, run:**
```bash
pip install flask-cors
```

### Step 2: Restart Flask
- Stop the current Flask server (Ctrl+C)
- Run the updated code above
- You should see: `* Running on http://127.0.0.1:5001`

### Step 3: Restart Frontend
```bash
# In your VS Code terminal where npm is running
Ctrl+C

# Clear cache
rm -r .next

# Restart
npm run dev
```

## Verify It Works

1. Open browser DevTools (F12)
2. Go to Console tab
3. Click [COMPARE] button
4. Look for this in console:
   ```
   [v0] API URL: https://gaslighted-huskily-angelo.ngrok-free.dev
   [v0] Sending comparison request...
   [v0] Response status: 200
   [v0] Comparison result: { success: true, confidence: XX }
   ```

5. On screen: You should see the confidence percentage

## If Still Not Working

### Check 1: Is Flask Running?
In browser console, run:
```javascript
fetch('https://gaslighted-huskily-angelo.ngrok-free.dev/health')
  .then(r => r.json())
  .then(console.log)
```

You should see: `{ status: 'ok', message: '...' }`

If not → Flask is not running or NGROK URL is wrong

### Check 2: Is .env.local Set?
In browser console:
```javascript
console.log(process.env.NEXT_PUBLIC_API_URL)
```

Should show your NGROK URL. If `undefined`:
- Restart `npm run dev`
- Make sure `.env.local` exists in project root

### Check 3: Are Files Being Sent?
In console, look for logs like:
```
[v0] Keyword file: audio.wav 5000 bytes
[v0] Phrase file: audio2.wav 50000 bytes
```

If missing → Files not being recorded/selected properly

## Common Fixes

| Error | Cause | Fix |
|-------|-------|-----|
| Failed to fetch | CORS missing | Update Flask with code above |
| API Error: 400 | Files missing | Record or select both files |
| API Error: 500 | Processing error | Check Flask console for errors |
| Response undefined | Flask not running | Verify Flask server status |

## Debug Mode: Enable Verbose Logging

If you want MORE debug info, open DevTools → Network tab → Click Compare

You'll see the exact request/response details including CORS headers.

## Final Test

1. Record a ~2 second keyword audio
2. Record a ~40 second phrase audio
3. Click Compare
4. Wait 5-10 seconds
5. See confidence percentage appear

**If this works → FIXED!** ✓

---

## Still Need Help?

Provide this info:

1. **Flask console output** (last 10 lines after Flask starts)
2. **Browser console logs** (screenshot of [v0] logs)
3. **Network tab** screenshot showing the /compare request
4. **Your NGROK URL** (should be in step 2 output)

See `/DIAGNOSTIC_CHECKLIST.md` for more detailed troubleshooting.
