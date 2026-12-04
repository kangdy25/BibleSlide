import PptxGenJS from 'pptxgenjs';
import { slideLayouts, type SlideRatio } from '../../shared/slideLayouts';
import { backgroundDimTransparency, type SlideWorkflow } from '../../shared/lyrics';

export function createSlideDeck(ratio: SlideRatio) {
  const deck = new PptxGenJS();
  deck.defineLayout({ name: ratio, ...slideLayouts[ratio] });
  deck.layout = ratio;
  return deck;
}

export function addBackgroundDim(
  deck: PptxGenJS, slide: PptxGenJS.Slide, ratio: SlideRatio, workflow: SlideWorkflow,
  transparency = backgroundDimTransparency[workflow],
) {
  const { width, height } = slideLayouts[ratio];
  // Add above the background and below slide text and decorations.
  slide.addShape(deck.ShapeType.rect, {
    objectName: '배경 어둡게',
    x: 0, y: 0, w: width, h: height,
    fill: { color: '000000', transparency },
    line: { transparency: 100 },
  });
}
