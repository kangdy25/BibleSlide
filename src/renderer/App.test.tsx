import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import App from './App';
import { UserSettingsProvider } from './contexts/UserSettingsContext';
import { lyricsVideoChunkBytes } from '../shared/lyrics';

it('성경과 찬양 화면을 오가도 성경 입력과 역본을 유지한다', () => {
  render(
    <UserSettingsProvider>
      <App />
    </UserSettingsProvider>
  );

  expect(screen.getByRole('heading', { name: 'WorshipSlide' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '성경 BibleSlide' }));
  const biblePreview = screen.getByRole('region', { name: '성경 출력 미리보기' });
  const bibleCanvas = biblePreview.querySelector('.biblePreviewPanel')?.parentElement;
  expect(bibleCanvas?.style.backgroundImage).toContain('rgba(0, 0, 0, 0.5)');
  const format = screen.getByRole('combobox', { name: '출력 형식' });
  expect(format).toHaveTextContent('16:9');
  const bibleSize = screen.getByRole('slider', { name: '텍스트 크기' });
  expect(bibleSize).toHaveAttribute('aria-valuenow', '40');
  expect(bibleSize).toHaveAttribute('aria-valuemax', '68');
  fireEvent.keyDown(bibleSize, { key: 'ArrowRight' });
  fireEvent.keyDown(format, { key: 'Enter' });
  expect(screen.queryByRole('option', { name: '기존 형식' })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('option', { name: '24:9' }));
  expect(format).toHaveTextContent('24:9');
  expect(bibleSize).toHaveAttribute('aria-valuenow', '36');
  expect(bibleSize).toHaveAttribute('aria-valuemax', '60');
  const input = screen.getByPlaceholderText('창1:1-3');
  fireEvent.change(input, { target: { value: '시23:1' } });
  fireEvent.click(screen.getByRole('radio', { name: 'KJV' }));

  fireEvent.click(screen.getByRole('button', { name: 'WorshipSlide 홈으로' }));
  fireEvent.click(screen.getByRole('button', { name: '찬양 LyricsSlide' }));
  expect(screen.getByRole('heading', { name: 'LyricsSlide' })).toBeInTheDocument();
  const lyricsCanvas = screen.getByRole('region', { name: '선택한 슬라이드 미리보기' });
  expect(lyricsCanvas.style.backgroundImage).toContain('rgba(0, 0, 0, 0.3)');
  const lyricsFormat = screen.getByRole('combobox', { name: '출력 형식' });
  expect(lyricsFormat).toHaveTextContent('16:9');
  const lyricsSize = screen.getByRole('slider', { name: '텍스트 크기' });
  expect(lyricsSize).toHaveAttribute('aria-valuenow', '52');
  expect(lyricsSize).toHaveAttribute('aria-valuemax', '92');
  fireEvent.keyDown(lyricsFormat, { key: 'Enter' });
  fireEvent.click(screen.getByRole('option', { name: '24:9' }));
  expect(lyricsFormat).toHaveTextContent('24:9');
  expect(lyricsSize).toHaveAttribute('aria-valuenow', '52');
  expect(screen.queryByPlaceholderText('창1:1-3')).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: 'WorshipSlide 홈으로' }));
  fireEvent.click(screen.getByRole('button', { name: '성경 BibleSlide' }));
  expect(screen.getByPlaceholderText('창1:1-3')).toHaveValue('시23:1');
  expect(screen.getByRole('radio', { name: 'KJV' })).toBeChecked();
  fireEvent.keyDown(screen.getByRole('combobox', { name: '출력 형식' }), { key: 'Enter' });
  fireEvent.click(screen.getByRole('option', { name: '16:9' }));
  expect(screen.getByRole('slider', { name: '텍스트 크기' })).toHaveAttribute('aria-valuenow', '41');
});

it('전체 가사가 빈 줄로 나뉘고 각 미리보기에 같은 제목이 표시된다', () => {
  render(<UserSettingsProvider><App /></UserSettingsProvider>);
  fireEvent.click(screen.getByRole('button', { name: '찬양 LyricsSlide' }));
  fireEvent.change(screen.getByLabelText('제목'), { target: { value: '테스트 찬양' } });
  const lyrics = '첫 장\n\n둘째 장\n\n마지막 장';
  fireEvent.change(screen.getByLabelText('전체 가사'), { target: { value: lyrics } });
  const preview = within(screen.getByRole('region', { name: '선택한 슬라이드 미리보기' }));
  expect(preview.getByText('첫 장')).toBeInTheDocument();
  expect(preview.getByText('테스트 찬양')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '처음 미리보기' })).toBeDisabled();
  fireEvent.click(screen.getByRole('button', { name: '다음 미리보기' }));
  expect(preview.getByText('둘째 장')).toBeInTheDocument();
  expect(preview.getByText('테스트 찬양')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '끝 미리보기' }));
  expect(preview.getByText('마지막 장')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '끝 미리보기' })).toBeDisabled();
  fireEvent.click(screen.getByRole('button', { name: '처음 미리보기' }));
  expect(preview.getByText('첫 장')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'WorshipSlide 홈으로' }));
  fireEvent.click(screen.getByRole('button', { name: '찬양 LyricsSlide' }));
  expect(screen.getByLabelText('전체 가사')).toHaveValue(lyrics);
  expect(screen.queryByLabelText('선택한 슬라이드 가사')).not.toBeInTheDocument();
});

