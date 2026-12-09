/* =====================================================================
   GROUNDED . SHARED PRACTICE LIBRARY (Rebrand Session 5)
   One practice library that every app reads: Oak, Maple, Aspen, Pine, Birch,
   Sequoia, and The Grove. The words still live in grove/data.js (the practices) and
   grove/library.js (the "Show me how" steps). Edit them there.

   Each tree app keeps its own practices and its own "How to do this".
   This library adds "Find more practices": anyone can browse the whole
   library by part, read how to do a practice, and add it to their plan.

   The files run in their own scope, so they never clash with a page
   that already has its own copies (The Grove, the site-wide search).

   For tools
     GGLibrary.ready()            a promise; resolves true when loaded
     GGLibrary.forPart(part, age) practices for one part that fit an age
                                  age: 'maple', 'aspen', 'pine', 'birch', or 'oak'
     GGLibrary.search(q, age)     search the whole library
     GGLibrary.get(key)           one practice, or null (old keys like g:spirit:0 read forward, BLD 765)
     GGLibrary.key(key)           the current key for a saved one (g:spirit:0 to g:roots:0)
     GGLibrary.view(it, age)      {name, text, busy, why, steps, hard, life, adapt}
                                  in the words for that age (life and adapt: Health and
                                  Ability tags from grove/data.js, GWG BLD 756)
     GGLibrary.info(key, age)     {desc, guide, hard, life, adapt} for a tending card
   Watch the Video (GWG BLD 787): a practice with watch: {app: lesson id} (grove/library.js LIB_NEW) shows a button
   that plays its Learn video, the viewer's own app first.
   Sources and Credits (GWG BLD 713): every "Show me how" ends with the quiet Sources line from
   shared/gg-sources.js (Adapted from, Sources, and the story a bedside practice was born from).
   ===================================================================== */
