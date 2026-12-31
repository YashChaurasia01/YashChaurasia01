// What the pictures of this profile share: colours, and letters as outlines (Alata and Outfit, SIL Open Font License).
import fs from 'node:fs';
export const SKIN = {
  day: { deep: '#5b001d', rose: '#c4505c', sign: '#5b001d', paper: '#f9f6ee', ink: '#17120f', soft: '#6d625b', red: '#a60000', hot: '#a60000', wave: '#eddcd2', wave2: '#f3e8df', line: '#ddd0c4', petal: '#e3a9ab', leaf: '#d98a93' },
  night: { deep: '#f6efe5', rose: '#8a2a33', sign: '#f6efe5', paper: '#1a1110', ink: '#f6efe5', soft: '#a99d93', red: '#b80d14', hot: '#e0403f', wave: '#331b18', wave2: '#251514', line: '#432d28', petal: '#5a2328', leaf: '#e2929b' },
};
const G = JSON.parse(fs.readFileSync(new URL('./letters.json', import.meta.url), 'utf8'));
export const n = (v) => +v.toFixed(2);

// One picture: collects the letters it uses, so that each is in it once.
export function sheet(w, h, title, css = '') {
  const used = new Map();
  const id = (f, ch) => { const k = `${f}|${ch}`; if (!used.has(k)) used.set(k, `g${used.size}`); return used.get(k); };
  const width = (f, s, size, track = 0) => [...s].reduce((a, c) => a + (G[f][c][0] / 1000) * size + track, -track);
  const letters = (f, s, size, track = 0) => { let x = 0; return [...s].map((c) => { const g = G[f][c]; if (!g) throw new Error(`no “${c}” in ${f}`); const at = x; x += (g[0] / 1000) * size + track; return c === ' ' ? null : { x: at, use: `<use href="#${id(f, c)}" x="${n((at / size) * 1000)}"/>`, id: id(f, c) }; }).filter(Boolean); };
  return {
    w, h, width,
    // A line of text. `anchor`: start, middle, end.
    t(f, s, x, y, size, { fill = 'currentColor', track = 0, anchor = 'start', cls = '', style = '', extra = '' } = {}) {
      const W = width(f, s, size, track); const x0 = anchor === 'middle' ? x - W / 2 : anchor === 'end' ? x - W : x;
      return `<g transform="translate(${n(x0)} ${n(y)}) scale(${n(size / 10) / 100})" fill="${fill}"${extra}><g${cls && ` class="${cls}"`}${style && ` style="${style}"`}>${letters(f, s, size, track).map((l) => l.use).join('')}</g></g>`;
    },
    // Letter by letter, each in a group of its own that can move: fn(i) → class and style.
    each(f, s, x, y, size, { fill = 'currentColor', track = 0, fn = () => '' } = {}) {
      return `<g fill="${fill}">${letters(f, s, size, track).map((l, i) => `<g transform="translate(${n(x + l.x)} ${n(y)}) scale(${n(size / 10) / 100})"><use href="#${l.id}" ${fn(i)}/></g>`).join('')}</g>`;
    },
    out(body, defs = '') {
      const abc = [...used].map(([k, i]) => `<path id="${i}" d="${G[k.slice(0, k.indexOf('|'))][k.slice(k.indexOf('|') + 1)][1]}"/>`).join('');
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${title}"><title>${title}</title><style>${css.replace(/\s+/g, ' ')}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style><defs>${abc}${defs}</defs>${body}</svg>`;
    },
  };
}
