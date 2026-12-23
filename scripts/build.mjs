// Builds every picture on the profile from profile.json, assets/ and live GitHub data.
// Run: node scripts/build.mjs   (GITHUB_TOKEN set = live stats; unset = keeps last stats)
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const P = JSON.parse(fs.readFileSync(path.join(root, 'profile.json'), 'utf8'));
const out = (n, s) => fs.writeFileSync(path.join(root, 'assets/gen', n), s);
const b64 = f => fs.readFileSync(path.join(root, f)).toString('base64');

const ME_W = 267, ME_H = 880;
const C = { navy: '#0b1736', navy2: '#13224a', blue: '#2457d6', sky: '#7aa7ff', light: '#e2eafb', white: '#ffffff', gray: '#b8c3dc', gold: '#f2c14e' };
const FONTS = {
  pixel: ['PixelifySans', 'assets/fonts/PixelifySans-400.woff2'],
  silk: ['Silkscreen', 'assets/fonts/Silkscreen-400.woff2'],
  silkb: ['SilkscreenB', 'assets/fonts/Silkscreen-700.woff2'],
  inter: ['InterX', 'assets/fonts/Inter-normal-400.woff2'],
};
const fontCss = keys => '<style>' + keys.map(k => `@font-face{font-family:${FONTS[k][0]};src:url(data:font/woff2;base64,${b64(FONTS[k][1])}) format('woff2')}`).join('') + '</style>';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const W = (s, size, f = 0.56) => s.length * size * f; // rough text width

function wrap(text, maxChars) {
  const words = text.split(' '); const lines = []; let cur = '';
  for (const w of words) { if ((cur + ' ' + w).trim().length > maxChars) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }
  if (cur) lines.push(cur); return lines;
}
// stepped "pixel" rectangle outline
function pxBox(x, y, w, h, fill, stroke, s = 4) {
  return `<path d="M${x + s} ${y}h${w - 2 * s}v${s}h${s}v${h - 2 * s}h-${s}v${s}h-${w - 2 * s}v-${s}h-${s}v-${h - 2 * s}h${s}z" fill="${fill}" ${stroke ? `stroke="${stroke}" stroke-width="${s}"` : ''} shape-rendering="crispEdges"/>`;
}

