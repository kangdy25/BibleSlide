import type { SlideBackgroundState } from '../hooks/useSlideBackground';

export default function SlideVideoPreview({ state }: { state: SlideBackgroundState }) {
  const { video, dim, setVideoSize, setStatus } = state;
  if (!video) return null;
  return (
    <>
      <video key={video.id} className="lyricsPreviewVideo" src={video.preview} muted autoPlay loop playsInline aria-hidden="true"
        onLoadedMetadata={event => {
          const { videoWidth: width, videoHeight: height, duration } = event.currentTarget;
          if (width > 0 && height > 0 && width <= 8192 && height <= 8192 && Number.isFinite(duration)) {
            setVideoSize({ width, height });
          } else {
            setVideoSize(undefined);
            setStatus('재생할 수 있는 MP4 비디오를 선택해 주세요.');
          }
        }}
        onError={() => { setVideoSize(undefined); setStatus('비디오를 미리 볼 수 없습니다. H.264 MP4 파일을 선택해 주세요.'); }} />
      <div className="lyricsPreviewVideoDim" style={{ backgroundColor: dim }} />
    </>
  );
}
