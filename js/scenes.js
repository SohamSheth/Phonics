/* Blend & Read: pictures. Painted storybook scenes, and OpenMoji pictures (bundled in js/art.js) used everywhere. */
'use strict';

function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

/* ---------- Single pictures ---------- */
const stripVS = e => String(e).replace(/\uFE0F/g, '');
const artCache = {};
function artURL(e) {
  const k = stripVS(e);
  if (!(k in artCache)) artCache[k] = (typeof ART !== 'undefined' && ART[k]) ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(ART[k]) : '';
  return artCache[k];
}
// An <img> of the illustrated picture, or the device's own emoji if it is not in the bundle.
function pic(e, cls = '') {
  const u = artURL(e);
  return u ? `<img class="art ${cls}" src="${u}" alt="" draggable="false">` : `<span class="emo ${cls}">${esc(e)}</span>`;
}

/* ---------- Scene backgrounds ---------- */
let sceneSeq = 0;
const lg = (id, a, b, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
function baseDefs(id, sky) {
  return `<linearGradient id="sky${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset=".62" stop-color="${sky[1]}"/><stop offset="1" stop-color="${sky[2]}"/></linearGradient>
  <radialGradient id="glow${id}"><stop offset="0" stop-color="#fff7cf"/><stop offset=".4" stop-color="#ffd76a"/><stop offset=".42" stop-color="#ffe6a0" stop-opacity=".55"/><stop offset="1" stop-color="#fff2c4" stop-opacity="0"/></radialGradient>
  <radialGradient id="shade${id}"><stop offset="0" stop-color="#1d2414" stop-opacity=".3"/><stop offset="1" stop-color="#1d2414" stop-opacity="0"/></radialGradient>
  <filter id="wc${id}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="3" seed="${id % 9 + 1}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="grain${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" seed="3"/><feColorMatrix values="0 0 0 0 .42  0 0 0 0 .34  0 0 0 0 .26  0 0 0 .13 0"/></filter>`;
}
const cloudsSVG = (o = .9) => `<g fill="#fff" opacity="${o}"><ellipse cx="88" cy="50" rx="40" ry="13"/><ellipse cx="114" cy="41" rx="25" ry="14"/><ellipse cx="66" cy="46" rx="18" ry="10"/><ellipse cx="236" cy="72" rx="30" ry="10"/><ellipse cx="252" cy="66" rx="17" ry="9"/></g>`;
const sunSVG = id => `<circle cx="334" cy="50" r="62" fill="url(#glow${id})"/>`;
const starField = (n, seed, fill = '#fff6cf') => { let out = '', s = seed; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < n; i++) out += `<circle class="twinkle" style="animation-delay:${(r() * 3).toFixed(1)}s" cx="${(r() * 400).toFixed(0)}" cy="${(r() * 150).toFixed(0)}" r="${(r() * 1.6 + .6).toFixed(1)}" fill="${fill}"/>`; return out; };
const tree = (x, y, s, c1 = '#4e9a52', c2 = '#5fae5c', c3 = '#3f8a48') => `<rect x="${x - 4 * s}" y="${y - 10 * s}" width="${8 * s}" height="${44 * s}" fill="#7a5233"/><circle cx="${x}" cy="${y - 20 * s}" r="${26 * s}" fill="${c1}"/><circle cx="${x - 15 * s}" cy="${y - 10 * s}" r="${17 * s}" fill="${c2}"/><circle cx="${x + 15 * s}" cy="${y - 12 * s}" r="${16 * s}" fill="${c3}"/>`;
const pine = (x, y, s, c, snow) => `<rect x="${x - 3 * s}" y="${y - 6 * s}" width="${6 * s}" height="${16 * s}" fill="#6b4a2e"/>` +
  [0, 1, 2].map(i => `<polygon points="${x - (30 - i * 7) * s},${y - i * 22 * s} ${x},${y - (34 + i * 22) * s} ${x + (30 - i * 7) * s},${y - i * 22 * s}" fill="${c}"/>`).join('') +
  (snow ? `<polygon points="${x - 9 * s},${y - 66 * s} ${x},${y - 78 * s} ${x + 9 * s},${y - 66 * s}" fill="#fff"/>` : '');