it('찬양 저장 완료는 화면 문구 대신 알림으로 표시한다', async () => {
  const generateLyrics = vi.fn().mockResolvedValue({ success: true, message: '찬양.pptx 저장을 완료했습니다.' });
  const showAlert = vi.fn().mockResolvedValue({ success: true });
  vi.stubGlobal('electronAPI', { generateLyrics, showAlert });

  try {
    render(<UserSettingsProvider><App /></UserSettingsProvider>);
    fireEvent.click(screen.getByRole('button', { name: '찬양 LyricsSlide' }));
    expect(screen.getByRole('slider', { name: '행간' })).toBeInTheDocument();
    expect(screen.queryByRole('slider', { name: '자간' })).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('제목'), { target: { value: '찬양' } });
    fireEvent.change(screen.getByLabelText('전체 가사'), { target: { value: '첫 줄\n둘째 줄' } });
    fireEvent.click(screen.getByRole('button', { name: 'PPT 저장' }));

    await waitFor(() => expect(showAlert).toHaveBeenCalledWith('PPT 저장이 완료되었습니다.', 'info'));
    expect(generateLyrics).toHaveBeenCalledWith(expect.objectContaining({
      font: '나눔바른고딕', size: 52, lineHeight: 1.25, align: 'center', slides: ['첫 줄\n둘째 줄'],
    }));
    expect(screen.queryByText('찬양.pptx 저장을 완료했습니다.')).not.toBeInTheDocument();
  } finally {
    vi.unstubAllGlobals();
  }
});

it('찬양 배경을 왼쪽에서 선택하고 비디오 미리보기 설정을 내보낸다', async () => {
  const previewUrl = 'blob:https://worshipslide.test/sample';
  const chooseSlideBackground = vi.fn().mockResolvedValue({
    status: 'selected', kind: 'video', id: 'test-video', name: 'sample.mp4', bytes: lyricsVideoChunkBytes + 32,
  });
  const readSlideVideoChunk = vi.fn()
    .mockResolvedValueOnce(new ArrayBuffer(lyricsVideoChunkBytes))
    .mockResolvedValueOnce(new ArrayBuffer(32));
  const createObjectURL = vi.fn().mockReturnValue(previewUrl);
  const revokeObjectURL = vi.fn();
  class TestURL extends URL {
    static createObjectURL = createObjectURL;
    static revokeObjectURL = revokeObjectURL;
  }
  const generateLyrics = vi.fn().mockResolvedValue({ success: false, canceled: true });
  const releaseSlideBackground = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal('URL', TestURL);
  vi.stubGlobal('electronAPI', { chooseSlideBackground, readSlideVideoChunk, releaseSlideBackground, generateLyrics });
  try {
    render(<UserSettingsProvider><App /></UserSettingsProvider>);
    fireEvent.click(screen.getByRole('button', { name: '찬양 LyricsSlide' }));
    const editor = within(screen.getByRole('region', { name: '가사 편집' }));
    const background = within(editor.getByRole('group', { name: '배경 유형' }));
    expect(background.getAllByRole('radio')).toHaveLength(4);
    fireEvent.click(background.getByRole('radio', { name: '그라데이션' }));
    const angle = background.getByRole('slider', { name: '그라데이션 각도' });
    expect(angle).toHaveAttribute('aria-valuenow', '180');
    fireEvent.keyDown(angle, { key: 'ArrowRight' });
    expect(angle).toHaveAttribute('aria-valuenow', '181');
    fireEvent.click(background.getByLabelText('끝 색상 선택'));
    const hex = background.getByLabelText('끝 색상 HEX');
    fireEvent.change(hex, { target: { value: '#ff0044' } });
    expect(hex).toHaveValue('#ff0044');
    fireEvent.click(background.getByRole('radio', { name: '비디오' }));
    fireEvent.click(editor.getByRole('button', { name: /배경 비디오 선택/ }));
    await editor.findByRole('button', { name: '비디오 제거' });
    expect(editor.getByText('sample.mp4')).toBeInTheDocument();
    expect(editor.getByRole('button', { name: '교체' })).toBeInTheDocument();
    expect(chooseSlideBackground).toHaveBeenCalledWith('lyrics', 'video');
    expect(readSlideVideoChunk.mock.calls).toEqual([['lyrics', 'test-video', 0], ['lyrics', 'test-video', lyricsVideoChunkBytes]]);
    expect(createObjectURL).toHaveBeenCalledWith(expect.objectContaining({ type: 'video/mp4', size: lyricsVideoChunkBytes + 32 }));
    const preview = screen.getByRole('region', { name: '선택한 슬라이드 미리보기' });
    const lyricsBrightness = screen.getByRole('slider', { name: '배경 밝기' });
    expect(lyricsBrightness).toHaveAttribute('aria-valuenow', '70');
    fireEvent.keyDown(lyricsBrightness, { key: 'ArrowRight' });
    expect(preview.querySelector('.lyricsPreviewVideoDim')).toHaveStyle({ backgroundColor: 'rgba(0, 0, 0, 0.29)' });
    const video = preview.querySelector('video')!;
    expect(video.src).toBe(previewUrl);
    expect(video.muted && video.loop && video.autoplay).toBe(true);
    Object.defineProperties(video, { videoWidth: { value: 1920 }, videoHeight: { value: 1080 }, duration: { value: 1 } });
    fireEvent.loadedMetadata(video);
    fireEvent.change(editor.getByLabelText('제목'), { target: { value: '찬양' } });
    fireEvent.change(editor.getByLabelText('전체 가사'), { target: { value: '첫 줄' } });
    fireEvent.click(editor.getByRole('button', { name: 'PPT 저장' }));
    await waitFor(() => expect(generateLyrics).toHaveBeenCalledWith(expect.objectContaining({
      dimTransparency: 71,
      video: { id: 'test-video', width: 1920, height: 1080 },
    })));
    fireEvent.click(editor.getByRole('button', { name: '비디오 제거' }));
    expect(revokeObjectURL).toHaveBeenCalledWith(previewUrl);
    expect(releaseSlideBackground).toHaveBeenCalledWith('lyrics', 'test-video');
  } finally {
    vi.unstubAllGlobals();
  }
});

