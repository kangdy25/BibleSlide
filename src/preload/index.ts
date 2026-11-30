import type { SlideDataType } from '../../types/electron';
import type { LyricsExport, SlideWorkflow } from '../shared/lyrics';
import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  fetchVerse: (input: string, version: string = 'GAE') =>
    ipcRenderer.invoke('fetch-verse', input, version),
  generateSlide: (data: SlideDataType) => ipcRenderer.invoke('generate-slide', data),
  chooseSlideBackground: (workflow: SlideWorkflow, kind: 'image' | 'video') => ipcRenderer.invoke('choose-slide-background', workflow, kind),
  readSlideVideoChunk: (workflow: SlideWorkflow, id: string, offset: number) => ipcRenderer.invoke('read-slide-video-chunk', workflow, id, offset),
  releaseSlideBackground: (workflow: SlideWorkflow, id: string) => ipcRenderer.invoke('release-slide-background', workflow, id),
  generateLyrics: (data: LyricsExport) => ipcRenderer.invoke('generate-lyrics-slide', data),
  showAlert: (message: string, type: 'info' | 'warning' | 'error' = 'info') =>
    ipcRenderer.invoke('show-alert', message, type),
});
