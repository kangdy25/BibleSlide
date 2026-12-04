import { useEffect, useState } from 'react';
import { backgroundDimTransparency, lyricsVideoChunkBytes, type SlideBackground, type SlideWorkflow } from '../../shared/lyrics';

export type BackgroundType = 'solid' | 'gradient' | 'image' | 'video';

interface SelectedMedia {
  kind: 'image' | 'video';
  id: string;
  name: string;
  preview: string;
}

export default function useSlideBackground(workflow: SlideWorkflow) {
  const [status, setStatus] = useState('');
  const [choosingBackground, setChoosingBackground] = useState(false);
  const [backgroundType, setBackgroundType] = useState<BackgroundType>('solid');
  const [background, setBackground] = useState('#000000');
  const [brightness, setBrightness] = useState(backgroundDimTransparency[workflow]);
  const [gradient, setGradient] = useState<NonNullable<SlideBackground['gradient']>>({ end: '#334155', angle: 180 });
  const [media, setMedia] = useState<SelectedMedia>();
  const [videoSize, setVideoSize] = useState<{ width: number; height: number }>();
  const activeMedia = media?.kind === backgroundType ? media : undefined;
  const image = activeMedia?.kind === 'image' ? activeMedia : undefined;
  const video = activeMedia?.kind === 'video' ? activeMedia : undefined;
  const backgroundColor = backgroundType === 'solid' || backgroundType === 'gradient' ? background : '#000000';
  const dim = `rgba(0, 0, 0, ${(100 - brightness) / 100})`;
  const previewBackground = [`linear-gradient(${dim}, ${dim})`];
  if (image) previewBackground.push(`url("${image.preview}")`);
  if (backgroundType === 'gradient') {
    previewBackground.push(`linear-gradient(${gradient.angle}deg, ${background}, ${gradient.end})`);
  }

  useEffect(() => {
    if (media?.kind === 'video') return () => URL.revokeObjectURL(media.preview);
  }, [media]);

  async function chooseBackground(kind: 'image' | 'video') {
    setChoosingBackground(true);
    setStatus('');
    try {
      const result = await window.electronAPI.chooseSlideBackground(workflow, kind);
      if (result.status === 'error') {
        setStatus(result.message);
        return;
      }
      if (result.status === 'canceled') return;

      setVideoSize(undefined);
      if (result.kind === 'image') {
        setMedia(result);
        return;
      }

      setMedia(undefined);
      try {
        const chunks: ArrayBuffer[] = [];
        for (let offset = 0; offset < result.bytes; offset += lyricsVideoChunkBytes) {
          chunks.push(await window.electronAPI.readSlideVideoChunk(workflow, result.id, offset));
        }
        const preview = URL.createObjectURL(new Blob(chunks, { type: 'video/mp4' }));
        setMedia({ kind: 'video', id: result.id, name: result.name, preview });
      } catch {
        await window.electronAPI.releaseSlideBackground(workflow, result.id).catch(() => undefined);
        setStatus('배경 비디오를 미리 볼 수 없습니다. 파일을 다시 선택해 주세요.');
      }
    } catch {
      setStatus('배경 파일을 열 수 없습니다.');
    } finally {
      setChoosingBackground(false);
    }
  }

  function removeBackground(id: string) {
    setMedia(undefined);
    setVideoSize(undefined);
    setStatus('');
    void window.electronAPI.releaseSlideBackground(workflow, id).catch(() => undefined);
  }

  const config: SlideBackground = {
    background: backgroundColor, imageId: image?.id,
    ...(brightness !== backgroundDimTransparency[workflow] && { dimTransparency: brightness }),
    gradient: backgroundType === 'gradient' ? gradient : undefined,
    video: video && videoSize ? { id: video.id, ...videoSize } : undefined,
  };
  const exportError = (backgroundType === 'image' || backgroundType === 'video') && !activeMedia
    ? '배경 파일을 선택해 주세요.'
    : video && !videoSize ? '미리보기에서 재생할 수 있는 MP4 파일을 선택해 주세요.' : '';

  return {
    config, exportError, status, setStatus, background, setBackground, gradient, setGradient,
    brightness, setBrightness,
    backgroundType, setBackgroundType, activeMedia, video, setVideoSize, dim, choosingBackground, chooseBackground, removeBackground,
    previewStyle: { backgroundColor, backgroundImage: previewBackground.join(', '), backgroundPosition: 'center', backgroundSize: 'cover' },
  };
}

export type SlideBackgroundState = ReturnType<typeof useSlideBackground>;