const flowers = (pts) => pts.map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${c}"/><circle cx="${x}" cy="${y}" r="1" fill="#fff6c9"/>`).join('');

const SETTINGS = {
  park: { label: 'Park', bc: '#d9efc6', sky: ['#86c6ee', '#d6eefa', '#f6f0da'], draw: id => `<defs>${lg('h1' + id, '#b9de97', '#93c873')}${lg('h2' + id, '#8fc96c', '#5d9e4a')}</defs>
    ${sunSVG(id)}<g filter="url(#wc${id})">${cloudsSVG()}
    <path d="M-20 168 Q70 118 190 152 T420 140 V260 H-20Z" fill="url(#h1${id})"/>${tree(58, 150, 1)}${tree(352, 140, .7, '#5aa45a', '#6cb866', '#4a9150')}
    <path d="M-20 198 Q120 166 250 192 T420 182 V260 H-20Z" fill="url(#h2${id})"/>
    ${flowers([[40, 222, '#f28ab2'], [92, 236, '#ffd34d'], [300, 230, '#f28ab2'], [356, 214, '#ffffff'], [210, 240, '#ffd34d']])}</g>` },
  beach: { label: 'Beach', bc: '#fbefc9', sky: ['#8ccaf0', '#d8f0fb', '#fdf3d8'], draw: id => `<defs>${lg('sea' + id, '#6cc3ee', '#2f86c6')}${lg('sand' + id, '#f9e4b0', '#e5bd78')}</defs>
    ${sunSVG(id)}<g filter="url(#wc${id})">${cloudsSVG(.85)}
    <rect x="-10" y="116" width="420" height="70" fill="url(#sea${id})"/><polygon points="300,112 306,96 312,112" fill="#fff"/><rect x="298" y="112" width="16" height="3" fill="#8b5a2b"/>
    <path d="M-10 122 q18 -5 36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0 t36 0" stroke="#fff" stroke-width="2" fill="none" opacity=".55"/>
    <path d="M-20 176 Q100 160 210 174 T420 166 V260 H-20Z" fill="url(#sand${id})"/>
    <path d="M-20 176 Q100 160 210 174 T420 166" stroke="#fff" stroke-width="4" fill="none" opacity=".75"/>
    <g fill="#f3a7a0"><circle cx="70" cy="226" r="3"/><circle cx="330" cy="236" r="2.5"/></g><path d="M250 228 l5 -6 l5 6 z" fill="#f7d08a"/></g>` },
  sea: { label: 'Sea', bc: '#cbe6f6', sky: ['#9ad1f2', '#dcf1fb', '#eef8fc'], draw: id => `<defs>${lg('deep' + id, '#5bb5e6', '#1d659f')}</defs>
    ${sunSVG(id)}<g filter="url(#wc${id})">${cloudsSVG(.85)}<rect x="-10" y="98" width="420" height="170" fill="url(#deep${id})"/>
    <g stroke="#a7dcf6" stroke-width="2.5" fill="none" opacity=".6" stroke-linecap="round"><path d="M20 130 q14 -7 28 0 t28 0"/><path d="M230 120 q14 -7 28 0 t28 0"/><path d="M110 170 q14 -7 28 0 t28 0"/><path d="M300 190 q14 -7 28 0 t28 0"/><path d="M40 215 q14 -7 28 0 t28 0"/><path d="M190 232 q14 -7 28 0 t28 0"/></g></g>` },
  night: { label: 'Night', bc: '#d4d6f0', sky: ['#0f1538', '#26306b', '#3c4c8c'], draw: id => `<defs>${lg('nh' + id, '#26336a', '#151d45')}<radialGradient id="mg${id}"><stop offset="0" stop-color="#fffbe0" stop-opacity=".9"/><stop offset=".35" stop-color="#fff2b8" stop-opacity=".35"/><stop offset="1" stop-color="#fff2b8" stop-opacity="0"/></radialGradient></defs>
    ${starField(38, 7)}<circle cx="322" cy="56" r="56" fill="url(#mg${id})"/><circle cx="322" cy="56" r="23" fill="#fff3c4"/><g fill="#eedc9c" opacity=".7"><circle cx="314" cy="50" r="4"/><circle cx="330" cy="64" r="3"/><circle cx="328" cy="47" r="2"/></g>
    <g filter="url(#wc${id})"><path d="M-20 190 Q90 150 220 184 T420 172 V260 H-20Z" fill="#212c5c"/><rect x="58" y="160" width="34" height="26" fill="#1a2350"/><polygon points="52,162 75,142 98,162" fill="#1a2350"/><rect x="66" y="168" width="9" height="9" fill="#ffd96b"/>
    <path d="M-20 214 Q140 188 270 210 T420 204 V260 H-20Z" fill="url(#nh${id})"/></g>` },
  home: { label: 'Home', bc: '#fbe3cc', sky: ['#ffe9d2', '#fbe0c4', '#f5d2ae'], draw: id => `<defs>${lg('fl' + id, '#cf9663', '#a56d3d')}${lg('win' + id, '#9fd5f4', '#e3f4fb')}</defs>
    <g opacity=".18" stroke="#fff" stroke-width="6">${[30, 70, 110, 150, 190, 230, 270, 310, 350, 390].map(x => `<path d="M${x} 0 V178"/>`).join('')}</g>
    <g filter="url(#wc${id})"><rect x="40" y="32" width="118" height="86" rx="4" fill="url(#win${id})" stroke="#fffaf2" stroke-width="7"/><path d="M99 32 V118 M40 75 H158" stroke="#fffaf2" stroke-width="5"/>
    <path d="M30 26 Q46 80 34 126 L52 126 Q60 80 48 26Z" fill="#e47b72"/><path d="M168 26 Q152 80 164 126 L146 126 Q138 80 150 26Z" fill="#e47b72"/>
    <rect x="252" y="46" width="68" height="50" rx="3" fill="#fffaf2" stroke="#b97c48" stroke-width="5"/><circle cx="276" cy="70" r="9" fill="#ffcf5a"/><path d="M258 90 L278 74 L292 84 L304 76 L316 90Z" fill="#7cbf6a"/>
    <rect x="-10" y="172" width="420" height="8" fill="#fffaf2"/><rect x="-10" y="180" width="420" height="80" fill="url(#fl${id})"/>
    <g stroke="#93602f" stroke-width="1.5" opacity=".5">${[0, 1, 2, 3].map(i => `<path d="M-10 ${196 + i * 18} H410"/>`).join('')}</g>
    <ellipse cx="200" cy="222" rx="140" ry="22" fill="#d9655f"/><ellipse cx="200" cy="222" rx="124" ry="16" fill="none" stroke="#f3b0ab" stroke-width="3"/></g>` },
  farm: { label: 'Farm', bc: '#f2e4c4', sky: ['#89c8ef', '#d8effa', '#f7f1da'], draw: id => `<defs>${lg('fd' + id, '#acd775', '#6aa64a')}</defs>
    ${sunSVG(id)}<g filter="url(#wc${id})">${cloudsSVG()}<path d="M-20 160 Q90 128 210 152 T420 146 V260 H-20Z" fill="#b8da91"/>
    <rect x="258" y="98" width="104" height="80" fill="#c8443a"/><rect x="322" y="98" width="40" height="80" fill="#a8352d"/><polygon points="248,102 310,58 372,102" fill="#7e2a24"/><polygon points="290,82 310,68 330,82" fill="#fff6e8"/>
    <rect x="292" y="132" width="36" height="46" fill="#fff6e8"/><path d="M294 134 L326 176 M326 134 L294 176" stroke="#c8443a" stroke-width="4"/>
    <path d="M-20 176 Q110 160 230 176 T420 170 V260 H-20Z" fill="url(#fd${id})"/>
    <g stroke="#9a6b43" stroke-width="5" stroke-linecap="round"><path d="M0 182 H222 M0 199 H222"/>${[16, 62, 108, 154, 200].map(x => `<path d="M${x} 174 V210"/>`).join('')}</g></g>` },
  forest: { label: 'Woods', bc: '#d3ead0', sky: ['#b9e2d1', '#e1f3e6', '#f2f1dc'], draw: id => `<defs>${lg('gr' + id, '#83c265', '#4c8b43')}</defs>
    <g filter="url(#wc${id})">${[[30, 172, .9], [120, 166, 1.1], [215, 170, .95], [300, 164, 1.15], [385, 170, .9]].map(([x, y, s]) => pine(x, y, s, '#94cba0')).join('')}
    ${[[70, 190, 1.2], [180, 196, 1], [270, 192, 1.25], [360, 196, 1.05]].map(([x, y, s]) => pine(x, y, s, '#4f9a62')).join('')}
    <path d="M-20 196 Q120 182 240 196 T420 190 V260 H-20Z" fill="url(#gr${id})"/>
    <g><rect x="44" y="226" width="4" height="8" fill="#fff6e8"/><ellipse cx="46" cy="226" rx="8" ry="5" fill="#d9483b"/><rect x="342" y="232" width="3" height="6" fill="#fff6e8"/><ellipse cx="343.5" cy="232" rx="6" ry="4" fill="#d9483b"/></g></g>` },
  town: { label: 'Town', bc: '#dbe5f2', sky: ['#92cbef', '#dcf0fb', '#f3f2e6'], draw: id => `
    ${sunSVG(id)}<g filter="url(#wc${id})">${cloudsSVG(.8)}<path d="M0 150 h40 v-40 h30 v20 h40 v-50 h30 v40 h50 v-30 h40 v50 h40 v-60 h40 v40 h50 v30 V200 H0Z" fill="#c8d6ea"/>
    ${[[8, 92, '#f0a868'], [92, 64, '#86b6e0'], [178, 102, '#e98aa7'], [252, 74, '#b19be0'], [330, 96, '#f2c46b']].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="66" height="${196 - y}" fill="${c}"/><rect x="${x - 3}" y="${y - 6}" width="72" height="8" fill="#6b5a7a" opacity=".55"/>` +
      [0, 1, 2, 3].filter(r => y + 14 + r * 28 < 170).map(r => `<rect x="${x + 11}" y="${y + 14 + r * 28}" width="15" height="17" rx="2" fill="#fff4c9"/><rect x="${x + 40}" y="${y + 14 + r * 28}" width="15" height="17" rx="2" fill="#fff4c9"/>`).join('')).join('')}
    <rect x="-10" y="190" width="420" height="16" fill="#ddd5c6"/><rect x="-10" y="206" width="420" height="60" fill="#6e7480"/><path d="M-10 230 H410" stroke="#fff" stroke-width="4" stroke-dasharray="24 18"/></g>` },
  snow: { label: 'Snow', bc: '#e4eef9', sky: ['#a9cdee', '#dcecf9', '#f4f8fd'], draw: id => `<defs>${lg('sn' + id, '#ffffff', '#d6e5f6')}</defs>
    <g filter="url(#wc${id})">${cloudsSVG(.7)}<path d="M-20 172 Q90 126 220 162 T420 150 V260 H-20Z" fill="#eef5fd"/>${pine(70, 166, 1, '#4f8f6a', true)}${pine(330, 158, .8, '#5d9c74', true)}
    <path d="M-20 204 Q140 176 260 198 T420 190 V260 H-20Z" fill="url(#sn${id})"/></g>${starField(30, 3, '#ffffff')}` },
  space: { label: 'Space', bc: '#ddd3f2', sky: ['#120a2c', '#24124a', '#3a1f63'], draw: id => `<defs><radialGradient id="neb${id}" cx=".3" cy=".3"><stop offset="0" stop-color="#7d4ac0" stop-opacity=".55"/><stop offset="1" stop-color="#7d4ac0" stop-opacity="0"/></radialGradient>${lg('pl' + id, '#f6b26b', '#d06a45', 1, 1)}${lg('gd' + id, '#bdb3da', '#857aae')}</defs>
    <rect width="400" height="250" fill="url(#neb${id})"/>${starField(45, 11, '#ffffff')}
    <g filter="url(#wc${id})"><circle cx="300" cy="74" r="32" fill="url(#pl${id})"/><ellipse cx="300" cy="74" rx="56" ry="11" fill="none" stroke="#ffd98a" stroke-width="4" opacity=".9"/><circle cx="72" cy="58" r="13" fill="#7bb3e0"/>
    <path d="M-20 200 Q120 176 250 196 T420 188 V260 H-20Z" fill="url(#gd${id})"/><g fill="#7a70a3" opacity=".7"><ellipse cx="90" cy="224" rx="14" ry="4"/><ellipse cx="260" cy="234" rx="18" ry="5"/><ellipse cx="350" cy="214" rx="9" ry="3"/></g></g>` }
};

/* ---------- Placing pictures in a scene ---------- */
const SKY_PICS = new Set(['☀', '🌙', '⭐', '🌟', '☁', '🌧', '⛈', '❄', '🌈', '⚡', '🚀', '✈', '🚁', '🛸', '🦅', '🐦', '🎈', '🪁', '🦇']);
const FLOAT_PICS = new Set(['💤', '❓', '❤', '💛', '✨', '💦', '💧', '🔥', '🎵']);
// Lay out a list of pictures: characters on the ground, the sun or moon in the sky, little extras floating.
function autoLayout(list) {
  const kind = e => SKY_PICS.has(stripVS(e)) ? 'sky' : FLOAT_PICS.has(stripVS(e)) ? 'float' : 'ground';
  const ground = list.filter(e => kind(e) === 'ground').slice(0, 4);
  const xs = [[50], [34, 66], [24, 50, 76], [16, 39, 62, 85]][ground.length - 1] || [];
  const figs = ground.map((e, i) => ({ e, x: xs[i], y: 74, s: ground.length <= 2 ? 3 : 2 }));
  list.filter(e => kind(e) === 'sky').slice(0, 2).forEach((e, i) => figs.push({ e, x: 82 - i * 22, y: 20, s: 2 }));
  list.filter(e => kind(e) === 'float').slice(0, 3).forEach((e, i) => {
    const near = figs[i % Math.max(1, ground.length)] || { x: 50 };
    figs.push({ e, x: clampPct(near.x + (ground.length ? 14 : (i - 1) * 22)), y: 44, s: 1 });
  });
  return figs;
}
const clampPct = v => Math.min(92, Math.max(8, v));
// Library pages are [setting, 'pictures', words]; made books store {text, setting, figures}.
function pageOf(story, i) {
  const pg = story.pages[i];
  if (!Array.isArray(pg)) return pg;
  return { setting: pg[0], text: pg[2], figures: autoLayout(pg[1].split(/\s+/).filter(Boolean)) };
}
function storyColour(story) { return (SETTINGS[pageOf(story, 0).setting] || SETTINGS.park).bc; }

const FIG_SIZE = [0, 56, 84, 112];
function figureSVG(f, i, id) {
  const w = FIG_SIZE[f.s] || 84, cx = f.x * 4, cy = f.y * 2.5;
  const shadow = f.y >= 55 ? `<ellipse cx="${cx}" cy="${(cy + w * .43).toFixed(1)}" rx="${(w * .36).toFixed(1)}" ry="${(w * .07).toFixed(1)}" fill="url(#shade${id})"/>` : '';
  const u = artURL(f.e);
  const body = u ? `<image href="${u}" x="${(cx - w / 2).toFixed(1)}" y="${(cy - w / 2).toFixed(1)}" width="${w}" height="${w}"/>`
    : `<text x="${cx}" y="${(cy + w * .33).toFixed(1)}" font-size="${(w * .8).toFixed(0)}" text-anchor="middle">${esc(f.e)}</text>`;
  return `${shadow}<g class="fg" style="animation-delay:${(i * .5).toFixed(1)}s">${body}</g>`;
}
function sceneHTML(page, cls = '') {
  const set = SETTINGS[page.setting] || SETTINGS.park; const id = ++sceneSeq;
  return `<div class="stage ${cls}" aria-hidden="true"><svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice">
    <defs>${baseDefs(id, set.sky)}</defs><rect width="400" height="250" fill="url(#sky${id})"/>${set.draw(id)}
    <rect width="400" height="250" filter="url(#grain${id})"/>${(page.figures || []).map((f, i) => figureSVG(f, i, id)).join('')}</svg></div>`;
}