it('성경은 화살표로 입력한 절을 이동하고 독립적인 배경으로 저장한다', async () => {
  const generateSlide = vi.fn().mockResolvedValue({ success: false, canceled: true });
  const fetchVerse = vi.fn().mockResolvedValue([
    '창:창세기:Genesis:1:1:첫 구절', '창:창세기:Genesis:1:2:두 번째 구절', '창:창세기:Genesis:1:3:마지막 구절',
  ]);
  vi.stubGlobal('electronAPI', { generateSlide, fetchVerse });
  try {
    render(<UserSettingsProvider><App /></UserSettingsProvider>);
    fireEvent.click(screen.getByRole('button', { name: '성경 BibleSlide' }));
    const background = within(screen.getByRole('group', { name: '배경 유형' }));
    fireEvent.click(background.getByRole('radio', { name: '그라데이션' }));
    const input = screen.getByPlaceholderText('창1:1-3');
    fireEvent.change(input, { target: { value: '창1:1-3' } });
    const preview = within(screen.getByRole('region', { name: '성경 출력 미리보기' }));
    expect(await preview.findByText('첫 구절')).toBeInTheDocument();
    fireEvent.click(preview.getByRole('button', { name: '다음 미리보기' }));
    expect(preview.getByText('두 번째 구절')).toBeInTheDocument();
    fireEvent.click(preview.getByRole('button', { name: '끝 미리보기' }));
    expect(preview.getByText('마지막 구절')).toBeInTheDocument();
    fireEvent.click(preview.getByRole('button', { name: '처음 미리보기' }));
    expect(preview.getByText('첫 구절')).toBeInTheDocument();
    const bibleBrightness = preview.getByRole('slider', { name: '배경 밝기' });
    expect(bibleBrightness).toHaveAttribute('aria-valuenow', '50');
    fireEvent.keyDown(bibleBrightness, { key: 'Home' });
    fireEvent.click(screen.getByRole('button', { name: 'PPT 제작하기' }));
    await waitFor(() => expect(generateSlide).toHaveBeenCalledWith(expect.objectContaining({
      input: '창1:1-3', background: expect.objectContaining({
        background: '#000000', dimTransparency: 0, gradient: { end: '#334155', angle: 180 },
      }),
    })));
    fireEvent.click(background.getByRole('radio', { name: '단색' }));
    fireEvent.click(screen.getByRole('button', { name: 'PPT 제작하기' }));
    await waitFor(() => expect(generateSlide).toHaveBeenLastCalledWith(expect.objectContaining({
      background: expect.objectContaining({ background: '#000000', dimTransparency: 0 }),
    })));
    fireEvent.click(background.getByRole('radio', { name: '그라데이션' }));
    fireEvent.click(screen.getByRole('button', { name: 'WorshipSlide 홈으로' }));
    fireEvent.click(screen.getByRole('button', { name: '찬양 LyricsSlide' }));
    expect(screen.getByRole('radio', { name: '단색' })).toBeChecked();
    fireEvent.click(screen.getByRole('button', { name: 'WorshipSlide 홈으로' }));
    fireEvent.click(screen.getByRole('button', { name: '성경 BibleSlide' }));
    expect(screen.getByRole('radio', { name: '그라데이션' })).toBeChecked();
  } finally {
    vi.unstubAllGlobals();
  }
});
