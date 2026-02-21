# CORS Fix - "Failed to Fetch" Error

## Problem
You're getting a `Failed to fetch` error when trying to send audio files to the Flask backend. This is a **CORS (Cross-Origin Resource Sharing)** issue.

## Root Cause
The Flask backend needs to explicitly allow requests from your React frontend. NGROK tunnels require special CORS header configuration.

## Solution - Update Your Flask Code

Replace your Flask backend with this updated version that includes proper CORS headers:

```python
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from werkzeug.utils import secure_filename
import librosa
import numpy as np
import os
from scipy.spatial.distance import cosine
from datetime import datetime

app = Flask(__name__)

# CRITICAL: Configure CORS to allow frontend requests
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
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def extract_mfcc(audio_path, n_mfcc=13):
    """Extract MFCC features from audio file"""
    try:
        y, sr = librosa.load(audio_path, sr=None)
        mfcc = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=n_mfcc)
        # Return mean of MFCC across time
        return np.mean(mfcc, axis=1)
    except Exception as e:
        print(f"Error extracting MFCC: {e}")
        raise

def calculate_similarity(keyword_features, phrase_features):
    """Calculate similarity between keyword and phrase using cosine similarity"""
    distance = cosine(keyword_features, phrase_features)
    similarity = 1 - distance  # Convert distance to similarity (0-1)
    confidence = max(0, min(100, similarity * 100))  # Convert to 0-100%
    return confidence

@app.before_request
def handle_preflight():
    """Handle CORS preflight requests"""
    if request.method == "OPTIONS":
        response = app.make_default_options_response()
        response.headers["Access-Control-Allow-Origin"] = request.headers.get("Origin", "*")
        response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
        response.headers["Access-Control-Allow-Headers"] = "Content-Type"
        return response

@app.route('/compare', methods=['POST', 'OPTIONS'])
def compare_audio():
    """Compare keyword audio with phrase audio"""
    try:
        print("[DEBUG] Received compare request")
        print("[DEBUG] Request files:", request.files.keys())
        
        # Check if files are present
        if 'keyword' not in request.files or 'phrase' not in request.files:
            return jsonify({'error': 'Missing keyword or phrase file'}), 400
        
        keyword_file = request.files['keyword']
        phrase_file = request.files['phrase']
        
        if keyword_file.filename == '' or phrase_file.filename == '':
            return jsonify({'error': 'No selected file'}), 400
        
        # Validate file types
        if not (allowed_file(keyword_file.filename) and allowed_file(phrase_file.filename)):
            return jsonify({'error': 'Invalid file type'}), 400
        
        # Save uploaded files
        keyword_filename = secure_filename(f"keyword_{datetime.now().timestamp()}_{keyword_file.filename}")
        phrase_filename = secure_filename(f"phrase_{datetime.now().timestamp()}_{phrase_file.filename}")
        
        keyword_path = os.path.join(app.config['UPLOAD_FOLDER'], keyword_filename)
        phrase_path = os.path.join(app.config['UPLOAD_FOLDER'], phrase_filename)
        
        keyword_file.save(keyword_path)
        phrase_file.save(phrase_path)
        
        print(f"[DEBUG] Saved keyword: {keyword_path}")
        print(f"[DEBUG] Saved phrase: {phrase_path}")
        
        # Extract features
        print("[DEBUG] Extracting MFCC features...")
        keyword_features = extract_mfcc(keyword_path)
        phrase_features = extract_mfcc(phrase_path)
        
        # Calculate similarity
        print("[DEBUG] Calculating similarity...")
        confidence = calculate_similarity(keyword_features, phrase_features)
        
        # Clean up
        os.remove(keyword_path)
        os.remove(phrase_path)
        
        print(f"[DEBUG] Confidence: {confidence}%")
        
        return jsonify({
            'success': True,
            'confidence': float(confidence),
            'message': f'Comparison complete. Confidence: {confidence:.1f}%'
        }), 200
        
    except Exception as e:
        print(f"[ERROR] {str(e)}")
        return jsonify({'error': str(e), 'success': False}), 500

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({'status': 'ok', 'message': 'Flask server is running'}), 200

@app.errorhandler(404)
def not_found(e):
    return jsonify({'error': 'Endpoint not found'}), 404

@app.errorhandler(500)
def server_error(e):
    return jsonify({'error': 'Internal server error', 'details': str(e)}), 500

if __name__ == '__main__':
    print("Starting Flask server...")
    print("CORS is enabled for localhost:3000")
    print("Waiting for audio comparison requests...")
    app.run(host='127.0.0.1', port=5001, debug=False)
```

## Install Requirements

Before running the Flask app in Google Colab, install flask-cors:

```bash
pip install flask-cors
```

## Key Changes Made

1. **Added CORS Headers** - `flask_cors` library enables cross-origin requests
2. **OPTIONS Preflight Handler** - Handles CORS preflight OPTIONS requests
3. **Proper Error Handling** - Returns JSON errors instead of HTML
4. **Debug Logging** - Console logs for troubleshooting
5. **Frontend Origin** - Explicitly allows `localhost:3000`

## Step-by-Step Fix

### 1. In Google Colab
```
# Install CORS
!pip install flask-cors

# Then run the updated Flask code above
```

### 2. Restart Next.js (if still running)
```
# In your local terminal where npm is running
Ctrl+C to stop
npm run dev  # Restart
```

### 3. Test with the verification steps below

## Verification Steps

1. Open browser DevTools (F12)
2. Go to the Network tab
3. Click "Compare" in the audio app
4. You should see:
   - **Before Fix**: Request blocked by CORS
   - **After Fix**: POST request to `/compare` returns 200 OK

5. In your browser console, you should see:
   ```
   [v0] Sending comparison request to: https://gaslighted-huskily-angelo.ngrok-free.dev
   [v0] Response status: 200
   [v0] Comparison result: { success: true, confidence: XX }
   ```

## Common Issues

### Still getting "Failed to fetch"?
- Check Flask backend is still running
- Verify NGROK tunnel URL hasn't changed
- Look in Google Colab console for error messages

### CORS error in console?
- Ensure you installed `flask-cors`
- Restart the Flask server after installing
- Check that `CORS(app, ...)` is called before routes

### Wrong confidence scores?
- This is expected - MFCC similarity varies
- Keyword must be phonetically similar to word in phrase
- Try with actual speech samples

## Testing Commands

### 1. Health Check (in browser console)
```javascript
fetch('https://gaslighted-huskily-angelo.ngrok-free.dev/health')
  .then(r => r.json())
  .then(console.log)
```

### 2. Test CORS Options Request
```javascript
fetch('https://gaslighted-huskily-angelo.ngrok-free.dev/compare', {
  method: 'OPTIONS'
}).then(r => console.log('CORS preflight:', r.status))
```

## Still Not Working?

If you continue to have issues after applying this fix, it could be:

1. **NGROK URL changed** - Copy the new URL and update `.env.local`
2. **Flask server crashed** - Check Google Colab for error messages
3. **Port mismatch** - Ensure Flask is on port 5001
4. **Network firewall** - Some corporate networks block NGROK

**Solution**: Add detailed logging and check the exact error. Open an issue with the exact error message from DevTools Network tab.
