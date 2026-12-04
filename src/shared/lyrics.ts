import type { SlideRatio } from './slideLayouts';

export type SaveResult =
  | { success: true; message: string; canceled?: never }
  | { success: false; message: string; canceled?: boolean };

export type BackgroundChoice =
  | { status: 'selected'; kind: 'image'; id: string; preview: string; name: string }
  | { status: 'selected'; kind: 'video'; id: string; bytes: number; name: string }
  | { status: 'canceled' }
  | { status: 'error'; message: string };

export type SlideWorkflow = 'bible' | 'lyrics';

export interface SlideBackground {
  background: string;
  dimTransparency?: number;
  imageId?: string;
  gradient?: { end: string; angle: number };
  video?: { id: string; width: number; height: number };
}

export interface LyricsExport extends SlideBackground {
  title: string;
  slides: string[];
  ratio: SlideRatio;
  color: string;
  font: string;
  size: number;
  letterSpacing?: number;
  lineHeight?: number;
  bold: boolean;
  align: 'left' | 'center' | 'right';
}

export const defaultLyricsLineHeight = 1.25;
export const backgroundDimTransparency: Readonly<Record<SlideWorkflow, number>> = {
  bible: 50,
  lyrics: 70,
};
export const imageBackgroundMaxMiB = 12;
export const videoBackgroundMaxMiB = 100;
export const lyricsVideoChunkBytes = 4 * 1024 * 1024;

export const lyricsLimits = { title: 150, slides: 200, segment: 4000, source: 100000 };
export const hexColor = /^#[0-9a-f]{6}$/i;

export function parseLyrics(source: string): string[] {
  const segments: string[] = [];
  let lines: string[] = [];
  for (const line of source.replace(/\r\n?/g, '\n').split('\n')) {
    if (line.trim()) {
      lines.push(line);
    } else if (lines.length) {
      segments.push(lines.join('\n'));
      lines = [];
    }
  }
  if (lines.length) segments.push(lines.join('\n'));
  return segments;
}
