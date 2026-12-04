import { TextValueSlider } from './TextSlider';
import selectStyles from './SelectFont.module.css';

const description = '100%에서 원본 배경 밝기로 표시됩니다.';

export default function SlideBrightnessSlider({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  return (
    <div className="lyricsPreviewBrightness" title={description}>
      <TextValueSlider label="배경 밝기" value={value} min={0} max={100} unit="%"
        description={description} labelClassName={selectStyles.sectionLabel} onChange={onChange} />
    </div>
  );
}
