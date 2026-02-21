# Audio Comparison Tool - Setup Guide

## Overview
This is a retro-styled audio comparison interface that finds a keyword audio snippet (2s) within a longer phrase audio (40-90s). The frontend communicates with a Flask backend running in Google Colab that performs the audio analysis.

## Features
- **Retro CRT Monitor Aesthetic**: Black and white UI with monospace fonts
- **Dual Audio Recording**: Record keyword (~2s) and phrase (~40-90s) audio
- **File Management**: Save recordings to public folder and select from available files
- **Audio Playback**: Preview audio files before comparison
- **Real-time Analysis**: Send both audio files to Flask backend for probability analysis
- **Visual Results**: Confidence percentage with visual bar and status message

## Project Structure

```
/
├── app/
│   ├── page.tsx              # Main application page
│   ├── layout.tsx            # Root layout with retro styling
│   ├── globals.css           # Retro color scheme and fonts
│   └── api/
│       ├── save-audio/       # Save recorded audio to public folder
│       └── audio-files/      # List available audio files
├── components/
│   ├── AudioRecorder.tsx     # Recording & file selection component
│   └── ResultsDisplay.tsx    # Results visualization component
├── public/
│   └── audio/                # Stored WAV files (created automatically)
└── env.example               # Environment variables template
```

## Prerequisites

### Frontend Setup
1. Node.js 18+ and npm/yarn
2. Modern web browser with microphone access
3. All .wav files should be 16-bit PCM format

### Backend Setup (Flask - Google Colab)
The Python Flask backend needs these dependencies:
```bash
pip install flask flask-cors pyngrok
```

And your Python notebook functions:
- `prepare_clean_audio(path)` - Clean/prepare audio
- `to_matrix(audio)` - Convert to embeddings
- `find_keyword_sequential(keyword_embeddings, long_embeddings)` - Find keyword in phrase
- `np` - NumPy for array operations

## Installation

### 1. Frontend Installation

```bash
# Clone or download the project
cd audio-comparison-tool

# Install dependencies
npm install

# Create environment file
cp env.example .env.local
```

### 2. Backend Setup in Google Colab

```python
# In your Google Colab notebook

# 1. Install dependencies
!pip install flask flask-cors pyngrok

# 2. Import your audio processing functions
# (Your existing notebook functions)

# 3. Copy the Flask app code from the attached Python file
# Or create a new cell with the Flask app

# 4. Get the ngrok URL
# The Flask app will print something like:
# * API is live at: https://xxxx-xx-xxx-xxx-xx.ngrok.io

# Copy this URL!
```

## Configuration

### 1. Set API URL in Frontend

Edit `.env.local` in your frontend root:

```
NEXT_PUBLIC_API_URL=https://xxxx-xx-xxx-xxx-xx.ngrok.io
```

Replace with the actual ngrok URL from your Flask server.

### 2. Enable Microphone Permissions

The app requests microphone access when you click "START RECORDING". Grant permission in your browser.

## Usage

### Recording Audio

1. **Keyword Recording (~2 seconds)**:
   - Go to the left panel "[KEYWORD AUDIO]"
   - Click "[START RECORDING]" and speak your keyword
   - Click "[STOP RECORDING]" to finish
   - The recording auto-saves to the public folder

2. **Phrase Recording (40-90 seconds)**:
   - Go to the right panel "[PHRASE AUDIO]"
   - Click "[START RECORDING]" and speak your phrase
   - Click "[STOP RECORDING]" to finish
   - The recording auto-saves to the public folder

### Selecting Files

**Option 1: Record New Audio**
- Just record and the file automatically appears in the panel

**Option 2: Upload Existing .wav Files**
- Click "[SELECT .WAV FILE]" button
- Choose a .wav file from your computer

**Option 3: Load from Public Folder**
- Files saved to `public/audio/` automatically appear in the list
- Click a filename to load it

### Comparing Audio

1. Select or record both audio files
2. Check that both filenames appear in "[COMPARISON CONTROL]"
3. Click the "[COMPARE]" button
4. Wait for processing (may take 10-30 seconds)
5. Results appear in "[ANALYSIS RESULTS]" panel

