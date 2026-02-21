import { readdir } from 'fs/promises';
import { join } from 'path';
import { NextRequest, NextResponse } from 'next/server';
import { existsSync } from 'fs';

export async function GET(request: NextRequest) {
  try {
    const publicAudioDir = join(process.cwd(), 'public', 'audio');

    if (!existsSync(publicAudioDir)) {
      return NextResponse.json({ files: [] });
    }

    const files = await readdir(publicAudioDir);
    const wavFiles = files
      .filter((file) => file.endsWith('.wav'))
      .sort((a, b) => {
        // Sort by most recent first
        const aTime = parseInt(a.split('-').pop()?.replace('.wav', '') || '0');
        const bTime = parseInt(b.split('-').pop()?.replace('.wav', '') || '0');
        return bTime - aTime;
      });

    return NextResponse.json({
      files: wavFiles,
      count: wavFiles.length,
    });
  } catch (error) {
    console.error('Error reading audio files:', error);
    return NextResponse.json(
      { error: 'Failed to read audio files', files: [] },
      { status: 500 }
    );
  }
}
