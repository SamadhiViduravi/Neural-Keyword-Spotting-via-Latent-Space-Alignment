# Audio Comparison Tool - Architecture Overview

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                      RETRO UI INTERFACE                         │
│                    (React Next.js - Local)                      │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │ [AUDIO COMPARISON SYSTEM]                                │   │
│  │ ────────────────────────────────────────────────────────  │   │
│  │  [KEYWORD AUDIO]           │  [PHRASE AUDIO]             │   │
│  │  ┌──────────────────────┐  │  ┌──────────────────────┐   │   │
│  │  │ Start Recording      │  │  │ Start Recording      │   │   │
│  │  │ Select File          │  │  │ Select File          │   │   │
│  │  │ Play Audio           │  │  │ Play Audio           │   │   │
│  │  └──────────────────────┘  │  └──────────────────────┘   │   │
│  │                                                            │   │
│  │  [COMPARISON CONTROL]      │  [ANALYSIS RESULTS]        │   │
│  │  ┌──────────────────────┐  │  ┌──────────────────────┐   │   │
│  │  │ Keyword: ________    │  │  │ Confidence: 75%      │   │   │
│  │  │ Phrase:  ________    │  │  │ ████████░░░░░░░░░░░ │   │   │
│  │  │ [COMPARE]            │  │  │ Status: FOUND        │   │   │
│  │  └──────────────────────┘  │  └──────────────────────┘   │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              ↑
                              │ HTTP POST
                          (ngrok tunnel)
                              │
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│              FLASK BACKEND (Google Colab)                       │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Received Files                                           │  │
│  │ ├─ keyword.wav (~2s)                                    │  │
│  │ └─ phrase.wav (~40-90s)                                 │  │
│  └──────────────────────────────────────────────────────────┘  │
│                              ↓                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Audio Preprocessing (prepare_clean_audio)               │  │
│  │ ├─ Load WAV files with librosa                          │  │
│  │ ├─ Normalize audio                                       │  │
│  │ └─ Resample to 16kHz                                    │  │
│  └──────────────────────────────────────────────────────────┘  │
│                              ↓                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Feature Extraction (to_matrix)                           │  │
│  │ ├─ Extract MFCC (13 coefficients)                        │  │
│  │ ├─ Create time-series embeddings                         │  │
│  │ └─ Return feature matrix                                 │  │
│  └──────────────────────────────────────────────────────────┘  │
│                              ↓                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Sequential Keyword Search (find_keyword_sequential)      │  │
│  │ ├─ Slide keyword embeddings across phrase               │  │
│  │ ├─ Calculate cosine similarity at each position          │  │
│  │ ├─ Find maximum similarity                               │  │
│  │ └─ Convert to 0-100% confidence                          │  │
│  └──────────────────────────────────────────────────────────┘  │
│                              ↓                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ Response                                                 │  │
│  │ {                                                         │  │
│  │   "confidence": 75.5,                                    │  │
│  │   "status": "success"                                    │  │
│  │ }                                                         │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

## Component Hierarchy

```
App (app/page.tsx)
├── AudioRecorder (left)
│   ├── Recording Logic
│   ├── File Selection
│   ├── Audio Playback
│   └── Save to Public
│
├── AudioRecorder (right)
│   ├── Recording Logic
│   ├── File Selection
│   ├── Audio Playback
│   └── Save to Public
│
└── ResultsDisplay
    ├── Confidence Display
    ├── Status Messages
    ├── Visual Bar
    └── Diagnosis
```

## Data Flow Diagram

