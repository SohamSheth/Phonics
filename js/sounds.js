/* Blend & Read: Graphemes, speech, recorded sounds and saved settings. */
'use strict';

/* ---------- Graphemes ---------- */
const MULTI = ['igh','air','ear','ure','ch','sh','th','ng','nk','ck','ll','ss','ff','zz','gg','qu','wh','ph','ai','ee','oa','oo','ar','or','ur','ow','oi','er',
  'ay','ou','ie','ea','oy','ir','ue','aw','ew','oe','au','ey'];
function split(word) {
  const w = word.toLowerCase(); const out = []; let i = 0;
  while (i < w.length) { const m = MULTI.find(g => w.startsWith(g, i)) || w[i]; out.push(m); i += m.length; }
  return out;
}
// How the speech voice should say each pure sound. These are approximations;
// grown-ups can record the real sounds in the Grown-ups area.
const SOUND = { a:'ah', b:'buh', c:'kuh', d:'duh', e:'eh', f:'fff', g:'guh', h:'huh', i:'ih', j:'juh', k:'kuh', l:'lll', m:'mmm',
  n:'nnn', o:'aw', p:'puh', q:'kwuh', r:'rrr', s:'sss', t:'tuh', u:'uh', v:'vvv', w:'wuh', x:'ks', y:'yuh', z:'zzz',
  ck:'kuh', ll:'lll', ss:'sss', ff:'fff', zz:'zzz', gg:'guh', qu:'kwuh', sh:'shh', ch:'chuh', th:'thuh', ng:'ng',
  ai:'ay', ee:'ee', igh:'eye', oa:'oh', oo:'oo', ar:'ar', or:'or', ur:'er', ow:'ow', oi:'oy', ear:'ear', air:'air', er:'er', ure:'your', nk:'nk', wh:'wuh', ph:'fff',
  ay:'ay', ou:'ow', ie:'eye', ea:'ee', oy:'oy', ir:'er', ue:'oo', aw:'or', ew:'oo', oe:'oh', au:'or', ey:'ee' };
const RECORDABLE = ['s','a','t','p','i','n','m','d','g','o','c','k','ck','e','u','r','h','b','f','l','ll','ss','ff','j','v','w','x','y','z','qu',
  'ch','sh','th','ng','ai','ee','igh','oa','oo','ar','or','ur','ow','oi','ear','air','er'];

