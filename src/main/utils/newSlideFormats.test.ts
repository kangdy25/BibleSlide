// @vitest-environment node
import JSZip from 'jszip';
import { expect, it } from 'vitest';
import { parseLyrics, type LyricsExport } from '../../shared/lyrics';
import { mayOverflow } from '../../shared/textOverflow';
import type { SlideDataType } from '../../../types/electron';
import { addBibleSlide } from './addBibleSlide';
import { createSlideDeck } from './slideDeck';
import { defineBackground, writeSlideDeck } from './slideBackground';
import { generateLyricsPPT, writeLyricsPPT } from './generateLyricsPPT';

const style: LyricsExport = {
  title: '테스트 곡', slides: ['첫 줄\n둘째 줄', '후렴', '후렴'], ratio: 'led',
  background: '#000000', color: '#ffffff', font: 'Arial', size: 52, bold: true, align: 'center',
};

const bibleStyle: SlideDataType = {
  input: '창1:1', bibleVersion: '개역개정', align: 'left', font: 'Arial',
  textSize: 40, isBold: '가늘게', letterSpacing: 0, lineHeight: 1.25,
};

const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jQ9sAAAAASUVORK5CYII=';

async function archive(deck: ReturnType<typeof createSlideDeck>) {
  return JSZip.loadAsync(await deck.write({ outputType: 'nodebuffer' }) as Buffer);
}

function expectDimmedBackground(slide: string, width: number, alpha: number) {
  // The first object in the shape tree is drawn behind the editable text.
  const firstShape = slide.match(/<p:spTree>.*?(<p:sp>.*?<\/p:sp>)/s)?.[1];
  expect(firstShape).toContain('name="배경 어둡게"');
  expect(firstShape).toContain('prst="rect"');
  expect(firstShape).toContain('<a:off x="0" y="0"/>');
  expect(firstShape).toContain(`<a:ext cx="${width}" cy="6858000"/>`);
  expect(firstShape).toContain(`<a:srgbClr val="000000"><a:alpha val="${alpha}"/></a:srgbClr>`);
  expect(slide.match(/name="배경 어둡게"/g)).toHaveLength(1);
}

it('가사 분할은 공백 줄, CRLF, 반복 후렴과 구간 내 줄바꿈을 보존한다', () => {
  expect(parseLyrics('\n첫 줄\r\n둘째 줄\r\n \r\n\r\n후렴\r\n\r\n후렴\n')).toEqual(style.slides);
  expect(parseLyrics(' \n\t')).toEqual([]);
  expect(mayOverflow('가'.repeat(500), 48, 12, 6.5)).toBe(true);
});

it('LED 성경은 양끝에 여백을 두고 좌우에 같은 본문을 배치하며 중앙을 비운다', async () => {
  const deck = createSlideDeck('led');
  addBibleSlide(deck, 'led', '창세기 1장 1절', '창세기 1장', '창조하셨다.', { ...bibleStyle, textSize: 36 });
  const zip = await archive(deck);
  expect(await zip.file('ppt/presentation.xml')!.async('string')).toContain('cx="18288000" cy="6858000"');
  const slide = await zip.file('ppt/slides/slide1.xml')!.async('string');
  expectDimmedBackground(slide, 18288000, 50000);
  const bodies = (slide.match(/<p:sp>.*?<\/p:sp>/gs) ?? []).filter(xml => xml.includes('<a:t>창조하셨다.</a:t>'));
  expect(bodies).toHaveLength(2);
  for (const body of bodies) expect(body).toContain('sz="3600"');
  const x = bodies.map(xml => Number(xml.match(/<a:off x="(\d+)"/)?.[1]));
  const widths = bodies.map(xml => Number(xml.match(/<a:ext cx="(\d+)"/)?.[1]));
  expect(widths).toEqual([5943600, 5943600]);
  expect(x).toEqual([685800, 11658600]);
  expect(18288000 - x[1] - widths[1]).toBe(x[0]);
  const corners = [...slide.matchAll(/<a:off x="(\d+)" y="\d+"\/><a:ext cx="0" cy="292608"\/>/g)]
    .map(match => Number(match[1]));
  expect(corners).toEqual([485775, 6858000, 11430000, 17802225]);
  expect(x[1] - x[0] - widths[0]).toBe(5029200);
  expect(slide).not.toContain('flipH="1"');
});

