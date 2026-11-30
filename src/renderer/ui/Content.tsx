import BibleFormatPreview from './BibleFormatPreview';
import SlideBackgroundControls from '../components/SlideBackgroundControls';
import type { SlideBackgroundState } from '../hooks/useSlideBackground';
import styles from './Content.module.css';
import panelStyles from './Sidebar.module.css';

export default function Content({ background }: { background: SlideBackgroundState }) {
  return (
    <div className={styles.previewArea}>
      <BibleFormatPreview background={background} />
      <div className={`${panelStyles.sidebar} ${styles.bibleBackground}`}>
        <SlideBackgroundControls state={background} />
        {background.status && <p className="lyricsStatus" role="status">{background.status}</p>}
      </div>
    </div>
  );
}
