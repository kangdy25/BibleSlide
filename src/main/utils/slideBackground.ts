import JSZip from 'jszip';
import type PptxGenJS from 'pptxgenjs';
import { slideLayouts, type SlideRatio } from '../../shared/slideLayouts';
import type { SlideBackground, SlideWorkflow } from '../../shared/lyrics';
import { addBackgroundDim } from './slideDeck';

export interface SlideBackgroundImage {
  data: string;
  width: number;
  height: number;
}

const backgroundMaster = 'slide-background';

export function defineBackground(deck: PptxGenJS, ratio: SlideRatio, background: SlideBackground, image?: SlideBackgroundImage) {
  // Store the shared background once, even for a deck with many segments.
  const { width, height } = slideLayouts[ratio];
  deck.defineSlideMaster({
    title: backgroundMaster,
    background: { fill: background.background.slice(1) },
    objects: image ? [
      { image: {
        data: image.data, x: 0, y: 0, w: height * image.width / image.height, h: height,
        sizing: { type: 'cover', w: width, h: height },
      } },
    ] : [],
  });
}

export function addSlideWithBackground(deck: PptxGenJS, ratio: SlideRatio, background: SlideBackground, workflow: SlideWorkflow) {
  const slide = deck.addSlide({ masterName: backgroundMaster });
  const { width, height } = slideLayouts[ratio];
  if (background.video) {
    const scale = Math.max(width / background.video.width, height / background.video.height);
    const w = background.video.width * scale;
    const h = background.video.height * scale;
    // Reserve a media relationship per slide. The writer supplies one shared MP4 part.
    slide.addMedia({
      type: 'video', data: 'data:video/mp4;base64,AA==', objectName: '배경 비디오',
      x: (width - w) / 2, y: (height - h) / 2, w, h,
    });
  }
  addBackgroundDim(deck, slide, ratio, workflow, background.dimTransparency);
  return slide;
}

function videoTiming(shapeId: string) {
  return '<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot">' +
    '<p:childTnLst><p:video><p:cMediaNode vol="0" mute="1">' +
    '<p:cTn id="2" repeatCount="indefinite" fill="hold" display="0"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn>' +
    `<p:tgtEl><p:spTgt spid="${shapeId}"/></p:tgtEl>` +
    '</p:cMediaNode></p:video></p:childTnLst></p:cTn></p:par></p:tnLst></p:timing>';
}

export async function writeSlideDeck(deck: PptxGenJS, data: SlideBackground, slideCount: number, video?: Buffer) {
  if (data.video && !video) throw new Error('배경 비디오를 다시 선택해 주세요.');
  const buffer = await deck.write({ outputType: 'nodebuffer' }) as Buffer;
  if (!data.gradient && !data.video) return buffer;

  // PptxGenJS does not expose gradient fills or video playback settings.
  const zip = await JSZip.loadAsync(buffer);
  const sharedVideo = 'lyrics-background.mp4';
  if (video) zip.file('ppt/media/' + sharedVideo, video);

  for (let index = 1; index <= slideCount; index++) {
    const path = `ppt/slides/slide${index}.xml`;
    let xml = await zip.file(path)!.async('string');
    if (data.gradient) {
      const stop = (position: number, color: string) =>
        `<a:gs pos="${position}"><a:srgbClr val="${color.slice(1)}"/></a:gs>`;
      const stops = stop(0, data.background) + stop(100000, data.gradient.end);
      // CSS starts at the top and DrawingML starts at the right, using 60,000 units per degree.
      const angle = ((data.gradient.angle + 270) % 360) * 60000;
      const fill = `<p:bg><p:bgPr><a:gradFill><a:gsLst>${stops}</a:gsLst><a:lin ang="${angle}" scaled="0"/></a:gradFill><a:effectLst/></p:bgPr></p:bg>`;
      xml = xml.replace(/<p:bg>.*?<\/p:bg>/s, '').replace('<p:spTree>', fill + '<p:spTree>');
    }
    if (data.video) {
      const shapeId = xml.match(/<p:cNvPr id="(\d+)" name="배경 비디오"/)?.[1];
      if (!shapeId) throw new Error('슬라이드에 배경 비디오를 추가할 수 없습니다.');
      // PptxGenJS uses the poster relationship ID as the video shape ID, which can collide with text.
      xml = xml.replace(new RegExp(`(<p:cNvPr id=")${shapeId}(" name=")(?!배경 비디오)`, 'g'),
        (_match, start: string, end: string) => start + '9000' + end);
      xml = xml.replace('</p:sld>', videoTiming(shapeId) + '</p:sld>');
      const relPath = `ppt/slides/_rels/slide${index}.xml.rels`;
      const rels = await zip.file(relPath)!.async('string');
      zip.file(relPath, rels.replace(/\.\.\/media\/(media-[^"]+\.mp4)/g, (_match, filename: string) => {
        zip.remove('ppt/media/' + filename);
        return '../media/' + sharedVideo;
      }));
    }
    zip.file(path, xml);
  }
  return zip.generateAsync({ type: 'nodebuffer' });
}