### Understanding Results

- **Confidence Level**: Percentage (0-100%)
  - 80%+: "KEYWORD FOUND - HIGH CONFIDENCE"
  - 60-79%: "KEYWORD LIKELY PRESENT"
  - 40-59%: "KEYWORD POSSIBLY DETECTED"
  - 20-39%: "KEYWORD UNLIKELY"
  - 0-19%: "NO MATCH DETECTED"

- **Visual Bar**: █ shows confidence level graphically
- **Diagnosis**: AI assessment of the match

## File Storage

### Recording Locations

- **Frontend Recordings**: Automatically saved to `/public/audio/`
- **Backend Temp Files**: Flask saves to `tmp_k.wav` and `tmp_p.wav` (temporary)

### File Format

- **Type**: PCM WAV (WAVE)
- **Codec**: PCM 16-bit
- **Channels**: Mono or Stereo (mono recommended)
- **Sample Rate**: 16000 Hz (recommended) or higher

## Troubleshooting

### "Error: Missing audio files"
- Make sure both keyword and phrase files are selected
- Refresh the page and try again

### Microphone Permission Denied
- Check browser settings → Allow microphone access
- Try a different browser if issue persists
- Ensure you're using HTTPS in production

### "Cannot reach backend API"
- Check the Flask server is running in Google Colab
- Verify ngrok URL is correct in `.env.local`
- Make sure CORS is enabled in Flask app
- Check the Flask app is using the correct port (5000)

### No Available Files Appear
- Recorded files save to `public/audio/` automatically
- Check the API route is working: `/api/audio-files`
- Manually add .wav files to `public/audio/` folder

### Audio Playback Not Working
- Browser may block autoplay - check console for errors
- Try a different browser
- Ensure audio file is valid WAV format

### Comparison Takes Too Long or Times Out
- Large audio files may take 20-60+ seconds
- Check console for error messages
- Verify Flask backend is still running
- Try with shorter audio samples first

## Performance Tips

1. **Optimal Audio Lengths**:
   - Keyword: 1.5-3 seconds
   - Phrase: 40-90 seconds

2. **Audio Quality**:
   - Record in quiet environment
   - Use good microphone if possible
   - Clear pronunciation helps accuracy

3. **File Size**:
   - Keep recordings to recommended lengths
   - Avoid very large files (>10MB)

## API Endpoints

### Frontend to Backend
```
POST /compare
- Input: keyword (file), phrase (file)
- Output: { confidence: 0-100, status: "success" }
```

### Frontend Internal APIs
```
GET /api/audio-files
- Returns: { files: [filenames], count: number }

POST /api/save-audio
- Input: file, type (keyword|phrase)
- Output: { success: true, filename, path }
```

## Browser Compatibility

- **Chrome/Edge**: Fully supported
- **Firefox**: Fully supported
- **Safari**: Supported (may need to allow microphone)
- **Mobile browsers**: Limited microphone support

## Security Notes

- Microphone access requires user permission
- Audio files saved locally in `public/audio/`
- CORS enabled for Flask backend communication
- No audio is sent to any service except your Flask backend

## Keyboard Shortcuts (Future)

The retro UI is designed for mouse/touch but can be extended with:
- `R` - Start/Stop recording
- `P` - Play selected audio
- `C` - Compare audio files
- `S` - Select new file

## Deployment

### Frontend (Vercel)
```bash
npm run build
vercel deploy
```

Set `NEXT_PUBLIC_API_URL` in Vercel environment variables.

### Backend (Google Colab - Always Running)
Just keep the notebook running in Colab. The ngrok tunnel stays active as long as the cell is running.

## Future Enhancements

- [ ] Multiple file management interface
- [ ] Audio visualization/waveforms
- [ ] Batch comparison mode
- [ ] Export results as PDF
- [ ] Save comparison history
- [ ] Keyboard shortcuts
- [ ] Drag-and-drop file upload
- [ ] Audio preprocessing options

## Support

For issues or questions:
1. Check the Troubleshooting section above
2. Verify Flask backend is running
3. Check browser console for error messages
4. Review Flask server logs in Google Colab

## License

Created with v0.app
