# Integration Test Guide

## Quick Test Checklist

### 1. Frontend Running
- [x] Next.js dev server running at `http://localhost:3000`
- [ ] No console errors
- [ ] UI loads with retro styling

### 2. Backend Running
- [x] Flask running on port 5001
- [x] NGROK tunnel active at `https://gaslighted-huskily-angelo.ngrok-free.dev`
- [ ] Backend logs show "Running on..."

### 3. Environment Variables
```bash
# In your React project root, create or verify .env.local:
NEXT_PUBLIC_API_URL=https://gaslighted-huskily-angelo.ngrok-free.dev

# This should be picked up by the frontend automatically
```

### 4. Test Connection with Browser Console

Open browser DevTools (F12) and run:
```javascript
// Test 1: Check if API URL is set
console.log(process.env.NEXT_PUBLIC_API_URL)
// Should output: https://gaslighted-huskily-angelo.ngrok-free.dev

// Test 2: Test direct fetch to backend
fetch('https://gaslighted-huskily-angelo.ngrok-free.dev/compare', {
  method: 'POST',
  body: new FormData() // Empty FormData for now
})
.then(r => r.json())
.then(data => console.log('Response:', data))
.catch(e => console.error('Error:', e))
```

### 5. Full Integration Test

1. **Record or upload keyword audio** (~2 seconds)
   - Click "[START RECORDING]"
   - Speak a word/phrase for 2 seconds
   - Click "[STOP RECORDING]"
   - File should appear in the status

2. **Record or upload phrase audio** (~40-90 seconds)
   - Same process, but for the longer phrase
   - Should contain the keyword somewhere

3. **Click "[COMPARE]" button**
   - Monitor browser console (F12)
   - Look for "[v0]" prefixed debug logs:
     ```
     [v0] Sending comparison request to: https://...
     [v0] Keyword file: ...
     [v0] Phrase file: ...
     [v0] Response status: 200
     [v0] Comparison result: { confidence: XX, status: 'success' }
     ```

4. **Check Results Display**
   - Confidence percentage should appear (0-100%)
   - Color-coded status bar:
     - Green (80%+): HIGH CONFIDENCE
     - Yellow (60%+): LIKELY PRESENT
     - Orange (40%+): POSSIBLY DETECTED
     - Red (<40%): UNLIKELY

### 6. Debugging Connection Issues

**Problem: 404 Error from Flask**
- [ ] Verify Flask endpoint is `/compare` (not `/compare/`)
- [ ] Check that Flask is actually running
- [ ] Verify NGROK tunnel is active

**Problem: CORS Error**
- [ ] Ensure Flask has `CORS(app)` enabled
- [ ] Check browser console for specific CORS error
- [ ] Verify NGROK URL is correct

**Problem: 400 Error - Missing files**
- [ ] Ensure both files are selected/recorded
- [ ] File format should be .wav
- [ ] Check FormData has keys: 'keyword' and 'phrase'

**Problem: Timeout/Connection refused**
- [ ] Check Flask is running: `python flask_app.py`
- [ ] Check NGROK is running: see terminal output
- [ ] Verify NGROK URL in .env.local is current

### 7. Backend Verification

In Google Colab, check Flask logs for successful requests:
```
POST /compare 200  <- This means success
POST /compare 400  <- Missing files
POST /compare 500  <- Internal server error
```

### 8. Monitor Console Logs

Watch the terminal where Next.js is running:
```
GET /api/audio-files 200 in 534ms
GET / 200 in 3.1s
```

And Flask terminal:
```
INFO:werkzeug: GET /compare 200
```

---

## Expected Workflow

```
User Records/Selects Audio
       ↓
Frontend validates files (.wav)
       ↓
Sends FormData with 'keyword' and 'phrase'
       ↓
Flask receives at /compare endpoint
       ↓
Backend processes with Python functions
       ↓
Returns JSON: { confidence: XX, status: 'success' }
       ↓
Frontend displays results with color & percentage
       ↓
User sees: "KEYWORD FOUND - HIGH CONFIDENCE: 85%"
```

## Common Issues and Solutions

### Issue: Nothing happens when clicking COMPARE

**Check List:**
1. Are both files selected? (Check comparison control box)
2. Is the button enabled? (Check if not grayed out)
3. Open console (F12) and check for errors
4. Look for "[v0]" debug messages

**Solution:**
- If console shows network error, check NGROK URL
- If no console output, check if .env.local exists and has API_URL

### Issue: Backend returns 500 error

**Check List:**
1. Are the audio files valid .wav files?
2. Is the Python backend code complete?
3. Are all required Python libraries installed?

**Solution:**
- In Google Colab, check the actual error message from Flask
- Verify all Python functions exist (prepare_clean_audio, to_matrix, find_keyword_sequential)

### Issue: 405 Method Not Allowed

**Solution:**
- Verify Flask endpoint is decorated with `@app.route('/compare', methods=['POST'])`
- Check that the route handler accepts POST requests

---

## Quick Commands

### Start Frontend
```bash
cd /path/to/project
npm run dev
```

### Check Environment Variable
```bash
# In your project directory
cat .env.local
```

### Monitor Flask in Google Colab
Keep the cell running to see logs:
```python
if __name__ == '__main__':
    app.run(port=5001, threaded=True)
```

### Test Backend Direct (curl)
```bash
curl -X POST https://gaslighted-huskily-angelo.ngrok-free.dev/compare \
  -F "keyword=@test_keyword.wav" \
  -F "phrase=@test_phrase.wav"
```

---

## Success Indicators

✅ Frontend loads at http://localhost:3000
✅ Both recording windows visible
✅ Can record or upload .wav files
✅ "[COMPARE]" button is clickable (when files selected)
✅ Flask running and NGROK tunnel active
✅ Click COMPARE → Results appear in ~5-10 seconds
✅ Confidence percentage displays (0-100%)
✅ Status message appears (e.g., "KEYWORD FOUND")
✅ Console shows "[v0]" debug logs
✅ No CORS or network errors in console

---

## Next Steps

Once integration is working:

1. **Optimize Performance**
   - Cache results
   - Add loading animations

2. **Enhance UX**
   - Save comparison history
   - Export results

3. **Deploy**
   - Deploy Next.js to Vercel
   - Keep Flask running on Colab or move to production server