/* ---------- Storage (safe if blocked) ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem('blendread.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('blendread.' + k, JSON.stringify(v)); } catch (e) {} }
};
const S = {
  stars: store.get('stars', 0),
  level: store.get('level', 'cvc'),     // 'cvc' | 'dig' | 'mix'
  rate: store.get('rate', 0.8),
  voice: store.get('voice', ''),
  read: store.get('read', [])           // finished story ids
};
function save() { store.set('stars', S.stars); store.set('level', S.level); store.set('rate', S.rate); store.set('voice', S.voice); store.set('read', S.read); }

const recorded = {}; // grapheme -> object URL
const idb = {
  db: null,
  open() {
    return new Promise((res, rej) => {
      try {
        const r = indexedDB.open('blendread', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('sounds');
        r.onsuccess = () => { idb.db = r.result; res(r.result); };
        r.onerror = () => rej(r.error);
      } catch (e) { rej(e); }
    });
  },
  tx(mode) { return idb.db.transaction('sounds', mode).objectStore('sounds'); },
  put(k, v) { return new Promise((res, rej) => { const r = idb.tx('readwrite').put(v, k); r.onsuccess = res; r.onerror = rej; }); },
  del(k) { return new Promise((res, rej) => { const r = idb.tx('readwrite').delete(k); r.onsuccess = res; r.onerror = rej; }); },
  all() {
    return new Promise((res, rej) => {
      const out = {}; const r = idb.tx('readonly').openCursor();
      r.onsuccess = () => { const c = r.result; if (c) { out[c.key] = c.value; c.continue(); } else res(out); };
      r.onerror = rej;
    });
  }
};
idb.open().then(idb.all).then(all => { for (const k in all) recorded[k] = URL.createObjectURL(all[k]); }).catch(() => {});

/* ---------- Speech ---------- */
let voices = [];
const voiceListeners = [];
function loadVoices() {
  try { voices = speechSynthesis.getVoices() || []; } catch (e) { voices = []; }
  voiceListeners.forEach(f => { try { f(); } catch (e) {} });
}
if ('speechSynthesis' in window) {
  loadVoices();
  try { speechSynthesis.addEventListener('voiceschanged', loadVoices); } catch (e) { speechSynthesis.onvoiceschanged = loadVoices; }
}
const langOf = v => String(v.lang || '').replace('_', '-').toLowerCase();
const isBritish = v => langOf(v) === 'en-gb';
// Novelty voices on Apple devices that would sound silly for phonics.
const SILLY = /albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|junior|ralph|fred|kathy|grandma|grandpa|eddy|flo|reed|rocko|sandy|shelley/i;
const ACCENT_ORDER = ['en-gb', 'en-ie', 'en-au', 'en-nz', 'en-za', 'en-in', 'en-us'];
function voiceScore(v) {
  const n = v.name || ''; const l = langOf(v);
  if (!/^en/.test(l) || SILLY.test(n)) return -1;
  let s = (ACCENT_ORDER.length - Math.max(0, ACCENT_ORDER.indexOf(l))) * 100;
  if (ACCENT_ORDER.indexOf(l) < 0) s = 50;
  if (/premium|enhanced|natural|neural|online/i.test(n)) s += 30;   // the higher-quality downloads
  if (/kate|serena|martha|stephanie|libby|sonia|hazel|maisie|google uk english female/i.test(n)) s += 20; // clear British voices
  else if (/daniel|arthur|oliver|ryan|thomas|google uk english male|george/i.test(n)) s += 12;
  if (v.localService) s += 2;
  return s;
}
function englishVoices() { return voices.filter(v => voiceScore(v) >= 0).sort((a, b) => voiceScore(b) - voiceScore(a)); }
function pickVoice() {
  if (!voices.length) loadVoices();
  if (S.voice) { const v = voices.find(v => v.name === S.voice); if (v) return v; }
  return englishVoices()[0] || null;
}
// Words a computer voice says oddly on their own: "the" as "thee", "a" as the letter name "ay".
const SAY_AS = { the: 'thuh', a: 'uh' };
const wait = ms => new Promise(r => setTimeout(r, ms));
let run = 0; // bump to cancel any speaking sequence in progress
// Safari (iPad/iPhone) quirks this works around: speech must first start from a tap; speech started
// straight after cancel() is often dropped; utterances can be garbage-collected mid-sentence.
const speech = { ok: 'speechSynthesis' in window, heard: false, misses: 0, lastCancel: 0, keep: [] };
function hush() {
  run++;
  try { if (speechSynthesis.speaking || speechSynthesis.pending) { speechSynthesis.cancel(); speech.lastCancel = Date.now(); } } catch (e) {}
}
function unlockSpeech() {
  if (!speech.ok || speech.unlocked) return; speech.unlocked = true;
  try { speechSynthesis.resume(); const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } catch (e) {}
}
// On a touch screen only the end of a tap counts as a tap for starting sound.
['pointerup', 'touchend', 'click'].forEach(t => document.addEventListener(t, unlockSpeech, { once: true, capture: true }));
document.addEventListener('keydown', unlockSpeech, { once: true, capture: true });
function say(text, rate) {
  return new Promise(res => {
    if (!speech.ok) { noSound(); return res(); }
    const alone = String(text).trim().toLowerCase().replace(/[^a-z']/g, '');
    const spoken = /^[a-z']+$/i.test(String(text).trim().replace(/[.!?,]$/, '')) && SAY_AS[alone] ? SAY_AS[alone] : text;
    const r = rate || S.rate;
    let started = false, done = false, tries = 0;
    const fin = () => { if (!done) { done = true; res(); } };
    const make = () => {
      const u = new SpeechSynthesisUtterance(spoken);
      const v = pickVoice(); u.lang = 'en-GB';
      if (v) { try { u.voice = v; u.lang = v.lang; } catch (e) {} }
      u.rate = r; u.pitch = 1.05; u.volume = 1;
      u.onstart = () => { started = true; speech.heard = true; speech.misses = 0; hideNoSound(); };
      u.onend = fin;
      u.onerror = e => { if (e && /interrupted|canceled/.test(e.error)) { started = true; return fin(); } if (!retry()) fin(); };
      speech.keep.push(u); if (speech.keep.length > 20) speech.keep.shift();
      return u;
    };
    // Speak straight away, inside the tap, because iPad Safari only lets a tap start speech.
    // If a stuck queue or a just-cancelled voice swallows it, clear the queue and try once more.
    const speak = () => { try { speechSynthesis.resume(); speechSynthesis.speak(make()); } catch (e) { fin(); } };
    const retry = () => {
      if (started || done || tries++ >= 1) return false;
      try { if (speechSynthesis.speaking) return false; } catch (e) {} // another line is still talking; wait our turn
      try { speechSynthesis.cancel(); } catch (e) {}
      setTimeout(speak, 60); return true;
    };
    try { if (speechSynthesis.pending && !speechSynthesis.speaking) speechSynthesis.cancel(); } catch (e) {}
    speak();
    setTimeout(() => { if (!started && !done) retry(); }, 700);
    setTimeout(() => {
      if (!started && !done && !speech.heard && ++speech.misses >= 2) noSound();
      if (!started) fin();
    }, 1600);
    setTimeout(fin, 1600 + String(spoken).length * 180 / r); // never wait forever
  });
}
// A friendly helper that appears when speech does not seem to be working.
function noSound() {
  if (document.getElementById('noSound') || store.get('nosoundHidden', false)) return;
  const d = document.createElement('div'); d.id = 'noSound'; d.className = 'nosound'; d.setAttribute('role', 'alert');
  d.innerHTML = `<b>🔇 Can’t hear anything?</b>
    <ul><li>Turn the volume up, and check the iPad or iPhone is not on silent (the bell in Control Centre).</li>
    <li>If you opened this inside the Claude app, open the link in <b>Safari</b> or <b>Chrome</b> instead.</li>
    ${speech.ok ? '' : '<li>This browser cannot speak. Try Safari, Chrome or Edge.</li>'}</ul>
    <div class="row" style="justify-content:flex-start"><button class="big small" id="nsTest">🔊 Test sound</button><button class="big light small" id="nsClose">Close</button></div>`;
  document.body.appendChild(d);
  d.querySelector('#nsTest').onclick = () => { hush(); say('Hello! Can you hear me?'); };
  d.querySelector('#nsClose').onclick = () => { store.set('nosoundHidden', true); d.remove(); };
}
function hideNoSound() { const d = document.getElementById('noSound'); if (d) d.remove(); }
function playUrl(url) {
  return new Promise(res => { const a = new Audio(url); a.onended = res; a.onerror = res; a.play().catch(res); setTimeout(res, 2500); });
}
function playSound(g) { return recorded[g] ? playUrl(recorded[g]) : say(SOUND[g] || g, 0.75); }

// Say each sound, lighting its button, then blend into the whole word.
async function blend(word, btns, gap = 260) {
  const my = ++run; const gs = split(word);
  for (let i = 0; i < gs.length; i++) {
    if (my !== run) return;
    btns && btns[i] && btns[i].classList.add('lit');
    await playSound(gs[i]);
    btns && btns[i] && btns[i].classList.remove('lit');
    await wait(gap);
  }
  if (my !== run) return;
  await say(word);
}
const PRAISE = ['Well done!','Brilliant!','Super blending!','You did it!','Fantastic!','Great reading!','Amazing!'];
const praise = () => say(pick(PRAISE));
