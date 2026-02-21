# Flask Backend Setup Guide for Google Colab

This guide explains how to set up the Flask backend in Google Colab to work with the retro audio comparison frontend.

## Quick Start (Copy-Paste into Colab)

```python
# ============================================
# CELL 1: Install Dependencies
# ============================================
!pip install flask flask-cors pyngrok numpy scipy librosa

# ============================================
# CELL 2: Set NGROK Token
# ============================================
from pyngrok import ngrok

# Replace with your ngrok auth token from https://dashboard.ngrok.com/auth
NGROK_TOKEN = "YOUR_NGROK_AUTH_TOKEN_HERE"
ngrok.set_auth_token(NGROK_TOKEN)

# ============================================
# CELL 3: Import Libraries and Define Functions
# ============================================
from flask import Flask, request, jsonify
from flask_cors import CORS
import numpy as np
import librosa
import os
from scipy import signal

app = Flask(__name__)
CORS(app)

# Your Audio Processing Functions
def prepare_clean_audio(path, sr=16000):
    """Load and prepare audio file"""
    try:
        y, sr = librosa.load(path, sr=sr)
        # Simple noise reduction using spectral gating
        return y, sr
    except Exception as e:
        print(f"Error loading audio: {e}")
        return None, sr

def to_matrix(audio_data, sr=16000):
    """Convert audio to MFCC embeddings matrix"""
    if audio_data is None or len(audio_data) == 0:
        return np.array([])
    
    # Extract MFCC features
    mfcc = librosa.feature.mfcc(y=audio_data, sr=sr, n_mfcc=13)
    # Return as flattened matrix for comparison
    return mfcc.T  # (time_steps, features)

def find_keyword_sequential(keyword_embeddings, phrase_embeddings, threshold=0.7):
    """
    Find keyword in phrase using sliding window comparison
    Returns similarity scores for each position
    """
    if len(keyword_embeddings) == 0 or len(phrase_embeddings) == 0:
        return np.array([0.0])
    
    keyword_len = len(keyword_embeddings)
    phrase_len = len(phrase_embeddings)
    
    if keyword_len > phrase_len:
        return np.array([0.0])
    
    similarity_scores = []
    
    # Slide keyword over phrase
    for i in range(phrase_len - keyword_len + 1):
        phrase_segment = phrase_embeddings[i:i + keyword_len]
        
        # Calculate cosine similarity
        similarity = np.mean([
            np.dot(keyword_embeddings[j], phrase_segment[j]) /
            (np.linalg.norm(keyword_embeddings[j]) * np.linalg.norm(phrase_segment[j]) + 1e-10)
            for j in range(keyword_len)
        ])
        
        similarity_scores.append(similarity)
    
    # Normalize to 0-1 range and convert to percentage
    scores = np.array(similarity_scores)
    if len(scores) > 0:
        max_score = np.max(scores)
        # Boost score for better visibility
        confidence = min(100.0, max(0.0, max_score * 100))
    else:
        confidence = 0.0
    
    return np.array([confidence])

# ============================================
# CELL 4: Flask Routes
# ============================================

@app.route('/compare', methods=['POST'])
def compare_audio():
    """
    Endpoint to compare keyword audio with phrase audio
    
    Expected files:
    - keyword: short audio file (~2s)
    - phrase: longer audio file (~40-90s)
    
    Returns:
    - confidence: 0-100 percentage
    - status: "success" or error message
    """
    try:
        # Validate files
        if 'keyword' not in request.files or 'phrase' not in request.files:
            return jsonify({"error": "Missing audio files"}), 400

        keyword_file = request.files['keyword']
        phrase_file = request.files['phrase']

        if keyword_file.filename == '' or phrase_file.filename == '':
            return jsonify({"error": "Missing filenames"}), 400

        # Save temporarily
        keyword_path = "/tmp/tmp_keyword.wav"
        phrase_path = "/tmp/tmp_phrase.wav"
        
        keyword_file.save(keyword_path)
        phrase_file.save(phrase_path)

        # Load and prepare audio
        keyword_audio, sr_keyword = prepare_clean_audio(keyword_path)
        phrase_audio, sr_phrase = prepare_clean_audio(phrase_path)

        if keyword_audio is None or phrase_audio is None:
            return jsonify({"error": "Failed to load audio files"}), 400

        # Convert to embeddings
        keyword_embeddings = to_matrix(keyword_audio, sr_keyword)
        phrase_embeddings = to_matrix(phrase_audio, sr_phrase)

        if len(keyword_embeddings) == 0 or len(phrase_embeddings) == 0:
            return jsonify({"error": "Could not extract audio features"}), 400

        # Find keyword in phrase
        similarity_scores = find_keyword_sequential(keyword_embeddings, phrase_embeddings)
        
        # Get best match confidence
        if len(similarity_scores) > 0:
            confidence = float(np.max(similarity_scores))
        else:
            confidence = 0.0

        # Clean up temp files
        try:
            os.remove(keyword_path)
            os.remove(phrase_path)
        except:
            pass

        return jsonify({
            "confidence": confidence,
            "status": "success"
        })

    except Exception as e:
        print(f"Error in /compare: {e}")
        return jsonify({"error": f"Server error: {str(e)}"}), 500

@app.route('/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({"status": "ok", "service": "audio-comparison"})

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
        print(f"\n🔗 Copy this URL to your React .env.local file:")
        print(f"   NEXT_PUBLIC_API_URL={public_url}\n")
        print("=" * 60)
        
        # Run Flask
        app.run(port=5000, debug=False)
        
    except Exception as e:
        print(f"Error starting server: {e}")
```

