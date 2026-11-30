import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

export default function SlideNavigation({ count, selected, setSelected }: {
  count: number; selected: number; setSelected: (index: number) => void;
}) {
  return (
    <div className="lyricsPreviewNavigation" role="group" aria-label="미리보기 이동">
      <button type="button" className="lyricsButton" aria-label="처음 미리보기" title="처음"
        disabled={selected === 0} onClick={() => setSelected(0)}>
        <ChevronsLeft size={16} aria-hidden="true" />
      </button>
      <button type="button" className="lyricsButton" aria-label="이전 미리보기"
        disabled={selected === 0} onClick={() => setSelected(selected - 1)}>
        <ChevronLeft size={16} aria-hidden="true" />
      </button>
      <span aria-live="polite">{count ? selected + 1 : 0} / {count}</span>
      <button type="button" className="lyricsButton" aria-label="다음 미리보기"
        disabled={selected >= count - 1} onClick={() => setSelected(selected + 1)}>
        <ChevronRight size={16} aria-hidden="true" />
      </button>
      <button type="button" className="lyricsButton" aria-label="끝 미리보기" title="끝"
        disabled={selected >= count - 1} onClick={() => setSelected(count - 1)}>
        <ChevronsRight size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