it('찬양은 두 비율에서 편집 가능한 가사와 전체 배경을 내보낸다', async () => {
  for (const ratio of ['wide', 'led'] as const) {
    const slides = ['후렴', '첫 줄\n둘째 줄', '후렴'];
    const zip = await archive(generateLyricsPPT({ ...style, ratio, slides, lineHeight: 1.65 }, { data: png, width: 1, height: 1 }));
    const slideWidth = ratio === 'led' ? 18288000 : 12192000;
    expect(await zip.file('ppt/presentation.xml')!.async('string')).toContain(`cx="${slideWidth}" cy="6858000"`);
    expect(zip.file(/^ppt\/slides\/slide\d+\.xml$/)).toHaveLength(3);
    const first = await zip.file('ppt/slides/slide1.xml')!.async('string');
    const second = await zip.file('ppt/slides/slide2.xml')!.async('string');
    const third = await zip.file('ppt/slides/slide3.xml')!.async('string');
    for (const slide of [first, second, third]) {
      expectDimmedBackground(slide, slideWidth, 30000);
      const title = (slide.match(/<p:sp>.*?<\/p:sp>/gs) ?? []).find(xml => xml.includes('<a:t>테스트 곡</a:t>'))!;
      expect(title).toContain('algn="r"');
      expect(title).toContain('<a:off x="411480" y="256032"/>');
      expect(title).toContain(`<a:ext cx="${slideWidth - 822960}" cy="402336"/>`);
    }
    const lyrics = /<p:sp>[^]*?<p:txBody>[^]*?<\/p:sp>/;
    expect(first.match(/<a:t>후렴<\/a:t>/g)).toHaveLength(1);
    expect(second).toContain('<a:t>첫 줄</a:t>');
    expect(second).toContain('<a:t>둘째 줄</a:t>');
    expect(third).toContain('<a:t>후렴</a:t>');
    expect(first).toMatch(lyrics);
    expect(first).toContain('anchor="ctr"');
    expect(first).toContain('typeface="Arial"');
    expect(first).toContain('<a:spcPct val="165000"/>');
    const text = (first.match(/<p:sp>.*?<\/p:sp>/gs) ?? []).find(xml => xml.includes('<a:t>후렴</a:t>'))!;
    expect(text).toContain('sz="5200"');
    const textX = Number(text.match(/<a:off x="(\d+)"/)?.[1]);
    const textWidth = Number(text.match(/<a:ext cx="(\d+)"/)?.[1]);
    expect(textX).toBeGreaterThan(ratio === 'led' ? 3048000 : 0);
    expect(textX + textWidth).toBeLessThan(slideWidth - (ratio === 'led' ? 3048000 : 0));
    const layoutRel = await zip.file('ppt/slides/_rels/slide1.xml.rels')!.async('string');
    const layoutName = layoutRel.match(/Target="\.\.\/slideLayouts\/(slideLayout\d+\.xml)"/)?.[1];
    expect(await zip.file('ppt/slides/_rels/slide3.xml.rels')!.async('string')).toContain(String(layoutName));
    const layout = await zip.file('ppt/slideLayouts/' + layoutName)!.async('string');
    expect(layout).not.toContain('<a:alpha');
    const image = layout.match(/<p:pic>.*?<\/p:pic>/s)?.[0] ?? '';
    expect(image).toContain(`<a:ext cx="${slideWidth}" cy="6858000"`);
    expect(image).toContain(ratio === 'led'
      ? '<a:srcRect l="0" r="0" t="31250" b="31250"'
      : '<a:srcRect l="0" r="0" t="21875" b="21875"');
    expect(await zip.file('ppt/slideLayouts/_rels/' + layoutName + '.rels')!.async('string')).toContain('/image"');
    expect(zip.file(/^ppt\/media\/[^/]+\.png$/)).toHaveLength(1);
  }
});

it('표준 성경은 새 치수에 본문을 한 번 기록한다', async () => {
  const deck = createSlideDeck('wide');
  addBibleSlide(deck, 'wide', '창세기 1장 1절', '창세기 1장', '창조하셨다.', bibleStyle);
  const zip = await archive(deck);
  expect(await zip.file('ppt/presentation.xml')!.async('string')).toContain('cx="12192000" cy="6858000"');
  const slide = await zip.file('ppt/slides/slide1.xml')!.async('string');
  expectDimmedBackground(slide, 12192000, 50000);
  expect(slide.match(/<a:t>창조하셨다.<\/a:t>/g)).toHaveLength(1);
  const body = slide.match(/<p:sp>.*?<\/p:sp>/gs)?.find(xml => xml.includes('<a:t>창조하셨다.</a:t>'));
  expect(body).toContain('sz="4000"');
});

