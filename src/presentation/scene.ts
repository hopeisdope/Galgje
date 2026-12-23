/** De muis aan de ballonnen (SVG). */
import { svg } from './icons';

export type Pose = 'hang' | 'win' | 'sit';

/** Plek van elke ballon; bij een kleiner aantal vallen de laatste weg. */
const SPOTS: Readonly<Record<number, readonly (readonly [number, number])[]>> = {
  6: [[160, 40], [108, 52], [212, 52], [72, 92], [248, 92], [160, 104]],
  8: [[160, 40], [108, 52], [212, 52], [72, 92], [248, 92], [134, 96], [186, 96], [160, 128]],
  10: [[160, 40], [108, 48], [212, 48], [68, 84], [252, 84], [134, 88], [186, 88], [98, 126], [222, 126], [160, 128]],
};
const COLORS = ['#f25f4c', '#ffc933', '#3d9bd9', '#7a5bd0', '#ff8fab', '#2fa58a', '#ff9a3c', '#e5433d', '#5fb0e8', '#8bc34a'];

const balloon = (x: number, y: number, fill: string) =>
  `<g class="balloon"><path d="M${x} ${y + 36}L160 206" stroke="#16324a" stroke-width="2"/><g class="balloon-top"><path d="M${x - 6} ${y + 42}l6-9 6 9z" fill="${fill}"/><ellipse cx="${x}" cy="${y}" rx="30" ry="36" fill="${fill}" stroke="#16324a" stroke-width="2"/><ellipse cx="${x - 11}" cy="${y - 13}" rx="6" ry="10" fill="#fff" opacity=".55" transform="rotate(25 ${x - 11} ${y - 13})"/></g></g>`;

