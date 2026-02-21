'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface AudioRecorderProps {
  title: string;
  subtitle: string;
  onFileChange: (file: File | null) => void;
  selectedFile: File | null;
  recordingType: 'keyword' | 'phrase';
}

export default function AudioRecorder({
  title,
  subtitle,
  onFileChange,
  selectedFile,
  recordingType,
}: AudioRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [playingFile, setPlayingFile] = useState<string | null>(null);
  const [availableFiles, setAvailableFiles] = useState<string[]>([]);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);
  const audioPlayingRef = useRef<HTMLAudioElement | null>(null);

  // Load available .wav files from public folder
  useEffect(() => {
    loadAvailableFiles();
  }, []);

  const loadAvailableFiles = async () => {
    try {
      // Try to fetch a list of wav files - this requires a server endpoint
      // For now, we'll use a simple approach and let users know they can access files from the public folder
      const response = await fetch('/api/audio-files');
      if (response.ok) {
        const files = await response.json();
        setAvailableFiles(files);
      }
    } catch (err) {
      // Silently fail - files can still be loaded manually
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        chunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/wav' });
        const file = new File([blob], `recording-${recordingType}-${Date.now()}.wav`, {
          type: 'audio/wav',
        });
        onFileChange(file);

        // Automatically save to public folder
        saveRecordingToPublic(file);
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      recordingTimerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      console.error('Error accessing microphone:', err);
      alert('Unable to access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      streamRef.current?.getTracks().forEach((track) => track.stop());
      setIsRecording(false);

      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
    }
  };

  const saveRecordingToPublic = async (file: File) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', recordingType);

      const response = await fetch('/api/save-audio', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        alert(`Recording saved: ${data.filename}`);
        loadAvailableFiles();
      }
    } catch (err) {
      console.error('Error saving recording:', err);
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === 'audio/wav') {
      onFileChange(file);
    } else {
      alert('Please select a .wav file');
    }
  };

  const handlePlayAudio = (file: File) => {
    if (audioPlayingRef.current) {
      audioPlayingRef.current.pause();
      audioPlayingRef.current = null;
    }

    const url = URL.createObjectURL(file);
    const audio = new Audio(url);
    audioPlayingRef.current = audio;
    setPlayingFile(url);

    audio.onended = () => {
      setPlayingFile(null);
      audioPlayingRef.current = null;
    };

    audio.play().catch((err) => console.error('Error playing audio:', err));
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="border-2 border-white p-6 bg-black">
      <div className="mb-4">
        <h2 className="text-xl font-bold tracking-widest mb-1">{title}</h2>
        <p className="text-xs font-mono text-gray-500 mb-4">{subtitle}</p>
        <div className="h-px bg-white mb-4"></div>
      </div>

      {/* Recording Display */}
      <div className="mb-6 p-4 border border-gray-600 bg-black">
        <div className="font-mono text-sm space-y-2">
          <p className="text-gray-400">
            {'> REC STATUS: ' + (isRecording ? '[ACTIVE]' : '[READY]')}
          </p>
          <p className="text-gray-400">
            {'> REC TIME: ' + (isRecording ? formatTime(recordingTime) : '00:00')}
          </p>
          {selectedFile && (
            <p className="text-green-500 break-words">
              {'> FILE: ' + selectedFile.name}
            </p>
          )}
        </div>
      </div>

      {/* Recording Controls */}
      <div className="space-y-3 mb-6">
        <button
          onClick={isRecording ? stopRecording : startRecording}
          className={`w-full py-2 px-4 font-bold text-sm uppercase tracking-widest border-2 transition-all ${
            isRecording
              ? 'bg-red-600 border-red-600 text-white hover:bg-red-700'
              : 'bg-white border-white text-black hover:bg-green-400 hover:border-green-400'
          }`}
        >
          {isRecording ? '[STOP RECORDING]' : '[START RECORDING]'}
        </button>

        <div className="relative">
          <input
            type="file"
            accept=".wav"
            onChange={handleFileSelect}
            className="hidden"
            id={`file-input-${recordingType}`}
          />
          <label
            htmlFor={`file-input-${recordingType}`}
            className="block w-full py-2 px-4 font-bold text-sm uppercase tracking-widest border-2 border-white text-white bg-black cursor-pointer hover:bg-blue-900 hover:border-blue-500 transition-all text-center"
          >
            {'[SELECT .WAV FILE]'}
          </label>
        </div>
      </div>

      {/* Play Controls */}
      {selectedFile && (
        <div className="space-y-2 mb-6">
          <button
            onClick={() => handlePlayAudio(selectedFile)}
            disabled={!!playingFile}
            className="w-full py-2 px-4 font-bold text-sm uppercase tracking-widest border-2 border-yellow-600 text-yellow-500 bg-black hover:bg-yellow-900 disabled:opacity-50 transition-all"
          >
            {playingFile ? '[PLAYING...]' : '[PLAY AUDIO]'}
          </button>
        </div>
      )}

      {/* Available Files Section */}
      {availableFiles.length > 0 && (
        <div className="mt-6 pt-4 border-t border-gray-600">
          <p className="text-xs font-mono text-gray-500 mb-2">{'> AVAILABLE FILES'}</p>
          <div className="space-y-1 max-h-32 overflow-y-auto">
            {availableFiles
              .filter((f) => f.includes(recordingType) || availableFiles.length === 1)
              .slice(0, 5)
              .map((file) => (
                <div key={file} className="text-xs font-mono text-gray-400">
                  {'• ' + file}
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
