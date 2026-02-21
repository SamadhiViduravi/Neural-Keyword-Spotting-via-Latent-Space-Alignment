# Fix "Failed to Fetch" Error - Complete Solution

## Problem
Frontend shows: `[v0] Comparison error: "Failed to fetch"`

This means:
- The Flask backend is not accepting requests from the React frontend
- CORS headers are not properly configured
- Or the API endpoint is not responding

## Root Cause
Your Flask backend running on Google Colab via NGROK needs to allow cross-origin requests from your React app on localhost:3000.

---

## Solution: Update Flask Backend

### Step 1: Install CORS Support
In your Google Colab notebook, run:
```python
!pip install flask-cors
```

### Step 2: Update Your Flask Code

Replace your current Flask app with this CORS-enabled version:

```python
from flask import Flask, request, jsonify
from flask_cors import CORS
import librosa
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
import io

app = Flask(__name__)

# Enable CORS for all routes
CORS(app, resources={
    r"/*": {
        "origins": ["http://localhost:3000", "http://localhost:3001", "*"],
        "methods": ["GET", "POST", "OPTIONS", "HEAD"],
        "allow_headers": ["Content-Type", "Authorization"],
        "expose_headers": ["Content-Type"],
        "supports_credentials": True,
        "max_age": 3600
    }
})

# Add this to handle OPTIONS requests explicitly
@app.before_request
def handle_preflight():
    if request.method == "OPTIONS":
        response = app.make_default_options_response()
        headers = {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type"
        }
        response.headers.update(headers)
        return response

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({
        'status': 'ok',
        'message': 'Flask server is running'
    }), 200

@app.route('/compare', methods=['POST', 'OPTIONS'])
def compare_audio():
    """Compare keyword audio with phrase audio"""
    try:
        # Check if files are in request
        if 'keyword' not in request.files or 'phrase' not in request.files:
            return jsonify({
                'success': False,
                'error': 'Missing audio files. Expected: keyword, phrase'
            }), 400

        keyword_file = request.files['keyword']
        phrase_file = request.files['phrase']

        # Check file validity
        if keyword_file.filename == '' or phrase_file.filename == '':
            return jsonify({
                'success': False,
                'error': 'Files are empty'
            }), 400

        # Load audio files
        try:
            keyword_audio, keyword_sr = librosa.load(io.BytesIO(keyword_file.read()), sr=None)
            phrase_audio, phrase_sr = librosa.load(io.BytesIO(phrase_file.read()), sr=None)
        except Exception as e:
            return jsonify({
                'success': False,
                'error': f'Error loading audio: {str(e)}'
            }), 400

        # Extract MFCC features
        keyword_mfcc = librosa.feature.mfcc(y=keyword_audio, sr=keyword_sr, n_mfcc=13)
        phrase_mfcc = librosa.feature.mfcc(y=phrase_audio, sr=phrase_sr, n_mfcc=13)

        # Calculate mean MFCC for each audio
        keyword_mean = np.mean(keyword_mfcc, axis=1)
        phrase_mean = np.mean(phrase_mfcc, axis=1)

        # Calculate similarity using cosine similarity
        similarity = cosine_similarity([keyword_mean], [phrase_mean])[0][0]
        
        # Convert to percentage (0-100)
        confidence = float(max(0, min(100, similarity * 100)))

        return jsonify({
            'success': True,
            'confidence': confidence,
            'keyword_file': keyword_file.filename,
            'phrase_file': phrase_file.filename,
            'similarity_score': float(similarity)
        }), 200

    except Exception as e:
        print(f"Error in /compare endpoint: {str(e)}")
        return jsonify({
            'success': False,
            'error': f'Server error: {str(e)}'
        }), 500

if __name__ == '__main__':
    # Run with debug mode
    app.run(host='0.0.0.0', port=5000, debug=False)
```

### Step 3: Setup NGROK with Correct URL

In Google Colab, after starting Flask:

```python
# Install ngrok
!pip install pyngrok

# Setup auth token (get from https://dashboard.ngrok.com/auth/your-authtoken)
from pyngrok import ngrok
ngrok.set_auth_token("YOUR_AUTH_TOKEN")

# Start ngrok tunnel
public_url = ngrok.connect(5000)
print(f"NGROK URL: {public_url}")
```

### Step 4: Update React .env.local

Create/update `.env.local` in your React project:

```
NEXT_PUBLIC_API_URL=https://your-ngrok-url.ngrok-free.dev
```

Replace `your-ngrok-url` with the actual URL from ngrok output.

### Step 5: Restart Everything

1. Stop Flask (Ctrl+C in Colab)
2. Run the updated Flask code
3. Get the new NGROK URL
4. Update `.env.local` with the new URL
5. Restart React dev server: `npm run dev`

---

## Troubleshooting

### Still Getting "Failed to Fetch"?

#### Check 1: Verify Backend is Running
Open in your browser:
```
https://your-ngrok-url.ngrok-free.dev/health
```

You should see:
```json
{"status": "ok", "message": "Flask server is running"}
```

If this fails, Flask isn't running properly.

#### Check 2: Verify CORS Headers
Open DevTools (F12) → Network tab → click the Compare request → look for headers:

Should have:
```
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, POST, OPTIONS
```

If missing, CORS isn't configured correctly.

#### Check 3: Check Console Errors
Open DevTools (F12) → Console tab. Look for specific error messages beyond "Failed to fetch".

#### Check 4: Verify NGROK is Active
In Colab, you should see:
```
* Running on http://0.0.0.0:5000
* NGROK URL: https://xxx-xxx-xxx-xxx.ngrok-free.dev
```

#### Check 5: Test with curl
In a new terminal/command prompt:
```bash
curl -X POST https://your-ngrok-url.ngrok-free.dev/health
```

Should return JSON response.

---

## Common Issues

### Issue: "Mixed Content" Error
- Make sure your `.env.local` uses `https://` not `http://`
- NGROK URLs are HTTPS only

### Issue: "CORS header missing"
- Make sure Flask-CORS is installed: `pip install flask-cors`
- Make sure `CORS(app, ...)` is at the top of the Flask file
- Make sure the `handle_preflight()` function is included

### Issue: NGROK URL Changes
- Every time you restart ngrok, it gets a new URL
- Update `.env.local` with the new URL
- Restart React dev server: `npm run dev`

### Issue: Port Already in Use
- Flask: Change port to 5001 or 5002
- Update code: `app.run(..., port=5001)`
- Update ngrok: `ngrok.connect(5001)`

---

## Verification Checklist

- [ ] CORS installed: `pip install flask-cors`
- [ ] Flask code updated with CORS config
- [ ] `from flask_cors import CORS` added
- [ ] `CORS(app, ...)` decorator added
- [ ] `handle_preflight()` function added
- [ ] NGROK is active and showing URL
- [ ] `.env.local` has correct NGROK URL with `https://`
- [ ] React dev server restarted: `npm run dev`
- [ ] Health endpoint returns 200: `https://url/health`
- [ ] No browser console errors
- [ ] Network tab shows CORS headers

Once all are checked, try the comparison again. The error should be resolved!

---

## Quick Test

If everything is configured:

1. Go to http://localhost:3000
2. Record or upload two audio files
3. Click Compare
4. Check browser console - you should see:
   ```
   [v0] Response status: 200
   [v0] Comparison result: { success: true, confidence: 75.2, ... }
   ```
5. Results display on page

If you see response status 200 but still see errors, let me know the exact error message.