const CONFETTI = `<rect x="48" y="190" width="9" height="14" rx="2" fill="#f25f4c" transform="rotate(20 48 190)"/><rect x="66" y="250" width="9" height="14" rx="2" fill="#7a5bd0" transform="rotate(-30 66 250)"/><rect x="44" y="300" width="9" height="14" rx="2" fill="#ffc933" transform="rotate(50 44 300)"/><rect x="92" y="300" width="9" height="14" rx="2" fill="#3d9bd9" transform="rotate(15 92 300)"/><rect x="252" y="180" width="9" height="14" rx="2" fill="#2fa58a" transform="rotate(-20 252 180)"/><rect x="268" y="240" width="9" height="14" rx="2" fill="#f25f4c" transform="rotate(40 268 240)"/><rect x="240" y="300" width="9" height="14" rx="2" fill="#ffc933" transform="rotate(-40 240 300)"/><rect x="272" y="310" width="9" height="14" rx="2" fill="#7a5bd0" transform="rotate(10 272 310)"/><rect x="82" y="196" width="9" height="14" rx="2" fill="#3d9bd9" transform="rotate(-60 82 196)"/><rect x="236" y="204" width="9" height="14" rx="2" fill="#ff8fab" transform="rotate(70 236 204)"/>`;
const MICE: Record<Pose, string> = {
  hang: `<path d="M182 292c26 6 34-8 30-24" stroke="#d99aa5" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M142 270Q84 236 154 207M178 270Q236 236 166 207" stroke="#8c98a8" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="160" cy="206" r="7" fill="#d99aa5"/><ellipse cx="160" cy="280" rx="27" ry="30" fill="#8c98a8"/><ellipse cx="160" cy="286" rx="16" ry="20" fill="#dfe5ec"/><ellipse cx="148" cy="309" rx="11" ry="6" fill="#d99aa5"/><ellipse cx="172" cy="309" rx="11" ry="6" fill="#d99aa5"/><circle cx="134" cy="224" r="16" fill="#8c98a8"/><circle cx="186" cy="224" r="16" fill="#8c98a8"/><circle cx="134" cy="224" r="9" fill="#f0b8c1"/><circle cx="186" cy="224" r="9" fill="#f0b8c1"/><ellipse cx="160" cy="242" rx="27" ry="23" fill="#a3aebc"/><circle cx="150" cy="238" r="4" fill="#16324a"/><circle cx="170" cy="238" r="4" fill="#16324a"/><path d="M153 254q7 5 14 0" stroke="#16324a" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="160" cy="246" r="4.5" fill="#e07a8b"/>`,
  win: `<path d="M182 292c26 6 34-8 30-24" stroke="#d99aa5" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M142 270Q84 236 156 207M178 268Q204 262 222 232" stroke="#8c98a8" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="160" cy="206" r="7" fill="#d99aa5"/><circle cx="224" cy="229" r="7" fill="#d99aa5"/><ellipse cx="160" cy="280" rx="27" ry="30" fill="#8c98a8"/><ellipse cx="160" cy="286" rx="16" ry="20" fill="#dfe5ec"/><ellipse cx="148" cy="309" rx="11" ry="6" fill="#d99aa5"/><ellipse cx="172" cy="309" rx="11" ry="6" fill="#d99aa5"/><circle cx="134" cy="224" r="16" fill="#8c98a8"/><circle cx="186" cy="224" r="16" fill="#8c98a8"/><circle cx="134" cy="224" r="9" fill="#f0b8c1"/><circle cx="186" cy="224" r="9" fill="#f0b8c1"/><ellipse cx="160" cy="242" rx="27" ry="23" fill="#a3aebc"/><path d="M145 239q5-7 10 0M165 239q5-7 10 0" stroke="#16324a" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M150 251h20q-2 13-10 13t-10-13z" fill="#7d2436"/><circle cx="160" cy="246" r="4.5" fill="#e07a8b"/>`,
  sit: `<path d="M182 292c26 6 34-8 30-24" stroke="#d99aa5" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="160" cy="280" rx="27" ry="30" fill="#8c98a8"/><ellipse cx="160" cy="286" rx="16" ry="20" fill="#dfe5ec"/><path d="M140 270Q122 286 132 302M180 270Q198 286 188 302" stroke="#8c98a8" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="132" cy="303" r="7" fill="#d99aa5"/><circle cx="188" cy="303" r="7" fill="#d99aa5"/><ellipse cx="144" cy="310" rx="15" ry="8" fill="#d99aa5"/><ellipse cx="176" cy="310" rx="15" ry="8" fill="#d99aa5"/><circle cx="134" cy="224" r="16" fill="#8c98a8"/><circle cx="186" cy="224" r="16" fill="#8c98a8"/><circle cx="134" cy="224" r="9" fill="#f0b8c1"/><circle cx="186" cy="224" r="9" fill="#f0b8c1"/><ellipse cx="160" cy="242" rx="27" ry="23" fill="#a3aebc"/><circle cx="150" cy="238" r="4" fill="#16324a"/><circle cx="170" cy="238" r="4" fill="#16324a"/><path d="M153 254q7 5 14 0" stroke="#16324a" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="160" cy="246" r="4.5" fill="#e07a8b"/>`,
};
const CHEER = `<path d="M182 292c26 6 34-8 30-24" stroke="#d99aa5" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M142 268Q116 262 98 232M178 268Q204 262 222 232" stroke="#8c98a8" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="96" cy="229" r="7" fill="#d99aa5"/><circle cx="224" cy="229" r="7" fill="#d99aa5"/><ellipse cx="160" cy="280" rx="27" ry="30" fill="#8c98a8"/><ellipse cx="160" cy="286" rx="16" ry="20" fill="#dfe5ec"/><ellipse cx="148" cy="309" rx="11" ry="6" fill="#d99aa5"/><ellipse cx="172" cy="309" rx="11" ry="6" fill="#d99aa5"/><circle cx="134" cy="224" r="16" fill="#8c98a8"/><circle cx="186" cy="224" r="16" fill="#8c98a8"/><circle cx="134" cy="224" r="9" fill="#f0b8c1"/><circle cx="186" cy="224" r="9" fill="#f0b8c1"/><ellipse cx="160" cy="242" rx="27" ry="23" fill="#a3aebc"/><path d="M145 239q5-7 10 0M165 239q5-7 10 0" stroke="#16324a" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M150 251h20q-2 13-10 13t-10-13z" fill="#7d2436"/><circle cx="160" cy="246" r="4.5" fill="#e07a8b"/>`;
const GRASS = '<path d="M96 392q4-26-8-34 18 6 18 34zM118 394q2-22-6-30 16 8 14 30zM196 394q0-22 8-30-2 14 4 30zM216 392q0-28 14-34-8 14-4 34z" fill="#3f8a37"/>';
/** Zoveel zakt de muis als de laatste ballon weg is. */
const DROP = 72;

export interface Scene {
  el: SVGSVGElement;
  update(left: number, pose: Pose): void;
}

export function balloonScene(total: number): Scene {
  const spots = SPOTS[total] ?? SPOTS[8];
  const el = svg(
    `<ellipse cx="160" cy="388" rx="70" ry="9" fill="#4f9a44"/><g class="show-win">${CONFETTI}</g>
     <g class="flyer">${spots.map(([x, y], i) => balloon(x, y, COLORS[i])).join('')}<g class="show-hang">${MICE.hang}</g><g class="show-win">${MICE.win}</g></g>
     <g class="show-sit"><g transform="translate(0 ${DROP})">${MICE.sit}</g>${GRASS}</g>`,
    '30 0 260 400',
    'scene',
  );
  const balloons = [...el.querySelectorAll<SVGGElement>('.balloon')];
  const flyer = el.querySelector<SVGGElement>('.flyer')!;
  return {
    el,
    update(left, pose) {
      el.dataset.pose = pose;
      el.dataset.left = String(left);
      balloons.forEach((b, i) => b.classList.toggle('popped', i >= left));
      flyer.style.transform = `translateY(${pose === 'win' ? 0 : Math.round(((spots.length - left) / spots.length) * DROP)}px)`;
    },
  };
}

/** Juichende muis zonder ballonnen, voor het einde van de ronde. */
export const cheeringMouse = () => svg(CONFETTI + CHEER, '30 160 260 180', 'cheer');
/** Zittende muis, als er geen woorden zijn. */
export const sittingMouse = () => svg(MICE.sit, '100 200 120 125', 'cheer');