```
User Action                   Component              Backend/Storage
─────────────────────────────────────────────────────────────────

1. "Start Recording"
        ↓                  AudioRecorder
   useRef(MediaRecorder)   starts stream
   
2. "Stop Recording"
        ↓                  AudioRecorder
   createBlob()            saves to state
   
3. "Save Recording"
        ↓                  API route
   FormData POST      →    /api/save-audio
        ↓                       ↓
   [Save to disk]          public/audio/
        ↓                 recording.wav
   File saved ✓
   
4. "Select File"
        ↓                  AudioRecorder
   File Input               ↓
        ↓              onChange
   State update
   
5. "Play Audio"
        ↓                  AudioRecorder
   URL.createObjectURL()
        ↓
   new Audio(url)
        ↓
   audio.play()
   
6. "Compare"
        ↓                  page.tsx
   FormData POST      →    Flask API (ngrok)
   [keyword, phrase]        ↓
        ↓              Processing
   Wait...                  ↓
        ↓             return { confidence }
   setState(result)
        ↓
   ResultsDisplay shows
   confidence + diagnosis
```

## File Structure

```
Audio Comparison Tool/
│
├── app/
│   ├── page.tsx                 # Main component (entry point)
│   ├── layout.tsx               # Root layout with fonts
│   ├── globals.css              # Retro styling & color tokens
│   │
│   └── api/
│       ├── save-audio/
│       │   └── route.ts         # Save recorded audio to public
│       │
│       └── audio-files/
│           └── route.ts         # List available .wav files
│
├── components/
│   ├── AudioRecorder.tsx        # Recording & file selection
│   ├── ResultsDisplay.tsx       # Results visualization
│   └── ui/                      # shadcn UI components
│       ├── button.tsx
│       ├── card.tsx
│       └── ...
│
├── public/
│   └── audio/                   # Stored WAV files (auto-created)
│       ├── recording-keyword-1704067200000.wav
│       ├── recording-phrase-1704067205000.wav
│       └── ...
│
├── .env.local                   # Flask API URL (local)
├── next.config.mjs              # Next.js config
├── tsconfig.json                # TypeScript config
│
├── QUICKSTART.md                # 5-minute setup guide
├── SETUP_GUIDE.md               # Detailed setup instructions
├── FLASK_BACKEND_SETUP.md       # Backend configuration
├── ARCHITECTURE.md              # This file
└── env.example                  # Environment variables template
```

## Technology Stack

### Frontend
- **Next.js 16** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS v4** - Styling
- **shadcn/ui** - UI components
- **JetBrains Mono** - Retro monospace font
- **Web Audio API** - Microphone recording
- **Fetch API** - Backend communication

### Backend
- **Flask** - Python web framework
- **CORS** - Cross-origin requests
- **NGROK** - Public tunneling
- **Librosa** - Audio processing
- **NumPy** - Numerical computing
- **SciPy** - Signal processing

## API Endpoints

### Frontend → Backend
```
POST /compare
├─ Request:
│  ├─ keyword (File)    - 2s audio
│  └─ phrase (File)     - 40-90s audio
│
└─ Response:
   ├─ confidence (0-100)
   └─ status ("success")
```

### Frontend Internal
```
GET /api/audio-files
├─ Response:
│  ├─ files (array)  - Available WAV filenames
│  └─ count (number) - Total files

POST /api/save-audio
├─ Request:
│  ├─ file (File)    - Recorded audio
│  └─ type (string)  - "keyword" or "phrase"
│
└─ Response:
   ├─ success (bool)
   ├─ filename (string)
   └─ path (string)
```

## Audio Processing Pipeline

### Step 1: Load Audio
```
WAV File (44.1kHz, 16-bit)
           ↓
librosa.load(path, sr=16000)
           ↓
NumPy array (mono, 16kHz)
```

### Step 2: Extract Features
```
Audio array
    ↓
librosa.feature.mfcc(
  y=audio,
  sr=16000,
  n_mfcc=13  # 13 features per frame
)
    ↓
Matrix: (13 features × time_steps)
    ↓
Transpose to (time_steps × 13)
```

### Step 3: Find Keyword
```
Keyword embeddings    Phrase embeddings
(K frames × 13)      (P frames × 13)
        ↓                    ↓
    Slide window over phrase
         ↓
For each position (0 to P-K):
  • Extract phrase[i:i+K]
  • Calculate cosine similarity
  • Store score
         ↓
Get maximum score
         ↓
Convert to 0-100%
```