(function () {
  if (window.GGLibrary) return;
  var LIB = null, PARTS = null, waiting = null;
  var FILES = ['/grove/data.js?v=c278', '/grove/library.js?v=c278'];

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function ready() {
    if (LIB) return Promise.resolve(true);
    if (waiting) return waiting;
    // On The Grove page the library is already loaded.
    if (window.GroveLibrary && typeof PART !== 'undefined') { LIB = window.GroveLibrary; PARTS = PART; return Promise.resolve(true); }
    waiting = Promise.all(FILES.map(function (u) {
      return fetch(u).then(function (r) { return r.ok ? r.text() : ''; }).catch(function () { return ''; });
    })).then(function (t) {
      if (!t[0] || !t[1]) return false;
      try {
        var keep = window.GroveLibrary;
        var got = new Function(t[0] + '\n;' + t[1] + '\n;return { lib: window.GroveLibrary, part: (typeof PART !== "undefined") ? PART : null };')();
        if (keep) window.GroveLibrary = keep; else { try { delete window.GroveLibrary; } catch (e) { window.GroveLibrary = undefined; } }
        LIB = got.lib; PARTS = got.part;
        return !!LIB;
      } catch (e) { return false; }
    });
    return waiting;
  }

  function kid(age) { return age === 'maple'; }
  function fits(it, age) { return LIB ? LIB.fits(it, age === 'oak' ? 'oak' : age) : false; }
  function forPart(part, age) { return LIB ? LIB.items.filter(function (it) { return it.part === part && fits(it, age); }) : []; }
  function search(q, age) { return LIB ? LIB.search(q, age) : []; }
  function get(key) { return LIB ? LIB.get(key) : null; }
  function key(k) { return LIB && LIB.key ? LIB.key(k) : k; }

  function view(it, age) {
    var k = kid(age) && it.kidName, h = it.how || [];
    var steps = k ? (h[4] || h[1]) : h[1];
    return {
      key: it.name,
      name: (k ? it.kidName : it.name) || it.name,
      text: (k ? it.kidText : it.text) || it.text || '',
      busy: (k ? it.kidBusy : it.busy) || it.busy || '',
      why: (k ? h[3] : h[0]) || h[0] || '',
      steps: steps ? String(steps).split('|') : [],
      hard: (k ? h[5] : h[2]) || h[2] || '',
      bedside: it.bedside || null,
      watch: it.watch || null, age: age || '',
      life: Array.isArray(it.life) ? it.life.slice() : [],
      adapt: it.adapt || '',
      app: age === 'maple' || age === 'aspen' || age === 'pine' || age === 'birch' || age === 'sequoia' ? age : 'lib'
    };
  }
  function guideHtml(v) {
    if (!v.why && !v.steps.length) return '';
    return (v.why ? '<p><b>Why it helps.</b> ' + esc(v.why) + '</p>' : '')
      + (v.steps.length ? '<p style="margin-bottom:2px"><b>How to do it.</b></p><ol>' + v.steps.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' : '')
      + (v.hard ? '<p><b>If it\'s hard.</b> ' + esc(v.hard) + '</p>' : '')
      + (v.bedside ? bedsideHtml(v.bedside) : '')
      + (v.watch && !v.bedside ? watchHtml(v.watch, v.age) : '')
      + (window.GGShelf && v.key ? GGShelf.html('practice', v.key) : '')
      + (window.GGSources && v.key ? GGSources.practice(v.key, v.app, v.bedside) : '');
  }
  // BLD 911: a lesson of one of the six age trees plays in The Grounded Way (/home/); Willow and The Grove keep their own pages.
  function lessonHref(app, id) { return /^(maple|aspen|pine|birch|oak|sequoia)$/.test(app) ? '/home/?lesson=' + encodeURIComponent(id) + '&tree=' + app : '/' + app + '/#learn=' + encodeURIComponent(id); }
  // From the Bedside: a practice born from one of Chris's stories, with its lesson and (when published) the story.
  function bedsideHtml(b) {
    var L = b.lesson || [];
    return '<p class="gg-bedside" style="border-left:4px solid #8B5E1A;padding:6px 0 6px 12px;margin:10px 0"><b>From the Bedside.</b> Born from the story ' + esc(b.story) + '.'
      + (L.length === 2 ? ' <button type="button" class="gg-bedside-go" style="font:inherit;font-weight:600;color:inherit;background:none;border:0;text-decoration:underline;cursor:pointer;padding:4px 2px" onclick="window.GGLearn ? GGLearn.open(\'' + esc(L[0]) + '\', \'' + esc(L[1]) + '\') : location.assign(\'' + esc(lessonHref(L[0], L[1])) + '\')">Watch the Video</button>' : '')
      + (b.href ? ' <a href="' + esc(b.href) + '" target="_blank" rel="noopener">' + (b.href === '/books.html' ? 'Read It in Our Book' : 'Read the Full Story') + '</a>' : '') + '</p>';
  }
  // From Chris's Shelf (GWG BLD 787): a practice with its own Learn video, watch: {app: lesson id}. The viewer's own app
  // plays it when it has one, otherwise the first app listed. Opens in Learn (waiting on Play), or on the app's page by link.
  function watchHtml(w, age) {
    var apps = Object.keys(w || {}); if (!apps.length) return '';
    var app = w[age] ? age : apps[0], id = w[app];
    return '<p class="gg-watch-prac" style="margin:10px 0"><button type="button" class="gg-bedside-go" style="font:inherit;font-weight:600;color:inherit;background:none;border:0;text-decoration:underline;cursor:pointer;padding:4px 2px;min-height:44px" onclick="window.GGLearn ? GGLearn.open(\'' + esc(app) + '\', \'' + esc(id) + '\') : location.assign(\'' + esc(lessonHref(app, id)) + '\')">&#9654; Watch the Video</button></p>';
  }
  function info(key, age) {
    var it = get(key); if (!it) return {};
    var v = view(it, age);
    return { desc: v.text, guide: guideHtml(v), hard: v.busy || v.hard, life: v.life, adapt: v.adapt };
  }

  window.GGLibrary = { ready: ready, forPart: forPart, search: search, get: get, key: key, view: view, info: info, guideHtml: guideHtml, fits: fits };
})();
