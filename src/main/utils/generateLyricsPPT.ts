import { createSlideDeck } from './slideDeck';
import { addSlideWithBackground, defineBackground, writeSlideDeck, type SlideBackgroundImage } from './slideBackground';
import { lyricsBounds, lyricsTitleBounds } from '../../shared/slideLayouts';
import { defaultLyricsLineHeight, type LyricsExport } from '../../shared/lyrics';

export function generateLyricsPPT(data: LyricsExport, image?: SlideBackgroundImage) {
  const deck = createSlideDeck(data.ratio);
  const title = data.title.trim();
  deck.title = title;
  defineBackground(deck, data.ratio, data, image);
  const titleBounds = lyricsTitleBounds(data.ratio, title);
  for (const lyrics of data.slides) {
    const slide = addSlideWithBackground(deck, data.ratio, data, 'lyrics');
    slide.addText(title, {
      ...titleBounds, margin: 0, align: 'right', valign: 'middle', wrap: false,
      fontFace: data.font, bold: true, color: data.color.slice(1),
    });
    slide.addText(lyrics, {
      ...lyricsBounds(data.ratio), margin: 0, valign: 'middle', align: data.align,
      fontFace: data.font, fontSize: data.size, bold: data.bold, color: data.color.slice(1),
      charSpacing: data.letterSpacing ?? 0, lineSpacingMultiple: data.lineHeight ?? defaultLyricsLineHeight,
    });
  }
  return deck;
}

export function writeLyricsPPT(data: LyricsExport, image?: SlideBackgroundImage, video?: Buffer) {
  return writeSlideDeck(generateLyricsPPT(data, image), data, data.slides.length, video);
}
