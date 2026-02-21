# Diagnostic Checklist - "Failed to Fetch" Error

## Quick Fix (Try First)

1. **Update Flask Backend**
   - Copy the CORS-enabled code from `/CORS_FIX.md`
   - Paste into your Google Colab notebook
   - Run: `pip install flask-cors`
   - Restart Flask server

2. **Verify .env.local**
   - File location: `/env.local` (in project root)
   - Content should be:
     ```
     NEXT_PUBLIC_API_URL=https://gaslighted-huskily-angelo.ngrok-free.dev
     ```

3. **Restart Frontend**
   ```
   # In VS Code terminal
   Ctrl+C (stop npm)
   npm run dev  (restart)
   ```

4. **Test Connection**
   - Open browser DevTools (F12)
   - Open Console tab
   - Click Compare button
   - Look for `[v0]` logs

## Detailed Diagnostics

### Step 1: Verify Frontend can see the API URL

In browser console, run:
```javascript
console.log('API URL:', process.env.NEXT_PUBLIC_API_URL)
```

Expected: `https://gaslighted-huskily-angelo.ngrok-free.dev`

**If undefined:**
- Restart `npm run dev`
- Check `.env.local` exists
- Verify exact filename: `.env.local` (not `.env` or `.env.example`)

### Step 2: Check Flask is Running

In browser console:
```javascript
fetch('https://gaslighted-huskily-angelo.ngrok-free.dev/health')
  .then(r => r.json())
  .then(d => console.log('Flask status:', d))
  .catch(e => console.log('Flask error:', e))
```

Expected: `Flask status: { status: 'ok', message: '...' }`

**If fails:**
- Flask server crashed or stopped
- Check Google Colab for errors
- NGROK URL might have expired (get new URL)

### Step 3: Test CORS Preflight

In browser console:
```javascript
fetch('https://gaslighted-huskily-angelo.ngrok-free.dev/compare', {
  method: 'OPTIONS'
})
  .then(r => console.log('CORS preflight status:', r.status))
  .catch(e => console.log('CORS error:', e))
```

Expected: Status 200

**If fails or status isn't 200:**
- Flask-cors not installed
- CORS not properly configured
- See `/CORS_FIX.md` for solution

### Step 4: Test with Real Audio Files

1. Record or upload both audio files
2. Open DevTools Network tab
3. Click Compare
4. Look for POST request to `/compare`

**Expected:**
- Request shows 200 status
- Response body has `confidence` value

**If 400 error:**
- Files not being sent properly
- Wrong file format (must be .wav)

**If 500 error:**
- Check Flask console for Python errors
- Audio processing failed

## Network Tab Inspection

Open DevTools → Network tab → Click Compare

Look for the `/compare` request:

### Good Response (Working)
```
Request URL: https://gaslighted-huskily-angelo.ngrok-free.dev/compare
Request Method: POST
Status Code: 200 OK
Response:
{
  "success": true,
  "confidence": 65.5,
  "message": "..."
}
Headers show:
Access-Control-Allow-Origin: *
```

### Bad Response (Not Working)
```
Request fails before reaching server
OR
Status: 0 (CORS blocked)
OR
Status: 403/404
```

## Troubleshooting by Error Message

### "Failed to fetch"
**Causes:**
- CORS headers missing
- Flask not responding
- NGROK tunnel expired
- Network connectivity issue

**Solutions:**
1. Update Flask with CORS code from `/CORS_FIX.md`
2. Verify Flask still running: `curl https://gaslighted-huskily-angelo.ngrok-free.dev/health`
3. Check NGROK URL hasn't changed
4. Try health check first (see Step 2)

### "API Error: 400"
**Causes:**
- Missing files in request
- Wrong file format

**Solutions:**
1. Ensure both files recorded/selected
2. Files must be .wav format
3. Files must have content (not empty)

### "API Error: 500"
**Causes:**
- Python error in Flask
- Audio processing failed
- Missing libraries (librosa, scipy)

**Solutions:**
1. Check Google Colab console for Python errors
2. Verify librosa installed: `import librosa`
3. Check audio files are valid WAV format
4. Look at Flask server console output

### "CORS error in console"
**Example:**
```
Access to XMLHttpRequest at 'https://...' from origin 'http://localhost:3000'
has been blocked by CORS policy
```

**Solutions:**
1. Flask-cors not installed
2. CORS not enabled in Flask
3. See `/CORS_FIX.md` for full solution

## Console Log Interpretation

### Good Logs
```
[v0] API URL: https://gaslighted-huskily-angelo.ngrok-free.dev
[v0] Sending comparison request...
[v0] Response status: 200
[v0] Comparison result: { success: true, confidence: 75.2 }
```

### Bad Logs
```
[v0] API URL: undefined  ← .env.local not loaded
[v0] Comparison error: Failed to fetch  ← CORS/connection issue
[v0] Response status: 500  ← Flask error
```

## Nuclear Reset (If All Else Fails)

1. **Update Flask Backend**
   - Copy code from `/CORS_FIX.md`
   - Install: `pip install flask-cors`
   - Run fresh

2. **Update Frontend .env.local**
   - Delete existing `.env.local`
   - Create new one with:
     ```
     NEXT_PUBLIC_API_URL=https://gaslighted-huskily-angelo.ngrok-free.dev
     ```

3. **Fresh Frontend Restart**
   - Ctrl+C to stop `npm run dev`
   - Clear Next.js cache: `rm -r .next`
   - Restart: `npm run dev`

4. **Browser Cache**
   - Hard refresh: Ctrl+Shift+R (or Cmd+Shift+R)
   - Or clear browser cache

5. **Test Again**

## Final Check

If still not working, provide this info when seeking help:

1. Screenshot of browser console logs
2. Flask server console output (last 20 lines)
3. NGROK status URL (should show "online")
4. Output of: `echo $NEXT_PUBLIC_API_URL` (if using Linux/Mac)

## Success Indicators

✓ Flask /health endpoint responds  
✓ CORS preflight returns 200  
✓ Network tab shows POST 200 OK  
✓ Console shows `[v0]` logs  
✓ Confidence percentage displays  

You're good to go when you see a confidence percentage on screen!
