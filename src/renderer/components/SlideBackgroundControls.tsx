import { useId } from 'react';
import { Blend, Film, Image, RefreshCw, Square, Trash2, Upload } from 'lucide-react';
import { videoBackgroundMaxMiB } from '../../shared/lyrics';
import type { BackgroundType, SlideBackgroundState } from '../hooks/useSlideBackground';
import SlideColorPicker from './SlideColorPicker';
import { TextValueSlider } from './TextSlider';

const backgroundTypes = {
  solid: { label: '단색', icon: Square },
  gradient: { label: '그라데이션', icon: Blend },
  image: { label: '이미지', icon: Image },
  video: { label: '비디오', icon: Film },
} as const;
export default function SlideBackgroundControls({ state, busy = false }: { state: SlideBackgroundState; busy?: boolean }) {
  const id = useId();
  const { choosingBackground, backgroundType, setBackgroundType, setStatus, background, setBackground,
    gradient, setGradient, activeMedia, chooseBackground, removeBackground } = state;
  return (
    <fieldset className="lyricsBackgroundSettings" disabled={busy || choosingBackground}>
      <legend>배경 유형</legend>
      <div className="lyricsBackgroundTypes">
        {(Object.keys(backgroundTypes) as BackgroundType[]).map(type => {
          const { label, icon: Icon } = backgroundTypes[type];
          return (
            <label key={type}>
              <input type="radio" name={id} value={type} checked={backgroundType === type}
                onChange={() => { setBackgroundType(type); setStatus(''); }} />
              <span><Icon size={16} aria-hidden="true" />{label}</span>
            </label>
          );
        })}
      </div>
      {(backgroundType === 'solid' || backgroundType === 'gradient') && (
        <div className="lyricsColors">
          <SlideColorPicker label={backgroundType === 'solid' ? '배경색' : '시작 색상'} value={background} onChange={setBackground} />
          {backgroundType === 'gradient' &&
            <SlideColorPicker label="끝 색상" value={gradient.end} onChange={end => setGradient(previous => ({ ...previous, end }))} />}
        </div>
      )}
      {backgroundType === 'gradient' && (
        <TextValueSlider label="그라데이션 각도" value={gradient.angle} min={0} max={360} unit="°"
          onChange={angle => setGradient(previous => ({ ...previous, angle }))} />
      )}
      {(backgroundType === 'image' || backgroundType === 'video') && (
        activeMedia ? (
          <div className="lyricsMediaSelection">
            {backgroundType === 'image'
              ? <img src={activeMedia.preview} alt="" />
              : <Film className="lyricsVideoMarker" size={18} aria-hidden="true" />}
            <span className="lyricsMediaName" title={activeMedia.name}>{activeMedia.name}</span>
            <button type="button" className="lyricsMediaReplace" onClick={() => chooseBackground(backgroundType)}>
              <RefreshCw size={13} aria-hidden="true" />교체
            </button>
            <button type="button" className="lyricsMediaRemove" aria-label={`${backgroundTypes[backgroundType].label} 제거`}
              title="제거" onClick={() => removeBackground(activeMedia.id)}>
              <Trash2 size={15} aria-hidden="true" />
            </button>
          </div>
        ) : (
          <button type="button" className={`lyricsMediaChoose lyricsMediaChoose--${backgroundType}`}
            onClick={() => chooseBackground(backgroundType)}>
            {backgroundType === 'image' ? <Image size={19} aria-hidden="true" /> : <Film size={19} aria-hidden="true" />}
            <span>
              {choosingBackground ? '파일 읽는 중…' : `배경 ${backgroundTypes[backgroundType].label} 선택`}
              <small>{backgroundType === 'image' ? 'PNG · JPEG' : `MP4 · ${videoBackgroundMaxMiB}MB 이하`}</small>
            </span>
            <Upload size={15} aria-hidden="true" />
          </button>
        )
      )}
    </fieldset>
  );
}
