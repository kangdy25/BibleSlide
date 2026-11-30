import Header from '../ui/Header';
import Sidebar from '../ui/Sidebar';
import Content from '../ui/Content';
import type { SlideBackgroundState } from '../hooks/useSlideBackground';

export default function BiblePage({ onHome, background }: { onHome: () => void; background: SlideBackgroundState }) {
  return (
    <div className="biblePage">
      <Header onHome={onHome} />
      <main className="mainContent bibleWorkspace">
        <Sidebar background={background} />
        <Content background={background} />
      </main>
    </div>
  );
}
