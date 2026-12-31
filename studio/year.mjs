// The last year on GitHub as a sea: every day is a scale, the redder the more was done.
import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
import { sheet, SKIN, n } from './kit.mjs';
const USER = 'YashChaurasia01';
const day = (d) => new Date(`${d}T12:00:00Z`);
const nice = (d) => day(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });

export async function ask() {
  const head = { 'User-Agent': USER, ...(process.env.GITHUB_TOKEN && { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }) };
  const get = async (u) => { const r = await fetch(u, { headers: head }); if (!r.ok) throw new Error(`${r.status} ${u}`); return r.json(); };
  const html = await (await fetch(`https://github.com/users/${USER}/contributions`, { headers: { 'User-Agent': USER, 'X-Requested-With': 'XMLHttpRequest' } })).text();
  const count = new Map([...html.matchAll(/<tool-tip[^>]*for="([^"]+)"[^>]*>\s*([\d,]+|No) contribution/g)].map((m) => [m[1], m[2] === 'No' ? 0 : +m[2].replace(',', '')]));
  const days = [...html.matchAll(/<td[^>]*?>/g)].map(([t]) => ({ date: /data-date="([^"]+)"/.exec(t)?.[1], level: +(/data-level="(\d)"/.exec(t)?.[1] || 0), n: count.get(/id="([^"]+)"/.exec(t)?.[1]) || 0 })).filter((d) => d.date).sort((a, b) => (a.date < b.date ? -1 : 1));
  if (days.length < 300) throw new Error('The calendar could not be read');
  const repos = await get(`https://api.github.com/users/${USER}/repos?per_page=100`); const langs = {};
  for (const r of repos.filter((q) => !q.fork)) for (const [k, v] of Object.entries(await get(r.languages_url))) langs[k] = (langs[k] || 0) + v;
  return { days, repos: repos.length, langs };
}

