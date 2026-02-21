'use client';

import React, { useState, useRef, useEffect } from 'react';
import AudioRecorder from '@/components/AudioRecorder';
import ResultsDisplay from '@/components/ResultsDisplay';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function Home() {
  const [keywordFile, setKeywordFile] = useState<File | null>(null);
  const [phraseFile, setPhraseFile] = useState<File | null>(null);
  const [comparing, setComparing] = useState(false);
  const [result, setResult] = useState<{ confidence: number; status: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCompare = async () => {
    if (!keywordFile || !phraseFile) {
      setError('Please select or record both audio files');
      return;
    }

    setComparing(true);
    setError(null);

    const formData = new FormData();
    formData.append('keyword', keywordFile);
    formData.append('phrase', phraseFile);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      console.log("[v0] API URL:", apiUrl);
      console.log("[v0] Sending comparison request...");
      console.log("[v0] Keyword file:", keywordFile.name, keywordFile.size, "bytes");
      console.log("[v0] Phrase file:", phraseFile.name, phraseFile.size, "bytes");
      
      // First, test health endpoint to verify backend is reachable
      try {
        const healthCheck = await fetch(`${apiUrl}/health`, { method: 'GET' });
        console.log("[v0] Backend health check:", healthCheck.status);
      } catch (e) {
        console.warn("[v0] Backend health check failed:", e);
      }
      
      const response = await fetch(`${apiUrl}/compare`, {
        method: 'POST',
        body: formData,
      });

      console.log("[v0] Response status:", response.status);
      console.log("[v0] Response headers:", {
        'content-type': response.headers.get('content-type'),
        'access-control-allow-origin': response.headers.get('access-control-allow-origin'),
      });
      
      if (!response.ok) {
        const errorData = await response.text();
        console.log("[v0] Error response:", errorData);
        throw new Error(`API Error: ${response.status} - ${errorData}`);
      }

      const data = await response.json();
      console.log("[v0] Comparison result:", data);
      
      if (data.success && typeof data.confidence === 'number') {
        setResult(data);
      } else {
        throw new Error('Invalid response format from backend');
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'An error occurred during comparison';
      console.error("[v0] Comparison error:", errorMsg);
      
      // Provide helpful diagnostics
      if (errorMsg.includes('Failed to fetch')) {
        setError(`Connection failed. Check: 1) Flask is running 2) NGROK URL is correct 3) CORS is enabled. Details: ${errorMsg}`);
      } else if (errorMsg.includes('API Error: 400')) {
        setError('File format error - ensure both files are .wav format');
      } else if (errorMsg.includes('API Error: 500')) {
        setError('Server error processing audio - check Flask logs');
      } else {
        setError(errorMsg);
      }
    } finally {
      setComparing(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white p-4 md:p-8">
      {/* CRT Monitor Effect */}
      <div className="fixed inset-0 pointer-events-none bg-gradient-to-b from-transparent via-black/5 to-black/20 opacity-20"></div>

      {/* Scanlines effect */}
      <style>{`
        @keyframes flicker {
          0%, 100% { opacity: 0.97; }
          50% { opacity: 1; }
        }
        .scanlines::before {
          content: "";
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: repeating-linear-gradient(
            0deg,
            rgba(0, 0, 0, 0.15),
            rgba(0, 0, 0, 0.15) 1px,
            transparent 1px,
            transparent 2px
          );
          pointer-events: none;
          z-index: 1000;
        }
        .crt-flicker {
          animation: flicker 0.15s infinite;
        }
      `}</style>

      <div className="scanlines crt-flicker relative z-10">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-8 border-2 border-white p-6 bg-black">
            <h1 className="text-3xl md:text-4xl font-bold mb-2 tracking-widest">
              [AUDIO COMPARISON SYSTEM]
            </h1>
            <div className="h-px bg-white mb-4"></div>
            <p className="text-sm md:text-base font-mono tracking-wide text-gray-300">
              {'> FIND KEYWORD IN PHRASE SEQUENCE'}
            </p>
            <p className="text-xs md:text-sm font-mono text-gray-500 mt-2">
              {'>>> LOAD AUDIO FILES AND COMPARE'}
            </p>
          </div>

          {/* Main Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Keyword Section */}
            <AudioRecorder
              title="[KEYWORD AUDIO]"
              subtitle="~2 seconds"
              onFileChange={setKeywordFile}
              selectedFile={keywordFile}
              recordingType="keyword"
            />

            {/* Phrase Section */}
            <AudioRecorder
              title="[PHRASE AUDIO]"
              subtitle="~40-90 seconds"
              onFileChange={setPhraseFile}
              selectedFile={phraseFile}
              recordingType="phrase"
            />
          </div>

          {/* Compare Button and Results */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Compare Controls */}
            <div className="border-2 border-white p-6 bg-black flex flex-col justify-between">
              <div>
                <h2 className="text-xl font-bold mb-4 tracking-widest">
                  [COMPARISON CONTROL]
                </h2>
                <div className="h-px bg-white mb-6"></div>
                <div className="space-y-3 text-sm font-mono text-gray-300 mb-6">
                  <p>{'> KEYWORD: ' + (keywordFile?.name || 'NOT SELECTED')}</p>
                  <p>{'> PHRASE: ' + (phraseFile?.name || 'NOT SELECTED')}</p>
                  <p className="text-gray-500">
                    {'> STATUS: ' + (comparing ? 'PROCESSING...' : 'READY')}
                  </p>
                </div>
              </div>

              {error && (
                <div className="mb-4 p-3 border-2 border-red-600 bg-black text-red-500 font-mono text-sm">
                  {'! ERROR: ' + error}
                </div>
              )}

              <Button
                onClick={handleCompare}
                disabled={!keywordFile || !phraseFile || comparing}
                className="w-full bg-white text-black font-bold py-3 px-6 text-lg uppercase tracking-widest border-2 border-white hover:bg-green-400 hover:border-green-400 hover:text-black disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {comparing ? '[COMPARING...]' : '[COMPARE]'}
              </Button>
            </div>

            {/* Results Section */}
            <ResultsDisplay result={result} />
          </div>

          
        </div>
      </div>
    </div>
  );
}