it('찬양의 밝은 단색 배경 위에도 딤 도형을 기록한다', async () => {
  const zip = await archive(generateLyricsPPT({ ...style, background: '#ffffff', dimTransparency: 100, slides: ['후렴'] }));
  const rels = await zip.file('ppt/slides/_rels/slide1.xml.rels')!.async('string');
  const layoutName = rels.match(/Target="\.\.\/slideLayouts\/(slideLayout\d+\.xml)"/)?.[1];
  const layout = await zip.file('ppt/slideLayouts/' + layoutName)!.async('string');
  expect(layout.match(/<p:bg>.*?<\/p:bg>/s)?.[0]).toContain('val="FFFFFF"');
  expectDimmedBackground(await zip.file('ppt/slides/slide1.xml')!.async('string'), 18288000, 0);
});

it('그라데이션을 두 색상과 방향이 있는 PPT 배경으로 내보낸다', async () => {
  const zip = await JSZip.loadAsync(await writeLyricsPPT({
    ...style, background: '#123456', gradient: { end: '#abcdef', angle: 135 },
  }));
  const slide = await zip.file('ppt/slides/slide1.xml')!.async('string');
  expect(slide).toMatch(/<p:bg><p:bgPr><a:gradFill>.*?val="123456".*?val="abcdef".*?<a:lin ang="2700000"/s);
  expectDimmedBackground(slide, 18288000, 30000);
});

it('한 MP4를 공유하며 각 장에서 비디오 위에 딤과 가사를 배치한다', async () => {
  const video = Buffer.from('test video bytes');
  const zip = await JSZip.loadAsync(await writeLyricsPPT({
    ...style, video: { id: 'test', width: 1920, height: 1080 },
  }, undefined, video));
  const files = zip.file(/^ppt\/media\/.*\.mp4$/);
  expect(files).toHaveLength(1);
  expect(await files[0].async('nodebuffer')).toEqual(video);
  for (let index = 1; index <= style.slides.length; index++) {
    const slide = await zip.file(`ppt/slides/slide${index}.xml`)!.async('string');
    expect(slide).toMatch(/<p:pic>.*?name="배경 비디오".*?<\/p:pic>.*?name="배경 어둡게".*?<p:txBody>/s);
    expect(slide).toContain('<a:srgbClr val="000000"><a:alpha val="30000"/></a:srgbClr>');
    const ids = [...slide.matchAll(/<p:cNvPr id="(\d+)"/g)].map(match => match[1]);
    expect(new Set(ids).size).toBe(ids.length);
    const videoId = slide.match(/<p:cNvPr id="(\d+)" name="배경 비디오"/)?.[1];
    expect(slide).toContain('<p:cMediaNode vol="0" mute="1">');
    expect(slide).toContain('repeatCount="indefinite"');
    expect(slide).toContain('<p:cond delay="0"/>');
    expect(slide).toContain(`<p:spTgt spid="${videoId}"/>`);
    const rels = await zip.file(`ppt/slides/_rels/slide${index}.xml.rels`)!.async('string');
    expect(rels.match(/\.\.\/media\/lyrics-background\.mp4/g)).toHaveLength(2);
  }
});

it('성경 24:9는 동영상과 딤을 슬라이드 전체에 깔고 편집 가능한 본문을 좌우에 놓는다', async () => {
  const background = { background: '#000000', dimTransparency: 25, video: { id: 'bible', width: 1920, height: 1080 } };
  const deck = createSlideDeck('led');
  defineBackground(deck, 'led', background);
  addBibleSlide(deck, 'led', '창세기 1장 1절', '창세기 1장', '창조하셨다.', { ...bibleStyle, textSize: 36, background });
  const zip = await JSZip.loadAsync(await writeSlideDeck(deck, background, 1, Buffer.from('test video')));
  const slide = await zip.file('ppt/slides/slide1.xml')!.async('string');
  expect(slide).toMatch(/name="배경 비디오".*?<a:ext cx="18288000".*?name="배경 어둡게".*?<p:txBody>/s);
  const rectangles = slide.match(/<p:sp>[^]*?<\/p:sp>/g)?.filter(shape => shape.includes('prst="rect"') && !shape.includes('<p:txBody>'));
  expect(rectangles).toHaveLength(1);
  expect(rectangles?.[0]).toContain('<a:off x="0" y="0"/><a:ext cx="18288000" cy="6858000"/>');
  expect(rectangles?.[0]).toContain('<a:srgbClr val="000000"><a:alpha val="75000"/></a:srgbClr>');
  expect(slide.match(/<a:t>창조하셨다.<\/a:t>/g)).toHaveLength(2);
  expect(zip.file(/^ppt\/media\/.*\.mp4$/)).toHaveLength(1);
});
