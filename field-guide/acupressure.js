/* =====================================================================
   ACUPRESSURE FOR HOME AND FAMILY (field-guide/acupressure.js), GWG BLD 1235.
   (c) 2027 Grow With Grounded LLC.
   A Founder tab course for every Founder device: eight lessons and nine Quick Routines (played by shared/gg-learn.js
   in Ava's recorded voice), a Body Map drawn here in SVG (front and back; tap a meridian or a point), Safety, Go Deeper,
   and an appendix for later. Every word lives in the sealed Founder library (FDR.acupressure, the BLD 1235 Founder
   library update), so nothing shows until that update is sealed on the device.
   Ava's clips are locked like every sealed video: name = hex of the first 16 bytes of HMAC SHA-256(FDR.audio.key,
   'ava|' + sentence), file <round>/<folder>/<name>.bin = 12-byte IV + AES-GCM of the mp3 (the BLD 781 format), fetched
   and unlocked here and handed to the player through cfg.clip.
   Hooks in field-guide/index.html: GGAcu.init, GGAcu.card, GGAcu.view, GGAcu.tracks, GGAcu.clip, GGAcu.isAcu, and the
   acu- actions. No dashes in any words here.
   ===================================================================== */
(function () {
  'use strict';
  if (window.GGAcu) return;
  var C = {}, S = { pg: 'home', view: 'front', sel: null };
  var esc = function (x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function A() { var F = C.fdr && C.fdr(); return F && F.acupressure && Array.isArray(F.acupressure.tracks) ? F.acupressure : null; }
  function on() { return !!(C.tier && C.tier() === 'founder' && A()); }
  function tracks() { return on() ? A().tracks.filter(function (t) { return t && Array.isArray(t.lessons) && t.lessons.length; }) : []; }
  function isAcu(t) { return !!(t && t.acu); }
  function done() { return (C.done && C.done()) || {}; }
  function pts() { return (A() && A().points) || []; }
  function mers() { return (A() && A().meridians) || []; }
  function pt(id) { return pts().filter(function (p) { return p.id === id; })[0] || null; }
  function mer(id) { return mers().filter(function (m) { return m.id === id; })[0] || null; }
  function lessonById(id) { var f = null; tracks().forEach(function (t) { t.lessons.forEach(function (l) { if (l.id === id) f = l; }); }); return f; }
  function ext(x) { return '<a href="' + esc(x.href) + '" target="_blank" rel="noopener">' + esc(x.label) + '</a>' + (x.note ? '<br><small class="muted">' + esc(x.note) + '</small>' : ''); }

  /* ---------------- locked clips (Ava) ---------------- */
  var KS = {}, CL = {};
  function keys(k) {
    if (!KS[k.key]) KS[k.key] = Promise.resolve().then(function () {
      var raw = Uint8Array.from(atob(k.key), function (c) { return c.charCodeAt(0); });
      if (raw.length !== 32) throw new Error('key');
      return Promise.all([crypto.subtle.importKey('raw', raw, { name: 'AES-GCM' }, false, ['decrypt']), crypto.subtle.importKey('raw', raw, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])]);
    });
    return KS[k.key];
  }
  function clip(voice, text) {
    var F = C.fdr && C.fdr(), k = F && F.audio;
    if (!k || typeof k.key !== 'string' || !/^[a-z0-9]+$/i.test(String(k.round || '')) || !/^[a-z0-9]+$/i.test(String(k.folder || '')) || !(window.crypto && crypto.subtle && window.fetch)) return Promise.reject(new Error('no key'));
    var id = voice + '|' + text;
    if (!CL[id]) CL[id] = keys(k).then(function (ks) { return crypto.subtle.sign('HMAC', ks[1], new TextEncoder().encode(id)).then(function (sig) {
      var n = Array.prototype.map.call(new Uint8Array(sig).slice(0, 16), function (b) { return (b < 16 ? '0' : '') + b.toString(16); }).join('');
      return fetch('https://audio.growwithgrounded.com/' + k.round + '/' + k.folder + '/' + n + '.bin');
    }).then(function (r) { if (!r.ok) throw new Error('clip ' + r.status); return r.arrayBuffer(); })
      .then(function (buf) { if (buf.byteLength < 29) throw new Error('clip'); return crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12) }, ks[0], buf.slice(12)); })
      .then(function (mp3) { return URL.createObjectURL(new Blob([mp3], { type: 'audio/mpeg' })); }); });
    CL[id].catch(function () { delete CL[id]; });
    return CL[id];
  }

  /* ---------------- the body map (drawn here; approximate, for illustration) ---------------- */
  // Each view is 300 by 400. Paths and points are for the person's left side and are mirrored (x to 300 minus x)
  // unless mid is true. The outline is the viewer's right half, mirrored for the left.
  var HALF = [[160, 46], [161, 64], [190, 72], [203, 80], [210, 110], [222, 150], [233, 190], [238, 202], [243, 225], [240, 242], [230, 241], [226, 222], [224, 204], [212, 176], [204, 150], [194, 112], [186, 98], [184, 130], [178, 165], [188, 200], [186, 240], [176, 288], [177, 320], [170, 378], [174, 396], [166, 400], [154, 398], [156, 378], [158, 330], [157, 290], [156, 240], [150, 212]];
  function outline() {
    var r = HALF.map(function (p) { return p[0] + ',' + p[1]; }), l = HALF.slice().reverse().map(function (p) { return (300 - p[0]) + ',' + p[1]; });
    return '<ellipse class="acu-body" cx="150" cy="24" rx="17" ry="23"/><polygon class="acu-body" points="' + r.concat(l).join(' ') + '"/>';
  }
  function mirror(path) { return path.map(function (p) { return [300 - p[0], p[1]]; }); }
  function d(path) { return 'M' + path.map(function (p) { return p[0] + ' ' + p[1]; }).join(' L'); }
  function svg() {
    var v = S.view, out = '<svg class="acu-svg" viewBox="-12 -14 324 428" role="img" aria-label="Body map, ' + (v === 'front' ? 'front' : 'back') + ' view">' + outline();
    if (v === 'back') out += '<text class="acu-lab" x="150" y="-4" text-anchor="middle">Back</text>'; else out += '<text class="acu-lab" x="150" y="-4" text-anchor="middle">Front</text>';
    mers().filter(function (m) { return m.view === v; }).forEach(function (m) {
      var cls = m.yy === 'Yin' ? 'acu-yin' : m.yy === 'Yang' ? 'acu-yang' : 'acu-mid', on = S.sel === 'm:' + m.id ? ' acu-on' : '';
      var paths = [m.path].concat(m.extra || []), all = m.mid ? paths : paths.concat(paths.map(mirror));
      out += '<g data-act="acu-mer" data-v="' + esc(m.id) + '" class="acu-mer ' + cls + on + '"><title>' + esc(m.name) + '</title>' + all.map(function (p) { return '<path class="acu-hitl" d="' + d(p) + '"/><path class="acu-line" d="' + d(p) + '"/>'; }).join('') + '</g>';
    });
    pts().filter(function (p) { return p.view === v; }).forEach(function (p) {
      var xy = p.mid ? [p.xy] : [p.xy, [300 - p.xy[0], p.xy[1]]], on = S.sel === 'p:' + p.id ? ' acu-on' : '';
      out += '<g data-act="acu-pt" data-v="' + esc(p.id) + '" class="acu-pt' + (p.preg ? ' acu-preg' : '') + on + '"><title>' + esc(p.id + ', ' + p.name) + '</title>' + xy.map(function (q) {
        return '<circle class="acu-hit" cx="' + q[0] + '" cy="' + q[1] + '" r="11"/>' + (p.preg ? '<circle class="acu-ring" cx="' + q[0] + '" cy="' + q[1] + '" r="7.5"/>' : '') + '<circle class="acu-dot" cx="' + q[0] + '" cy="' + q[1] + '" r="4.6"/>';
      }).join('') + '</g>';
    });
    return out + '</svg>';
  }
  function lessonBtns(ids) {
    return (ids || []).map(function (id) { var l = lessonById(id); return l ? '<button class="btn btn-line btn-sm" data-act="ln-open" data-v="' + esc(l.id) + '">Lesson ' + esc(String(l.n)) + ': ' + esc(l.title) + '</button>' : ''; }).join('');
  }
  function detail() {
    var s = S.sel || '';
    if (s.indexOf('p:') === 0) {
      var p = pt(s.slice(2)); if (!p) return '';
      var m = mer(p.ch);
      return '<div class="card acu-det" aria-live="polite"><div class="eyebrow">' + esc(m ? m.name + (m.yy === 'Center line' ? '' : ' meridian') : '') + '</div><h3>' + esc(p.id === 'Yintang' ? 'Yintang' : p.id) + ', ' + esc(p.name) + '</h3>'
        + (p.preg ? '<p class="acu-pregnote"><b>Pregnancy:</b> ' + esc('Skip this point during pregnancy; ask your midwife or doctor.') + '</p>' : '')
        + '<h4>Where</h4><ol class="acu-ol">' + (p.where || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>'
        + '<h4>Find it by touch</h4><p>' + esc(p.touch) + '</p>'
        + '<h4>Traditional uses</h4><p>' + esc(p.uses) + '</p>'
        + '<h4>What the research says</h4><p><span class="acu-lvl">' + esc(p.level) + '</span> ' + esc(p.research) + '</p>'
        + (p.caution ? '<h4>Cautions</h4><p>' + esc(p.caution) + '</p>' : '')
        + '<div class="row" style="margin-top:12px;flex-wrap:wrap;gap:8px">' + (m ? '<button class="btn btn-line btn-sm" data-act="acu-mer" data-v="' + esc(m.id) + '">See the ' + esc(m.name) + (m.yy === 'Center line' ? '' : ' Meridian') + '</button>' : '') + lessonBtns(p.lessons) + '</div></div>';
    }
    if (s.indexOf('m:') === 0) {
      var M = mer(s.slice(2)); if (!M) return '';
      var pr = mer(M.pair), here = pts().filter(function (p) { return p.ch === M.id; });
      return '<div class="card acu-det" aria-live="polite"><div class="eyebrow">' + esc(M.yy === 'Center line' ? 'Center line' : M.yy + ' meridian') + '</div><h3>' + esc(M.name) + ' (' + esc(M.id) + ')</h3>'
        + '<h4>Where it runs</h4><p>' + esc(M.runs) + '</p>'
        + (pr ? '<h4>' + (M.yy === 'Center line' ? 'Its partner line' : 'Its partner') + '</h4><p><button class="linkbtn" data-act="acu-mer" data-v="' + esc(pr.id) + '">' + esc(pr.name) + '</button></p>' : '')
        + '<h4>Points on it in this course</h4>' + (here.length ? '<div class="acu-chips">' + here.map(chip).join('') + '</div>' : '<p class="muted">The course uses points on other meridians; this one is here for the map.</p>')
        + '<p class="muted" style="font-size:14px;margin-top:10px">The meridians are a traditional map, thousands of years old, that practitioners use to choose points.</p></div>';
    }
    var lv = (A() && A().levels) || [];
    return '<div class="card acu-det"><h3>Tap a point or a meridian</h3><p class="muted">Dots are points; lines are meridians (blue yin, orange yang, gold the center lines). A ring around a dot means skip that point during pregnancy. Each side of the body has the same map.</p>'
      + '<h4>How the research is rated here</h4>' + lv.map(function (x) { return '<p><span class="acu-lvl">' + esc(x[0]) + '</span> ' + esc(x[1]) + '</p>'; }).join('') + '</div>';
  }
  function chip(p) { return '<button class="acu-chip' + (p.preg ? ' acu-chip-preg' : '') + (S.sel === 'p:' + p.id ? ' on' : '') + '" data-act="acu-pt" data-v="' + esc(p.id) + '"><b>' + esc(p.id) + '</b> ' + esc(String(p.name).replace(/\s*\(.*\)$/, '')) + '</button>'; }

  /* ---------------- pages ---------------- */
  function css() {
    if (document.getElementById('acu-css')) return;
    var st = document.createElement('style'); st.id = 'acu-css';
    st.textContent = '.acu-wrap{display:grid;grid-template-columns:minmax(0,1fr);gap:14px;align-items:start}@media(min-width:900px){.acu-wrap{grid-template-columns:minmax(0,440px) minmax(0,1fr)}}'
      + '.acu-svg{width:100%;max-width:440px;height:auto;display:block;margin:0 auto;touch-action:manipulation}'
      + '.acu-body{fill:color-mix(in srgb,var(--gold) 14%,var(--card));stroke:var(--ink-soft);stroke-width:1.4;stroke-linejoin:round}'
      + '.acu-lab{font:600 12px Barlow,system-ui,sans-serif;fill:var(--ink-soft)}'
      + '.acu-line{fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;opacity:.85;pointer-events:none}'
      + '.acu-hitl{fill:none;stroke:transparent;stroke-width:12;cursor:pointer}'
      + '.acu-yin .acu-line{stroke:#3D6F96}.acu-yang .acu-line{stroke:#C4501E}.acu-mid .acu-line{stroke:#B8862B;stroke-dasharray:5 4}'
      + '.acu-mer.acu-on .acu-line{stroke-width:5;opacity:1}'
      + '.acu-hit{fill:transparent;cursor:pointer}.acu-dot{fill:var(--ink);stroke:var(--card);stroke-width:1.6;pointer-events:none}'
      + '.acu-ring{fill:none;stroke:var(--danger);stroke-width:2;pointer-events:none}'
      + '.acu-pt.acu-on .acu-dot{fill:var(--gold);r:6.5}'
      + '.acu-seg{display:flex;gap:8px;justify-content:center;margin:6px 0 10px}'
      + '.acu-det h4{margin:12px 0 4px;font-size:15px}.acu-det p{margin:4px 0}.acu-ol{margin:4px 0 0 20px;padding:0}'
      + '.acu-lvl{display:inline-block;font-size:12.5px;font-weight:700;padding:1px 8px;border-radius:99px;border:1px solid var(--line);margin-right:4px}'
      + '.acu-pregnote{border-left:4px solid var(--danger);padding:6px 10px;background:var(--bg-deep);border-radius:6px}'
      + '.acu-chips{display:flex;flex-wrap:wrap;gap:6px}.acu-chip{font:inherit;font-size:14px;padding:6px 10px;border-radius:99px;border:1px solid var(--line);background:var(--card);color:var(--ink);cursor:pointer}'
      + '.acu-chip.on{border-color:var(--gold);box-shadow:0 0 0 2px var(--gold) inset}.acu-chip-preg{border-color:var(--danger)}'
      + '.acu-list{list-style:none;margin:0;padding:0}.acu-list li{padding:10px 0;border-top:1px solid var(--line)}.acu-list li:first-child{border-top:0}'
      + '.acu-row{display:flex;gap:10px;align-items:flex-start;justify-content:space-between;flex-wrap:wrap}.acu-row .acu-t{min-width:0;flex:1 1 220px}'
      + '.acu-det{overflow-wrap:anywhere}.acu-more summary{cursor:pointer;color:var(--gold-deep);font-size:14px;margin-top:4px}.acu-more ul{margin:6px 0 0 18px;padding:0}.acu-more li{margin:6px 0}';
    document.head.appendChild(st);
  }
  function back() { return '<button class="linkbtn" data-act="acu-pg" data-v="home">&larr; Back to Acupressure</button>'; }
  function pgHome() {
    var X = A(), D = done(), T = tracks(), les = (T[0] || { lessons: [] }).lessons, rt = (T[1] || { lessons: [] }).lessons;
    var nd = les.filter(function (l) { return D[l.id]; }).length, next = les.filter(function (l) { return !D[l.id]; })[0];
    var cards = [
      { pg: 'routines', t: 'Quick Routines', d: 'Five calm minutes, in a tap: a headache, sleep, a queasy stomach, cramps, and more.', n: rt.length + ' routines' },
      { pg: 'map', t: 'Body Map', d: 'Front and back. Tap a meridian or a point for where it is, how to find it, and what the research says.', n: pts().length + ' points, ' + mers().length + ' meridians' },
      { pg: 'safety', t: 'Safety', d: 'How to press, who presses lighter, the points that wait during pregnancy, and when to call the doctor.' },
      { pg: 'deeper', t: 'Go Deeper', d: 'University and hospital pages, videos, a course, and books.' },
      { pg: 'later', t: 'Working with People outside the Family, Later', d: 'Minnesota\'s rules, for someday.' }];
    return '<div class="page-head"><div class="eyebrow">Founder</div><h1>' + esc(X.title) + '</h1><p>' + esc(X.intro) + '</p></div>'
      + '<div class="card"><div class="acu-row"><div class="acu-t"><h3>Lessons</h3><p class="muted">' + nd + ' of ' + les.length + ' finished on this device.</p></div>'
      + (next ? '<button class="btn btn-gold btn-sm" data-act="ln-open" data-v="' + esc(next.id) + '">' + (nd ? 'Continue: Lesson ' + esc(String(next.n)) : 'Start Lesson 1') + '</button>' : '') + '</div>'
      + '<ul class="acu-list">' + les.map(function (l) {
        return '<li><div class="acu-row"><div class="acu-t"><b>' + (D[l.id] ? '&#10003; ' : '') + 'Lesson ' + esc(String(l.n)) + ': ' + esc(l.title) + '</b><br><small class="muted">About ' + esc(String(l.mins || 5)) + ' minutes</small>'
          + ((l.deeper || []).length ? '<details class="acu-more"><summary>Go Deeper</summary><ul>' + l.deeper.map(function (x) { return '<li>' + ext(x) + '</li>'; }).join('') + '</ul></details>' : '') + '</div>'
          + '<button class="btn btn-line btn-sm" data-act="ln-open" data-v="' + esc(l.id) + '">' + (D[l.id] ? 'Watch Again' : 'Play') + '</button></div></li>';
      }).join('') + '</ul></div>'
      + '<div class="lc-cats">' + cards.map(function (c) { return '<button class="card lc-cat" style="border-left-color:var(--gold)" data-act="acu-pg" data-v="' + c.pg + '"><h3>' + esc(c.t) + '</h3><p class="muted">' + esc(c.d) + '</p>' + (c.n ? '<p class="lc-n">' + esc(c.n) + '</p>' : '') + '</button>'; }).join('') + '</div>';
  }
  function pgRoutines() {
    var T = tracks(), rt = (T[1] || { lessons: [] }).lessons, D = done();
    return back() + '<div class="page-head" style="margin-top:10px"><div class="eyebrow">Acupressure</div><h1>Quick Routines</h1><p class="muted">About five minutes each, guided step by step. Tap one to begin.</p></div>'
      + '<div class="lc-cats">' + rt.map(function (l) {
        var ps = (l.points || []).map(pt).filter(Boolean), preg = ps.some(function (p) { return p.preg; });
        return '<button class="card lc-cat" style="border-left-color:var(--gold)" data-act="ln-open" data-v="' + esc(l.id) + '"><h3>' + esc(l.title) + '</h3><p class="muted">' + esc(ps.map(function (p) { return p.id; }).join(', ')) + '</p>'
          + (preg ? '<p class="muted" style="font-size:14px">Some of these points wait during pregnancy.</p>' : '') + '<p class="lc-n">' + (D[l.id] ? '&#10003; ' : '') + 'About ' + esc(String(l.mins || 5)) + ' minutes</p></button>';
      }).join('') + '</div>';
  }
  function pgMap() {
    var v = S.view, list = pts().filter(function (p) { return p.view === v; });
    return back() + '<div class="page-head" style="margin-top:10px"><div class="eyebrow">Acupressure</div><h1>Body Map</h1><p class="muted">A drawing to learn from, approximate by design. Your touch finds the exact spot.</p></div>'
      + '<div class="acu-wrap"><div class="card"><div class="acu-seg" role="group" aria-label="View"><button class="btn btn-sm ' + (v === 'front' ? 'btn-gold' : 'btn-line') + '" data-act="acu-view" data-v="front" aria-pressed="' + (v === 'front') + '">Front</button><button class="btn btn-sm ' + (v === 'back' ? 'btn-gold' : 'btn-line') + '" data-act="acu-view" data-v="back" aria-pressed="' + (v === 'back') + '">Back</button></div>'
      + svg() + '<h4 style="margin:10px 0 6px">Points on this side</h4><div class="acu-chips">' + list.map(chip).join('') + '</div>'
      + '<h4 style="margin:12px 0 6px">Meridians</h4><div class="acu-chips">' + mers().map(function (m) { return '<button class="acu-chip' + (S.sel === 'm:' + m.id ? ' on' : '') + '" data-act="acu-mer" data-v="' + esc(m.id) + '"><b>' + esc(m.id) + '</b> ' + esc(m.name.replace(/,.*$/, '')) + '</button>'; }).join('') + '</div></div>'
      + '<div>' + detail() + '</div></div>';
  }
  function pgSafety() {
    return back() + '<div class="page-head" style="margin-top:10px"><div class="eyebrow">Acupressure</div><h1>Safety</h1></div><div class="card">'
      + (A().safety || []).map(function (x) { return '<h3 style="margin-top:12px">' + esc(x[0]) + '</h3><p>' + esc(x[1]) + '</p>'; }).join('') + '</div>';
  }
  function pgDeeper() {
    return back() + '<div class="page-head" style="margin-top:10px"><div class="eyebrow">Acupressure</div><h1>Go Deeper</h1><p class="muted">Each link opens in a new tab.</p></div>'
      + (A().deeper || []).map(function (g) { return '<div class="card"><h3>' + esc(g.h) + '</h3>' + (g.note ? '<p class="muted">' + esc(g.note) + '</p>' : '') + '<ul class="acu-list">' + (g.items || []).map(function (x) { return '<li>' + ext(x) + '</li>'; }).join('') + '</ul></div>'; }).join('');
  }
  function pgLater() {
    var L = A().later || {};
    return back() + '<div class="page-head" style="margin-top:10px"><div class="eyebrow">Acupressure, Appendix</div><h1>' + esc(L.h || '') + '</h1><p>' + esc(L.intro || '') + '</p></div>'
      + (L.flag ? '<div class="card" style="border-left:4px solid var(--danger)"><p><b>Read first.</b> ' + esc(L.flag) + '</p></div>' : '')
      + '<div class="card">' + (L.items || []).map(function (x) { return '<h3 style="margin-top:12px">' + esc(x[0]) + '</h3><p>' + esc(x[1]) + '</p>'; }).join('') + '</div>'
      + '<div class="card"><h3>The law and the state office</h3><ul class="acu-list">' + (L.links || []).map(function (x) { return '<li>' + ext(x) + '</li>'; }).join('') + '</ul></div>';
  }
  function view() {
    if (!on()) return '<div class="card"><p>This course arrives with the next Founder library update.</p></div>';
    css();
    var pg = { home: pgHome, routines: pgRoutines, map: pgMap, safety: pgSafety, deeper: pgDeeper, later: pgLater }[S.pg] || pgHome;
    return '<div class="acu">' + pg() + '</div>';
  }
  function act(a, v) {
    if (a === 'acu-pg') { S.pg = v || 'home'; if (C.open) C.open(); window.scrollTo(0, 0); return true; }
    if (a === 'acu-home') { S.pg = 'home'; if (C.open) C.open(); window.scrollTo(0, 0); return true; }
    if (a === 'acu-view') { S.view = v === 'back' ? 'back' : 'front'; if (S.sel && S.sel.indexOf('p:') === 0) { var q = pt(S.sel.slice(2)); if (q && q.view !== S.view) S.sel = null; } C.render(); return true; }
    if (a === 'acu-pt') { var p = pt(v); if (p) { S.sel = 'p:' + p.id; S.view = p.view; S.pg = 'map'; } if (C.open) C.open(); else C.render(); return true; }
    if (a === 'acu-mer') { var m = mer(v); if (m) { S.sel = 'm:' + m.id; S.view = m.view; S.pg = 'map'; } if (C.open) C.open(); else C.render(); return true; }
    return false;
  }
  // A tap on the drawing picks the nearest point within reach (the wrist points sit close together), before the
  // page's own click handler sees it; a tap farther from every point falls through to the meridian line under it.
  function nearest(svgEl, x, y) {
    var m = svgEl.getScreenCTM(); if (!m) return null;
    var q = svgEl.createSVGPoint(); q.x = x; q.y = y; q = q.matrixTransform(m.inverse());
    var best = null, bd = 16;
    pts().filter(function (p) { return p.view === S.view; }).forEach(function (p) {
      (p.mid ? [p.xy] : [p.xy, [300 - p.xy[0], p.xy[1]]]).forEach(function (c) { var dd = Math.hypot(c[0] - q.x, c[1] - q.y); if (dd < bd) { bd = dd; best = p; } });
    });
    return best;
  }
  document.addEventListener('click', function (e) {
    var el = e.target && e.target.closest && e.target.closest('.acu-svg'); if (!el || !on()) return;
    var p = nearest(el, e.clientX, e.clientY); if (!p) return;
    e.stopPropagation(); e.preventDefault(); act('acu-pt', p.id);
  }, true);
  window.GGAcu = {
    init: function (ctx) { C = ctx || {}; },
    card: function () { if (!on()) return null; var X = A(), n = tracks().reduce(function (s, t) { return s + t.lessons.length; }, 0); return { k: 'acu', title: X.title, desc: X.desc, n: n + ' videos' }; },
    view: view, act: act, tracks: tracks, clip: clip, isAcu: isAcu, on: on,
    back: function () { S.pg = S.pg === 'map' || S.pg === 'routines' ? S.pg : 'home'; if (C.open) C.open(); },
    _state: S
  };
})();