// ---------- banner ----------
function banner() {
  const w = 1280, h = 420; let s = '';
  const bands = ['#0a1430', '#0d1a3d', '#10214b', '#13285a', '#173169', '#1c3b7a'];
  bands.forEach((c, i) => { s += `<rect x="0" y="${i * 46}" width="${w}" height="${h - i * 46}" fill="${c}"/>`; });
  let seed = 3; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 70; i++) { const x = Math.floor(rnd() * w / 4) * 4, y = Math.floor(rnd() * 200 / 4) * 4; s += `<rect x="${x}" y="${y}" width="4" height="4" fill="#ffffff" opacity="${0.35 + rnd() * 0.6}"/>`; }
  // skyline
  let x = 0; const base = h;
  while (x < w) {
    const bw = 40 + Math.floor(rnd() * 5) * 16, bh = 36 + Math.floor(rnd() * 6) * 12;
    s += `<rect x="${x}" y="${base - bh}" width="${bw}" height="${bh}" fill="#081029"/>`;
    for (let wy = base - bh + 12; wy < base - 8; wy += 16) for (let wx = x + 8; wx < x + bw - 8; wx += 12) if (rnd() < 0.22) s += `<rect x="${wx}" y="${wy}" width="4" height="6" fill="${rnd() < 0.7 ? C.gold : C.sky}" opacity=".8"/>`;
    x += bw + 4;
  }
  // Reunion Tower (right edge, clear of the text)
  const tx = 1170; s += `<rect x="${tx - 6}" y="${base - 200}" width="12" height="200" fill="#081029"/>`;
  s += `<rect x="${tx - 28}" y="${base - 242}" width="56" height="44" fill="#081029"/><rect x="${tx - 20}" y="${base - 250}" width="40" height="60" fill="#081029"/>`;
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) s += `<rect x="${tx - 18 + i * 8}" y="${base - 242 + j * 10}" width="4" height="4" fill="${C.sky}" opacity=".9"/>`;
  // text, centered and big so it reads on a phone
  const mid = w / 2;
  s += `<text x="${mid}" y="88" text-anchor="middle" font-family="Silkscreen" font-size="22" fill="${C.sky}">&gt; hello_world();</text>`;
  s += `<text x="${mid}" y="178" text-anchor="middle" font-family="PixelifySans" font-size="96" fill="${C.white}">${esc(P.name)}</text>`;
  s += `<rect x="${mid - 80}" y="198" width="152" height="8" fill="${C.blue}"/><rect x="${mid + 72}" y="198" width="8" height="8" fill="${C.sky}"/>`;
  s += `<text x="${mid}" y="244" text-anchor="middle" font-family="Silkscreen" font-size="24" fill="${C.light}">${esc(P.tagline.toUpperCase())}</text>`;
  const cws = P.chips.map(c => W(c, 17, 0.7) + 32); const tot = cws.reduce((a, b) => a + b, 0) + 14 * (cws.length - 1);
  let cx = mid - tot / 2;
  P.chips.forEach((c, i) => { s += pxBox(cx, 266, cws[i], 40, C.navy2, null, 2) + `<text x="${cx + 16}" y="292" font-family="Silkscreen" font-size="17" fill="${C.white}">${esc(c)}</text>`; cx += cws[i] + 14; });
  out('banner.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(P.name)}, ${esc(P.tagline)}">${fontCss(['pixel', 'silk'])}<clipPath id="r"><rect width="${w}" height="${h}" rx="12"/></clipPath><g clip-path="url(#r)" shape-rendering="crispEdges">${s}</g></svg>`);
}

// ---------- buttons + headings ----------
function button(label, file) {
  const w = Math.round(W(label, 16, 0.66) + 44), h = 44;
  out(file, `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">${fontCss(['silk'])}${pxBox(0, 0, w, h, C.blue, null, 4)}<rect x="4" y="${h - 8}" width="${w - 8}" height="4" fill="#173f9e"/><text x="${w / 2}" y="28" text-anchor="middle" font-family="Silkscreen" font-size="16" fill="#fff">${esc(label)}</text></svg>`);
}
function heading(label, file) {
  const t = '> ' + label; const w = Math.round(W(t, 22, 0.86) + 40), h = 52;
  out(file, `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">${fontCss(['silkb'])}${pxBox(0, 4, w, 44, C.blue, null, 4)}<text x="20" y="34" font-family="SilkscreenB" font-size="22" fill="#fff">${esc(t)}</text></svg>`);
}

// ---------- project cards ----------
function card(p, i) {
  const w = 640, h = 640; let s = pxBox(4, 4, w - 8, h - 8, C.navy, null, 4);
  s += `<text x="32" y="46" font-family="Silkscreen" font-size="14" fill="${C.sky}">PROJECT / ${String(i + 1).padStart(2, '0')}</text>`;
  s += `<rect x="32" y="60" width="576" height="360" fill="${C.navy2}"/><image href="data:image/jpeg;base64,${b64('assets/shots/' + p.id + '.jpg')}" x="32" y="60" width="576" height="360" preserveAspectRatio="xMidYMin slice"/>`;
  s += `<text x="32" y="462" font-family="PixelifySans" font-size="30" fill="#fff">${esc(p.title)}</text>`;
  s += `<text x="32" y="486" font-family="Silkscreen" font-size="12" fill="${C.sky}">${esc(p.kind.toUpperCase())}</text>`;
  wrap(p.text, 66).slice(0, 2).forEach((l, k) => { s += `<text x="32" y="${514 + k * 22}" font-family="InterX" font-size="16" fill="${C.gray}">${esc(l)}</text>`; });
  s += `<text x="32" y="585" font-family="Silkscreen" font-size="12" fill="${C.gray}">${esc(p.tags.join('  /  '))}</text>`;
  const bw = W(p.button, 13, 0.68) + 28; s += pxBox(w - 32 - bw, 562, bw, 36, C.blue, null, 4) + `<text x="${w - 32 - bw / 2}" y="585" text-anchor="middle" font-family="Silkscreen" font-size="13" fill="#fff">${esc(p.button)}</text>`;
  out(`card-${p.id}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(p.title)}: ${esc(p.text)}">${fontCss(['pixel', 'silk', 'inter'])}${s}</svg>`);
}

