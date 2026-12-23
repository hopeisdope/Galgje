/** Eigen tekeningen (SVG). Alleen vaste tekst: nooit invoer van de gebruiker in deze strings. */
const SVG_NS = 'http://www.w3.org/2000/svg';

export function svg(inner: string, viewBox = '0 0 48 48', className = 'icon'): SVGSVGElement {
  const node = document.createElementNS(SVG_NS, 'svg');
  node.setAttribute('viewBox', viewBox);
  node.setAttribute('class', className);
  node.setAttribute('aria-hidden', 'true');
  node.setAttribute('focusable', 'false');
  node.innerHTML = inner;
  return node;
}

const INK = '#16324a';
const STAR = 'M24 4l6 13 14 2-10 10 2 14-12-7-12 7 2-14L4 19l14-2z';

export const ICONS = {
  back: `<path d="M29 10L15 24l14 14" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`,
  bulb: `<path d="M24 5a14 14 0 0 0-8 25c2 2 2 3 2 5h12c0-2 0-3 2-5A14 14 0 0 0 24 5z" fill="#ffc933" stroke="${INK}" stroke-width="3"/><path d="M19 40h10" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`,
  sound: `<path d="M7 18h8l11-9v30l-11-9H7z" fill="${INK}"/><path d="M32 17c4 4 4 10 0 14M37 11c8 8 8 18 0 26" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
  parents: `<circle cx="16" cy="14" r="7" fill="${INK}"/><path d="M4 41V32a12 10 0 0 1 24 0v9z" fill="${INK}"/><circle cx="35" cy="22" r="5.5" fill="#3d7fae"/><path d="M30 41v-5a8 7 0 0 1 14 0v5z" fill="#3d7fae"/>`,
  next: `<path d="M16 9l24 15-24 15z" fill="${INK}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`,
  star: `<path d="${STAR}" fill="#ffc933" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`,
  starEmpty: `<path d="${STAR}" fill="#fff" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`,
  balloon: `<path d="M24 5c10 0 15 8 15 16S32 37 24 38C16 37 9 29 9 21S14 5 24 5zM20 44l4-6 4 6z" fill="#9fb3c2" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`,
  dot: `<circle cx="24" cy="24" r="9" fill="#fff" stroke="${INK}" stroke-width="3"/>`,
  cross: '<path d="M12 12l24 24M36 12L12 36" stroke="#b3261e" stroke-width="6" stroke-linecap="round"/>',
} as const;

export const icon = (name: keyof typeof ICONS) => svg(ICONS[name]);

/** Voorbeeldplaatjes op de niveauknoppen. */
export const LEVEL_PICTURES: readonly { picture: string; syllables: readonly string[] }[] = [
  {
    picture: '<circle cx="60" cy="62" r="47" fill="#f25f4c" stroke="#16324a" stroke-width="3"/><path d="M60 16a46 46 0 0 1 40 23C78 42 62 54 60 62z" fill="#ffd166"/><path d="M100 85a46 46 0 0 1-40 23c-8-18-6-36 0-46 12 14 26 22 40 23z" fill="#3d9bd9"/><path d="M20 39c10 14 26 22 40 23-10 14-26 22-40 23a46 46 0 0 1 0-46z" fill="#fff"/>',
    syllables: ['bal'],
  },
  {
    picture: '<path d="M60 38c-12-10-42-6-42 26 0 26 20 46 32 46 5 0 6-3 10-3s5 3 10 3c12 0 32-20 32-46 0-32-30-36-42-26z" fill="#e5433d"/><path d="M60 38c-1-10 2-18 8-24" stroke="#6b3f22" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M68 26c8-14 22-14 30-12-4 12-16 18-30 12z" fill="#4fa34a"/><ellipse cx="38" cy="58" rx="7" ry="12" fill="#ff8a80" transform="rotate(20 38 58)"/>',
    syllables: ['ap', 'pel'],
  },
  {
    picture: '<ellipse cx="72" cy="62" rx="38" ry="30" fill="#8fa3b5"/><path d="M48 80h16v28H48zM84 78h16v30H84z" fill="#7d92a5"/><circle cx="38" cy="50" r="25" fill="#9db1c2"/><path d="M20 56c-6 16-6 30 2 40 4 5 12 3 12-3" stroke="#9db1c2" stroke-width="13" fill="none" stroke-linecap="round"/><ellipse cx="55" cy="48" rx="15" ry="21" fill="#c9a9b5"/><circle cx="30" cy="44" r="4" fill="#16324a"/><path d="M108 54c7 5 7 14 4 20" stroke="#7d92a5" stroke-width="5" fill="none" stroke-linecap="round"/>',
    syllables: ['o', 'li', 'fant'],
  },
  {
    picture: '<path d="M66 52h44v9L72 72z" fill="#d94a3f"/><circle cx="110" cy="50" r="10" fill="none" stroke="#16324a" stroke-width="4"/><ellipse cx="46" cy="64" rx="34" ry="26" fill="#f25f4c"/><path d="M14 62a32 25 0 0 1 28-23v26H14z" fill="#c8ecfb"/><path d="M46 38V24M8 22h78" stroke="#16324a" stroke-width="6" stroke-linecap="round"/><path d="M32 88v10M60 88v10M20 100h54" stroke="#16324a" stroke-width="5" stroke-linecap="round"/>',
    syllables: ['he', 'li', 'kop', 'ter'],
  },
];
