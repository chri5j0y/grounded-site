// =====================================================================
// GROUNDED FIELD GUIDE (TM): the coach voice and the hands-free players for Tending (GWG BLD 842).
// (c) 2026 Grow With Grounded LLC. Proprietary and confidential.
// GGVoice speaks a line in a recorded voice: Ava for workouts and the daily practice, Andrew for the kitchen
// (Chris, October 24, 2026). Clips are locked like every sealed video (BLD 781 SPEC): name = hex of the first 16 bytes
// of HMAC SHA-256(key, voice + '|' + text); file = 12-byte IV + AES-GCM of the mp3, at
// https://audio.growwithgrounded.com/<round>/<folder>/<name>.bin, with the key from the Guide library (FLD.audio).
// A missing clip falls back to the device voice; Voice Off says nothing. Music plays softly under the voice.
// Public Tending (BLD 866): the same call, GGVoice.setKey(GGTendPublic.audio), with {key, round: 'p1', folder: 't'}. That key is
// unsealed on purpose (public clips are open to everyone); clip names and decryption are the same as the sealed rounds.
// =====================================================================
(function(){
'use strict';
const BASE = 'https://audio.growwithgrounded.com/';
let KEY = null, HK = null, AK = null, keyRaw = '';
const cache = new Map();
let el = null, cur = null, musicEl = null, cntEl = null;
// BLD 991 Sound and Music: shared/gg-sound.js gives one AudioContext for the voice's counts, the music, and the cues, and a
// bus that dips the music under Ava's lines (4 dB, 3 under her counts). Workout music plays as a playlist of the calm set
// (shared/tend/health.js musicFor), crossfading over 4 seconds, through a Web Audio gain (phones ignore an audio volume).
// BLD 1020: a root address, so this file works from any folder (it lives in shared/tend/).
const SND_JS = '/shared/gg-sound.js?v=c291';
let sndP = null;
function needSnd(){ if (window.GGSound) return Promise.resolve(window.GGSound); if (sndP) return sndP; sndP = new Promise(ok => { const s = document.createElement('script'); s.src = SND_JS; s.onload = () => ok(window.GGSound || null); s.onerror = () => { sndP = null; ok(null); }; document.head.appendChild(s); }); return sndP; }
const G = () => window.GGSound || null;
// BLD 1018 (Chris, November 17, 2026: "Beeps at start sounds bad.... sounds like a racing video game... at most have a nice soft
// bell", then "I like variety just needs to match grounded"): the recorded countdown, the last-seconds ticks, the round bell, and
// the finish cue are retired. Only the meditation bowl and the three soft chimes load; the move and Break sounds are made below.
const CUE_FILES = ['bell-1.mp3', 'bell-3.mp3'];
// BLD 1018: a small family of gentle, warm sounds made in the browser, in the spirit of the breath ring's bell (a sine with soft
// partials through a lowpass, a gentle start, a long fade, a quiet level). f: the note; p: [partial, level]; a: the attack; d:
// the fade; g: the level; lp: the lowpass; w: a second voice a few hertz away, for a singing bowl's slow shimmer.
const SOFT = {
  bell: {f: 523.25, p: [[1, 1], [2.003, .22], [3.01, .06]], a: .03, d: 2.2, g: .07, lp: 2400},
  kalimba: {f: 659.25, p: [[1, 1], [3.95, .07]], a: .012, d: 1.5, g: .06, lp: 2200},
  wood: {f: 392, p: [[1, 1], [2.76, .1], [5.4, .02]], a: .012, d: 1.1, g: .07, lp: 1800},
  low: {f: 440, p: [[1, 1], [2.003, .18], [3.01, .04]], a: .035, d: 2.4, g: .06, lp: 2000},
  bowl: {f: 220, p: [[1, 1], [2.71, .16], [5.15, .04]], a: .15, d: 4.5, g: .075, lp: 1500, w: 1.3}
};
// A move or a Break beginning rotates through the bell, kalimba, wooden chime, and lower bell; a new part of the workout (the
// Warm-up to the main moves, a new round, the Cooldown) is the singing bowl; a timer's end is the bell.
const SOFT_TURN = ['bell', 'kalimba', 'wood', 'low'];
let softI = 0, softAt = 0;
// BLD 1205: the calm set sits about 3.4 dB lower than before (0.14), well under the voice.
const MU_LEVEL = 0.095, MU_X = 4;
const PL = {key: '', list: [], i: 0, k: 0, E: [], on: false, played: new Set(), x: false};
function plEl(){
  const a = new Audio(); a.crossOrigin = 'anonymous'; a.preload = 'auto'; const e = {a, g: null};
  const S = G(), c = S && S.ctx();
  if (c){ try { const n = c.createMediaElementSource(a); e.g = c.createGain(); e.g.gain.value = 0; n.connect(e.g); e.g.connect(S.bus()); } catch(x){ e.g = null; } }
  if (!e.g) a.volume = 0;
  a.addEventListener('timeupdate', () => plTime(e));
  a.addEventListener('ended', () => { if (PL.E[PL.k] === e && PL.on && !PL.x) plNext(); });
  return e;
}
function plLevel(e, to, sec){
  if (e.g){ const c = e.g.context, t = c.currentTime; try { e.g.gain.cancelScheduledValues(t); e.g.gain.setValueAtTime(e.g.gain.value, t); e.g.gain.linearRampToValueAtTime(to, t + Math.max(0.01, sec)); } catch(x){ e.g.gain.value = to; } return; }
  const a = e.a, from = a.volume, t0 = Date.now(); clearInterval(e.fi); e.fi = setInterval(() => { const k = Math.min(1, (Date.now() - t0) / (sec * 1000 || 1)); try { a.volume = from + (to - from) * k; } catch(x){} if (k >= 1) clearInterval(e.fi); }, 60);
}
function plStart(e, src, sec){ e.a.src = src; PL.played.add(src); const p = e.a.play(); if (p) p.catch(() => {}); plLevel(e, MU_LEVEL, sec); }
function plTime(e){ if (PL.E[PL.k] !== e || !PL.on || PL.x) return; const a = e.a; if (isFinite(a.duration) && a.duration > MU_X * 3 && a.duration - a.currentTime <= MU_X) plNext(); }
function plNext(){
  if (!PL.list.length) return; PL.x = true;
  const old = PL.E[PL.k]; PL.k = 1 - PL.k; PL.i = (PL.i + 1) % PL.list.length;
  if (!PL.E[PL.k]) PL.E[PL.k] = plEl();
  plStart(PL.E[PL.k], PL.list[PL.i], MU_X);
  if (old){ plLevel(old, 0, MU_X); setTimeout(() => { try { if (PL.E[PL.k] !== old) old.a.pause(); } catch(x){} PL.x = false; }, MU_X * 1000 + 200); } else PL.x = false;
}
function plPlay(list, start){
  const key = list.join('|');
  if (PL.on && PL.key === key){ const e = PL.E[PL.k]; if (e){ const p = e.a.play(); if (p) p.catch(() => {}); plLevel(e, MU_LEVEL, 1); } return; }
  // BLD 1052: a new playlist while one plays (a workout reaching its cooldown) crossfades over MU_X seconds.
  const was = PL.on && PL.E[PL.k];
  if (was && !PL.x){ PL.key = key; PL.list = list.slice(); PL.i = Math.max(0, +start || 0) % list.length; PL.x = true; PL.k = 1 - PL.k;
    if (!PL.E[PL.k]) PL.E[PL.k] = plEl();
    plStart(PL.E[PL.k], PL.list[PL.i], MU_X); plLevel(was, 0, MU_X);
    setTimeout(() => { try { if (PL.E[PL.k] !== was) was.a.pause(); } catch(x){} PL.x = false; }, MU_X * 1000 + 200); return; }
  plStop(0.4); PL.key = key; PL.list = list.slice(); PL.i = Math.max(0, +start || 0) % list.length; PL.on = true; PL.x = false;
  if (!PL.E[PL.k]) PL.E[PL.k] = plEl();
  plStart(PL.E[PL.k], PL.list[PL.i], 2);
}
function plStop(sec){ PL.on = false; PL.key = ''; PL.E.forEach(e => { if (!e) return; plLevel(e, 0, sec || 0.6); setTimeout(() => { if (!PL.on || PL.E[PL.k] !== e) try { e.a.pause(); } catch(x){} }, (sec || 0.6) * 1000 + 100); }); }
function plPause(){ PL.E.forEach(e => { try { e && e.a.pause(); } catch(x){} }); }
function plResume(){ if (!PL.on) return; const e = PL.E[PL.k]; if (e){ const p = e.a.play(); if (p) p.catch(() => {}); } }
const pref = (k, d) => { try { const v = localStorage.getItem('gg-health-' + k); return v == null ? d : v === '1'; } catch(e){ return d; } };
const setPref = (k, v) => { try { localStorage.setItem('gg-health-' + k, v ? '1' : '0'); } catch(e){} };
async function keys(){
  if (!KEY || !KEY.key || !(window.crypto && crypto.subtle)) return false;
  if (keyRaw === KEY.key && HK && AK) return true;
  const raw = Uint8Array.from(atob(KEY.key), c => c.charCodeAt(0));
  HK = await crypto.subtle.importKey('raw', raw, {name: 'HMAC', hash: 'SHA-256'}, false, ['sign']);
  AK = await crypto.subtle.importKey('raw', raw, {name: 'AES-GCM'}, false, ['decrypt']);
  keyRaw = KEY.key; return true;
}
async function nameOf(voice, text){
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', HK, new TextEncoder().encode(voice + '|' + text)));
  return Array.from(sig.slice(0, 16)).map(b => b.toString(16).padStart(2, '0')).join('');
}
function fetchClip(voice, text, ms){
  const k = voice + '|' + text; if (cache.has(k)) return cache.get(k);
  const p = (async () => {
    if (!(await keys())) return null;
    const n = await nameOf(voice, text), ctl = new AbortController(), t = setTimeout(() => ctl.abort(), ms || 8000);
    try {
      const r = await fetch(BASE + (KEY.round || 's1') + '/' + (KEY.folder || 'g') + '/' + n + '.bin', {signal: ctl.signal});
      if (!r.ok) return null;
      const b = new Uint8Array(await r.arrayBuffer());
      const mp3 = await crypto.subtle.decrypt({name: 'AES-GCM', iv: b.slice(0, 12)}, AK, b.slice(12));
      return URL.createObjectURL(new Blob([mp3], {type: 'audio/mpeg'}));
    } catch(e){ return null; } finally { clearTimeout(t); }
  })();
  // BLD 879: a clip that failed to arrive (a slow first connection) is forgotten, so the next try fetches it again.
  p.then(u => { if (!u && cache.get(k) === p) cache.delete(k); });
  cache.set(k, p); if (cache.size > 300){ const f = cache.keys().next().value; cache.delete(f); }
  return p;
}
// BLD 898: decoded short lines for words on the beat, with the silence before the voice measured once.
// BLD 1057 (Chris, November 24, 2026, his Member workout: "why not count on band face pull?", "pallof press ... also not
// counting?"): every line the player measures is decoded into BUF, and a line that failed to load (a slow moment on the
// phone's connection) used to push out the oldest entry once BUF held 80, and the oldest were Ava's counts, primed first. A
// count pushed out was fetched again only as its set began, and a count still on its way at its beat is left out, so later
// in a workout a whole set could go by with few or no counts. The counts (every line given to prime) are now pinned: they
// stay decoded for the whole workout and are never pushed out.
const BUF = new Map(), SCH = [], PIN = new Set();
function decoded(voice, text){
  const k = voice + '|' + text; if (BUF.has(k)) return BUF.get(k);
  const e = {done: false, v: null}; BUF.set(k, e);
  (async () => {
    try {
      const c = V._c, url = await fetchClip(voice, text); if (!url || !c || !c.decodeAudioData) return;
      const ab = await (await fetch(url)).arrayBuffer(), buf = await new Promise((ok, no) => { const p = c.decodeAudioData(ab, ok, no); if (p && p.then) p.then(ok, no); });
      const d = buf.getChannelData(0), n = d.length; let i = 0; while (i < n && Math.abs(d[i]) < 0.01) i++;
      e.v = {buf, lead: Math.max(0, i / buf.sampleRate - 0.01)}; e.u = url;
    } catch(x){} finally { e.done = true; if (!e.v){ BUF.delete(k); if (BUF.size > 80) for (const o of BUF.keys()) if (!PIN.has(o)){ BUF.delete(o); break; } } }
  })();
  return e;
}
// BLD 1164 (Chris, December 8, 2026, mid Member workout on his phone: "the voice counts reps is not working. I've tried to
// turn it off and on. I've tried to restart the workout. It just won't go. See, it's just quiet."): when another app, a call,
// Siri, an alarm, or Bluetooth takes the phone's sound, the AudioContext sits 'interrupted' or 'suspended' (the counts go
// quiet) and an iPhone can hold Ava's next line forever (play() neither starts nor fails). The player never heard about it, so
// the workout ran on in silence. Now a line whose sound has not begun HANG ms after play(), and the context leaving 'running'
// during a workout, both pause the player with its Tap Resume note (V.onlost), and the tap brings the sound back.
const HANG = 2500;
function ctxDown(c){ return !!(c && (c.state === 'interrupted' || c.state === 'suspended')); }
function watchCtx(c){
  if (!c || c.__gg1164 || !c.addEventListener) return; c.__gg1164 = true;
  c.addEventListener('statechange', () => { if (!ctxDown(c) || V._held || !V.onlost) return; try { V.onlost(); } catch(e){} });
}
// onstart runs when the device voice really starts the line (a breath circle starts with it, November 12, 2026). The
// device voice is cancelled only while it is speaking: on an iPhone, cancelling an idle one can take the sound away.
function device(text, onstart){
  return new Promise(res => {
    try { if (!window.speechSynthesis){ if (onstart) onstart(); res(); return; }
      const u = new SpeechSynthesisUtterance(text); let over = false;
      const me = {dev: true, stop(){ try { const s = speechSynthesis; if (s.speaking || s.pending) s.cancel(); } catch(e){} end(); }};
      const end = () => { if (over) return; over = true; if (cur === me) cur = null; res(); };
      u.rate = 1; u.onstart = () => { if (onstart) try { onstart(); } catch(e){} }; u.onend = u.onerror = end; cur = me; speechSynthesis.speak(u); setTimeout(end, 1500 + text.length * 90); }
    catch(e){ res(); }
  });
}
// A tenth of a second of silence (a tiny WAV), played on the first tap so phones allow the voice afterward.
let SIL = ''; function silent(){ if (SIL) return SIL; const n = 2400, b = new ArrayBuffer(44 + n * 2), d = new DataView(b), w = (o, t) => { for (let i = 0; i < t.length; i++) d.setUint8(o + i, t.charCodeAt(i)); };
  w(0, 'RIFF'); d.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, 24000, true); d.setUint32(28, 48000, true); d.setUint16(32, 2, true); d.setUint16(34, 16, true); w(36, 'data'); d.setUint32(40, n * 2, true);
  return SIL = URL.createObjectURL(new Blob([b], {type: 'audio/wav'})); }
const V = window.GGVoice = {
  setKey(k){ KEY = k && typeof k.key === 'string' && k.key ? k : null; },
  on: () => pref('voice', true), setOn(v){ setPref('voice', v); if (!v) V.stop(); },
  musicOn: () => pref('music', true), setMusic(v){ setPref('music', v); if (!v) V.music(null); },
  chimeOn: () => pref('chime', true), setChime(v){ setPref('chime', v); },
  nameOf: async (voice, text) => (await keys()) ? nameOf(voice, text) : null,
  unlock(){ V._held = false; if (!el){ el = new Audio(); el.preload = 'auto'; } try { el.src = silent(); const p = el.play(); if (p) p.catch(() => {}); } catch(e){} try { const A = window.AudioContext || window.webkitAudioContext; V._c = V._c || (G() && G().ctx()) || new A(); watchCtx(V._c); V._c.resume && V._c.resume(); } catch(e){}
    // BLD 1164: a silent, empty line for the device voice inside this tap, so an iPhone lets the device voice speak later
    // (the fallback when a clip is missing). Once only, and only when it is idle; an idle one is never cancelled.
    try { const s = window.speechSynthesis; if (s && !V._sp && !s.speaking && !s.pending){ V._sp = true; const u = new SpeechSynthesisUtterance(' '); u.volume = 0; s.speak(u); } } catch(e){}
    needSnd().then(S => { if (!S) return; S.unlock(); CUE_FILES.forEach(f => S.load(f).catch(() => {})); }); },
  prefetch(voice, text){ if (V.on() && text) fetchClip(voice, text); },
  stop(){ if (SCH.length){ SCH.forEach(x => { try { x.stop(); } catch(e){} }); SCH.length = 0; } if (cur){ const c = cur; cur = null; c.stop(); } },
  // Pause and Resume (and a pause the phone made): _held tells a line's pause apart from one the player asked for.
  pause(){ V._held = true; if (SCH.length){ SCH.forEach(x => { try { x.stop(); } catch(e){} }); SCH.length = 0; } plPause(); if (G()) G().duck(false); try { el && el.pause(); cntEl && cntEl.pause(); musicEl && musicEl.pause(); const s = window.speechSynthesis; if (s && s.speaking) s.pause(); } catch(e){} },
  // BLD 1018 (Chris's iPad froze after a long pause near the end of a workout): a long pause can lose the line's sound for
  // good (the page hidden, the screen asleep, the browser letting the audio go). A line held by the pause had no guard, so
  // a play that never started again held the workout forever. Now Resume re-arms the line's guard (what is left of the line
  // plus a few seconds), and a play the browser refuses for any reason other than needing a tap ends the line, so the
  // workout always moves on.
  resume(){ V._held = false; try { if (cur && cur.clip && cur.rearm) cur.rearm(); if (el && el.src && !el.ended && (el.currentTime > 0 || (cur && cur.clip))){ el.play().catch(e => { if (e && e.name === 'NotAllowedError' && cur && cur.clip && V.onlost){ try { V.onlost(); } catch(x){} } else if (cur && cur.clip) cur.stop(); }); if (cur && cur.watch) cur.watch(); } if (V._c && V._c.state !== 'running' && V._c.resume) V._c.resume(); musicEl && V.musicOn() && musicEl.play().catch(() => {}); V.musicOn() && plResume(); const s = window.speechSynthesis; if (s && s.paused) s.resume(); } catch(e){} },
  // Speak one line; resolves when it ends (or right away with Voice Off). o.onstart runs when the line's sound really starts
  // (the recording plays, or the device voice begins), so the breath circle can start with the voice (November 12, 2026).
  // Sound and pictures keep one clock: when the phone stops the sound mid line (an outside pause, or a refused play), the line
  // waits, V.onlost tells the player to pause, and resume() plays the same line on from where it stopped.
  async say(voice, text, o){
    const onstart = o && o.onstart;
    if (!text || !V.on()) return;
    V.stop();
    let url = await fetchClip(voice, text);
    if (!url && V.on()) url = await fetchClip(voice, text, 15000); // BLD 879: one more try, with more time, before the device voice
    if (!V.on()) return;
    if (!url) return device(text, onstart);
    if (!el){ el = new Audio(); }
    let me = null;
    if (G()) G().duck(true, -4);
    await new Promise(res => {
      let done = false, began = false, g = 0, hang = 0;
      const fin = () => { if (done) return; done = true; clearTimeout(g); clearTimeout(hang); el.onplaying = el.onpause = el.onloadedmetadata = null; res(); };
      const arm = ms => { clearTimeout(g); g = setTimeout(fin, ms); };
      const lost = () => { if (done) return; clearTimeout(g); clearTimeout(hang); if (V._held) return; me.lost = true; let held = false; try { held = !!(V.onlost && V.onlost()); } catch(e){} if (!held) fin(); };
      me = cur = {clip: true, lost: false, stop(){ el.onpause = null; try { el.pause(); } catch(e){} fin(); },
        // BLD 1164: a play that has not sounded HANG ms after it was asked for is a line the phone is holding: lost.
        watch(){ clearTimeout(hang); me.on = false; hang = setTimeout(() => { if (!done && !me.on && !V._held && !el.ended) lost(); }, HANG); },
        rearm(){ const left = isFinite(el.duration) && el.duration > 0 ? Math.max(0, el.duration - el.currentTime) * 1000 / (el.playbackRate || 1) : 6000; arm(left + 4000); }};
      el.onended = fin; el.onerror = fin; el.src = url;
      arm(30000);
      el.onplaying = () => { me.lost = false; me.on = true; clearTimeout(hang); if (!began){ began = true; if (onstart) try { onstart(); } catch(e){} }
        if (isFinite(el.duration) && el.duration > 0) arm(Math.max(0, el.duration - el.currentTime) * 1000 / (el.playbackRate || 1) + 3000); };
      // A pause the player did not ask for (the end of the line also fires one) holds the line and its guard.
      el.onpause = () => { if (done || el.ended || (isFinite(el.duration) && el.currentTime >= el.duration - 0.1)) return; lost(); };
      // BLD 1164: a refused play while the phone has the sound (the context 'interrupted') is lost too, never a quiet skip.
      const p = el.play(); me.watch(); if (p) p.catch(e => { if (done) return; if (e && (e.name === 'NotAllowedError' || (e.name === 'AbortError' && !el.ended) || (V._c && V._c.state === 'interrupted'))) return lost(); fin(); });
      el.onloadedmetadata = () => { if (!began) arm((el.duration || 20) * 1000 + 3000); };
    });
    if (cur === me) cur = null;
    if (G()) G().duck(false);
  },
  // BLD 898: words on the beat. prime() downloads and decodes short lines (the counts) ahead of time and measures the
  // silence each recording carries before the voice (about 0.08 to 0.14 seconds). at(voice, text, when) then starts the
  // line so its first word sounds at `when` (a Date.now() time): Web Audio starts it at that instant, past its lead in.
  // A line still on its way is left out (a late count would pull the rep off the beat); a line with no recording is
  // spoken by the device voice at the beat. Returns how it went: 'clip', 'device', 'drop', or 'off' ('el' since BLD 1164).
  prime(voice, texts){ if (!V.on()) return; (texts || []).forEach(t => { if (t){ PIN.add(voice + '|' + t); decoded(voice, t); } }); },
  // BLD 931 (Chris's workout notes, November 6, 2026: the Break counts down, then instructions play before the clock): how long
  // a line plays, in seconds (its decoded recording, start to end), so the player can start the next move's instructions that
  // many seconds before a Break ends. Resolves null when the line has no recording or the voice is off.
  len(voice, text){
    if (!text || !V.on()) return Promise.resolve(null);
    const e = decoded(voice, text), t0 = Date.now();
    return new Promise(res => { const look = () => { if (e.done || Date.now() - t0 > 6000) return res(e.v ? e.v.buf.duration : null); setTimeout(look, 40); }; look(); });
  },
  at(voice, text, when){
    if (!text || !V.on()) return 'off';
    const k = voice + '|' + text, b = BUF.get(k), self = this && this.say ? this : V, wait = Math.max(0, (+when || Date.now()) - Date.now());
    const c = V._c, ok = b && b.v && c && c.state === 'running' && c.createBufferSource;
    if (ok){
      try { const s = c.createBufferSource(); s.buffer = b.v.buf; s.connect(c.destination); const at = c.currentTime + wait / 1000;
        if (SCH.length){ SCH.forEach(x => { try { x.stop(at); } catch(e){} }); SCH.length = 0; }
        s.start(at, b.v.lead); SCH.push(s); if (G()) setTimeout(() => G() && G().duckFor(Math.max(0.3, b.v.buf.duration - b.v.lead), -3), wait); if (V.trace) V.trace.push({text, when: +when, how: 'clip', lead: b.v.lead}); return 'clip'; } catch(e){}
    }
    // BLD 1164: a decoded count while the context is not running asks it to come back and plays this one count through its
    // own short lived audio element, so Ava's line on el keeps going (never V.stop()).
    if (b && b.v && b.u && c && c.state !== 'running'){
      try { if (c.resume){ const r = c.resume(); if (r && r.catch) r.catch(() => {}); } } catch(e){}
      setTimeout(() => { if (!V.on() || V._held) return; try { if (cntEl) cntEl.pause(); cntEl = new Audio(b.u); const q = cntEl.play(); if (q && q.catch) q.catch(() => {}); } catch(e){} }, Math.max(0, wait - b.v.lead * 1000));
      if (V.trace) V.trace.push({text, when: +when, how: 'el'}); return 'el';
    }
    if (b && !b.done && V._c){ decoded(voice, text); if (V.trace) V.trace.push({text, when: +when, how: 'drop'}); return 'drop'; }
    setTimeout(() => { if (V.on()) self.say(voice, text); }, wait);
    if (V.trace) V.trace.push({text, when: +when, how: 'device'}); return 'device';
  },
  // Soft music under the voice; null stops it.
  // BLD 991: an array is a playlist (its group's tracks, from list[start]), crossfading over 4 seconds.
  music(src, start){
    try {
      if (!src || !V.musicOn()){ if (musicEl){ musicEl.pause(); musicEl = null; } plStop(0.6); return; }
      if (Array.isArray(src)){ if (musicEl){ musicEl.pause(); musicEl = null; } if (!src.length) return; needSnd().then(() => { if (V.musicOn()) plPlay(src, start); }); return; }
      plStop(0.4);
      if (musicEl && musicEl.dataset.src === src){ musicEl.play().catch(() => {}); return; }
      if (musicEl) musicEl.pause();
      musicEl = new Audio(src); musicEl.dataset.src = src; musicEl.loop = true; musicEl.volume = MU_LEVEL; musicEl.play().catch(() => {});
    } catch(e){}
  },
  // BLD 991: the tracks this session played (their credits show on the finish screen).
  musicPlayed(){ return Array.from(PL.played); },
  musicReset(){ PL.played = new Set(); },
  busy: () => !!cur,
  // BLD 991 cues (made in code by Grow With Grounded): a Promise that resolves after `wait` seconds (or the cue's length).
  // It never holds a session: a cue that cannot load in time is skipped.
  cue(file, o){ o = o || {}; const wait = Math.max(0, o.wait != null ? +o.wait : 1.5);
    return new Promise(r => { let done = false; const fin = h => { if (!done){ done = true; r(h); } };
      setTimeout(() => fin(null), (wait + 2) * 1000);
      needSnd().then(S => S ? S.cue(file, {gain: o.gain == null ? 0.7 : o.gain}) : null).then(h => setTimeout(() => fin(h), wait * 1000), () => fin(null)); }); },
  // BLD 1018: one soft sound (kind: 'move' or 'break' rotates through the family, 'part' the singing bowl, 'done' the bell).
  // Bell Off keeps it quiet; never two within 3 seconds. Uses the one shared AudioContext (BLD 991). Returns true when it sounds.
  soft(kind){
    if (!V.chimeOn()) return false;
    try {
      const c = (G() && G().ctx()) || V._c; if (!c || c.state !== 'running') return false;
      const now = c.currentTime; if (now - softAt < 3) return false; softAt = now;
      const name = kind === 'part' ? 'bowl' : kind === 'done' ? 'bell' : SOFT_TURN[softI++ % SOFT_TURN.length], S = SOFT[name];
      const t = now + .02, g = c.createGain(), lp = c.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = S.lp; g.connect(lp); lp.connect(c.destination);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(S.g, t + S.a); g.gain.exponentialRampToValueAtTime(.0001, t + S.d);
      (S.w ? [0, S.w] : [0]).forEach(dw => S.p.forEach(pt => { const o = c.createOscillator(), og = c.createGain(); o.type = 'sine'; o.frequency.value = S.f * pt[0] + dw; og.gain.value = pt[1] / (S.w ? 2 : 1);
        o.connect(og); og.connect(g); o.start(t); o.stop(t + S.d + .1); }));
      V.softLog = (V.softLog || []).concat([name]).slice(-50);
      return true;
    } catch(e){ return false; }
  }
};
// BLD 991: the sound engine loads with the coach, so the first tap finds one shared AudioContext.
needSnd();
})();