export function year(k, { days, repos, langs }) {
  const [W, H] = [1200, 580]; const all = days.reduce((a, d) => a + d.n, 0); const best = days.reduce((a, d) => (d.n > a.n ? d : a)); let row = 0; let long = 0; for (const d of days) { row = d.n ? row + 1 : 0; long = Math.max(long, row); }
  const active = days.filter((d) => d.n).length;
  const s = sheet(W, H, `${all} contributions on GitHub in the last year, on ${active} days`, `.r{animation:r 6s ease-in-out infinite alternate}@keyframes r{from{transform:translateX(-7px)}to{transform:translateX(7px)}}
    .boat{animation:boat 46s linear infinite}@keyframes boat{from{transform:translateX(-90px)}to{transform:translateX(${W + 40}px)}}.rock{animation:rock 2.3s ease-in-out infinite alternate}@keyframes rock{from{transform:rotate(-5deg) translateY(2px)}to{transform:rotate(5deg) translateY(-3px)}}
    .bar{transform-box:fill-box;transform-origin:0 0;animation:bar 12s cubic-bezier(.2,1,.3,1) infinite}@keyframes bar{0%{transform:scaleX(0)}12%,94%{transform:none}100%{transform:scaleX(0)}}`);
  /* the sea */
  const first = day(days[0].date); const week = (d) => Math.floor(((day(d.date) - first) / 864e5 + first.getUTCDay()) / 7); const R = 11.2; const x0 = 12; const y0 = 404;
  const tone = [[k.paper, k.wave], [k.petal, k.paper], [k.rose, k.paper], [k.red, k.paper], [k.deep, k.paper]]; const by = Array.from({ length: 7 }, () => []); for (const d of days) by[day(d.date).getUTCDay()].push(d);
  const scale = (x, y, i) => `<use href="#s${i}" x="${n(x)}" y="${n(y)}"/>`;
  const rows = by.map((list, i) => { const at = new Map(list.map((d) => [week(d), d])); let g = ''; for (let c = -1; c < 55; c++) { const d = at.get(c); g += scale(x0 + c * 2 * R + (i % 2 ? R : 0) + R, y0 + i * 20, d ? d.level : 0); } return `<g class="r" style="animation-delay:${n(-i * 0.85)}s">${g}</g>`; }).join('');
  const marks = tone.map(([a, b], i) => `<g id="s${i}"><circle r="${R}" cy="${R}" transform="scale(1 1.5)" fill="${a}" stroke="${i ? k.paper : k.wave}" stroke-width="1.6"/><circle r="${n(R * 0.5)}" cy="${n(R * 1.15)}" transform="scale(1 1.5)" fill="none" stroke="${b}" stroke-width="1.8"/></g>`).join('');
  let month = ''; let was = -9; for (const d of days) if (day(d.date).getUTCDate() <= 7 && day(d.date).getUTCDay() === 0) { const x = x0 + week(d) * 2 * R; if (x - was > 60 && x < W - 50) { was = x; month += s.t('outfit', day(d.date).toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' }), x + 4, 366, 18, { fill: k.soft }); } }
  /* the numbers */
  const list = [[String(active), active === 1 ? 'day at work' : 'days at work'], [String(long), long === 1 ? 'day in a row' : 'days in a row'], [String(repos), 'public repositories']];
  const top = Object.entries(langs).filter(([l]) => l !== 'Jupyter Notebook').sort((a, b) => b[1] - a[1]).slice(0, 4); const sum = top.reduce((a, l) => a + l[1], 0); const colours = [k.red, k.ink, k.leaf, k.soft]; let bx = 640;
  const bars = top.map(([, v], i) => { const w = (v / sum) * 512; const g = `<rect class="bar" x="${n(bx)}" y="196" width="${n(Math.max(5, w - 4))}" height="30" fill="${colours[i]}" style="animation-delay:${i * 0.18}s"/>`; bx += w; return g; }).join('');
  let lx = 640; const names = top.map(([l, v], i) => { const p = `${Math.max(1, Math.round((v / sum) * 100))}%`; const g = `<rect x="${n(lx)}" y="251" width="13" height="13" fill="${colours[i]}"/>${s.t('outfit', l, lx + 21, 264, 19, { fill: k.ink })}${s.t('outfit', p, lx + 21, 288, 18, { fill: k.soft })}`; lx += Math.max(s.width('outfit', l, 19), 40) + 48; return g; }).join('');
  return s.out(`<clipPath id="c"><rect width="${W}" height="${H}" rx="14"/></clipPath><g clip-path="url(#c)"><rect width="${W}" height="${H}" fill="${k.paper}"/>
    ${s.t('alata', String(all), 42, 186, 168, { fill: k.red })}${s.t('alata', 'contributions', 50, 242, 38, { fill: k.ink })}${s.t('outfit', `in the last year, most on ${nice(best.date)}`, 51, 276, 21, { fill: k.soft })}
    ${list.map(([a, b], i) => `${s.t('alata', a, 640 + i * 184, 104, 62, { fill: k.ink })}${s.t('outfit', b, 642 + i * 184, 134, 20, { fill: k.soft })}`).join('')}${bars}${names}
    ${month}<g class="boat"><g transform="translate(0 392)"><g class="rock"><path d="M-46 0H46L30 22H-30Z" fill="${k.ink}"/><path d="M-3 -6V-62L34 -6Z" fill="${k.red}"/><path d="M-9 -6V-44L-34 -6Z" fill="${k.leaf}"/></g></g></g>
    ${rows}<rect y="${y0 + 6 * 20 + 21}" width="${W}" height="60" fill="${k.red}"/></g>`, marks);
}
// By itself (the workflow of the repository runs it every night): writes the pictures.
if (process.argv[1] === fileURLToPath(import.meta.url)) { const data = await ask(); const to = process.argv[2] || 'art'; for (const [skin, k] of Object.entries(SKIN)) fs.writeFileSync(`${to}/year-${skin}.svg`, year(k, data)); console.log(`${data.days.reduce((a, d) => a + d.n, 0)} contributions, ${data.repos} projects`); }