### Step 4: Return Result
```
Confidence score (0-100%)
         ↓
Classification:
  • 80%+ → "HIGH CONFIDENCE"
  • 60-79% → "LIKELY PRESENT"
  • 40-59% → "POSSIBLY DETECTED"
  • 20-39% → "UNLIKELY"
  • 0-19% → "NO MATCH"
         ↓
Send to frontend
```

## State Management

### Frontend State (React)
```
app/page.tsx
├─ keywordFile: File | null
├─ phraseFile: File | null
├─ comparing: boolean
├─ result: { confidence, status }
└─ error: string | null

AudioRecorder.tsx
├─ isRecording: boolean
├─ recordingTime: number
├─ playingFile: string | null
└─ availableFiles: string[]

ResultsDisplay.tsx
├─ result: Result | null
└─ (display-only, derived props)
```

## Security Considerations

1. **Microphone Access**
   - Browser requests permission
   - User explicitly grants access
   - HTTPS required in production

2. **CORS**
   - Flask enables CORS for ngrok domain
   - Frontend can call backend

3. **File Handling**
   - Files validated as .wav format
   - Temp files cleaned after processing
   - No files stored on backend

4. **Network**
   - NGROK provides TLS/SSL
   - No sensitive data in files
   - API calls are stateless

## Performance Characteristics

| Operation | Time | Notes |
|-----------|------|-------|
| Start recording | <100ms | Instant |
| Stop recording | <1s | Encode to WAV |
| Save to disk | <2s | Write to public/ |
| Load audio | ~1-3s | Depends on file size |
| Extract MFCC | ~2-5s | CPU intensive |
| Search pattern | ~3-10s | Similarity calculations |
| **Total compare** | **~10-30s** | Most time is feature extraction |

## Scaling Considerations

### Current Limitations
- Single audio comparison at a time
- NGROK free tier: 40 connections/min
- Files stored in public/ (max ~1GB)
- Single Colab instance

### Future Improvements
- Batch comparison mode
- Queue system for multiple requests
- Cloud storage for large files
- Multiple backend instances
- Caching of processed features
- Real-time progress updates

## Browser Compatibility

```
Chrome/Edge     ✅ Full support
Firefox         ✅ Full support
Safari          ✅ Full support (iOS needs permission dialog)
Mobile Chrome   ✅ Works on Android
Mobile Safari   ⚠️  Limited (microphone access varies)
```

## Development Workflow

```
1. Frontend Development
   npm run dev
   http://localhost:3000

2. Backend Development
   Google Colab notebook
   (Keep running in background)

3. Testing
   Record/Select audio → Click Compare → Check results

4. Debugging
   Browser DevTools → Console
   Colab notebook → Output logs

5. Deployment
   Frontend → Vercel
   Backend → Keep Colab running or deploy to cloud
```

## Error Handling Flow

```
User Action
     ↓
Try-Catch Block
     ├─ Success ✓
     │   └─ Update state
     │       └─ Render result
     │
     └─ Error ✗
         ├─ Log error
         ├─ Set error state
         └─ Display error message
             ├─ Microphone error
             ├─ File format error
             ├─ API error
             └─ Network error
```

---

## Quick Reference

**To understand a specific part, see:**
- Recording → `AudioRecorder.tsx` line 20-70
- File saving → `app/api/save-audio/route.ts`
- Comparison → `app/page.tsx` line 28-40
- Results display → `ResultsDisplay.tsx`
- Audio processing → `FLASK_BACKEND_SETUP.md` cells 3-4

**To modify:**
- Colors → `app/globals.css` CSS variables
- Confidence thresholds → `ResultsDisplay.tsx` line 15-25
- Audio processing → Flask backend functions
- UI layout → `app/page.tsx` grid/flex classes
