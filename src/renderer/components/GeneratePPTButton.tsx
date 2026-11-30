import usePPTGenerator from '../hooks/usePPTGenerator';
import styles from './GeneratePPTButton.module.css';
import type { SlideBackgroundState } from '../hooks/useSlideBackground';

const GeneratePPTButton = ({ background }: { background?: SlideBackgroundState }) => {
  const { generatePPT, copyVerses, isLoading } = usePPTGenerator(background);

  return (
    <div className={styles.exportSection}>
      <button className={styles.copyButton} onClick={copyVerses} disabled={isLoading}>
        <span>구절만 복사하기</span>
      </button>
      <button className={styles.exportButton} onClick={generatePPT} disabled={isLoading || background?.choosingBackground}>
        <span>{isLoading ? '생성 중...' : 'PPT 제작하기'}</span>
      </button>
    </div>
  );
};

export default GeneratePPTButton;
