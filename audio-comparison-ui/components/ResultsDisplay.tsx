'use client';

import React from 'react';

interface Result {
  confidence: number;
  status: string;
}

interface ResultsDisplayProps {
  result: Result | null;
}

const getStatusColor = (confidence: number) => {
  if (confidence >= 75) {
    return 'text-green-600 border-green-600';
  } else if (confidence >= 55) {
    return 'text-emerald-500 border-emerald-500';
  } else if (confidence >= 25) {
    return 'text-yellow-500 border-yellow-500';
  } else {
    return 'text-red-600 border-red-600';
  }
};

const getStatusMessage = (confidence: number) => {
  if (confidence >= 75) {
    return 'Strong Match';
  } else if (confidence >= 55) {
    return 'Match Detected';
  } else if (confidence >= 25) {
    return 'Partial Match';
  } else {
    return 'No Match';
  }
};

export default function ResultsDisplay({ result }: ResultsDisplayProps) {
  const getConfidenceBar = (confidence: number) => {
    const filled = Math.round(confidence / 5); // 20 chars total
    const empty = 20 - filled;
    return '[' + '█'.repeat(filled) + '░'.repeat(empty) + ']';
  };

  const getMatchDetails = (confidence: number) => {
    if (confidence >= 75) {
      return {
        label: 'Strong Match',
        color: 'text-green-600 border-green-600',
        description: 'Same person, very clear audio',
      };
    } else if (confidence >= 55) {
      return {
        label: 'Match Detected',
        color: 'text-emerald-500 border-emerald-500',
        description: 'Same person, likely narrated with slight variation',
      };
    } else if (confidence >= 25) {
      return {
        label: 'Partial Match',
        color: 'text-yellow-500 border-yellow-500',
        description: 'Different person saying the same word, or noisy audio',
      };
    } else {
      return {
        label: 'No Match',
        color: 'text-red-600 border-red-600',
        description: 'The word was not found in the phrase',
      };
    }
  };

  return (
    <div className="border-2 border-white p-6 bg-black flex flex-col justify-between">
      <div>
        <h2 className="text-xl font-bold mb-4 tracking-widest">
          [ANALYSIS RESULTS]
        </h2>
        <div className="h-px bg-white mb-6"></div>

        {!result ? (
          <div className="space-y-3 text-sm font-mono text-gray-500">
            <p>{'> AWAITING COMPARISON...'}</p>
            <p>{'> SELECT AUDIO FILES AND PRESS [COMPARE]'}</p>
            <div className="mt-6 p-4 border border-gray-600">
              <p className="text-xs text-gray-600">
                {
                  '> CONFIDENCE WILL BE DISPLAYED HERE\n> SHOWING PROBABILITY OF KEYWORD\n> PRESENCE IN PHRASE SEQUENCE'
                }
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {(() => {
              const details = getMatchDetails(Math.round(result.confidence));
              return (
                <>
                  <div className={`p-4 border-2 bg-black ${details.color}`}>
                    <p className="text-xs font-mono text-gray-500 mb-2">
                      {'> CONFIDENCE SCORE'}
                    </p>
                    <div className={`text-4xl font-mono font-bold mb-3 ${details.color.split(' ')[0]}`}>
                      {Math.round(result.confidence)}%
                    </div>
                    <div className="text-xs font-mono text-gray-400 mb-3">
                      {getConfidenceBar(Math.round(result.confidence))}
                    </div>
                  </div>

                  <div className={`p-4 border-2 bg-black ${details.color}`}>
                    <p className="text-xs font-mono text-gray-500 mb-2">
                      {'> MATCH CLASSIFICATION'}
                    </p>
                    <p className={`text-xl font-mono font-bold uppercase tracking-widest ${details.color.split(' ')[0]}`}>
                      {details.label}
                    </p>
                  </div>

                  <div className={`p-4 border-2 bg-black ${details.color}`}>
                    <p className="text-xs font-mono text-gray-500 mb-2">
                      {'> DIAGNOSIS'}
                    </p>
                    <p className={`text-sm font-mono ${details.color.split(' ')[0]}`}>
                      {details.description}
                    </p>
                  </div>

                  <div className="mt-4 p-3 border border-gray-600 bg-black">
                    <p className="text-xs font-mono text-gray-500">
                      {'> SCORE RANGES:'}
                    </p>
                    <div className="text-xs font-mono text-gray-600 mt-2 space-y-1">
                      <p className="text-green-600">{'75%+ : Strong Match'}</p>
                      <p className="text-emerald-500">{'55-74%: Match Detected'}</p>
                      <p className="text-yellow-500">{'25-54%: Partial Match'}</p>
                      <p className="text-red-600">{'<25% : No Match'}</p>
                    </div>
                  </div>

                  <div className="p-4 border border-gray-600 bg-black">
                    <p className="text-xs font-mono text-gray-500 mb-2">
                      {'> SYSTEM STATUS'}
                    </p>
                    <p className="text-sm font-mono text-gray-400">
                      {'✓ COMPARISON COMPLETE'}
                    </p>
                    <p className="text-xs font-mono text-gray-500 mt-2">
                      {new Date().toLocaleTimeString()}
                    </p>
                  </div>
                </>
              );
            })()}
          </div>
        )}
      </div>

      <div className="mt-6 pt-4 border-t border-gray-600">
        <p className="text-xs font-mono text-gray-500 text-center">
          {'[NEURAL ANALYSIS ENGINE READY]'}
        </p>
      </div>
    </div>
  );
}
