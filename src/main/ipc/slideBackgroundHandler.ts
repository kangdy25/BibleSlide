import { BrowserWindow, dialog, ipcMain, nativeImage, type WebContents } from 'electron';
import { randomUUID } from 'node:crypto';
import { open } from 'node:fs/promises';
import { basename, extname } from 'node:path';
import { hexColor, imageBackgroundMaxMiB, lyricsVideoChunkBytes, videoBackgroundMaxMiB, type BackgroundChoice, type SlideBackground, type SlideWorkflow } from '../../shared/lyrics';
import type { SlideBackgroundImage } from '../utils/slideBackground';

type SelectedBackground =
  { id: string; kind: 'image'; image: SlideBackgroundImage } |
  { id: string; kind: 'video'; bytes: Buffer };
const backgrounds = { bible: new WeakMap<WebContents, SelectedBackground>(), lyrics: new WeakMap<WebContents, SelectedBackground>() };
const choosing = new WeakSet<WebContents>();

function isWorkflow(workflow: unknown): workflow is SlideWorkflow {
  return workflow === 'bible' || workflow === 'lyrics';
}

export function validSlideBackground(value: unknown): value is SlideBackground {
  if (!value || typeof value !== 'object') return false;
  const data = value as SlideBackground;
  return typeof data.background === 'string' && hexColor.test(data.background) &&
    (data.dimTransparency === undefined || (Number.isInteger(data.dimTransparency) &&
      data.dimTransparency >= 0 && data.dimTransparency <= 100)) &&
    (data.imageId === undefined || (typeof data.imageId === 'string' && data.imageId.length === 36)) &&
    (data.gradient === undefined || (!!data.gradient && typeof data.gradient.end === 'string' &&
      hexColor.test(data.gradient.end) && Number.isInteger(data.gradient.angle) &&
      data.gradient.angle >= 0 && data.gradient.angle <= 360)) &&
    (data.video === undefined || (!!data.video && typeof data.video.id === 'string' && data.video.id.length === 36 &&
      [data.video.width, data.video.height].every(size => Number.isInteger(size) && size > 0 && size <= 8192))) &&
    [data.imageId, data.gradient, data.video].filter(value => value !== undefined).length <= 1;
}

export function getSlideBackgroundMedia(sender: WebContents, workflow: SlideWorkflow, data: SlideBackground) {
  const background = backgrounds[workflow].get(sender);
  const image = background?.kind === 'image' && background.id === data.imageId ? background.image : undefined;
  const video = background?.kind === 'video' && background.id === data.video?.id ? background.bytes : undefined;
  if ((data.imageId && !image) || (data.video && !video)) throw new Error('배경 파일을 다시 선택해 주세요.');
  return { image, video };
}

export function registerSlideBackgroundHandler() {
  ipcMain.handle('choose-slide-background', async ({ sender }, workflow: unknown, kind: unknown): Promise<BackgroundChoice> => {
    if (!isWorkflow(workflow) || (kind !== 'image' && kind !== 'video')) return { status: 'error', message: '배경 형식을 확인해 주세요.' };
    if (choosing.has(sender)) return { status: 'canceled' };
    choosing.add(sender);
    try {
      const window = BrowserWindow.fromWebContents(sender);
      const options = { title: workflow === 'bible' ? '성경 배경 선택' : '찬양 배경 선택', properties: ['openFile' as const],
        filters: kind === 'video' ? [{ name: 'MP4 비디오', extensions: ['mp4'] }]
          : [{ name: '이미지', extensions: ['png', 'jpg', 'jpeg'] }] };
      const result = await (window ? dialog.showOpenDialog(window, options) : dialog.showOpenDialog(options));
      if (result.canceled || !result.filePaths[0]) return { status: 'canceled' };
      const path = result.filePaths[0];
      const extension = extname(path).toLowerCase();
      if (kind === 'video' ? extension !== '.mp4' : !['.png', '.jpg', '.jpeg'].includes(extension)) {
        throw new Error(kind === 'video' ? 'MP4 파일을 선택해 주세요.' : 'PNG 또는 JPEG를 선택해 주세요.');
      }

      const file = await open(path, 'r');
      let buffer: Buffer;
      try {
        const stats = await file.stat();
        const maxMiB = kind === 'video' ? videoBackgroundMaxMiB : imageBackgroundMaxMiB;
        if (!stats.isFile() || stats.size > maxMiB * 1024 * 1024) {
          throw new Error(`${maxMiB}MB 이하 파일을 선택해 주세요.`);
        }
        const storage = Buffer.allocUnsafe(stats.size + 1);
        let offset = 0;
        while (offset < storage.length) {
          const { bytesRead } = await file.read(storage, offset, storage.length - offset, offset);
          if (!bytesRead) break;
          offset += bytesRead;
        }
        if (offset !== stats.size) throw new Error('배경 파일이 변경되었습니다. 다시 선택해 주세요.');
        buffer = storage.subarray(0, offset);
      } finally {
        await file.close();
      }

      const id = randomUUID();
      if (kind === 'video') {
        if (buffer.length < 16 || buffer.toString('ascii', 4, 8) !== 'ftyp') throw new Error('읽을 수 없는 MP4 파일입니다.');
        backgrounds[workflow].set(sender, { id, kind, bytes: buffer });
        return { status: 'selected', kind, id, name: basename(path), bytes: buffer.length };
      }
      const png = buffer.subarray(0, 8).toString('hex') === '89504e470d0a1a0a';
      const jpeg = buffer.subarray(0, 3).toString('hex') === 'ffd8ff';
      if (extension === '.png' ? !png : !jpeg) throw new Error('이미지 형식과 확장자가 일치하지 않습니다.');
      const image = nativeImage.createFromBuffer(buffer);
      const { width, height } = image.getSize();
      if (image.isEmpty() || width * height > 40_000_000) throw new Error('읽을 수 없거나 해상도가 너무 큰 이미지입니다.');
      const previewImage = Math.max(width, height) > 1000
        ? image.resize(width >= height ? { width: 1000 } : { height: 1000 })
        : image;
      const preview = previewImage.toDataURL();
      backgrounds[workflow].set(sender, { id, kind, image: {
        width, height, data: `data:image/${png ? 'png' : 'jpeg'};base64,${buffer.toString('base64')}`,
      } });
      return { status: 'selected', kind, id, name: basename(path), preview };
    } catch (error) {
      return { status: 'error', message: error instanceof Error ? error.message : '배경 파일을 열 수 없습니다.' };
    } finally {
      choosing.delete(sender);
    }
  });

  ipcMain.handle('read-slide-video-chunk', ({ sender }, workflow: unknown, id: unknown, offset: unknown): ArrayBuffer => {
    const background = isWorkflow(workflow) ? backgrounds[workflow].get(sender) : undefined;
    if (background?.kind !== 'video' || background.id !== id ||
        typeof offset !== 'number' || !Number.isSafeInteger(offset) ||
        offset < 0 || offset >= background.bytes.length || offset % lyricsVideoChunkBytes !== 0) {
      throw new Error('배경 비디오를 다시 선택해 주세요.');
    }
    const chunk = background.bytes.subarray(offset, offset + lyricsVideoChunkBytes);
    return Uint8Array.from(chunk).buffer;
  });

  ipcMain.handle('release-slide-background', ({ sender }, workflow: unknown, id: unknown) => {
    if (isWorkflow(workflow) && backgrounds[workflow].get(sender)?.id === id) backgrounds[workflow].delete(sender);
  });
}
