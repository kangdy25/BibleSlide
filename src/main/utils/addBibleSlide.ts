import type PptxGenJS from 'pptxgenjs';
import type { SlideDataType } from '../../../types/electron';
import { biblePanels, type SlideRatio } from '../../shared/slideLayouts';
import { addBackgroundDim } from './slideDeck';
import { addSlideWithBackground } from './slideBackground';

export function addBibleSlide(deck: PptxGenJS, ratio: SlideRatio, title: string, source: string, text: string, style: SlideDataType) {
  const slide = style.background ? addSlideWithBackground(deck, ratio, style.background, 'bible') : deck.addSlide();
  if (!style.background) {
    slide.background = { fill: '000000' };
    addBackgroundDim(deck, slide, ratio, 'bible');
  }
  for (const [index, { x, w, bodyInsetLeft, bodyInsetRight }] of biblePanels(ratio).entries()) {
    const label = { x, w, h: 0.45, align: 'center' as const, color: 'FFFFFF', fontFace: '나눔바른고딕' };
    slide.addText(title, { ...label, y: 0.25, fontSize: 20, bold: true });
    slide.addText(text, {
      x: x + bodyInsetLeft, y: 1.3, w: w - bodyInsetLeft - bodyInsetRight, h: 5.25, margin: 0,
      color: 'FFFFFF', valign: 'top', align: style.align, fontFace: style.font,
      fontSize: style.textSize, bold: style.isBold === '굵게',
      charSpacing: style.letterSpacing, lineSpacingMultiple: style.lineHeight,
    });
    slide.addText(source, { ...label, y: 6.85, fontSize: 16 });
    const leftEdge = ratio === 'led' && index === 0 ? x + bodyInsetLeft / 8 : x;
    const rightEdge = ratio === 'led' && index === 1 ? x + w - bodyInsetRight / 8 : x + w;
    for (const [edge, top, direction] of [[leftEdge, 0.9, 1], [rightEdge, 6.65, -1]]) {
      slide.addShape(deck.ShapeType.line, { x: Math.min(edge, edge + direction * 0.55), y: top, w: 0.55, h: 0, line: { color: 'FFFFFF', width: 3 } });
      slide.addShape(deck.ShapeType.line, { x: edge, y: Math.min(top, top + direction * 0.32), w: 0, h: 0.32, line: { color: 'FFFFFF', width: 3 } });
    }
  }
}