// ---------- tools ----------
function tools() {
  const w = 880; let x = 0, y = 0, s = ''; const rowH = 44;
  for (const t of P.tools) { const tw = W(t, 15, 0.68) + 30; if (x + tw > w) { x = 0; y += rowH; } s += pxBox(x + 2, y + 2, tw, 36, C.navy2, null, 2) + `<text x="${x + 2 + tw / 2}" y="${y + 26}" text-anchor="middle" font-family="Silkscreen" font-size="15" fill="#fff">${esc(t)}</text>`; x += tw + 10; }
  const h = y + rowH;
  out('tools.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="Tools: ${esc(P.tools.join(', '))}">${fontCss(['silk'])}${s}</svg>`);
}

// ---------- live GitHub data ----------
async function gql(query, variables) {
  const r = await fetch('https://api.github.com/graphql', { method: 'POST', headers: { Authorization: `bearer ${process.env.GITHUB_TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ query, variables }) });
  const j = await r.json(); if (j.errors) throw new Error(JSON.stringify(j.errors)); return j.data;
}
async function live() {
  if (!process.env.GITHUB_TOKEN) { console.log('No GITHUB_TOKEN: live parts left as they are.'); return; }
  const d = await gql(`query($u:String!){ user(login:$u){ createdAt
    repositories(first:100, privacy:PUBLIC, ownerAffiliations:OWNER, isFork:false, orderBy:{field:PUSHED_AT,direction:DESC}){ totalCount nodes{ name description url pushedAt stargazerCount primaryLanguage{name color} languages(first:6,orderBy:{field:SIZE,direction:DESC}){ edges{ size node{name color} } } } }
    contributionsCollection{ contributionCalendar{ totalContributions weeks{ contributionDays{ date contributionCount } } } } } }`, { u: P.user });
  const u = d.user; const days = u.contributionsCollection.contributionCalendar.weeks.flatMap(w => w.contributionDays);
  let cur = 0, best = 0, run = 0;
  days.forEach(dd => { run = dd.contributionCount > 0 ? run + 1 : 0; best = Math.max(best, run); });
  for (let k = days.length - 1; k >= 0; k--) { if (days[k].contributionCount > 0) cur++; else if (k === days.length - 1) continue; else break; }
  const langs = {}; for (const r of u.repositories.nodes) for (const e of r.languages.edges) { langs[e.node.name] = langs[e.node.name] || { size: 0, color: e.node.color }; langs[e.node.name].size += e.size; }
  const top = Object.entries(langs).sort((a, b) => b[1].size - a[1].size).slice(0, 5); const tot = top.reduce((a, b) => a + b[1].size, 0) || 1;
  const stats = { total: u.contributionsCollection.contributionCalendar.totalContributions, repos: u.repositories.totalCount, cur, best, top: top.map(([n, v]) => ({ n, pct: v.size / tot, color: v.color || C.sky })), updated: new Date().toISOString().slice(0, 10) };
  fs.writeFileSync(path.join(root, 'assets/gen/stats.json'), JSON.stringify(stats, null, 2));
  // recent public repos into README
  const recent = u.repositories.nodes.filter(r => r.name.toLowerCase() !== P.user.toLowerCase() && !(P.hideFromLatest || []).includes(r.name)).slice(0, 4);
  const md = recent.map(r => `- **[${r.name}](${r.url})**${r.description ? ': ' + r.description : ''}${r.primaryLanguage ? ` \`${r.primaryLanguage.name}\`` : ''} <sub>updated ${r.pushedAt.slice(0, 10)}</sub>`).join('\n') || '- Nothing public yet.';
  const readme = path.join(root, 'README.md'); let txt = fs.readFileSync(readme, 'utf8');
  txt = txt.replace(/<!-- RECENT:START -->[\s\S]*<!-- RECENT:END -->/, `<!-- RECENT:START -->\n${md}\n<!-- RECENT:END -->`);
  fs.writeFileSync(readme, txt);
}
function statsCard() {
  const f = path.join(root, 'assets/gen/stats.json');
  const st = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null;
  const w = 880, h = 230; let s = pxBox(4, 4, w - 8, h - 8, C.navy, null, 4);
  s += `<text x="32" y="44" font-family="Silkscreen" font-size="16" fill="${C.sky}">PLAYER STATS</text>`;
  s += `<text x="${w - 32}" y="44" text-anchor="end" font-family="Silkscreen" font-size="11" fill="${C.gray}">${st ? 'UPDATED ' + st.updated : 'UPDATES DAILY'}</text>`;
  const boxes = st ? [[st.total, 'contributions this year'], [st.cur, 'day streak now'], [st.best, 'longest streak'], [st.repos, 'public repos']] : [['--', 'contributions this year'], ['--', 'day streak now'], ['--', 'longest streak'], ['--', 'public repos']];
  boxes.forEach(([v, l], k) => { const bx = 32 + k * 208; s += pxBox(bx, 62, 192, 92, C.navy2, null, 4) + `<text x="${bx + 96}" y="110" text-anchor="middle" font-family="PixelifySans" font-size="40" fill="#fff">${esc(v)}</text><text x="${bx + 96}" y="138" text-anchor="middle" font-family="Silkscreen" font-size="11" fill="${C.sky}">${esc(l.toUpperCase())}</text>`; });
  let lx = 32; const bar = 816;
  if (st && st.top.length) { st.top.forEach(t => { const bw = Math.max(8, Math.round(bar * t.pct / 8) * 8); s += `<rect x="${lx}" y="172" width="${bw}" height="16" fill="${t.color}"/>`; lx += bw; });
    let kx = 32; st.top.forEach(t => { const lab = `${t.n} ${Math.round(t.pct * 100)}%`; s += `<rect x="${kx}" y="200" width="10" height="10" fill="${t.color}"/><text x="${kx + 16}" y="210" font-family="Silkscreen" font-size="11" fill="${C.gray}">${esc(lab)}</text>`; kx += W(lab, 11, 0.72) + 34; }); }
  else s += `<text x="32" y="190" font-family="Silkscreen" font-size="12" fill="${C.gray}">LANGUAGES SHOW UP AFTER THE FIRST DAILY RUN</text>`;
  out('stats.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="GitHub stats">${fontCss(['pixel', 'silk'])}${s}</svg>`);
}

fs.mkdirSync(path.join(root, 'assets/gen'), { recursive: true });
banner();
P.links.forEach(l => button(l.label, `btn-${l.label.toLowerCase()}.svg`));
[['about me', 'h-about'], ['things i made', 'h-work'], ['live stats', 'h-stats'], ['latest on my github', 'h-latest'], ['tools', 'h-tools']].forEach(([l, f]) => heading(l, f + '.svg'));
P.projects.forEach(card);
tools();
try { await live(); } catch (e) { console.log('Live data skipped:', e.message); }
statsCard();
console.log('Built', fs.readdirSync(path.join(root, 'assets/gen')).length, 'files');
