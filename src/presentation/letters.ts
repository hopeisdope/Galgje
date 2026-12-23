/**
 * b, d en p als eigen SVG-letters (uit TaalWereld). De vorm is de b uit Andika (OFL); d is daar het
 * exacte spiegelbeeld van (links-rechts), p de b op zijn kop (boven-onder). Zo ziet het kind
 * overal precies dezelfde vorm, ook midden in een woord, en zijn b en d echt elkaars spiegel.
 *
 * Coördinaten in font-eenheden (2048 per em, y omhoog). De viewBox loopt van de stokhoogte
 * (1700) tot onder de basislijn (−600), zodat b, d en p in een woord op dezelfde basislijn staan.
 */
const SVG_NS = 'http://www.w3.org/2000/svg';

/** Andika 'b' (stok links, buik rechts). */
export const B_PATH =
  'M130 1600H330Q330 1490 330.0 1365.5Q330 1241 330.0 1127.0Q330 1013 330.0 931.5Q330 850 330 825Q400 917 494.5 978.5Q589 1040 715 1040Q816 1040 894.0 976.0Q972 912 1016.0 799.0Q1060 686 1060 540Q1060 369 1000.0 242.0Q940 115 831.5 45.0Q723 -25 575 -25Q454 -25 347.0 5.5Q240 36 145 65Q145 106 145.0 186.0Q145 266 145.0 370.0Q145 474 145.0 586.0Q145 698 145.0 804.5Q145 911 145.0 996.5Q145 1082 145 1130Q145 1202 144.5 1290.0Q144 1378 141.0 1461.0Q138 1544 130 1600ZM330 585V185Q404 154 457.5 142.0Q511 130 575 130Q708 130 794.0 233.0Q880 336 880 505Q880 672 821.5 768.5Q763 865 655 865Q562 865 471.5 787.5Q381 710 330 585Z';

export const ADVANCE = 1155;
export const X_HEIGHT = 1040;
const TOP = 1700;
const BOTTOM = -600;
const UPM = 2048;

export type MirrorLetter = 'b' | 'd' | 'p';

/**
 * SVG-transform die de b-contour (font-eenheden, y omhoog) in SVG-coördinaten (y omlaag)
 * zet als b, d of p. Puur; ook gebruikt door de test op spiegeling.
 */
export function glyphTransform(letter: MirrorLetter, dx = 0): string {
  switch (letter) {
    case 'b':
      return `translate(${dx} 0) scale(1 -1)`;
    case 'd':
      return `translate(${dx + ADVANCE} 0) scale(-1 -1)`;
    case 'p':
      // Spiegel om het midden van de x-hoogte; daarna y omlaag: y_svg = y_font − x-hoogte.
      return `translate(${dx} ${-X_HEIGHT})`;
  }
}

export function isMirrorLetter(g: string): g is MirrorLetter {
  return g === 'b' || g === 'd' || g === 'p';
}

/** Losse letter als SVG; breedte en hoogte in em, zodat hij met de tekst meeschaalt. */
export function letterSvg(letter: MirrorLetter): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', `0 ${-TOP} ${ADVANCE} ${TOP - BOTTOM}`);
  svg.setAttribute('class', `glyph glyph-${letter}`);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.style.width = `${ADVANCE / UPM}em`;
  svg.style.height = `${(TOP - BOTTOM) / UPM}em`;
  svg.style.verticalAlign = `${BOTTOM / UPM}em`;
  svg.innerHTML = `<path d="${B_PATH}" transform="${glyphTransform(letter)}"/>`;
  return svg;
}

/**
 * Een letter of tweeteken: b, d en p als SVG, de rest in het lettertype. Altijd in een regel met
 * vaste regelhoogte, zodat elke letter op dezelfde basislijn staat.
 */
export function letterEl(text: string): HTMLElement {
  const line = document.createElement('span');
  line.className = 'letter-line';
  line.setAttribute('aria-hidden', 'true');
  for (const ch of text) line.append(isMirrorLetter(ch) ? letterSvg(ch) : ch);
  return line;
}