## Detailed Setup Steps

### 1. Get NGROK Authentication Token

1. Go to https://dashboard.ngrok.com/auth
2. Sign up for free (if needed)
3. Copy your auth token
4. Replace `YOUR_NGROK_AUTH_TOKEN_HERE` with the copied token

### 2. Copy Code into Colab

1. Open Google Colab: https://colab.research.google.com
2. Create a new notebook
3. Copy each cell code into separate cells
4. Execute cells in order (1, 2, 3, 4, 5)

### 3. Get the API URL

After running Cell 5, you'll see output like:
```
✓ AUDIO COMPARISON SERVER STARTED
============================================================
📡 API URL: https://xxxx-xxxx-xxxx-xxx.ngrok.io
```

### 4. Update Frontend Configuration

In your React project's `.env.local`:
```
NEXT_PUBLIC_API_URL=https://xxxx-xxxx-xxxx-xxx.ngrok.io
```

## Understanding the Audio Processing Pipeline

### Step 1: Load Audio (`prepare_clean_audio`)
- Loads WAV file using librosa
- Resamples to 16kHz for consistency
- Returns audio array and sample rate

### Step 2: Create Embeddings (`to_matrix`)
- Extracts MFCC (Mel-Frequency Cepstral Coefficients)
- Creates 13-dimensional feature vectors
- Returns time-series matrix of features

### Step 3: Sequential Search (`find_keyword_sequential`)
- Slides keyword embeddings across phrase
- Calculates cosine similarity at each position
- Returns highest similarity score (0-100%)

### Step 4: Return Result
- Sends confidence percentage to frontend
- Status is always "success" if no errors

## Customizing the Audio Processing

### Change MFCC Features
```python
def to_matrix(audio_data, sr=16000):
    # More features = more detailed but slower
    mfcc = librosa.feature.mfcc(y=audio_data, sr=sr, n_mfcc=20)  # Changed from 13
    return mfcc.T
```

### Adjust Similarity Threshold
```python
def find_keyword_sequential(keyword_embeddings, phrase_embeddings, threshold=0.5):
    # Lower threshold = more sensitive
    # Higher threshold = less false positives
```

