import { BrowserWindow, dialog, ipcMain, type WebContents } from 'electron';
import { basename } from 'node:path';
import { hexColor, lyricsLimits, type LyricsExport, type SaveResult } from '../../shared/lyrics';
import { writeLyricsPPT } from '../utils/generateLyricsPPT';
import { getSlideBackgroundMedia, validSlideBackground } from './slideBackgroundHandler';
import { writePPTFile } from '../utils/writePPTFile';

const saving = new WeakSet<WebContents>();

function validExport(value: unknown): value is LyricsExport {
  if (!value || typeof value !== 'object') return false;
  const data = value as LyricsExport;
  return typeof data.title === 'string' && !!data.title.trim() && data.title.length <= lyricsLimits.title &&
    Array.isArray(data.slides) && data.slides.length > 0 && data.slides.length <= lyricsLimits.slides &&
    data.slides.every(text => typeof text === 'string' && !!text.trim() && text.length <= lyricsLimits.segment) &&
    (data.ratio === 'wide' || data.ratio === 'led') &&
    typeof data.color === 'string' && hexColor.test(data.color) &&
    typeof data.font === 'string' && !!data.font.trim() && data.font.length <= 100 &&
    typeof data.size === 'number' && Number.isFinite(data.size) && data.size >= 12 && data.size <= 120 &&
    (data.letterSpacing === undefined ||
      (typeof data.letterSpacing === 'number' && Number.isFinite(data.letterSpacing) &&
        data.letterSpacing >= 0 && data.letterSpacing <= 20)) &&
    (data.lineHeight === undefined ||
      (typeof data.lineHeight === 'number' && Number.isFinite(data.lineHeight) &&
        data.lineHeight >= 1 && data.lineHeight <= 3)) &&
    typeof data.bold === 'boolean' && ['left', 'center', 'right'].includes(data.align) &&
    validSlideBackground(data);
}

export function registerLyricsHandler() {
  ipcMain.handle('generate-lyrics-slide', async ({ sender }, data: unknown): Promise<SaveResult> => {
    if (!validExport(data)) return { success: false, message: '제목, 가사와 디자인 설정을 확인해 주세요.' };
    if (saving.has(sender)) return { success: false, message: '이미 저장 중입니다.' };
    saving.add(sender);
    try {
      const { image, video } = getSlideBackgroundMedia(sender, 'lyrics', data);
      const window = BrowserWindow.fromWebContents(sender);
      const safeName = data.title.replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_').replace(/[. ]+$/g, '').trim();
      const title = !safeName || /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(safeName)
        ? '찬양 슬라이드'
        : safeName;
      const options = { title: '찬양 PowerPoint 저장', defaultPath: title.replace(/\.pptx$/i, '') + '.pptx',
        filters: [{ name: 'PowerPoint', extensions: ['pptx'] }] };
      const result = await (window ? dialog.showSaveDialog(window, options) : dialog.showSaveDialog(options));
      if (result.canceled || !result.filePath) return { success: false, canceled: true, message: '저장을 취소했습니다.' };
      const destination = /\.pptx$/i.test(result.filePath) ? result.filePath : result.filePath + '.pptx';
      const bytes = await writeLyricsPPT(data, image, video);
      await writePPTFile(destination, bytes);
      return { success: true, message: basename(destination) + ' 저장을 완료했습니다.' };
    } catch (error) {
      return { success: false, message: error instanceof Error ? error.message : '찬양 PPT를 저장할 수 없습니다.' };
    } finally {
      saving.delete(sender);
    }
  });
}