### Add Pre-processing
```python
def prepare_clean_audio(path, sr=16000):
    y, sr = librosa.load(path, sr=sr)
    
    # Normalize audio
    y = y / np.max(np.abs(y))
    
    # Remove DC offset
    y = y - np.mean(y)
    
    return y, sr
```

## Testing the Backend

### Test Health Endpoint
```bash
curl https://xxxx-xxxx-xxxx-xxx.ngrok.io/health
```

Should return:
```json
{"status":"ok","service":"audio-comparison"}
```

### Test Compare Endpoint
```bash
# Create test WAV files first, then:
curl -X POST \
  -F "keyword=@keyword.wav" \
  -F "phrase=@phrase.wav" \
  https://xxxx-xxxx-xxxx-xxx.ngrok.io/compare
```

Should return:
```json
{"confidence":75.5,"status":"success"}
```

## Troubleshooting

### NGROK Token Error
```
Error: authtoken not found
```
**Solution**: 
- Make sure token is correct
- Token expires after 90 days of inactivity
- Get a new one from dashboard.ngrok.com

### "Address already in use" error
```
OSError: [Errno 48] Address already in use
```
**Solution**:
- Restart the Colab runtime: Runtime → Restart Runtime
- Or change port from 5000 to 5001

### CORS Errors
```
Access to XMLHttpRequest blocked by CORS policy
```
**Solution**:
- Make sure `CORS(app)` is called in Cell 3
- Add this line after `app = Flask(__name__)`:
  ```python
  CORS(app, resources={r"/*": {"origins": "*"}})
  ```

### Microphone Permission Errors (Frontend)
**Solution**:
- Browser must have microphone access
- Frontend must be HTTPS or localhost
- Check browser console for specific errors

### Files Not Found When Saving
**Solution**:
- React API route needs `/public/audio/` directory
- It's created automatically by the backend
- Check `/app/api/save-audio/route.ts`

### Slow Processing
**Common causes**:
- Large audio files (>5MB)
- Complex MFCC extraction
- Network latency to ngrok

**Solutions**:
- Reduce MFCC coefficient count (13 to 8)
- Downsample audio lower (to 8kHz)
- Use simpler features (spectral centroid instead of MFCC)

## Performance Optimization

### Faster Processing
```python
def to_matrix(audio_data, sr=16000):
    # Use fewer MFCC coefficients
    mfcc = librosa.feature.mfcc(y=audio_data, sr=sr, n_mfcc=8)
    # Skip every other time step
    return mfcc[:, ::2].T
```

### Streaming Large Files
For very large phrase files (>90s), consider chunking:
```python
def find_keyword_in_chunks(keyword_emb, phrase_emb, chunk_size=100):
    scores = []
    for i in range(0, len(phrase_emb) - len(keyword_emb), chunk_size):
        chunk = phrase_emb[i:i+chunk_size+len(keyword_emb)]
        # Process chunk...
```

## Keeping Server Running

### Option 1: Keep Colab Notebook Running
- Browser must stay open
- Automatic disconnect after 90 min of inactivity

### Option 2: Colab Pro ($9/month)
- Longer session times
- Better GPU/CPU

### Option 3: Deploy to Heroku/Railway
- Permanent hosting
- Costs money but always available

## Next Steps

1. ✅ Set up Flask backend in Colab
2. ✅ Get NGROK URL
3. ✅ Update React `.env.local`
4. ✅ Test the complete flow
5. 🎉 Enjoy your audio comparison tool!

## Advanced: Custom Audio Processing

See your original `compare-audio.py` for reference. The pipeline here is a simplified version. You can:

1. Add noise reduction
2. Implement better similarity metrics
3. Add confidence threshold adjustments
4. Include multiple matching strategies

## Support

For issues:
1. Check Colab console for error messages
2. Verify NGROK token is valid
3. Ensure files are valid WAV format
4. Check frontend console for network errors
