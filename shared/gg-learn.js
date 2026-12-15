/* =====================================================================
   GROW WITH GROUNDED LEARN (shared/gg-learn.js)
   One lesson player for the whole site (Learn build, October 2026).
   - The Field Guide's Learn tab and the Learn tab in every tree app play lessons here, so the
     closing scene, narration, and quiz work the same everywhere.
   - A lesson is {id, n, title, mins, scenes:[...]} and each scene is {k, say, ...}. Kinds: title, parts,
     six, big, points, trees, levels, flow, screen, tabs, card, quiz, plus (Willow Learn, October 2026):
       story    From the Bedside: {title, lines:[...], lesson, note, link:{href, label}}. A link shows
                under the caption as Read the Full Story.
       breathe  a slow breathing circle (in 4, out 6): {h, sub}. Give it hold (seconds) so it stays on
                screen after the narration ends.
       words    words to say, one per line: {h, items:[...], sub}.
       tale     Grounded Stories (BLD 784): {eyebrow, title, paras: [[sentence, ...], ...], beats, cue: {at}}, a page of a
                story with each sentence showing as it is read (shared/gg-stories.js builds these). Stories also use
                cfg.voice (the public voice, outside the trees), cfg.ending (the caller's own closing card, with
                cfg.onEnd(id, ctl) for its buttons), and lesson.srcHtml (a ready Sources line).
                Storybooks (BLD 1169): a tale may carry sb: [{b, src}, ...], the story's paintings; each shows from sentence b
                of the page (b 0 is the painting the page opens on) and fades into the next as its sentence starts. The
                painting fills the stage and the words sit on a soft cream card along the top, over the sky or the upper wall,
                so the people and things low in the painting stay in view: while it plays, the paragraph
                being read (on a phone, the sentence being read); stepped by hand, the whole page. A tale with no sb keeps its
                plain cream page.
     Any scene can carry hold (extra seconds on screen before the next one).
   - Support videos: a track with kind: 'support' shows under its own heading (support.title in the app's
     Learn data, shown first when supportFirst is true). Support videos have no quiz, no certificate, and
     a gentler closing ("Take all the time you need."). GGLearn.open(app, id) opens one straight away. The player adds a closing scene
     ("That's it for this lesson. Nice work.") with Next Lesson, Back to Lessons, and Watch Again,
     and Get Your Certificate when a whole series is finished.
   - Scenes are drawn on a 960 by 540 canvas that scales to the screen. Narration uses read.js.
   - GGLearn.player(host, cfg)  plays one lesson (the Field Guide uses this with its own records).
   - GGLearn.open(app)          the Learn tab in a tree app: series list, player, certificates, flyer.
     App lessons live in shared/learn-lessons.js (window.GG_LEARN), loaded the first time Learn opens.
     Progress (watched marks) is kept inside the unlocked profile's locked vault (vault.learn[app], GWG BLD 756),
     or in memory for this visit only when nobody is unlocked, so it travels in the one backup file, still locked.
     Old open gg-learn:<app> marks are moved into the vault once, on the first unlock, then removed.
     GGLearn.watched(app, id) and GGLearn.marks(app) read them; the window event gg-learn-marks says they changed.
   - Health and Ability (GWG BLD 756): shared/learn-life.js (window.GG_LEARN_LIFE[app].tracks, group 'life')
     loads only when the Support group opens, and adds its Health and Ability videos there, first when the person
     has a Health and Ability choice (shared/gg-life.js). Willow has none.
   - A series earns a certificate when every lesson in it is finished and it has three or more
     lessons (or says cert: true). Certificates, posters, and flyers come from shared/gg-print.js.
   - When Life Changes videos (Build B1, October 2026): two per guide, For You and For the Helper.
     They live in each app's own file (GUIDE_SRC below, window.GG_LEARN_GUIDES[app]), loaded the first
     time Learn opens, and show in the Learn tab as tracks with kind: 'guide', one per ring. No quiz, no
     count, no certificate: a quiet check marks the ones watched. The closing scene offers Open the Full
     Guide (window.GG_GUIDE_OPEN[app](id), or #guide=id), the other video, and Back.
     GGLearn.open(app, id, {from: 'guide'}) opens one straight from a guide page.
     One click (GWG BLD 997): GGLearn.open(app, null, {cat: 'sup' or 'les', solo: true}) opens that one category's list
     with no Learn menu, tabs, or search; its Back closes Learn, so the tree's own page (Willow's Learn) is next. tracks: [ids]
     keeps only those tracks, skip: [ids] leaves them out, back: 'Back to Learn' names the way home. A lesson opened with
     {solo: true} and no cat closes Learn on Back, the same way.
     One home, two doors (GWG BLD 790): where the tree shows its When Life Changes cards in the page, Learn's When Life
     Changes card and tab close Learn and open them there (window.GG_LC_OPEN[app]() when a tree names its own opener,
     otherwise the tree's own tab opener, see lcDoor). The videos still open by #learn= links, from each guide, and from
     Learn's search. A tree without the view keeps them in Learn, one card per ring, as before.
   - The Learn top (GWG BLD 790): a search bar (title, blurb, and track name; listed tracks only, so low-key tracks follow
     their rules) and a tab for each category, All first. The category cards stay below as the All view.
   - For Guides videos (W1, GWG BLD 714): a track with kind: 'forguides' (sealed in the Guide library, one track per
     ring, played by the Field Guide). The closing scene offers Open the Full Section (cfg.section), Watch Again,
     Next Video (the next guide in the ring), and Back to the Series, plus Get Your Certificate (cfg.cert) when the
     whole ring is counted.
   - From Chris's Shelf (GWG BLD 787): a track with unlisted: true stays out of the Learn list but opens by its id (Willow's
     All Shall Be Well video, opened from its reading). A track may list written pages, pages: [ids], shown under its videos
     as "A page to read". Pages live in shared/learn-pages.js (window.GG_LEARN_PAGES[app], loaded when first needed):
     {id, title, blurb, mins, lead, sections: [{h, b: blocks}], sources, print}, blocks as in the For Guides parts
     (['p', text], ['lab', text], ['ul', [line or [bold, rest], ...]], plus ['link', label, https url, note])). GGLearn.page(app, id) opens one inside Learn.
     Links: #learn=<lesson id> and #page=<page id> on any tree app page open that video or page in the app's Learn,
     waiting on Play before any sound (like #watch); the hash comes off the address once read.
   ===================================================================== */
(function () {
  'use strict';
  if (window.GGLearn) return;
  var V = 'c278';   // c278: BLD 1170, story links point to the Books page (Grounded Stories retired); c258: BLD 1121, story cards in the videos carry their In the End titles; c242: BLD 1083, the Grounded team and the Grounded Shelf in the lessons; c234: BLD 1077, a guide video's own tool button (go) on its closing bar; c220: learn-lessons.js changed (story links open on Grounded Stories); BLD 1060: Ride the Wave in our own words
  var ROOT = (function () { try { var s = document.currentScript && document.currentScript.src; if (s) return new URL('..', s).href.replace(/\/$/, ''); } catch (e) {} return location.origin; })();
  var url = function (p) { return ROOT + p; };
  var esc = function (x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var today = function () { var d = new Date(), p = function (n) { return String(n).padStart(2, '0'); }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); };

  // BLD 1065: the six trees have one emblem file each (the true vector at every size), so their -tab and -small names point to it.
  var ONE = function (m) { return String(m).replace(/^(oak|maple|aspen|pine|birch|sequoia)-(tab|small)$/, '$1'); };
  var MARK = function (m) { return url('/shared/marks/' + ONE(m) + '.svg'); };
  // Title scenes use the paintings (GWG BLD 760): shared/heroes/<id>-wide.webp, Heartwood's own (heartwood/hero-wide.webp, GWG BLD 772)
  // painting for 'marriage', and the home painting for any other id. FRAME places each one in the 16 by 9 stage:
  // x is the side to side crop (object-position, percent), s the side the words sit on (l, r, or t for top),
  // w the widest the words go, so the words stay clear of the tree where the painting allows.
  var HEROES = ['maple', 'aspen', 'pine', 'birch', 'oak', 'sequoia', 'willow', 'grove', 'fieldguide', 'library', 'home', 'page-about', 'page-celebrations', 'page-contact', 'page-farewells', 'page-growth', 'page-hard-seasons', 'page-marriage', 'page-services', 'page-speaking', 'page-stories', 'page-teams', 'page-tools', 'living-sober'];
  var FRAME = {
    maple: { x: 100, s: 'r', w: 440 }, aspen: { x: 100, s: 'r', w: 440 }, pine: { x: 100, s: 'r', w: 440 }, birch: { x: 10, s: 'r', w: 420 },
    oak: { x: 40, s: 'l', w: 520 }, sequoia: { x: 0, s: 'r', w: 360 }, willow: { x: 0, s: 'r', w: 410 }, grove: { x: 50, s: 't', w: 640 },
    fieldguide: { x: 50, s: 'l', w: 500 }, library: { x: 100, s: 'r', w: 440 }, home: { x: 0, s: 'l', w: 500 }, marriage: { x: 50, s: 'l', w: 440 },
    'page-celebrations': { x: 100, s: 'r', w: 380 }, 'page-farewells': { x: 100, s: 'r', w: 440 }, 'page-growth': { x: 0, s: 'l', w: 520 },
    'page-hard-seasons': { x: 0, s: 'l', w: 520 }, 'page-marriage': { x: 100, s: 'r', w: 420 }, 'page-teams': { x: 50, s: 't', w: 640 },
    'living-sober': { x: 0, s: 'l', w: 520 } // BLD 839: Living Sober's own painting, the tree to the right of the words
  };
  var heroId = function (h) { return h === 'marriage' || HEROES.indexOf(h) >= 0 || /^(ppl-)?(svc|page)-[a-z0-9-]+$/.test(h || '') || h === 'ppl-living-sober' ? h : 'home'; }; // BLD 823: any page or service painting; BLD 976: ppl- is its repaint with people in it
  var HERO = function (h) { h = heroId(h); return h === 'marriage' ? url('/heartwood/hero-wide.webp') : url('/shared/heroes/' + h + '-wide.webp'); };
  var COL = { maple: '#C4501E', aspen: '#1F6F74', pine: '#3A6B35', birch: '#7F6610', oak: '#3D5A73', sequoia: '#7A2E1C', willow: '#5D5A6E', grove: '#223829', field: '#2E2118', site: '#8B5E1A' };
  var APPS = {
    maple: { name: 'Maple', color: '#C4501E', btn: '#A14219', back: 'Back to Maple' },
    aspen: { name: 'Aspen', color: '#1F6F74', btn: '#1F6F74', back: 'Back to Aspen' },
    pine: { name: 'Pine', color: '#3A6B35', btn: '#3A6B35', back: 'Back to Pine' },
    birch: { name: 'Birch', color: '#7F6610', btn: '#7F6610', back: 'Back to Birch' },
    oak: { name: 'Oak', color: '#3D5A73', btn: '#3D5A73', back: 'Back to Oak' },
    sequoia: { name: 'Sequoia', color: '#7A2E1C', btn: '#7A2E1C', back: 'Back to Sequoia' },
    willow: { name: 'Willow', color: '#5D5A6E', btn: '#5D5A6E', back: 'Back to Willow' },
    grove: { name: 'The Grove', color: '#223829', btn: '#2F5A3C', back: 'Back to The Grove' }
  };
  var PART = [['roots', 'Roots', 'Spirit', '#5B3A22'], ['trunk', 'Trunk', 'Meaning', '#8B5E1A'], ['bark', 'Bark', 'Mind', '#7D6B57'], ['branches', 'Branches', 'Relationships', '#9A5B34'], ['leaves', 'Leaves', 'Body', '#5F7D48'], ['fruit', 'Fruit', 'Hope', '#C07A26']];
  var IC = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l6-3.5z"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    award: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="5.5"/><path d="M8.5 13.5L7 21l5-2.5 5 2.5-1.5-7.5"/></svg>',
    print: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 9V3.5h10V9M7 17.5H4.5v-7A1.5 1.5 0 0 1 6 9h12a1.5 1.5 0 0 1 1.5 1.5v7H17"/><path d="M7 14h10v6.5H7z"/></svg>',
    go: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8.5 12h7M12.5 8.5L16 12l-3.5 3.5"/></svg>',
    page: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 3.5h7.5l4 4v13h-11.5z"/><path d="M14 3.5v4h4M9.5 12h5M9.5 15.5h5"/></svg>'
  };
  var HAND = '<svg class="ln-ptr" viewBox="0 0 40 48" aria-hidden="true"><path d="M14 3c2.2 0 4 1.8 4 4v13l2-.4c1.6-.3 3.2.6 3.7 2.1l.2.6 2-.3c1.7-.2 3.3.8 3.8 2.4l.2.6 1.6-.2c2-.2 3.8 1.3 4 3.3L36 38c.3 4.5-3 8.5-7.5 9H18.6c-2.6 0-5-1.2-6.5-3.3L4.3 32.8c-1.2-1.7-.8-4 .9-5.1 1.5-1 3.5-.8 4.8.5L10 30V7c0-2.2 1.8-4 4-4z" fill="#FFF8EC" stroke="#2C1810" stroke-width="2"/></svg><span class="ln-ring"></span>';
  var A = function (d, extra, sty) { return ' class="a' + (extra ? ' ' + extra : '') + '" style="transition-delay:' + d + 's' + (sty ? ';' + sty : '') + '"'; };

  /* ---------------- The content standard (BLD 908, patches/bld908/std/STANDARD.md in grounded-workshop) ----------------
     Every scene can stand on one of Chris's paintings with a slow drift, and three kinds lead the eye:
       paint   {img, h, sub, eyebrow, side}  the painting full and clear, drifting slowly; the words a soft caption
               (readings, stillness, a story's picture). side: 'b' (bottom, the default), 'l', 'r', or 't'.
       candle  {img, h, sub, items, side, glow: [x%, y%]}  a candle painting with its flame breathing softly; items (the lines
               of a prayer, a blessing, or words to keep) show as their sentence starts.
       figure  {move, img, h, sub, breath, side}  the 3D figure (shared/fig3d, the workout figure) leads a breath or a movement
               in the painting's room. breath: [in, out] seconds (default [4, 6] for a breath move); the Breathe In and
               Breathe Out words and the narration turn with the figure. Without WebGL (or with Simple Figure, Save Data, or a
               software-only GPU, like the workout player) a breathing circle leads instead, on the same clock.
     Any other kind takes img (or lesson.art[i]) as a soft backdrop: the painting blurred a little under a warm shade, with
     light words. A scene's look (the BLD 908 content contract) maps onto these: 'candle' or 'figure[:move]' on a words,
     big, breathe, or paint scene plays it as that kind; 'tree' uses the tree's own painting; 'image[:img]' the painting
     named, else the lesson's own (lesson.img). The words and the recorded clips never change with the look.
     img: a path under shared/heroes/ without .webp ('way/candle-alcove', 'learn/c103'), a hero id ('oak', 'page-growth'),
     'tree', or a catalog number from images/originals ('c103' or '103.jpg', shared/heroes/learn/c103.webp, placed by
     patches/bld908/std/art.py install). */
  var CANDLE = { // the flame in each candle painting (x and y in percent, from shared/med-stage.json, BLD 899) and the words' side
    'way/candle-alcove': [69, 54, 'l'], 'way/candle-alcove-2': [60, 54, 'l'], 'way/candle-rain': [58, 38, 'l'],
    'way/candle-stones': [71, 51, 'l'], 'way/candle-cabin': [41, 47, 'r'], 'way/candle-cabin-2': [43, 50, 'r'],
    'way/quiet-meditation': [70, 75, 'l'], 'way/tend-spirit': [52, 60, 'l'],
    // BLD 976 people: the repaints with people in them (flames measured on the new site copies)
    'way/ppl-candle-alcove': [92, 46, 'l'], 'way/ppl-candle-alcove-2': [61, 17, 'l'], 'way/ppl-candle-cabin': [22, 64, 'r'],
    'way/ppl-candle-cabin-2': [25, 58, 'r'], 'way/ppl-candle-stones': [77, 59, 'l'], 'way/ppl-quiet-meditation': [79, 75, 'l']
  };
  function ART(im, app) {
    if (!im) return '';
    im = String(im);
    if (im === 'tree') return HERO(app || 'oak');
    var m = /^c?(\d+)(?:\.(?:jpg|webp))?$/.exec(im);
    if (m) return url('/shared/heroes/learn/c' + m[1] + '.webp?v=' + V);
    if (/^[a-z0-9-]+(\/[a-z0-9-]+)+$/i.test(im)) return url('/shared/heroes/' + im + '.webp');
    return HERO(im);
  }
  var SIDES = { l: 1, r: 1, t: 1, b: 1 };
  /* The art plan (shared/learn-art.js, window.GG_ART, made by patches/bld908/std/plan.py): the upgrade of the videos
     already on the site, kept beside their data so no data file or old generator changes. GG_ART = {v, imgs: [img, ...],
     m: {lessonId or 'app:lessonId': 'tok tok ...'}}, one token per scene: '-' as written; n (base 36) the painting
     imgs[n] behind the scene (a title takes it as its own painting); pN that painting as a paint scene (big scenes);
     cN a candle scene on it (words, big, breathe, paint); fN or fN.move the figure leads on it (breathe, big, words).
     A scene's own img or look always wins. The plan loads with this file, so it is there by the time Play is tapped. */
  var ARTP = { p: null }, ARTV = 'c267'; // BLD 1123: Gentle Chair Stretch (Afterward), smoothed walls; BLD 1121: the plan's newest version, as home.js and page-videos.js load it; BLD 1085: Lockdowns, For You opens on its couch painting; BLD 990: the 3D figure leads the real stretches and moves (fN.move tokens); // BLD 970 Rounds 5 and 6: the plan has its own version (the video opening paintings); BLD 977 c051 (the Maple picture book paintings)
  function artLoad() {
    if (window.GG_ART) return Promise.resolve(window.GG_ART);
    if (ARTP.p) return ARTP.p;
    ARTP.p = new Promise(function (res) {
      try { var sc = document.createElement('script'); sc.src = url('/shared/learn-art.js?v=' + ARTV); sc.async = true; sc.onload = sc.onerror = function () { res(window.GG_ART || null); }; document.head.appendChild(sc); } catch (e) { res(null); }
    });
    return ARTP.p;
  }
  function artTok(l, app, i) {
    var G = window.GG_ART; if (!G || !G.m || !l || !l.id) return null;
    var row = G.m[(app || '') + ':' + l.id] || G.m[l.id]; if (!row) return null;
    var t = String(row).split(' ')[i]; if (!t || t === '-') return null;
    var m = /^([pcf]?)([0-9a-z]+)(?:\.([a-z0-9-]+))?$/.exec(t); if (!m) return null;
    var im = (G.imgs || [])[parseInt(m[2], 36)]; if (!im) return null;
    return { img: im, look: m[1] === 'p' ? 'paint' : m[1] === 'c' ? 'candle' : m[1] === 'f' ? 'figure' + (m[3] ? ':' + m[3] : '') : 'image' };
  }
  /* BLD 989 Video Graphics: the graphics plan (shared/learn-gfx.js, window.GG_GFX, made by patches/bld989/gen-gfx.mjs in
     grounded-workshop from gfx-plan.json), kept beside the data like the art plan: GG_GFX = {v, defs: {name: {g, ...}},
     m: {lessonId or 'app:lessonId': 'tok tok ...'}}, one token per scene, '-' for none. A token is a graphic (tree, body, wave,
     senses, tap, rail, or a Breath Shape: box, tri, sigh, ring) or a def's name, then after a dot its steps for the scene's
     sentences, split by |, each step 'value' (the next sentence) or 'sentence:value' (tree.roots, body.0:feet|2:legs,
     wave.2:ride, senses.1:0|2:1, tap.1.2, rail.0, box). A scene's own gfx field wins over the plan ('-' for none). On a breath
     scene a shape token sets the ring's own shape (shared/gg-breath-ring.js); with no token the shape follows the breath
     (in, hold, out, rest a box; in, hold, out a triangle; in, sip, out the sigh hill). Everything else is a panel drawn by
     shared/gg-gfx.js (loaded on demand) on the open side of the scene, with the words narrowed beside it; it moves to each
     step as that sentence starts. The words, cues, and recordings never change. */
  // BLD 990 Video Graphics Round 2: the painted tree of each app, and the talking circle, weather, day arc, water glass and
  // battery, kind wishes rings, good things on a branch, the conversation turn, growth rings, the repair bridge, the Name It
  // dial, the circle of support, and a hand on the heart or roots on the body outline. The plan is c114; gg-gfx.js has its own
  // version (GFXJS), so a change to the drawings alone needs no new plan.
  var GFXP = { p: null }, GFXV = 'c115', GFXJS = 'c246', GFX_KINDS = ['tree', 'body', 'wave', 'senses', 'tap', 'rail', 'box', 'tri', 'sigh', 'ring', 'circle', 'kind', 'rings', 'support', 'day', 'bridge', 'talk', 'cup', 'battery', 'dial', 'weather', 'branch'], GFX_SHAPES = { box: 1, tri: 1, sigh: 1, ring: 1 };
  function gfxLoad() {
    if (window.GG_GFX) return Promise.resolve(window.GG_GFX);
    if (GFXP.p) return GFXP.p;
    GFXP.p = new Promise(function (res) {
      try { var sc = document.createElement('script'); sc.src = url('/shared/learn-gfx.js?v=' + GFXV); sc.async = true; sc.onload = sc.onerror = function () { res(window.GG_GFX || null); }; document.head.appendChild(sc); } catch (e) { res(null); }
    });
    return GFXP.p;
  }
  function gfxTok(sc, l, app, i) {
    if (sc && sc.gfx != null) return sc.gfx && sc.gfx !== '-' ? String(sc.gfx) : null;
    var G = window.GG_GFX; if (!G || !G.m || !l || !l.id) return null;
    var row = G.m[(app || '') + ':' + l.id] || G.m[l.id]; if (!row) return null;
    var t = String(row).split(' ')[i]; return t && t !== '-' ? t : null;
  }
  function gfxSpec(tok) {
    if (!tok) return null;
    var D = (window.GG_GFX || {}).defs || {}, j = tok.indexOf('.'), name = j < 0 ? tok : tok.slice(0, j), rest = j < 0 ? '' : tok.slice(j + 1);
    var def = D[name] || null, g = def ? def.g : name, steps = [], pos = 0;
    if (GFX_KINDS.indexOf(g) < 0) return null;
    if (rest) rest.split('|').forEach(function (x) { var m = /^(\d+):(.*)$/.exec(x); if (m) { steps.push({ b: +m[1], v: m[2] }); pos = +m[1] + 1; } else { if (x !== '' && x !== '_') steps.push({ b: pos, v: x }); pos++; } });
    return { g: g, def: def || {}, steps: steps, tok: tok };
  }
  // The scene as it plays: look and img resolved (the words, beats, and cues stay exactly as written).
  function stdScene(sc, i, l, app) {
    if (!sc) return sc;
    if (!sc.img && !sc.look) { var T = artTok(l, app, i); if (T) sc = Object.assign({}, sc, T); }
    var parts = String(sc.look || '').split(':'), look = parts[0], arg = parts.slice(1).join(':');
    var img = sc.img || (l && Array.isArray(l.art) ? l.art[i] : '') || '', k = sc.k, o = {};
    if (look === 'paint' && (k === 'big' || k === 'paint')) k = 'paint';
    if (look === 'image' && arg && !sc.img) img = arg;
    if (look === 'tree') img = 'tree';
    if ((look === 'image' || look === 'candle' || look === 'figure') && !img && l && l.img) img = l.img;
    var soft = { words: 1, big: 1, breathe: 1, paint: 1 };
    if (look === 'candle' && soft[k]) k = 'candle';
    // BLD 911: a breath of three or four parts (the sip, the holds) leads with the circle, so the figure look steps aside.
    if (look === 'figure' && sc.k === 'breathe' && Array.isArray(sc.breath) && sc.breath.length > 2) { look = 'image'; }
    // BLD 990: a plain card (a title and a line, no fields or buttons) can let the figure lead a move; its title and line
    // show in the figure's panel, so the words on screen stay the same.
    if (look === 'figure' && k === 'card' && !(sc.fields || []).length && !(sc.btns || []).length && sc.tap == null && figMoves(arg)) { k = 'big'; if (!sc.h) o.h = sc.title || ''; if (!sc.sub) o.sub = sc.body || ''; }
    if (look === 'figure' && soft[k]) { k = 'figure'; o.move = sc.move || arg || (sc.k === 'breathe' ? 'stand-breath' : 'stand-breath'); if (!sc.breath && (sc.k === 'breathe' || /breath/.test(o.move))) o.breath = [4, 6]; }
    if (k === 'figure' && !o.move && !sc.move) o.move = 'stand-breath';
    if (k === 'figure' && !sc.breath && !o.breath && /breath/.test(o.move || sc.move || '')) o.breath = [4, 6];
    // BLD 970 (Chris, November 12, 2026): the 3D figure leads only a real movement (a reach, a stretch, a twist, a yoga pose).
    // A breath, a prayer, a seat, or rest is a still scene: a calm painting of a person at that practice (stillArt), with the
    // breath ring and words beside the person on the same clock. So a new session plays a painting unless it names a movement.
    if (k === 'figure' && !figMoves(o.move || sc.move)) { o._k0 = sc.k; k = 'still'; img = stillArt(l, sc); }
    if (k === 'candle' && !img) img = 'way/candle-alcove';
    if (k === 'figure' && !img) img = 'way/yoga-studio';
    if (k === 'paint' && !img) img = (l && l.img) || 'home';
    o.k = k; o.img = img; o._d = i % 4; o._app = app;
    // BLD 989: the scene's graphic (a Breath Shape for its own ring, or a panel beside the words)
    var gs = gfxSpec(gfxTok(sc, l, app, i));
    if (gs && GFX_SHAPES[gs.g] && isBr(Object.assign({}, sc, { k: k })) && !gs.steps.length && !gs.def.ph) o._shape = gs.g;
    else if (gs && gs.g !== 'ring') o._gfx = gs;
    o._bd = !!img && k !== 'title' && k !== 'demo' && k !== 'paint' && k !== 'candle' && k !== 'figure' && k !== 'still' && k !== 'end' && k !== 'tale' && k !== 'screen' && k !== 'tabs';
    if (o._bd && sc.bg) o.bg = ''; // the painting behind takes the place of an older blurred bg
    if (k === 'tale' && Array.isArray(sc.sb) && sc.sb.length) o._sb = true; // BLD 1169: a story page with its storybook paintings
    return Object.assign({}, sc, o);
  }
  /* BLD 970: still scenes. figMoves(move) is true for a movement the 3D figure shows (any move of shared/fig3d and
     shared/tend/moves.js beyond the resting poses: a breath, a seat, a cross-legged seat, lying down, standing still).
     stillArt(lesson, scene) names the painting: a Breath Prayer (or a prayer session with breath in its name) the woman
     praying by a sunlit window; any other prayer, faith, Grounded Spirit, or gratitude session the man in quiet prayer on
     a meadow bench; every other session (breathing, meditation, calm, rest, relationships) the woman breathing with her
     hands on her chest and belly. STILL places the words on the open side of each painting (s) in a panel w wide. */
  // BLD 1169 Storybooks: the paintings behind a story page, each once, the page's first one showing (sbShow moves it on).
  function sbLayer(sc) {
    var seen = {}, out = '';
    sc.sb.forEach(function (x, j) { if (!x.src || seen[x.src]) return; seen[x.src] = 1; out += '<img src="' + esc(x.src) + '" alt="" data-sb="' + esc(x.src) + '"' + (j ? '' : ' class="on"') + '>'; });
    return '<div class="ln-sb" aria-hidden="true">' + out + '</div><div class="ln-sb-sh"></div>';
  }
  var FIG_REST = { breath: 1, 'stand-breath': 1, seat: 1, 'cross-seat': 1, lie: 1, standing: 1, kneel: 1 };
  function figMoves(m) { m = String(m || ''); return !!m && !FIG_REST[m] && !/(^|-)breath$/.test(m); }
  var STILL = { 'p/spirit-breath-prayer': { s: 'r', w: 330 }, 'p/spirit-prayer': { s: 'l', w: 400 }, 'p/breathe-guided': { s: 'l', w: 290 } };
  function stillArt(l, sc) {
    l = l || {}; var name = String(l.title || '') + ' ' + String(l.practice || ''), id = String(l.id || '') + ' ' + String(l.program || '');
    var spirit = l.door === 'prayer' || l.section === 'spirit' || /(^|\s)(sp|gg-p|sb-spirit)-/.test(id) || /\b(pray|prayer|psalm|shema|dhikr|dua|blessing|scripture|examen|sabbath|grace|worship|sacred|faith|spirit|modeh|om shanti|gratitude|thankful|thanks)\b/i.test(name);
    if (/breath prayer/i.test(name + ' ' + String((sc && sc.h) || '')) || (spirit && /\bbreath/i.test(name))) return 'p/spirit-breath-prayer';
    return spirit || /(^|\s)grat-|\bgood things\b/i.test(id + ' ' + name) ? 'p/spirit-prayer' : 'p/breathe-guided';
  }
  // BLD 911: a breath of three parts (breath: [in, sip, out], the Physiological Sigh) shows a third word for the sip;
  // brw names the words under the circle (kids: ['Sniff', 'One more sniff', 'Whoosh']).
  // BLD 911 Round 2: breath holds. breath: [in, hold, out, rest] (Box Breathing) or [in, hold, out] with bh: true (4-7-8);
  // the circle stays still through each hold, and the hold has its own word (default Hold, and Rest for the fourth part).
  // The chime switch (BLD 928), remembered on this device (shared/gg-breath-ring.js reads the same key).
  function chimeIs() { try { return localStorage.getItem('gg-breath-chime') !== 'off'; } catch (e) { return true; } }
  function chimeBtn() { var on = chimeIs(); return '<button class="ggl-btn quiet" data-g="chime" aria-pressed="' + on + '">' + (on ? 'Chime On' : 'Chime Off') + '</button>'; }
  function brHolds(sc) { var b = sc && sc.breath; return Array.isArray(b) && (b.length >= 4 || (b.length === 3 && !!sc.bh)); }
  function brWordList(sc) {
    var n = Array.isArray(sc.breath) ? sc.breath.length : 2, three = n >= 3, four = n >= 4, hd = brHolds(sc);
    var w = Array.isArray(sc.brw) ? sc.brw : four ? ['Breathe in', 'Hold', 'Breathe out', 'Rest'] : hd ? ['Breathe in', 'Hold', 'Breathe out'] : three ? ['Breathe in', 'One more sip', 'Breathe out'] : ['Breathe in', 'Breathe out'];
    return four ? [w[0], w[1], w[2], w[3] || 'Rest'] : three ? [w[0], w[1], w[w.length - 1]] : [w[0], w[w.length - 1]];
  }
  function brWords(sc) {
    var n = Array.isArray(sc.breath) ? sc.breath.length : 2, three = n >= 3, four = n >= 4, hd = brHolds(sc);
    var w = Array.isArray(sc.brw) ? sc.brw : four ? ['Breathe in', 'Hold', 'Breathe out', 'Rest'] : hd ? ['Breathe in', 'Hold', 'Breathe out'] : three ? ['Breathe in', 'One more sip', 'Breathe out'] : ['Breathe in', 'Breathe out'];
    return '<i>' + esc(w[0]) + '</i>' + (three ? '<i class="ln-brs">' + esc(w[1]) + '</i>' : '') + '<i>' + esc(four ? w[2] : w[w.length - 1]) + '</i>' + (four ? '<i class="ln-brr">' + esc(w[3] || 'Rest') + '</i>' : '');
  }
  // BLD 911 Round 2: a candle scene that carries a breath (a Grounded Meditation breathe scene with the candle look) keeps the
  // breath clock too: its lines start on their own parts, and the flame's glow brightens on the breath in and softens on the out.
  function isBr(sc) { return !!sc && (sc.k === 'breathe' || ((sc.k === 'figure' || sc.k === 'candle' || sc.k === 'still') && Array.isArray(sc.breath))); }
  // BLD 928 (Chris, November 6, 2026): the breathing rings (shared/gg-breath-ring.js) take the circle's place in every breath
  // scene. The circle stays, unseen, as the breath clock the narration already follows (brEl), and the ring reads that same
  // clock (data-anim), so the ring, the words, and the voice turn together. Counts go up in a breathe scene; a breathing
  // exercise (sc._brx) also gets a soft chime at each turn of the breath, with Chime On or Off under the player.
  // BLD 1019: the module now draws Sunset Tide With a Path (a window that fills with sunset water, a dot on the rim, holds on
  // the rim at both ends); the hosts, the clock, the counts, and the words here are unchanged, and box, tri, and sigh map onto rim arcs.
  function brParts(sc) {
    var b = Array.isArray(sc.breath) && sc.breath.length >= 2 ? sc.breath : [4, 6], four = b.length >= 4, a = +b[0] > 0 ? +b[0] : 4, o = +b[four ? 2 : b.length - 1] > 0 ? +b[four ? 2 : b.length - 1] : 6;
    var s3 = b.length >= 3 && +b[1] > 0 ? +b[1] : 0, r4 = four && +b[3] > 0 ? +b[3] : 0, hd = sc.k === 'breathe' && brHolds(sc);
    return 'in:' + a + (s3 ? (hd ? ' hold:' : ' sip:') + s3 : '') + ' out:' + o + (r4 ? ' rest:' + r4 : '');
  }
  // BLD 989 Breath Shapes: the shape that fits the breath (sc._shape, from a gfx token, can choose it or keep the ring), and
  // the scene's own words for its sides.
  function brShape(sc) {
    if (sc._shape) return sc._shape === 'ring' ? '' : sc._shape;
    var p = brParts(sc).replace(/:[0-9.]+/g, '');
    return p === 'in hold out rest' ? 'box' : p === 'in hold out' ? 'tri' : p === 'in sip out' ? 'sigh' : '';
  }
  function brRing(sc, opt, tone) { ringNeed(); var sh = brShape(sc); return '<svg class="ggbr ln-ggbr" viewBox="0 0 240 240" aria-hidden="true" data-anim=".ln-brc" data-ph="' + brParts(sc) + '" data-opt="' + opt + '" data-tone="' + tone + '"' + (sh ? ' data-shape="' + sh + '" data-sw="' + esc(brWordList(sc).join('|')) + '"' : '') + '></svg>'; }
  function ringNeed() { if (window.GGBreathRing || ringNeed.on) return; ringNeed.on = 1; try { var el = document.createElement('script'); el.src = url('/shared/gg-breath-ring.js?v=c246'); el.async = true; document.head.appendChild(el); } catch (e) {} }
  function gfxNeed() { if (window.GGGfx || gfxNeed.on) return; gfxNeed.on = 1; try { var el = document.createElement('script'); el.src = url('/shared/gg-gfx.js?v=' + GFXJS); el.async = true; document.head.appendChild(el); } catch (e) {} }
  // A breathing exercise: a lesson whose own name is a breath (Box Breathing, Long Exhale Breathing, Physiological Sigh, Slow Bubble
  // Breath), never a prayer. A lesson can say so itself with breathEx.
  function breathEx(l) {
    if (!l) return false; if (l.breathEx != null) return !!l.breathEx; if (l.door === 'prayer') return false;
    var t = String(l.practice || '') + ' ' + String(l.title || '');
    return /\b(breath|breathing|sigh)\b/i.test(t) && !/prayer|verse|blessing/i.test(t) && (l.scenes || []).some(function (x) { return x && x.k === 'breathe'; });
  }

  // The demo camera (GWG BLD 824): z = [x, y, zoom] in the phone screen's own pixels (390 by 844) is placed in the
  // middle of the part of the screen that shows (280 by 494 in the stage), and the screen never slides past its edges.
  function demoCam(z) {
    if (!z) return 'translate(0px,0px) scale(1)';
    var k = 280 / 390, s = +z[2] || 1, W = 280, H = 606, V = 494, tx = 140 - z[0] * k * s, ty = V / 2 - z[1] * k * s;
    tx = Math.min(0, Math.max(W - W * s, tx)); ty = Math.min(0, Math.max(Math.min(0, V - H * s), ty));
    return 'translate(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px) scale(' + s + ')';
  }
  /* ---------------- scenes ---------------- */
  function scene(sc, acc) {
    var h = function (x) { return esc(x == null ? '' : x); };
    acc = acc || '#8B5E1A';
    switch (sc.k) {
      case 'title': {
        var hid = heroId(sc.hero || 'oak'), F = FRAME[hid] || { x: 50, s: 'l', w: 520 }, tl = String(sc.h || '').length;
        // BLD 908: a title may name its own painting (img); frame: {x, s, w} places it like FRAME.
        if (sc.img && sc.img !== 'tree') { F = sc.frame || { x: 50, s: SIDES[sc.side] && sc.side !== 'b' ? sc.side : 'l', w: 520 }; return '<img class="ln-hero" src="' + ART(sc.img, sc._app) + '" alt="" style="object-position:' + F.x + '% 50%"><div class="ln-shade ln-sh-' + F.s + '"></div><div class="ln-tt ln-tt-' + F.s + '" style="max-width:' + F.w + 'px"><div' + A(.5, 'ln-eb') + '>' + h(sc.eyebrow || '') + '</div><h2' + A(.9, tl > 52 ? 'ln-h4' : tl > 38 ? 'ln-h3' : tl > 24 ? 'ln-h2' : '') + '>' + h(sc.h) + '</h2>' + (sc.sub ? '<p' + A(1.5) + '>' + h(sc.sub) + '</p>' : '') + '<div' + A(1.9, 'ln-by') + '>GROW WITH GROUNDED</div></div>'; }
        // sc.heroNarrow (BLD 788): a narrow painting for phones, so a phone skips the wide one (Grounded Stories uses it).
        var hsrc = sc.heroNarrow && typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(max-width: 600px)').matches ? url('/shared/heroes/' + sc.heroNarrow + '.webp') : HERO(hid);
        return '<img class="ln-hero" src="' + hsrc + '" alt="" style="object-position:' + F.x + '% 50%"><div class="ln-shade ln-sh-' + F.s + '"></div><div class="ln-tt ln-tt-' + F.s + '" style="max-width:' + F.w + 'px"><div' + A(.5, 'ln-eb') + '>' + h(sc.eyebrow || '') + '</div><h2' + A(.9, tl > 52 ? 'ln-h4' : tl > 38 ? 'ln-h3' : tl > 24 ? 'ln-h2' : '') + '>' + h(sc.h) + '</h2>' + (sc.sub ? '<p' + A(1.5) + '>' + h(sc.sub) + '</p>' : '') + '<div' + A(1.9, 'ln-by') + '>GROW WITH GROUNDED</div></div>';
      }
      case 'parts': {
        // The six parts labeled on the painted Oak (GWG BLD 760), in the painting's own pixels (2000 by 800):
        // [delay, anchor x, y, elbow x, y, label x, y, anchor, part]. Acorns are not shown, so Fruit points to the outer crown.
        var L = [[1.0, 1405, 612, 1250, 642, 1240, 640, 'end', 0], [1.8, 1446, 566, 1590, 592, 1600, 590, 'start', 1], [2.6, 1416, 532, 1190, 532, 1180, 530, 'end', 2], [3.4, 1492, 505, 1680, 478, 1690, 476, 'start', 3], [4.2, 1268, 392, 1160, 360, 1150, 358, 'end', 4], [5.0, 1572, 340, 1690, 300, 1700, 298, 'start', 5]];
        var HALO = ' stroke="#1C1209" stroke-opacity=".62" stroke-width="7" stroke-linejoin="round" paint-order="stroke"';
        return '<svg viewBox="932 200 996 560" preserveAspectRatio="xMidYMid slice" width="960" height="540" style="position:absolute;inset:0"><defs><linearGradient id="ln-pt-l" x1="0" x2="1"><stop offset="0" stop-color="#140D07" stop-opacity=".5"/><stop offset="1" stop-color="#140D07" stop-opacity="0"/></linearGradient><linearGradient id="ln-pt-r" x1="1" x2="0"><stop offset="0" stop-color="#140D07" stop-opacity=".5"/><stop offset="1" stop-color="#140D07" stop-opacity="0"/></linearGradient><linearGradient id="ln-pt-v" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#140D07" stop-opacity=".34"/><stop offset=".2" stop-color="#140D07" stop-opacity="0"/><stop offset=".8" stop-color="#140D07" stop-opacity="0"/><stop offset="1" stop-color="#140D07" stop-opacity=".4"/></linearGradient></defs>'
          + '<image href="' + HERO('oak') + '" x="0" y="0" width="2000" height="800"/><rect x="932" y="200" width="300" height="560" fill="url(#ln-pt-l)"/><rect x="1628" y="200" width="300" height="560" fill="url(#ln-pt-r)"/><rect x="932" y="200" width="996" height="560" fill="url(#ln-pt-v)"/>'
          + L.map(function (r) { var P = PART[r[8]]; return '<g' + A(r[0]) + '><polyline points="' + r[1] + ',' + r[2] + ' ' + r[3] + ',' + r[4] + '" fill="none" stroke="#1C1209" stroke-opacity=".5" stroke-width="5"/><polyline points="' + r[1] + ',' + r[2] + ' ' + r[3] + ',' + r[4] + '" fill="none" stroke="#F6EFE2" stroke-width="2.4"/><circle cx="' + r[1] + '" cy="' + r[2] + '" r="7" fill="#F6EFE2" stroke="#1C1209" stroke-opacity=".5" stroke-width="2"/><circle cx="' + r[1] + '" cy="' + r[2] + '" r="4" fill="' + P[3] + '"/><text x="' + r[5] + '" y="' + r[6] + '" text-anchor="' + r[7] + '" font-family="Cormorant Garamond,serif" font-weight="600" font-size="36" fill="#FFF8EC"' + HALO + '>' + P[1] + '</text><text x="' + r[5] + '" y="' + (r[6] + 27) + '" text-anchor="' + r[7] + '" font-family="Barlow,sans-serif" font-weight="600" font-size="20" fill="#F7E6C4"' + HALO + '>' + P[2] + '</text></g>'; }).join('') + '</svg>';
      }
      case 'six': // the six parts as cards, with this tree's own words under each one
        return '<div class="ln-six">' + (sc.h ? '<h3' + A(.2) + '>' + h(sc.h) + '</h3>' : '') + '<div class="ln-sixg">' + PART.map(function (P, j) { var t = (sc.words || [])[j] || ''; return '<div' + A(.7 + j * (sc.gap || .7), 'ln-sx', '--k:' + P[3]) + '><b>' + P[1] + '</b><span>' + P[2] + '</span>' + (t ? '<small>' + h(t) + '</small>' : '') + '</div>'; }).join('') + '</div></div>';
      case 'big': return (sc.bg ? '<img class="ln-dm-bg" src="' + HERO(sc.bg) + '" alt=""><div class="ln-dm-shade ln-big-sh"></div>' : '') + '<div class="ln-big' + (sc.bg ? ' ln-big-on' : '') + '"><p' + A(.3) + '>' + h(sc.h) + '</p>' + (sc.sub ? '<small' + A(1.8) + '>' + h(sc.sub) + '</small>' : '') + '</div>';
      case 'points': return '<div class="ln-pts' + ((sc.items || []).length >= 6 ? ' ln-pts5 ln-pts6' : (sc.items || []).length >= 5 ? ' ln-pts5' : '') + '"><h3' + A(.2) + '>' + h(sc.h) + '</h3>' + (sc.items || []).map(function (it, j) { var a = Array.isArray(it) ? it : [it]; return '<div' + A(.9 + j * (sc.gap || 1.1), 'ln-pt') + '><span class="ln-dot" style="background:' + (a[2] || acc) + '"></span><span><b>' + h(a[0]) + '</b>' + (a[1] ? '<small>' + h(a[1]) + '</small>' : '') + '</span></div>'; }).join('') + '</div>';
      case 'trees': {
        // BLD 1199: Willow shows on the trees card only inside the Field Guide (it rests in the vault).
        var T = [['maple', 'Maple', 'Grades K to 5'], ['aspen', 'Aspen', 'Grades 6 to 8'], ['pine', 'Pine', 'Grades 9 to 12'], ['birch', 'Birch', '18 to 25'], ['oak', 'Oak', '26 to 59'], ['sequoia', 'Sequoia', '60 and up']].concat(/^\/field-guide\//.test(location.pathname) ? [['willow', 'Willow', 'Hospice']] : []).concat(sc.grove ? [['grove', 'The Grove', 'Every age, together']] : []);
        return '<div class="ln-trees"><h3' + A(.2) + '>' + h(sc.h || 'Every tree. Tend four, grow two.') + '</h3><div class="ln-trow' + (T.length > 7 ? ' ln-t8' : '') + '">' + T.map(function (x, j) { return '<div' + A(.6 + j * .4, 'ln-tr') + '><img src="' + MARK(x[0] + '-tab') + '" alt=""><b style="color:' + COL[x[0]] + '">' + x[1] + '</b><small>' + x[2] + '</small></div>'; }).join('') + '</div></div>';
      }
      case 'levels': return '<div class="ln-lv">' + (sc.levels || [['Strong', '8 to 10', '#5F7D48'], ['Steady', '5 to 7', '#8B5E1A'], ['Growing Edge', '1 to 4', '#B8612F']]).map(function (c, j) { return '<div' + A(.8 + j, 'ln-lc', '--k:' + c[2]) + '><b>' + h(c[0]) + '</b><small>' + h(c[1]) + '</small></div>'; }).join('') + '</div>';
      case 'flow': {
        var n = (sc.steps || []).length;
        return '<div class="ln-flow"><h3' + A(.2) + '>' + h(sc.h) + '</h3><div class="ln-frow" style="--n:' + n + '">' + (sc.steps || []).map(function (s, j) { return (j ? '<span' + A(.6 + j * 1.1, 'ln-arr') + '>&rarr;</span>' : '') + '<div' + A(.8 + j * 1.1, 'ln-step') + '><span class="ln-sn" style="background:' + acc + '">' + (j + 1) + '</span><b>' + h(s[0]) + '</b>' + (s[1] ? '<small>' + h(s[1]) + '</small>' : '') + '</div>'; }).join('') + '</div></div>';
      }
      case 'screen': {
        var c = COL[sc.app] || sc.color || '#3D5A73';
        return '<div class="ln-phone"><div class="ln-ptop" style="background:' + c + '">' + (sc.app && sc.app !== 'field' && sc.app !== 'site' ? '<img src="' + MARK(sc.app + '-tab') + '" alt="">' : '') + '<b>' + h(sc.app_name || '') + '</b><span>' + h(sc.title || '') + '</span></div>' + (sc.rows || []).map(function (r, j) { return '<div class="ln-prow' + (j === sc.tap ? ' ln-tgt' : '') + '"' + (j === sc.tap ? ' data-tap' : '') + '><span>' + h(r[0]) + '</span><span' + (r[2] ? ' style="color:' + r[2] + ';font-weight:600"' : '') + '>' + h(r[1] || '') + '</span></div>'; }).join('') + '</div>'
          + (sc.panel ? '<div class="ln-panel" style="border-left-color:' + (sc.panel.c || c) + '"><h4>' + h(sc.panel.h) + '</h4>' + (sc.panel.sub ? '<p>' + h(sc.panel.sub) + '</p>' : '') + ((sc.panel.items || []).length ? '<ul>' + sc.panel.items.map(function (x) { return '<li>' + h(x) + '</li>'; }).join('') + '</ul>' : '') + '</div>' : '') + (sc.tap != null ? HAND : '');
      }
      case 'tabs': return '<div class="ln-fg"><div class="ln-fgtop"' + (sc.app && COL[sc.app] && sc.app !== 'field' ? ' style="background:' + COL[sc.app] + ';color:#FFF8EC"' : '') + '><b>' + h(sc.app_name || 'Field Guide') + '</b></div><div class="ln-fgtabs">' + (sc.tabs || []).map(function (x, j) { return '<span class="' + (j === sc.tap ? 'ln-tgt' : '') + '"' + (j === sc.tap ? ' data-tap' : '') + '>' + h(x) + '</span>'; }).join('') + '</div>'
        + (sc.note ? '<div class="ln-note"><h4>' + h(sc.note.h) + '</h4><p>' + h(sc.note.p || '') + '</p></div>' : '') + '</div>' + (sc.tap != null ? HAND : '');
      case 'card': return '<div class="ln-card"><h4>' + h(sc.title) + '</h4>' + (sc.body ? '<p>' + h(sc.body) + '</p>' : '') + (sc.fields || []).map(function (f) { return '<label>' + h(f[0]) + '</label><div class="ln-in">' + h(f[1] || '') + '</div>'; }).join('') + '<div class="ln-btns">' + (sc.btns || []).map(function (b, j) { return '<span class="ln-b' + (j === 0 ? ' pri' : '') + (j === sc.tap ? ' ln-tgt' : '') + '"' + (j === sc.tap ? ' data-tap' : '') + '>' + h(b) + '</span>'; }).join('') + '</div></div>'
        + (sc.result ? '<div class="ln-res">' + h(sc.result) + '</div>' : '') + (sc.tap != null ? HAND : '');
      // Grounded Stories (BLD 784): a calm page of the story, each sentence showing as it is read. paras: [[sentence, ...], ...].
      case 'tale': {
        var tn = 0; (sc.paras || []).forEach(function (p) { p.forEach(function (x) { tn += String(x).length + 1; }); });
        var tf = tn > 800 ? 18 : tn > 520 ? 21 : tn > 380 ? 23 : tn > 240 ? 26 : tn > 120 ? 30 : 34;
        return '<div class="ln-tale" style="--k:' + acc + ';--tf:' + tf + 'px"><div' + A(.15, 'ln-eb', 'color:' + acc) + '>' + h(sc.eyebrow || 'Grounded Stories') + '</div>' + (sc.title ? '<h3' + A(.25) + '>' + h(sc.title) + '</h3>' : '')
          + '<div class="ln-tl">' + (sc._sb ? (sc.paras || []).map(function (p) { // BLD 1169: a storybook page keeps each paragraph whole, sized to itself
            var n = 0; p.forEach(function (x) { n += String(x).length + 1; });
            return '<span class="ln-tl-p" style="--tp:' + (n > 520 ? 22 : n > 380 ? 24 : n > 240 ? 26 : n > 120 ? 28 : 30) + 'px">' + p.map(function (x) { return '<span' + A(.4, 'ln-tl-s') + '>' + h(x) + '</span>'; }).join(' ') + '</span>';
          }).join('') : (sc.paras || []).map(function (p) { return p.map(function (x) { return '<span' + A(.4, 'ln-tl-s') + '>' + h(x) + '</span>'; }).join(' '); }).join('<b class="ln-tl-br"></b>')) + '</div></div>';
      }
      case 'story': return '<div class="ln-story" style="--k:' + acc + '"><div' + A(.2, 'ln-eb', 'color:' + acc) + '>' + h(sc.eyebrow || 'From the Bedside') + '</div><h3' + A(.5) + '>' + h(sc.title) + '</h3><div class="ln-st-b">' + (sc.lines || []).map(function (x, j) { return '<p' + A(1.1 + j * (sc.gap || 1.6)) + '>' + h(x) + '</p>'; }).join('') + '</div>' + (sc.lesson ? '<div' + A(1.4 + (sc.lines || []).length * (sc.gap || 1.6), 'ln-st-l') + '>' + h(sc.lesson) + '</div>' : '') + (sc.note ? '<small' + A(2, 'ln-st-n') + '>' + h(sc.note) + '</small>' : '') + '</div>';
      case 'breathe': return '<div class="ln-br" style="--k:' + acc + '"><h3' + A(.2) + '>' + h(sc.h || 'Breathe with me') + '</h3><div class="ln-brw"><div class="ln-brc"></div>' + brRing(sc, 'c' + (sc._brx ? ' h' : ''), sc._bd ? 'dark' : 'light') + '</div><div class="ln-brt">' + brWords(sc) + '</div>' + (sc.sub ? '<small' + A(.8) + '>' + h(sc.sub) + '</small>' : '') + '</div>';
      case 'words': return '<div class="ln-wd"><h3' + A(.2) + '>' + h(sc.h) + '</h3>' + (sc.items || []).map(function (x, j) { return '<p' + A(.9 + j * (sc.gap || 1.2), '', 'border-color:' + acc) + '>' + h(x) + '</p>'; }).join('') + (sc.sub ? '<small' + A(1.2 + (sc.items || []).length * (sc.gap || 1.2)) + '>' + h(sc.sub) + '</small>' : '') + '</div>';
      case 'demo': {
        // A product demo (GWG BLD 824): a real screen from the app in a phone, over the page's painting, with the words beside it.
        // sc.shot is shared/demo/<shot>.webp (a 390 by 844 phone screen). Each item is {b, s, at, z:[x, y, zoom], m:[x, y, w, h], shot}:
        // as its sentence starts, the camera glides to z, a soft ring lights m, and shot swaps the screen. An item with no b is a camera move only.
        var it = sc.items || [], DK = 280 / 390, shots = [sc.shot];
        it.forEach(function (x) { if (x.shot && shots.indexOf(x.shot) < 0) shots.push(x.shot); });
        var dimg = function (x) { return url('/shared/demo/' + x + '.webp'); };
        return '<img class="ln-dm-bg" src="' + HERO(sc.hero || 'home') + '" alt=""><div class="ln-dm-shade"></div>'
          + '<div class="ln-dm-tx' + (sc.side === 'l' ? ' ln-dm-r' : '') + '">' + (sc.eyebrow ? '<div' + A(.3, 'ln-eb') + '>' + h(sc.eyebrow) + '</div>' : '') + '<h3' + A(.6) + '>' + h(sc.h) + '</h3>'
          + '<div class="ln-dm-list' + (it.filter(function (x) { return x.b; }).length >= 5 ? ' ln-dm-list5' : '') + '">' + it.map(function (x, j) { return '<div' + A(1.2 + j * .9, 'ln-dm-pt' + (x.b ? '' : ' ln-dm-cue')) + ' data-j="' + j + '"' + (x.z ? ' data-z="' + x.z.join(',') + '"' : '') + (x.shot ? ' data-shot="' + h(x.shot) + '"' : '') + '><span class="ln-dot" style="background:' + acc + '"></span><span><b>' + h(x.b || '') + '</b>' + (x.s ? '<small>' + h(x.s) + '</small>' : '') + '</span></div>'; }).join('') + '</div></div>'
          + (sc.shot2 ? '<div' + A(.5, 'ln-dm-ph ln-dm-ph2' + (sc.side === 'l' ? ' ln-dm-l' : '')) + '><div class="ln-dm-sc"><img src="' + dimg(sc.shot2) + '" alt=""></div></div>' : '')
          + '<div' + A(.2, 'ln-dm-ph' + (sc.side === 'l' ? ' ln-dm-l' : '')) + '><div class="ln-dm-sc"><div class="ln-dm-cam" style="transform:' + demoCam(sc.z) + '">'
          + shots.map(function (x, j) { return '<img src="' + dimg(x) + '" alt="" data-shot="' + h(x) + '"' + (j ? '' : ' class="on"') + '>'; }).join('')
          + it.map(function (x, j) { return x.m ? '<span class="ln-dm-mk" data-j="' + j + '" style="left:' + (x.m[0] * DK) + 'px;top:' + (x.m[1] * DK) + 'px;width:' + (x.m[2] * DK) + 'px;height:' + (x.m[3] * DK) + 'px"></span>' : ''; }).join('')
          + '</div></div></div>';
      }
      // BLD 908 kinds (the content standard, above)
      case 'paint': {
        var ps = SIDES[sc.side] ? sc.side : 'b';
        return '<div class="ln-bd ln-bd-clear" data-d="' + (sc._d || 0) + '"><img src="' + ART(sc.img, sc._app) + '" alt=""></div>'
          + (sc.h || sc.sub ? '<div class="ln-ps ln-ps-' + ps + '"></div><div class="ln-pn ln-pn-' + ps + '">' + (sc.eyebrow ? '<div' + A(.5, 'ln-eb') + '>' + h(sc.eyebrow) + '</div>' : '') + (sc.h ? '<h3' + A(.9) + '>' + h(sc.h) + '</h3>' : '') + (sc.sub ? '<p' + A(1.7) + '>' + h(sc.sub) + '</p>' : '') + '</div>' : '');
      }
      case 'candle': {
        var C = CANDLE[sc.img] || [], g = Array.isArray(sc.glow) ? sc.glow : C.length ? C : null, cs = SIDES[sc.side] ? sc.side : (C[2] || 'l');
        var org = g ? g[0] + '% ' + g[1] + '%' : '50% 60%', ci = Array.isArray(sc.items) ? sc.items : [];
        return '<div class="ln-bd ln-bd-clear ln-bd-slow"><img src="' + ART(sc.img, sc._app) + '" alt="" style="transform-origin:' + org + '"></div>'
          + (g ? '<div class="ln-cd-glow" style="left:' + g[0] + '%;top:' + g[1] + '%"></div>' : '<div class="ln-cd-all"></div>')
          + '<div class="ln-ps ln-ps-' + cs + '"></div><div class="ln-pn ln-cd ln-pn-' + cs + cdFit(ci, sc.sub) + '">' + (sc.eyebrow ? '<div' + A(.5, 'ln-eb') + '>' + h(sc.eyebrow) + '</div>' : '') + (sc.h ? '<h3' + A(.8) + '>' + h(sc.h) + '</h3>' : '')
          + ci.map(function (x, j) { return '<p' + A(1.2 + j * (sc.gap || 1.2), 'ln-cd-l') + '>' + h(x) + '</p>'; }).join('')
          + (sc.sub ? '<p' + A(1.5 + ci.length * (sc.gap || 1.2), 'ln-cd-s') + '>' + h(sc.sub) + '</p>' : '') + '</div>';
      }
      case 'figure': {
        var fs = sc.side === 'r' ? 'r' : 'l';
        return '<div class="ln-bd ln-bd-clear ln-bd-slow" data-d="' + (sc._d || 0) + '"><img src="' + ART(sc.img, sc._app) + '" alt=""></div>'
          + '<div class="ln-ps ln-ps-' + fs + '"></div>'
          + '<div class="ln-fg3 ln-fg3-' + (fs === 'l' ? 'r' : 'l') + '" style="--k:' + acc + '"><div class="ln-fgb">' + (Array.isArray(sc.breath) ? '<div class="ln-brc"></div>' + brRing(sc, '', 'dark') : '') + '</div></div>'  // BLD 990: a move with no breath shows no ring
          + '<div class="ln-pn ln-pn-' + fs + '">' + (sc.eyebrow ? '<div' + A(.5, 'ln-eb') + '>' + h(sc.eyebrow) + '</div>' : '') + (sc.h ? '<h3' + A(.8) + '>' + h(sc.h) + '</h3>' : '') + (sc.sub ? '<p' + A(1.5) + '>' + h(sc.sub) + '</p>' : '')
          + (Array.isArray(sc.breath) ? '<div class="ln-brt ln-fg-brt"><i>Breathe in</i><i>Breathe out</i></div>' : '') + '</div>';
      }
      // BLD 970: a still scene, the painting full and clear, the words in a panel on its open side, and the breath ring
      // and its words under them when the scene carries a breath.
      case 'still': {
        var S = STILL[sc.img] || { s: 'l', w: 400 }, ss = S.s, si = Array.isArray(sc.items) ? sc.items : [];
        return '<div class="ln-bd ln-bd-clear ln-bd-slow"><img src="' + ART(sc.img, sc._app) + '" alt=""></div><div class="ln-ps ln-sps-' + ss + '"></div>'
          + '<div class="ln-pn ln-cd ln-sp ln-pn-' + ss + cdFit(si, sc.sub) + '" style="width:' + S.w + 'px">' + (sc.eyebrow ? '<div' + A(.5, 'ln-eb') + '>' + h(sc.eyebrow) + '</div>' : '') + (sc.h ? '<h3' + A(.8) + '>' + h(sc.h) + '</h3>' : '')
          + si.map(function (x, j) { return '<p' + A(1.2 + j * (sc.gap || 1.2), 'ln-cd-l') + '>' + h(x) + '</p>'; }).join('')
          + (sc.sub ? '<p' + A(1.5 + si.length * (sc.gap || 1.2), 'ln-cd-s') + '>' + h(sc.sub) + '</p>' : '')
          + (Array.isArray(sc.breath) ? '<div class="ln-spb" style="--k:' + acc + '"><div class="ln-brc"></div>' + brRing(sc, sc._k0 === 'breathe' ? 'c' + (sc._brx ? ' h' : '') : '', 'dark') + '</div><div class="ln-brt ln-fg-brt">' + brWords(sc) + '</div>' : '') + '</div>';
      }
      case 'quiz': return '<div class="ln-qz"><div' + A(.2, 'ln-eb', 'color:' + acc) + '>You\'ve Got It</div><h3' + A(.5) + '>' + h(sc.q) + '</h3></div>';
      case 'end': return '<div class="ln-end"><div' + A(.15, 'ln-endck', 'background:' + (sc.ok ? '#5F7D48' : acc)) + '>' + (sc.ok ? IC.check : IC.play) + '</div><div' + A(.5, 'ln-eb', 'color:' + acc) + '>' + h(sc.eyebrow) + '</div><h2' + A(.8) + '>' + h(sc.h) + '</h2>' + (sc.sub ? '<p' + A(1.3) + '>' + h(sc.sub) + '</p>' : '') + (sc.count ? '<small' + A(1.6) + '>' + h(sc.count) + '</small>' : '') + '</div>';
    }
    return '';
  }

  /* ---------------- styles ---------------- */
  function css() {
    if ($('#ggl-css')) return;
    var s = document.createElement('style'); s.id = 'ggl-css';
    s.textContent = [
      // a player placed outside a .ggl wrapper (Heartwood) gets the same tokens, so its Play button keeps its color (GWG BLD 797).
      '.ggl,.ggl-player:not(.ggl .ggl-player){--ggl-acc:var(--gold,#8B5E1A);--ggl-line:var(--line,#DDD0B8);--ggl-card:var(--card,#FFFCF6);--ggl-ink:var(--ink,#2C1810);--ggl-soft:var(--ink-soft,#6B5A4D);--ggl-deep:var(--bg-deep,#F2ECE0);--ggl-scale:var(--scale,1);}',
      '.ln-list{display:grid;gap:8px;margin-top:10px;}',
      '.ln-item{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:10px 12px;border:1px solid var(--ggl-line);border-radius:12px;background:var(--ggl-card);color:var(--ggl-ink);font:inherit;cursor:pointer;min-height:56px;}',
      '.ln-item:hover{border-color:var(--ggl-acc);}.ln-item>svg{width:22px;height:22px;color:var(--ggl-acc);flex:none;}',
      '.ln-n{width:34px;height:34px;border-radius:50%;background:var(--ggl-deep);color:var(--ggl-acc);display:grid;place-items:center;font-weight:700;flex:none;}',
      '.ln-item.done .ln-n{background:#5F7D48;color:#fff;}.ln-n svg{width:18px;height:18px;}',
      '.ln-t{flex:1;min-width:0;}.ln-t b{display:block;}.ln-t small{color:var(--ggl-soft);}',
      '.ln-for,.ggl-for{display:inline-block;font-size:13px;line-height:1.3;font-weight:600;letter-spacing:.2px;color:var(--ggl-soft);border:1px solid var(--ggl-line);border-radius:999px;padding:1px 9px;margin:3px 0 2px;}.ln-t .ln-for{display:table;margin:4px 0 3px;}.ggl-for{margin:0 0 10px;}',
      '.ggl-player{margin-top:6px;}',
      '.ln-stage{position:relative;aspect-ratio:16/9;border-radius:18px;overflow:hidden;background:#F2ECE0;border:1px solid var(--ggl-line);}',
      '.ln-wm{position:absolute;z-index:6;display:flex;align-items:center;gap:6px;color:#5B4636;font:600 12px/1.1 Barlow,system-ui,sans-serif;pointer-events:none;user-select:none;-webkit-user-select:none;opacity:.92;white-space:nowrap;}.ln-wm img{width:24px;height:24px;border-radius:6px;}.ln-wm i{font-style:normal;}.ln-wm-tl{left:12px;top:12px;}.ln-wm-br{right:12px;bottom:12px;}',
      '.ln-on-cover .ln-wm{color:#FFFFFF;}.ln-on-end .ln-wm-br{display:none;}.ln-on-demo .ln-wm-br{display:none;}',
      '.ggl-small .ln-wm span{display:none;}.ggl-small .ln-wm img{width:15px;height:15px;border-radius:4px;}.ggl-small .ln-wm-tl{left:5px;top:5px;}.ggl-small .ln-wm-br{right:5px;bottom:5px;}.ggl-small .ln-tt{top:86px;}.ggl-small .ln-six{padding-top:84px;}',
      '.ln-prog{display:flex;gap:5px;margin:10px 0;}.ln-prog span{flex:1;height:5px;border-radius:3px;background:var(--ggl-line);}.ln-prog span.on{background:var(--ggl-acc);}',
      '.ln-tap{font-size:14px;color:var(--ggl-ink);margin-left:6px;}',
      '.ln-cap{font-size:calc(19px * var(--ggl-scale));line-height:1.5;min-height:3em;margin:6px 0;color:var(--ggl-ink);}.ln-cap .w.on{color:var(--ggl-acc);}',
      /* beats: items wait for their sentence; a pause-and-do ring */
      '.go .ln-canvas .a.hold{opacity:0;transform:translateY(14px);}',
      '.ln-cap .w{transition:color .3s ease;}',
      '.ln-wait{position:absolute;right:3%;bottom:5%;display:flex;align-items:center;gap:10px;background:rgba(255,252,246,.94);border:1px solid #DDD0B8;border-radius:999px;padding:6px 16px 6px 6px;color:#2C1810;font-size:clamp(13px,2.2vw,17px);font-weight:600;box-shadow:0 4px 14px rgba(44,24,16,.12);z-index:3;}',
      '.ln-wait svg{width:clamp(30px,6vw,44px);height:clamp(30px,6vw,44px);transform:rotate(-90deg);}',
      '.ln-wt0{fill:none;stroke:#E8DCC6;stroke-width:4;}.ln-wt1{fill:none;stroke:var(--ggl-acc,#8B5E1A);stroke-width:4;stroke-linecap:round;stroke-dasharray:119.4;stroke-dashoffset:0;transition-property:stroke-dashoffset;transition-timing-function:linear;}',
      '.ln-wait.run .ln-wt1{stroke-dashoffset:119.4;}',
      '@media (prefers-reduced-motion:reduce){.ln-wt1{transition:none !important;}}',
      '.ln-pts5{padding-top:34px;}.ln-pts5 h3{margin-bottom:14px;}.ln-pts5 .ln-pt{margin-bottom:11px;}',
      // BLD 994: six rows (Oak's welcome) sit closer, a little smaller, so the last row stays inside the frame.
      '.ln-pts.ln-pts6{padding-top:26px;}.ln-pts.ln-pts6 h3{font-size:40px;margin-bottom:10px;}.ln-pts6 .ln-pt{margin-bottom:6px;font-size:25px;line-height:1.18;}.ln-pts6 .ln-pt small{font-size:19px;margin-top:1px;}.ln-pts6 .ln-dot{margin-top:8px;}',
      '.ln-copyline{display:block;font-size:13px;line-height:1.4;color:var(--ggl-soft,#6B5A4D);margin-top:6px;}',
      '.ggl-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:10px 18px;border-radius:12px;border:1.5px solid var(--ggl-acc);background:transparent;color:var(--ggl-acc);font:inherit;font-weight:600;cursor:pointer;text-align:center;line-height:1.2;}',
      '.ggl-btn.pri{background:var(--ggl-acc);color:#FFF8EC;}.ggl-btn.quiet{border-color:var(--ggl-line);color:var(--ggl-soft);}',
      // dark mode accents are light, so the filled Play button takes dark text there, like .btn-primary in style.css (GWG BLD 788)
      '@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .ggl-btn.pri{color:#1F1A14;}}:root[data-theme="dark"] .ggl-btn.pri{color:#1F1A14;}',
      '.ggl-btn svg{width:20px;height:20px;flex:none;}.ggl-btn:focus-visible,.ln-item:focus-visible{outline:3px solid var(--ggl-acc);outline-offset:2px;}',
      /* Read Instead (BLD 756): the whole script as text, one tap away */
      '.ln-read{margin:12px 0 4px;padding:16px 18px;border:1px solid var(--ggl-line);border-radius:14px;background:var(--ggl-card);color:var(--ggl-ink);font-size:calc(18px * var(--ggl-scale));line-height:1.6;}.ln-read[hidden]{display:none;}',
      '.ln-read h3{font-family:Cormorant Garamond,Georgia,serif;font-size:1.45em;line-height:1.2;margin:0 0 4px;}.ln-read h4{font-size:1em;margin:16px 0 4px;color:var(--ggl-ink);}.ln-read p{margin:0 0 8px;}.ln-read .ln-rd-do{display:block;font-style:italic;color:var(--ggl-soft);margin:2px 0 8px;}',
      '.ln-read a{color:inherit;text-decoration:underline;text-underline-offset:3px;}.ln-read ol{margin:4px 0 8px;padding-left:1.4em;}.ln-read .ln-rd-q{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0;}.ln-read .ln-rd-end{margin-top:14px;padding-top:10px;border-top:1px solid var(--ggl-line);}.ln-read .gg-src-line,.ln-read small{display:block;color:var(--ggl-soft);font-size:.8em;margin-top:6px;}',
      '.ln-ctl{display:flex;gap:8px;align-items:center;flex-wrap:wrap;}.ln-ctl .ggl-cn{margin-left:auto;color:var(--ggl-soft);font-size:15px;}',
      '.ln-opts{display:grid;gap:8px;margin:8px 0;}.ln-opts .ggl-btn{justify-content:flex-start;text-align:left;white-space:normal;min-height:52px;border-color:var(--ggl-line);color:var(--ggl-ink);font-weight:500;}',
      '.ln-opts .ln-right,.ln-rd-q .ln-right{border-color:#5F7D48 !important;background:rgba(95,125,72,.14) !important;}.ln-opts .ln-wrong,.ln-rd-q .ln-wrong{border-color:#B8612F !important;}',
      '.ln-yes b{color:#5F7D48;}.ln-no b{color:#A0532A;}.ln-yes,.ln-no{color:var(--ggl-ink);}@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .ln-yes b{color:#A9C98F;}:root:not([data-theme="light"]) .ln-no b{color:#EBA27E;}}:root[data-theme="dark"] .ln-yes b{color:#A9C98F;}:root[data-theme="dark"] .ln-no b{color:#EBA27E;}',
      /* the closing scene: buttons sit on the screen when there is room, under it on small phones */
      '.ggl-endbar{display:none;flex-wrap:wrap;gap:8px;justify-content:center;margin:12px 0 4px;}.ggl-endbar.on{display:flex;}',
      '.ggl-endbar.over{position:absolute;left:0;right:0;bottom:6%;margin:0;padding:0 16px;}',
      '.ggl-endbar.over .ggl-btn.quiet{background:#FFFCF6;border-color:#DDD0B8;color:#6B5A4D;}.ggl-endbar.over .ggl-btn:not(.pri){background:#FFFCF6;}',
      '.ggl-endbar .ggl-btn{min-width:150px;}',
      '.ln-ctl.ln-ctl-end [data-g="play"],.ln-ctl.ln-ctl-end [data-g="next"]{display:none;}',
      '.ln-end{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding:58px 70px 0;text-align:center;}',
      '.ln-endck{width:84px;height:84px;border-radius:50%;display:grid;place-items:center;color:#fff;}.ln-endck svg{width:46px;height:46px;}',
      '.ln-end .ln-eb{margin-top:18px;}.ln-end h2{font-family:\'Cormorant Garamond\',serif;font-weight:600;font-size:50px;line-height:1.08;margin:8px 0 0;max-width:780px;text-wrap:balance;}',
      '.ln-end p{font-size:25px;color:#6B5A4D;margin:14px 0 0;}.ln-end small{display:block;font-size:19px;color:#6B5A4D;margin-top:10px;}',
      '.ggl-small .ln-end{padding-top:86px;}.ggl-small .ln-end h2{font-size:60px;}.ggl-small .ln-end p{font-size:30px;}',
      '.ln-six{padding:64px 50px 40px;}.ln-six h3{font-family:\'Cormorant Garamond\',serif;font-weight:600;font-size:42px;margin:0 0 22px;}',
      '.ln-sixg{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;}',
      '.ln-sx{background:#FFFCF6;border:1px solid #DDD0B8;border-top:7px solid var(--k);border-radius:16px;padding:16px 18px;min-height:168px;}',
      '.ln-sx b{display:block;font-family:\'Cormorant Garamond\',serif;font-size:32px;color:var(--k);line-height:1;}.ln-sx span{display:block;font-size:19px;font-weight:600;margin-top:4px;}.ln-sx small{display:block;font-size:17px;color:#6B5A4D;margin-top:6px;line-height:1.3;}',
      /* the Learn tab inside a tree app */
      '.ggl-app{position:fixed;inset:0;z-index:2147483000;overflow-y:auto;-webkit-overflow-scrolling:touch;background:#F7F2E8;--ggl-line:#DDD0B8;--ggl-card:#FFFCF6;--ggl-ink:#2C1810;--ggl-soft:#6B5A4D;--ggl-deep:#EFE6D4;color:var(--ggl-ink);font-family:Barlow,system-ui,sans-serif;}',
      // shared/gg-listen.js styles its own Listen bar as .ggl (display:flex); two classes here keep the Learn overlay a plain block (GWG BLD 787).
      '.ggl.ggl-app{display:block;flex-wrap:nowrap;gap:0;margin:0;align-items:normal;min-width:0;}',
      ':root[data-theme="dark"] .ggl-app{background:#1B1714;--ggl-line:#3D352D;--ggl-card:#26211C;--ggl-ink:#F2EADC;--ggl-soft:#C4B8A6;--ggl-deep:#332B24;}',
      '@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .ggl-app{background:#1B1714;--ggl-line:#3D352D;--ggl-card:#26211C;--ggl-ink:#F2EADC;--ggl-soft:#C4B8A6;--ggl-deep:#332B24;}}',
      '.ggl-top{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:10px;padding:10px 14px;padding-top:calc(10px + env(safe-area-inset-top,0px));background:var(--ggl-bar);color:#FFF8EC;}',
      '.ggl-top img{width:36px;height:36px;border-radius:9px;}.ggl-top b{font-family:\'Cormorant Garamond\',serif;font-size:24px;font-weight:600;flex:1;min-width:0;}',
      // Chris, November 13, 2026 (a phone showed the Back button over the title): the title stays on one line and the button keeps its size; on a phone the button reads Back.
      '.ggl-top b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}.ggl-x{flex:none;white-space:nowrap;}.ggl-xs{display:none;}@media (max-width:560px){.ggl-xf{display:none;}.ggl-xs{display:inline;}}',
      '.ggl-x{min-height:44px;padding:8px 14px;border-radius:10px;border:1.5px solid rgba(255,248,236,.7);background:transparent;color:#FFF8EC;font:inherit;font-weight:600;cursor:pointer;}',
      '.ggl-in{max-width:880px;margin:0 auto;padding:22px 16px calc(60px + env(safe-area-inset-bottom,0px));}',
      '.ggl-in h1{font-family:\'Cormorant Garamond\',serif;font-weight:600;font-size:36px;line-height:1.1;margin:6px 0 8px;}.ggl-in h3{font-family:\'Cormorant Garamond\',serif;font-weight:600;font-size:26px;margin:0;}',
      '.ggl-eb{font-family:\'Barlow Condensed\',sans-serif;font-weight:600;letter-spacing:1.5px;text-transform:uppercase;font-size:15px;color:var(--ggl-acc);}',
      ':root[data-theme="dark"] .ggl-app .ggl-eb,:root[data-theme="dark"] .ggl-app .ln-n{color:var(--ggl-lite);}',
      '@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .ggl-app .ggl-eb,:root:not([data-theme="light"]) .ggl-app .ln-n{color:var(--ggl-lite);}}',
      '.ggl-in h1:focus{outline:none;}.ggl-muted{color:var(--ggl-soft);}.ggl-card{background:var(--ggl-card);border:1px solid var(--ggl-line);border-radius:16px;padding:16px 18px;margin-top:14px;}',
      '.ggl-spread{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;flex-wrap:wrap;}.ggl-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;}',
      '.ggl-link{background:none;border:0;padding:8px 0;font:inherit;font-weight:600;color:var(--ggl-acc);cursor:pointer;min-height:44px;}',
      ':root[data-theme="dark"] .ggl-app .ggl-link,:root[data-theme="dark"] .ggl-app .ln-item>svg{color:var(--ggl-lite);}',
      '@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .ggl-app .ggl-link,:root:not([data-theme="light"]) .ggl-app .ln-item>svg{color:var(--ggl-lite);}}',
      ':root[data-theme="dark"] .ggl-app .ggl-btn:not(.pri):not(.quiet){color:var(--ggl-lite);border-color:var(--ggl-lite);}',
      '@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .ggl-app .ggl-btn:not(.pri):not(.quiet){color:var(--ggl-lite);border-color:var(--ggl-lite);}}',
      '.ggl-endbar.over .ggl-btn:not(.pri):not(.quiet){color:var(--ggl-acc) !important;border-color:var(--ggl-acc) !important;}',
      '.ggl-app .ln-cap .w.on{color:var(--ggl-lite,var(--ggl-acc));}',
      /* Willow Learn: From the Bedside, breathing, words to say, the story link, and support videos */
      '.ln-story{position:absolute;inset:34px 60px;background:#FFFCF6;border:1px solid #DDD0B8;border-left:10px solid var(--k);border-radius:20px;padding:30px 40px;}',
      '.ln-story h3{font-family:\'Cormorant Garamond\',serif;font-weight:600;font-size:42px;line-height:1.05;margin:6px 0 14px;}',
      '.ln-st-b p{font-size:23px;line-height:1.38;margin:0 0 10px;color:#3A2A1E;}',
      '.ln-st-l{font-family:\'Cormorant Garamond\',serif;font-style:italic;font-size:30px;line-height:1.2;color:var(--k);margin-top:14px;}',
      /* Grounded Stories (BLD 784): the tale scene. On a phone the stage shows the sentence being read, large. */
      '.ln-tale{position:absolute;inset:30px 56px;background:#FFFCF6;border:1px solid #DDD0B8;border-top:8px solid var(--k);border-radius:20px;padding:24px 40px;overflow:hidden;}',
      '.ln-tale .ln-eb{font-size:15px;}.ln-tale h3{font-family:\'Cormorant Garamond\',serif;font-weight:600;font-size:26px;line-height:1.1;margin:2px 0 14px;color:#6B5A4D;}',
      '.ln-tl{font-family:\'Cormorant Garamond\',Georgia,serif;font-size:var(--tf,24px);line-height:1.42;color:#2C1810;}.ln-tl-br{display:block;height:.55em;}',
      '.ggl-small .ln-tale{padding:40px 50px;}.ggl-small .ln-tale .ln-eb{font-size:30px;}.ggl-small .ln-tale h3{font-size:44px;}.ggl-small .ln-tl{font-size:52px;line-height:1.25;}.ggl-small .ln-tl-br{display:none;}',
      '.ggl-small .ln-tl-s.hold{display:none;}', '.ggl-small .ln-tl-s:has(~ .ln-tl-s:not(.hold)){display:none;}',
      /* Storybooks (BLD 1169): the painting fills the stage and fades to the next as its paragraph starts; the words sit on a soft
         cream card along the top (the scenes are painted with their people and objects low in the frame), so they read the same
         in light and dark. On a phone the sentence being read sits over the painting's sky. */
      '.ln-sb{position:absolute;inset:0;overflow:hidden;z-index:-1;background:#2E2118;}.ln-sb img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity 1.6s ease;}.ln-sb img.on{opacity:1;}',
      '.go .ln-sb img.on{animation:lnDrS 60s ease-out both;}.ln-sb-sh{position:absolute;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(180deg,rgba(20,13,7,.16) 0%,rgba(20,13,7,0) 18%,rgba(20,13,7,0) 46%,rgba(20,13,7,.34) 100%);}',
      '.ln-sbon .ln-tale{inset:54px 56px auto;max-height:calc(100% - 80px);background:rgba(255,252,246,.92);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);border-color:rgba(221,208,184,.85);box-shadow:0 10px 34px rgba(20,13,7,.32);padding:16px 34px 20px;}',
      '.ln-sbon .ln-tale h3{display:none;}.ln-sbon .ln-tale .ln-eb{margin-bottom:6px;}.ln-sbon .ln-tl-p{display:block;}.ln-sbon .ln-tl-p+.ln-tl-p{margin-top:.55em;}',
      '.ln-sbp .ln-tl-p{display:none;}.ln-sbp .ln-tl-p.cur{display:block;margin-top:0;font-size:var(--tp,26px);line-height:1.38;}',
      '.ggl-small .ln-sbon .ln-tale{inset:40px 22px auto;max-height:calc(100% - 58px);padding:18px 30px 20px;border-top-width:6px;}.ggl-small .ln-sbon .ln-tale .ln-eb{display:none;}.ggl-small .ln-sbon .ln-tl,.ggl-small .ln-sbp .ln-tl-p.cur{font-size:42px;line-height:1.22;}',
      '.ln-st-n{position:absolute;right:30px;bottom:16px;font-size:16px;color:#6B5A4D;}',
      '.ln-br{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;padding-top:40px;text-align:center;}',
      '.ln-br h3{font-family:\'Cormorant Garamond\',serif;font-weight:600;font-size:44px;margin:0;}.ln-br small{font-size:22px;color:#6B5A4D;margin-top:14px;max-width:700px;}',
      '.ln-brw{position:relative;width:270px;height:270px;margin-top:18px;display:grid;place-items:center;}',
      '.ln-brw .ln-brc,.ln-fgb .ln-brc{opacity:0 !important;}.ln-brw svg.ggbr,.ln-fgb svg.ggbr{position:absolute;inset:0;width:100%;height:100%;display:block;overflow:visible;}.ln-3d .ln-fgb svg.ggbr{opacity:.8;}.ln-br .ln-brt{margin-top:10px;}',
      '.ln-brc{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle,var(--k) 0%,rgba(255,252,246,0) 72%);opacity:.55;transform:scale(.45);}',
      '.go .ln-brc{animation:lnBr 10s ease-in-out infinite;}',
      '.ln-brt{position:relative;font-family:\'Cormorant Garamond\',serif;font-size:36px;font-weight:600;height:44px;width:300px;}',
      '.ln-brt i{position:absolute;left:0;right:0;font-style:normal;opacity:0;}',
      '.ln-brt i.ln-brs{animation:none;}',
      '.go .ln-brt i:first-child{animation:lnIn 10s linear infinite;}.go .ln-brt i:last-child{animation:lnOut 10s linear infinite;}',
      '@keyframes lnBr{0%{transform:scale(.45)}40%{transform:scale(1)}100%{transform:scale(.45)}}',
      '@keyframes lnIn{0%,36%{opacity:1}38%,100%{opacity:0}}@keyframes lnOut{0%,38%{opacity:0}40%,96%{opacity:1}100%{opacity:0}}',   // BLD 1046a: one word at a time, the next full at the turn
      '.ln-wd{position:absolute;inset:0;padding:44px 80px;}.ln-wd h3{font-family:\'Cormorant Garamond\',serif;font-weight:600;font-size:44px;margin:0 0 20px;}',
      '.ln-wd p{font-family:\'Cormorant Garamond\',serif;font-style:italic;font-size:36px;line-height:1.15;margin:0 0 14px;padding-left:20px;border-left:5px solid #8B5E1A;}.ln-wd small{display:block;font-size:21px;color:#6B5A4D;margin-top:8px;}',
      '.ggl-small .ln-st-b{display:none;}.ggl-small .ln-story{padding:44px 54px;}.ggl-small .ln-story h3{font-size:66px;margin-top:14px;}.ggl-small .ln-st-l{font-size:52px;margin-top:26px;}.ggl-small .ln-st-n{font-size:26px;}.ggl-small .ln-st-l{transition-delay:1.2s !important;}.ggl-small .ln-story .ln-eb{font-size:28px;}',
      '.ln-link{margin:0 0 8px;}.ln-link:empty{display:none;}.ln-link a{display:inline-flex;align-items:center;min-height:44px;font-weight:600;color:var(--ggl-acc);}.ln-link .gg-src a,.ln-link .gg-src-line a{display:inline;min-height:0;font-weight:inherit;}',
      ':root[data-theme="dark"] .ggl-app .ln-link a{color:var(--ggl-lite);}@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .ggl-app .ln-link a{color:var(--ggl-lite);}}',
      '.ln-mu{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;font-size:14px;margin:8px 0 0;}.ln-mu-k{font-weight:600;}.ln-mu select{font:inherit;font-size:14px;padding:4px 6px;border-radius:8px;background:transparent;color:inherit;border:1px solid currentColor;}.ln-mu select option{color:#2C1810;background:#FFFCF6;}.ln-mu-b{font:inherit;font-size:14px;padding:5px 10px;border-radius:999px;border:1px solid currentColor;background:transparent;color:inherit;cursor:pointer;}.ggl-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;}',
      '.ln-crisis{margin:8px 2px 0;padding:0;font-size:13px;line-height:1.5;opacity:.75;}.ln-crisis b{font-weight:600;margin-right:6px;}',
      '.ggl-sup{margin-top:22px;}.ggl-sup>p{margin:4px 0 0;}.ggl-sup .ggl-card{border-left:6px solid var(--ggl-bar,var(--ggl-acc));}',
      // Written pages (GWG BLD 787)
      '.ggl-pg-eb{margin:14px 0 0;}.ggl-page{margin-top:2px;}.ggl-pg{font-size:calc(17px * var(--ggl-scale,1));line-height:1.65;margin-top:12px;}.ggl-pg h2{font-family:\'Cormorant Garamond\',serif;font-weight:600;font-size:26px;line-height:1.15;margin:22px 0 6px;}',
      '.ggl-pg-link a{font-weight:600;color:var(--ggl-acc);}.ggl-pg p{margin:0 0 10px;}.ggl-pg ul{margin:0 0 12px;padding-left:22px;}.ggl-pg li{margin:5px 0;}.ggl-pg-lead{font-size:1.08em;}.ggl-pg-lab{margin:12px 0 4px !important;}.ggl-pg-src{margin-top:8px;color:var(--ggl-soft);}.ggl-pg-src a{color:inherit;}',
      ':root[data-theme="dark"] .ggl-app .ggl-pg-link a{color:var(--ggl-lite);}@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .ggl-app .ggl-pg-link a{color:var(--ggl-lite);}}',
      // Learn opens to category cards (BLD 725); each opens to its videos.
      // The top (GWG BLD 790): a search bar and category tabs, like the tree pages' When Life Changes.
      '.ggl-find{margin-top:14px;}.ggl-q{display:block;width:100%;box-sizing:border-box;min-height:48px;padding:10px 14px;border:1.5px solid var(--ggl-line);border-radius:12px;background:var(--ggl-card);color:var(--ggl-ink);font:inherit;font-size:17px;}.ggl-q::placeholder{color:var(--ggl-soft);opacity:1;}.ggl-q:focus-visible{outline:3px solid var(--ggl-acc);outline-offset:2px;border-color:var(--ggl-acc);}',
      '.ggl-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px;}.ggl-chip{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:8px 16px;border-radius:999px;border:1.5px solid var(--ggl-line);background:var(--ggl-card);color:var(--ggl-ink);font:inherit;font-weight:600;font-size:16px;cursor:pointer;line-height:1.2;text-align:left;}.ggl-chip:hover{border-color:var(--ggl-acc);}.ggl-chip.on{background:var(--ggl-acc);border-color:var(--ggl-acc);color:#FFF8EC;}.ggl-chip svg{width:18px;height:18px;flex:none;}',
      ':root[data-theme="dark"] .ggl-app .ggl-chip.on{background:var(--ggl-lite);border-color:var(--ggl-lite);color:#1F1A14;}@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .ggl-app .ggl-chip.on{background:var(--ggl-lite);border-color:var(--ggl-lite);color:#1F1A14;}}',
      '.ggl-chip:focus-visible,.ggl-cat:focus-visible{outline:3px solid var(--ggl-acc);outline-offset:2px;}:root[data-theme="dark"] .ggl-app .ggl-chip:focus-visible,:root[data-theme="dark"] .ggl-app .ggl-cat:focus-visible{outline-color:var(--ggl-lite);}@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .ggl-app .ggl-chip:focus-visible,:root:not([data-theme="light"]) .ggl-app .ggl-cat:focus-visible{outline-color:var(--ggl-lite);}}',
      '.ggl-res{margin-top:14px;}.ggl-res .ln-list{display:grid;gap:8px;}.ggl-res .ln-t small{display:block;}.ggl-res-k{display:block;font-size:14px;font-weight:600;color:var(--ggl-soft);margin-top:1px;}',
      '.ggl-cats{display:grid;gap:12px;margin-top:14px;}@media(min-width:720px){.ggl-cats{grid-template-columns:1fr 1fr;}}.ggl-cat{display:block;width:100%;text-align:left;font:inherit;color:inherit;cursor:pointer;margin-top:0;border-left:6px solid var(--ggl-bar,var(--ggl-acc));}.ggl-cat:hover{border-color:var(--ggl-acc);}.ggl-cat h3{margin:2px 0 4px;}.ggl-cat .ggl-cat-n{margin:8px 0 0;font-weight:600;font-size:15px;}.ggl-cat .ggl-cat-go{float:right;opacity:.7;}',
      /* the demo scene (GWG BLD 824): a real app screen in a phone, over the painting */
      '.ln-dm-bg{position:absolute;inset:-20px;width:calc(100% + 40px);height:calc(100% + 40px);object-fit:cover;filter:blur(10px) saturate(1.05);transform:scale(1.02);}',
      '.go .ln-dm-bg{animation:lnDmKb 24s ease-out both;}@keyframes lnDmKb{from{transform:scale(1.02)}to{transform:scale(1.12) translateX(-12px)}}',
      '.ln-dm-shade{position:absolute;inset:0;background:linear-gradient(90deg,rgba(20,13,7,.78) 0%,rgba(20,13,7,.6) 46%,rgba(20,13,7,.28) 100%);}',
      '.ln-big-sh{background:rgba(20,13,7,.62);}.ln-big-on{color:#F6EFE2;}.ln-big-on p{text-shadow:0 2px 14px rgba(0,0,0,.45);}.ln-big-on small{color:#E9D7B4 !important;}',
      '.ln-dm-tx{position:absolute;left:56px;top:56px;width:470px;color:#F6EFE2;}.ln-dm-tx.ln-dm-r{left:auto;right:52px;}',
      '.ln-dm-tx h3{font-family:\'Cormorant Garamond\',serif;font-weight:600;font-size:46px;line-height:1.04;margin:6px 0 22px;text-wrap:balance;text-shadow:0 2px 12px rgba(0,0,0,.4);}',
      '.ln-dm-pt{display:flex;gap:14px;align-items:flex-start;margin:0 0 16px;font-size:25px;line-height:1.22;}.ln-dm-pt b{font-weight:600;}.ln-dm-pt small{display:block;font-size:19px;color:#E9D7B4;margin-top:3px;line-height:1.3;}',
      '.ln-dm-pt .ln-dot{width:13px;height:13px;margin-top:9px;box-shadow:0 0 0 3px rgba(246,239,226,.25);}.ln-dm-cue{display:none;}',
      // BLD 994: a demo list of five or more rows sits closer, so the last row stays inside the frame.
      '.ln-dm-list5 .ln-dm-pt{margin-bottom:9px;font-size:23px;line-height:1.18;}.ln-dm-list5 .ln-dm-pt small{font-size:18px;margin-top:2px;line-height:1.24;}.ln-dm-list5 .ln-dm-pt .ln-dot{margin-top:8px;}',
      '.ln-dm-ph{position:absolute;left:600px;top:36px;width:300px;height:626px;padding:10px;box-sizing:border-box;border-radius:46px;background:linear-gradient(145deg,#3A2C22,#14100C);box-shadow:0 34px 70px rgba(0,0,0,.5),inset 0 0 0 1.5px rgba(255,240,210,.18);}',
      '.ln-dm-ph.ln-dm-l{left:64px;}.ln-dm-ph2{left:470px;top:84px;transform:scale(.82) rotate(-5deg) !important;transform-origin:50% 0;opacity:.0;filter:brightness(.82);}.go .ln-dm-ph2{opacity:.92;}.ln-dm-ph2.ln-dm-l{left:200px;transform:scale(.82) rotate(5deg) !important;}',
      '.ln-dm-sc{position:relative;width:280px;height:606px;border-radius:36px;overflow:hidden;background:#F6EFE2;}.ln-dm-ph2 .ln-dm-sc img{width:100%;display:block;}',
      '.ln-dm-cam{position:absolute;left:0;top:0;width:280px;height:606px;transform-origin:0 0;transition:transform 1.9s cubic-bezier(.45,.05,.25,1);}',
      '.ln-dm-cam img{position:absolute;left:0;top:0;width:280px;height:606px;opacity:0;transition:opacity .8s ease;}.ln-dm-cam img.on{opacity:1;}',
      '.ln-dm-mk{position:absolute;border-radius:10px;box-shadow:0 0 0 2.5px #E7A93B,0 0 0 9px rgba(231,169,59,.28),0 0 28px rgba(231,169,59,.55);opacity:0;transform:scale(1.12);transition:opacity .6s ease,transform .6s ease;pointer-events:none;}',
      '.ln-dm-mk.on{opacity:1;transform:none;animation:lnDmPulse 2.4s ease-in-out .6s infinite;}@keyframes lnDmPulse{50%{box-shadow:0 0 0 2.5px #E7A93B,0 0 0 13px rgba(231,169,59,.16),0 0 34px rgba(231,169,59,.4)}}',
      '.ggl-small .ln-dm-list{display:none;}.ggl-small .ln-dm-tx{top:80px;width:440px;}.ggl-small .ln-dm-tx h3{font-size:58px;}.ggl-small .ln-dm-tx .ln-eb{font-size:28px;}.ggl-small .ln-dm-ph2{display:none;}',
      '@media (prefers-reduced-motion:reduce){.go .ln-dm-bg,.ln-dm-mk.on{animation:none !important;}.ln-dm-cam,.ln-dm-cam img,.ln-dm-mk{transition:none !important;}}',
      // Reduce Motion (Chris, November 13, 2026, a phone with Reduce Motion on showed a frozen circle and both words): the breath
      // circle keeps breathing, because following it is the exercise; its slow size change and the soft word fades stay on.
      '',
      /* BLD 908, the content standard: paintings behind every scene, drifting slowly; paint, candle, and figure scenes */
      '.ln-bd{position:absolute;inset:0;overflow:hidden;z-index:-1;}.ln-bd-sh{z-index:-1;}.ln-bd img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;transform-origin:50% 12%;will-change:transform;}',
      '.ln-bd-soft img{left:-24px;top:-24px;width:calc(100% + 48px);height:calc(100% + 48px);filter:blur(4px) saturate(1.08);}',
      '.ln-bd-sh{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,rgba(20,13,7,.4) 0%,rgba(20,13,7,.62) 100%);}',
      '.go .ln-bd img{animation:lnDr0 32s ease-out both;}.go .ln-bd[data-d="1"] img{animation-name:lnDr1;}.go .ln-bd[data-d="2"] img{animation-name:lnDr2;}.go .ln-bd[data-d="3"] img{animation-name:lnDr3;}.go .ln-bd-slow img{animation:lnDrS 60s ease-out both !important;}',
      // BLD 988 (Chris: "scene 2 image crop a bit of their heads"): a gentler drift that holds the top of the painting.
      '@keyframes lnDr0{from{transform:scale(1.02)}to{transform:scale(1.08) translate(-1%,0)}}@keyframes lnDr1{from{transform:scale(1.02)}to{transform:scale(1.08) translate(1%,0)}}',
      '@keyframes lnDr2{from{transform:scale(1.08)}to{transform:scale(1.02)}}@keyframes lnDr3{from{transform:scale(1.03)}to{transform:scale(1.08)}}@keyframes lnDrS{from{transform:scale(1.01)}to{transform:scale(1.07)}}',
      // light words on a painting
      '.ln-bdon{color:#F6EFE2;}.ln-bdon h3,.ln-bdon .ln-big p{color:#FFF8EC;text-shadow:0 2px 14px rgba(0,0,0,.5);}',
      '.ln-bdon .ln-big small,.ln-bdon .ln-pt small,.ln-bdon .ln-wd small,.ln-bdon .ln-br small{color:#EBD9B6 !important;text-shadow:0 1px 8px rgba(0,0,0,.5);}',
      '.ln-bdon .ln-pt,.ln-bdon .ln-pt b{color:#FFF8EC;text-shadow:0 1px 8px rgba(0,0,0,.45);}.ln-bdon .ln-dot{box-shadow:0 0 0 3px rgba(246,239,226,.3);}',
      '.ln-bdon .ln-wd p{color:#FFF8EC;border-left-color:#E7B65A !important;text-shadow:0 1px 10px rgba(0,0,0,.45);}',
      '.ln-bdon .ln-step{background:rgba(255,252,246,.95);color:#2C1810;}.ln-bdon .ln-step b{text-shadow:none;}.ln-bdon .ln-arr{color:#F2C46A;}',
      '.ln-bdon .ln-brt{color:#FFF8EC;text-shadow:0 2px 12px rgba(0,0,0,.5);}.ln-bdon .ln-brc{background:radial-gradient(circle,rgba(255,226,170,.85) 0%,rgba(255,226,170,0) 72%);}',
      '.ln-bdon .ln-qz .ln-eb{color:#F2C46A !important;}.ln-bdon .ln-lc,.ln-bdon .ln-sx,.ln-bdon .ln-card,.ln-bdon .ln-tr,.ln-bdon .ln-story{color:#2C1810;}.ln-bdon .ln-story h3,.ln-bdon .ln-sx h3{color:#2C1810;text-shadow:none;}',
      // BLD 994: the story card is cream in both themes, so its eyebrow keeps the app color (the light gold read 1.6 to 1 there).
      // paint, candle, and figure: the words on a soft shade on one side of the painting
      '.ln-ps{position:absolute;inset:0;pointer-events:none;}.ln-ps-b{background:linear-gradient(0deg,rgba(20,13,7,.78) 0%,rgba(20,13,7,.42) 30%,rgba(20,13,7,0) 55%);}',
      '.ln-ps-l{background:linear-gradient(90deg,rgba(20,13,7,.74) 0%,rgba(20,13,7,.46) 38%,rgba(20,13,7,0) 62%);}.ln-ps-r{background:linear-gradient(270deg,rgba(20,13,7,.74) 0%,rgba(20,13,7,.46) 38%,rgba(20,13,7,0) 62%);}',
      '.ln-ps-t{background:linear-gradient(180deg,rgba(20,13,7,.74) 0%,rgba(20,13,7,.4) 32%,rgba(20,13,7,0) 58%);}',
      '.ln-pn{position:absolute;color:#FFF8EC;}.ln-pn-l{left:56px;top:56px;width:440px;}.ln-pn-r{right:56px;top:56px;width:440px;text-align:right;}.ln-pn-t{left:90px;right:90px;top:42px;text-align:center;}.ln-pn-b{left:60px;right:60px;bottom:46px;}',
      '.ln-pn h3{font-family:\'Cormorant Garamond\',serif;font-weight:600;font-size:50px;line-height:1.06;margin:6px 0 0;text-wrap:balance;text-shadow:0 2px 14px rgba(0,0,0,.55);}',
      '.ln-pn>p{font-size:24px;line-height:1.35;margin:12px 0 0;color:#F2DDB5;text-shadow:0 1px 8px rgba(0,0,0,.55);}.ln-pn-b h3{font-size:46px;}',
      '.ln-cd .ln-cd-l{font-family:\'Cormorant Garamond\',serif;font-style:italic;font-size:34px;line-height:1.18;margin:14px 0 0;color:#FFF8EC;}.ln-cd-many .ln-cd-l{font-size:28px;margin-top:9px;}.ln-cd-long.ln-pn-l,.ln-cd-long.ln-pn-r{top:34px;}.ln-cd-long h3{font-size:40px;}.ln-cd-long .ln-cd-l{font-size:24px;line-height:1.14;margin-top:7px;}.ln-cd-long .ln-cd-s{margin-top:10px;}.ln-cd .ln-cd-s{font-size:21px;color:#EBD9B6;margin-top:16px;}',
      '.ln-cd-glow{position:absolute;width:300px;height:300px;margin:-150px 0 0 -150px;border-radius:50%;pointer-events:none;background:radial-gradient(circle,rgba(255,214,140,.5) 0%,rgba(255,190,110,.16) 34%,rgba(255,190,110,0) 68%);mix-blend-mode:screen;animation:lnFl 3.4s ease-in-out infinite alternate;}',
      '.ln-cd-all{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 60%,rgba(255,200,120,.16),rgba(255,200,120,0) 60%);mix-blend-mode:screen;animation:lnFl 3.4s ease-in-out infinite alternate;}',
      '@keyframes lnFl{0%{opacity:.72;transform:scale(.96)}30%{opacity:1;transform:scale(1.03)}55%{opacity:.84;transform:scale(.99)}80%{opacity:.96;transform:scale(1.02)}100%{opacity:.8;transform:scale(.98)}}',
      '.ln-fg3{position:absolute;top:30px;bottom:30px;width:420px;display:flex;align-items:center;justify-content:center;}.ln-fg3-r{right:30px;}.ln-fg3-l{left:30px;}',
      '.ln-fgb{position:relative;width:300px;height:300px;}.ln-fg3 .ln-brc{background:radial-gradient(circle,rgba(255,236,200,.34) 0%,rgba(255,236,200,.2) 52%,rgba(255,242,218,.8) 62%,rgba(255,236,200,0) 71%);opacity:.95;}.ln-3d .ln-fgb{width:430px;height:430px;}.ln-3d .ln-fg3 .ln-brc{opacity:.8;}',
      '.ln-sps-l{background:linear-gradient(90deg,rgba(20,13,7,.72) 0%,rgba(20,13,7,.5) 24%,rgba(20,13,7,.16) 40%,rgba(20,13,7,0) 50%);}.ln-sps-r{background:linear-gradient(270deg,rgba(20,13,7,.72) 0%,rgba(20,13,7,.5) 24%,rgba(20,13,7,.16) 40%,rgba(20,13,7,0) 50%);}.ln-sp.ln-pn-l{left:36px;top:40px;}.ln-sp.ln-pn-r{right:36px;top:40px;}.ln-sp h3{font-size:44px;}.ln-sp .ln-cd-l{font-size:28px;}.ln-sp.ln-cd-many .ln-cd-l{font-size:24px;}',
      '.ln-spb{position:relative;width:150px;height:150px;margin-top:18px;}.ln-pn-r .ln-spb{margin-left:auto;}.ln-spb .ln-brc{opacity:0 !important;}.ln-spb svg.ggbr{position:absolute;inset:0;width:100%;height:100%;display:block;overflow:visible;opacity:.9;}.ln-sp .ln-fg-brt{margin-top:12px;font-size:34px;}',
      '.ggl-small .ln-sp.ln-pn h3{font-size:52px;}.ggl-small .ln-sp.ln-pn .ln-cd-l{font-size:34px;}.ggl-small .ln-sp.ln-pn>p.ln-cd-s{font-size:28px;}.ggl-small .ln-sp.ln-pn.ln-cd-long .ln-cd-l{font-size:28px;}.ggl-small .ln-sp.ln-pn .ln-fg-brt{font-size:44px;height:54px;}.ggl-small .ln-sp.ln-pn .ln-spb{width:120px;height:120px;margin-top:10px;}.ggl-small .ln-sp.ln-pn .ln-fg-brt{margin-top:8px;}',
      '.ln-fg-brt{position:relative;height:50px;width:100%;margin-top:22px;font-family:\'Cormorant Garamond\',serif;font-size:40px;font-weight:600;color:#FFF8EC;text-shadow:0 2px 12px rgba(0,0,0,.55);}.ln-pn-r .ln-fg-brt i{right:0;}',
      '.ln-fig3{position:absolute;top:3%;height:92%;width:46%;pointer-events:none;opacity:0;transition:opacity .9s ease;}.ln-fig3-r{right:1%;}.ln-fig3-l{left:1%;}.ln-3d .ln-fig3{opacity:1;}',
      // BLD 998 Body Graphic: the body scan figure rests in its own painting (b3bg), the words on a soft shade beside it;
      // the outline graphic stays drawn underneath as the fallback. ln-b3on shows the figure once it is placed.
      '.ln-b3bg{position:absolute;inset:0;overflow:hidden;z-index:-1;}.ln-b3bg img{position:absolute;max-width:none;}.ln-b3 .ln-bd,.ln-b3 .ln-bd-sh,.ln-b3 .ln-gfx{display:none;}',
      '.ln-b3sh{position:absolute;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(180deg,rgba(20,13,7,.3) 0%,rgba(20,13,7,0) 22%),linear-gradient(90deg,rgba(20,13,7,.76) 0%,rgba(20,13,7,.64) 40%,rgba(20,13,7,.4) 56%,rgba(20,13,7,.12) 64%,rgba(20,13,7,0) 70%);}',
      '.ln-b3-lie .ln-b3sh{background:linear-gradient(180deg,rgba(20,13,7,.74) 0%,rgba(20,13,7,.6) 30%,rgba(20,13,7,.22) 46%,rgba(20,13,7,0) 54%);}',
      '.ln-b3-lie.ln-gx-r .ln-pts{padding:34px 64px 0;display:grid;grid-template-columns:1fr 1fr;column-gap:40px;align-content:start;}.ln-b3-lie .ln-pts h3{grid-column:1/-1;margin-bottom:16px;}.ln-b3-lie .ln-pt{margin-bottom:12px;}',
      '.ln-b3w{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .9s ease;}.ln-b3on .ln-b3w{opacity:1;}.ln-b3w canvas{position:absolute;display:block;pointer-events:none;}.ln-b3w .ln-b3h,.ln-b3w .ln-b3r{mix-blend-mode:screen;}.ln-b3w .ln-fig3{opacity:1;transition:none;}',
      '.ggl-small .ln-pn h3{font-size:62px;}.ggl-small .ln-pn>p{font-size:32px;}.ggl-small .ln-pn-l,.ggl-small .ln-pn-r{width:470px;}.ggl-small .ln-cd .ln-cd-l{font-size:42px;}.ggl-small .ln-cd-many .ln-cd-l{font-size:34px;}.ggl-small .ln-cd-long h3{font-size:46px;}.ggl-small .ln-cd-long .ln-cd-l{font-size:28px;margin-top:6px;}.ggl-small .ln-cd-long>p.ln-cd-s{font-size:26px;margin-top:8px;}.ggl-small .ln-fg-brt{font-size:52px;height:62px;}.ggl-small .ln-pn-b h3{font-size:58px;}',
      // BLD 994: on a phone the headline is larger and climbs higher, so the bottom shade is taller and a little darker.
      '.ggl-small .ln-ps-b{background:linear-gradient(0deg,rgba(20,13,7,.86) 0%,rgba(20,13,7,.64) 32%,rgba(20,13,7,.3) 52%,rgba(20,13,7,0) 72%);}',
      '@media (prefers-reduced-motion:reduce){.go .ln-sb img.on,.go .ln-bd img,.ln-cd-glow,.ln-cd-all{animation:none !important;}.ln-fig3{transition:none;}}',
      // BLD 989 Video Graphics: the graphic's panel on the open side, and the words narrowed beside it
      '.ln-gfx{position:absolute;top:56px;width:270px;height:400px;z-index:2;pointer-events:none;box-sizing:border-box;opacity:0;transition:opacity .9s ease .25s;}.go .ln-gfx{opacity:1;}',
      '.ln-gfx-r{right:34px;}.ln-gfx-l{left:34px;}.ln-gfx-fl{left:56px;top:292px;width:230px;height:210px;}.ln-gfx-fr{right:56px;top:292px;width:230px;height:210px;}',
      '.ln-gfx-card{background:rgba(20,13,7,.5);border-radius:26px;padding:16px 14px;box-shadow:0 10px 34px rgba(0,0,0,.28);}',
      '.ln-gfx-card[data-g="tree"]{background:rgba(20,13,7,.66);}',
      '.ln-gfx[data-g="wave"],.ln-gfx[data-g="tap"]{top:96px;height:330px;}.ln-gfx svg.gx-br{display:block;width:100%;height:100%;overflow:visible;}',
      '.ggl-small .ln-gfx{top:34px;height:356px;}.ggl-small .ln-gfx[data-g="wave"],.ggl-small .ln-gfx[data-g="tap"]{top:52px;height:320px;}.ggl-small .ln-gfx-fl,.ggl-small .ln-gfx-fr{top:300px;height:190px;}',
      '.ln-gx-r .ln-wd{padding-right:340px;}.ln-gx-r .ln-big{padding:0 336px 0 64px;}.ln-gx-r .ln-pts{padding-right:326px;}.ln-gx .ln-pt{font-size:25px;}.ln-gx .ln-pt small{font-size:19px;}',
      '.ln-gx-r .ln-br{padding-right:310px;}.ln-gx .ln-br small{max-width:560px;}.ln-gx-r .ln-qz{padding-right:340px;}',
      '.ln-gx-r .ln-card{box-sizing:border-box;width:560px;}',
      '.ln-gx-r .ln-flow{padding-right:326px;}.ln-gx .ln-flow h3{font-size:40px;margin-bottom:22px;}.ln-gx .ln-frow{display:grid;grid-template-columns:repeat(var(--gc,2),1fr);gap:12px;}.ln-gx .ln-arr{display:none;}',
      '.ln-gx .ln-step{min-height:0;padding:12px 14px;box-sizing:border-box;}.ln-gx .ln-sn{width:32px;height:32px;font-size:16px;}.ln-gx .ln-step b{font-size:24px;margin-top:6px;}.ln-gx .ln-step small{font-size:17px;margin-top:5px;}',
      '.ln-gx-r .ln-pn-b,.ln-gx-r .ln-pn-t{right:336px;}.ln-gx-l .ln-pn-b,.ln-gx-l .ln-pn-t{left:336px;}',
      '.ln-gx-l .ln-wd{padding-left:340px;}.ln-gx-l .ln-big{padding:0 64px 0 336px;}.ln-gx-l .ln-pts{padding-left:326px;}.ln-gx-l .ln-br{padding-left:310px;}',
      '@media (prefers-reduced-motion:reduce){.ln-canvas .a,.ln-ptr,.ln-ring,.ln-panel,.ln-note,.ln-res,.ln-tgt{transition:none !important;}}',
      ".ln-canvas{position:absolute;left:0;top:0;width:960px;height:540px;transform-origin:0 0;font-family:Barlow,system-ui,sans-serif;color:#2C1810;--ln-gold:#8B5E1A;}\n.ln-canvas .a{opacity:0;transform:translateY(14px);transition:opacity .7s ease,transform .7s ease;}.go .ln-canvas .a{opacity:1;transform:none;}\n.ln-hero{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 50%;}\n.ln-shade{position:absolute;inset:0;pointer-events:none;}\n.ln-sh-l{background:linear-gradient(180deg,rgba(20,13,7,.34) 0%,rgba(20,13,7,0) 24%,rgba(20,13,7,0) 80%,rgba(20,13,7,.3) 100%),linear-gradient(90deg,rgba(20,13,7,.66) 0%,rgba(20,13,7,.48) 34%,rgba(20,13,7,.14) 58%,rgba(20,13,7,0) 72%);}\n.ln-sh-r{background:linear-gradient(180deg,rgba(20,13,7,.34) 0%,rgba(20,13,7,0) 24%,rgba(20,13,7,0) 80%,rgba(20,13,7,.3) 100%),linear-gradient(270deg,rgba(20,13,7,.66) 0%,rgba(20,13,7,.48) 34%,rgba(20,13,7,.14) 58%,rgba(20,13,7,0) 72%);}\n.ln-sh-t{background:linear-gradient(180deg,rgba(20,13,7,.7) 0%,rgba(20,13,7,.52) 32%,rgba(20,13,7,.14) 56%,rgba(20,13,7,0) 66%,rgba(20,13,7,0) 82%,rgba(20,13,7,.3) 100%);}\n.ln-tt.ln-tt-r{left:auto;right:48px;}.ggl-small .ln-tt.ln-tt-t{top:48px;}.ln-tt .ln-eb,.ln-tt p,.ln-tt .ln-by{text-shadow:0 1px 8px rgba(0,0,0,.45);}\n.ln-tt h2.ln-h2{font-size:52px;}.ln-tt h2.ln-h3{font-size:46px;}.ln-tt h2.ln-h4{font-size:40px;}\n.ln-tt{position:absolute;left:56px;top:48px;color:#F6EFE2;max-width:520px;}.ln-tt h2{font-family:'Cormorant Garamond',serif;font-weight:600;font-size:60px;line-height:1.02;margin:6px 0 0;text-shadow:0 2px 14px rgba(0,0,0,.45);}\n.ln-tt p{font-size:24px;margin:12px 0 0;color:#F2DDB5;}.ln-eb{font-family:'Barlow Condensed',sans-serif;font-weight:600;letter-spacing:2px;text-transform:uppercase;font-size:20px;color:#F2C46A;}\n.ln-by{font-family:'Barlow Condensed',sans-serif;letter-spacing:2.4px;font-size:16px;margin-top:14px;opacity:.9;}\n.ln-big{position:absolute;inset:0;display:grid;place-content:center;text-align:center;padding:0 90px;}.ln-big p{font-family:'Cormorant Garamond',serif;font-style:italic;font-weight:500;font-size:52px;line-height:1.15;margin:0;}.ln-big small{display:block;font-size:26px;color:#6B5A4D;margin-top:20px;}\n.ln-pts{padding:48px 70px;}.ln-pts h3{font-family:'Cormorant Garamond',serif;font-weight:600;font-size:46px;margin:0 0 22px;}\n.ln-pt{display:flex;gap:16px;align-items:flex-start;margin:0 0 18px;font-size:28px;line-height:1.25;}.ln-pt small{display:block;font-size:21px;color:#6B5A4D;margin-top:2px;}\n.ln-dot{width:16px;height:16px;border-radius:50%;flex:none;margin-top:10px;}\n.ln-trees h3{position:absolute;top:56px;left:0;right:0;text-align:center;font-family:'Cormorant Garamond',serif;font-weight:600;font-size:44px;margin:0;}\n.ln-trow{position:absolute;left:30px;right:30px;bottom:90px;display:flex;justify-content:center;gap:18px;}\n.ln-tr{flex:1;display:flex;flex-direction:column;align-items:center;text-align:center;max-width:130px;}.ln-tr img{width:110px;height:110px;border-radius:24px;}\n.ln-tr b{font-family:'Cormorant Garamond',serif;font-size:30px;margin-top:8px;}.ln-tr small{font-size:17px;color:#6B5A4D;}\n.ln-trow.ln-t8{gap:12px;left:20px;right:20px;}.ln-t8 .ln-tr img{width:92px;height:92px;border-radius:20px;}.ln-t8 .ln-tr b{font-size:26px;}.ln-t8 .ln-tr small{font-size:15px;}\n.ln-lv{position:absolute;inset:0;display:flex;gap:36px;align-items:center;justify-content:center;padding:0 60px;}\n.ln-lc{flex:1;background:#FFFCF6;border:1px solid #DDD0B8;border-top:8px solid var(--k);border-radius:20px;padding:44px 20px;text-align:center;}\n.ln-lc b{display:block;font-family:'Cormorant Garamond',serif;font-size:46px;color:var(--k);}.ln-lc small{font-size:22px;color:#6B5A4D;}\n.ln-flow{padding:50px 50px;}.ln-flow h3{font-family:'Cormorant Garamond',serif;font-weight:600;font-size:44px;margin:0 0 40px;}\n.ln-frow{display:flex;align-items:center;gap:14px;}.ln-step{flex:1;background:#FFFCF6;border:1px solid #DDD0B8;border-radius:18px;padding:22px 18px;min-height:200px;}\n.ln-step b{display:block;font-size:26px;line-height:1.2;margin-top:10px;}.ln-step small{display:block;font-size:19px;color:#6B5A4D;margin-top:8px;line-height:1.3;}\n.ln-sn{display:inline-grid;place-items:center;width:40px;height:40px;border-radius:50%;background:#8B5E1A;color:#FFF8EC;font-weight:700;font-size:20px;}\n.ln-arr{font-size:36px;color:#8B5E1A;flex:none;}\n.ln-phone{position:absolute;left:56px;top:34px;width:380px;height:472px;background:#FFFCF6;border:1px solid #DDD0B8;border-radius:30px;overflow:hidden;font-size:21px;}\n.ln-ptop{display:flex;align-items:center;gap:10px;padding:14px 16px;color:#F6EFE2;}.ln-ptop img{width:36px;height:36px;border-radius:9px;}.ln-ptop b{font-family:'Cormorant Garamond',serif;font-size:28px;}.ln-ptop span{margin-left:auto;font-size:17px;opacity:.9;}\n.ln-prow{display:flex;justify-content:space-between;padding:13px 18px;border-top:1px solid #EFE6D4;}\n.ln-tgt{transition:background .3s ease 2.6s,box-shadow .3s ease 2.6s;}.go .ln-tgt{background:#F6EEDB;box-shadow:inset 0 0 0 2px #8B5E1A;}\n.ln-panel{position:absolute;right:56px;top:70px;width:400px;background:#FFFCF6;border:1px solid #DDD0B8;border-left:8px solid #8B5E1A;padding:22px 24px;transform:translateX(560px);transition:transform .7s ease 3s;}\n.go .ln-panel{transform:none;}.ln-panel h4{font-family:'Cormorant Garamond',serif;font-size:32px;margin:0;}.ln-panel p{font-size:19px;color:#6B5A4D;margin:6px 0 10px;}.ln-panel li{font-size:22px;line-height:1.6;}\n.ln-ptr{position:absolute;left:820px;top:520px;width:56px;z-index:5;transition:left 1.3s ease 1.1s,top 1.3s ease 1.1s;filter:drop-shadow(0 2px 3px rgba(0,0,0,.25));}\n.go .ln-ptr{left:var(--px,600px);top:var(--py,300px);}\n.ln-ring{position:absolute;width:48px;height:48px;border-radius:50%;border:4px solid #8B5E1A;opacity:0;transform:scale(.3);transition:all .5s ease 2.5s;z-index:4;}.go .ln-ring{opacity:.85;transform:scale(1.5);}\n.ln-fg{position:absolute;inset:30px 40px;background:#F6F0E4;border:1px solid #DDD0B8;border-radius:22px;overflow:hidden;}\n.ln-fgtop{background:#2E2118;color:#D9A847;padding:16px 22px;font-family:'Cormorant Garamond',serif;font-size:28px;}\n.ln-fgtabs{display:flex;gap:6px;padding:12px 16px;border-bottom:1px solid #DDD0B8;flex-wrap:wrap;}.ln-fgtabs span{padding:10px 14px;border-radius:12px;font-size:20px;font-weight:600;color:#6B5A4D;}\n.ln-note{margin:26px 26px;background:#FFFCF6;border:1px solid #DDD0B8;border-radius:18px;padding:22px 24px;opacity:0;transform:translateY(16px);transition:all .7s ease 3s;}.go .ln-note{opacity:1;transform:none;}\n.ln-note h4{font-family:'Cormorant Garamond',serif;font-size:34px;margin:0 0 6px;}.ln-note p{font-size:22px;color:#6B5A4D;margin:0;line-height:1.35;}\n.ln-card{position:absolute;left:70px;top:40px;width:540px;background:#FFFCF6;border:1px solid #DDD0B8;border-radius:22px;padding:24px 28px;}\n.ln-card h4{font-family:'Cormorant Garamond',serif;font-size:34px;margin:0 0 6px;}.ln-card p{font-size:19px;color:#6B5A4D;margin:0 0 10px;line-height:1.35;}\n.ln-card label{display:block;font-size:17px;font-weight:600;margin-top:10px;}.ln-in{border:1px solid #DDD0B8;border-radius:10px;padding:9px 12px;font-size:19px;margin-top:4px;background:#fff;min-height:42px;}\n.ln-btns{display:flex;gap:10px;margin-top:18px;flex-wrap:wrap;}.ln-b{border:1px solid #8B5E1A;color:#8B5E1A;border-radius:999px;padding:10px 18px;font-weight:600;font-size:18px;}.ln-b.pri{background:#8B5E1A;color:#FFF8EC;}\n.ln-res{position:absolute;right:60px;bottom:60px;max-width:300px;background:#2E2118;color:#FFF8EC;border-radius:18px;padding:16px 20px;font-size:20px;line-height:1.3;opacity:0;transform:translateY(14px);transition:all .6s ease 3.1s;}.go .ln-res{opacity:1;transform:none;}\n.ln-qz{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;padding:0 80px;}.ln-qz .ln-eb{color:#8B5E1A;}.ln-qz h3{font-family:'Cormorant Garamond',serif;font-weight:600;font-size:48px;line-height:1.1;margin:10px 0 0;}\n"
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ---------------- the 3D figure for figure scenes (BLD 908) ----------------
     The same engine and figure data as the workout player (shared/fig3d, BLD 897), loaded only when a figure scene
     shows, and the same rules for when it draws: WebGL, not Save Data, not Simple Figure (gg-fig3d 'off'), and a real
     graphics chip unless the person turned 3D Figure on (gg-fig3d 'on'). */
  var FIGV = 'c272', F3 = { p: null, bad: false, ok: null }; // BLD 932: FIGV follows BLD 931's fig3d.js and figure files; BLD 998 c122: the body scan poses (bs-seat, bs-seat-f, bs-heart, bs-belly, bs-lie); BLD 1001 c123: bs-chair, bs-lie-belly; BLD 979 c135: the workout figure fixes (pull-through, 90/90, child's pose, arm circles back, step-up drive, press turn, breath hands); BLD 1018 c149: the Finish Stretch figures (sphinx, supine-twist, child-reach); BLD 1023 c155: the resting hand (palm up, thumb meets index) on every seated breath and body scan pose, reach-through, the 90/90 waistband; BLD 1028 c171: the plank pull-through hand closes on the dumbbell, and the drag passes behind the supporting arm; BLD 1057 c207: the Lateral Shuffle, the Pallof Press camera, Thread the Needle and Side Plank Thread the Needle arm paths; BLD 1115 c246: Arm Circles that read on a phone (true circles, the camera turned 40 degrees); BLD 1117 c256: the bands (one band to a handle in both hands, two bands side by side, the Pallof Press post) and hands that read on the mat; BLD 1166 c272: a smooth Lateral Shuffle with the arms pumping
  function fig3Dark() { var t = document.documentElement.getAttribute('data-theme'); if (t) return t === 'dark'; try { return matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) { return false; } }
  function fig3Able() {
    if (F3.bad) return false;
    var p = null; try { p = localStorage.getItem('gg-fig3d'); } catch (e) {}
    if (p === 'off' || /[?&]fig=svg\b/.test(location.search)) return false;
    try { if (navigator.connection && navigator.connection.saveData) return false; } catch (e) {}
    if (F3.ok === null) {
      F3.ok = false; F3.soft = false;
      try {
        var c = document.createElement('canvas'), g = c.getContext('webgl2') || c.getContext('webgl');
        if (g) { var x = g.getExtension('WEBGL_debug_renderer_info'), r = String(x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER) || ''); F3.ok = true; F3.soft = /swiftshader|llvmpipe|softpipe|software|basic render/i.test(r); var lc = g.getExtension('WEBGL_lose_context'); if (lc) lc.loseContext(); }
      } catch (e) { F3.ok = false; }
    }
    return F3.ok && (!F3.soft || p === 'on');
  }
  function fig3Load() {
    if (F3.p) return F3.p;
    var base = url('/shared/fig3d/');
    F3.p = new Promise(function (res, rej) {
      var data = function () { fetch(base + 'figure.bin?v=' + FIGV).then(function (r) { if (!r.ok) throw new Error('figure'); return r.arrayBuffer(); }).then(function (b) { if (!(window.GGFigure3D && GGFigure3D.create)) throw new Error('engine'); res(b); }).catch(rej); };
      if (window.GGFigure3D && GGFigure3D.create) return data();
      var sc = document.createElement('script'); sc.src = base + 'fig3d.js?v=' + FIGV; sc.async = true; sc.onload = data; sc.onerror = function () { rej(new Error('engine')); }; document.head.appendChild(sc);
    });
    F3.p.catch(function () { F3.bad = true; });
    return F3.p;
  }

  try { artLoad(); gfxLoad(); } catch (e) {}

  /* ---------------- the player ---------------- */
  var CUR = null; // the player on screen
  /* ---------------- recorded voices for every public video (BLD 778) ----------------
     Lessons opened from an app's Learn (the eight trees) play recorded clips from Azure neural voices, stored on
     Cloudflare R2 and served at audio.growwithgrounded.com/<round>/<voice>/<name>.mp3. Brian stands in for Chris,
     Jenny for Kayti (Chris, BLD 778; Emma in BLD 777); a video keeps one voice from start to finish. A clip's name comes from its voice
     and its sentence (clipName), so a wording change asks for a new clip, and the closing lines and quiz replies are
     shared by every video in that voice. REC.round names the recording round that plays; empty plays device voices.
     A missing clip falls back to the device voice for that sentence. Page videos keep their own clips (audio: 'pv').
     Sealed videos play locked clips instead (cfg.sealed, BLD 781, below).
     VOICES: each app's voice, with the tracks and the guide side (helper: For the Grown-up, For the Helper, For the
     Leader) that take the other voice. A lesson can name its own (voice: 'brian' or 'jenny'). */
  var REC = { base: 'https://audio.growwithgrounded.com/', round: 'v1' };
  var VOICES = {
    maple: { all: 'jenny', helper: 'brian', tracks: { 'maple-grownups': 'brian' } },
    aspen: { all: 'jenny', helper: 'brian', tracks: { 'aspen-grownups': 'brian' } },
    pine: { all: 'jenny', helper: 'brian', tracks: { 'pine-grownup': 'brian' } },
    birch: { all: 'brian' }, oak: { all: 'brian' }, sequoia: { all: 'brian' }, willow: { all: 'brian' },
    grove: { all: 'jenny', helper: 'brian', tracks: { 'grove-lead': 'brian' } }
  };
  function recVoice(cfg, any) {
    var l = (cfg && cfg.lesson) || {}, t = (cfg && cfg.track) || {}, V = VOICES[cfg && cfg.app];
    // A caller outside the trees can name the public voice itself (cfg.voice; Grounded Stories, BLD 784).
    if (cfg && (cfg.voice === 'brian' || cfg.voice === 'jenny') && !cfg.sealed && (REC.round || any) && l.id) return cfg.voice;
    if ((!REC.round && !any) || !V || !l.id || t.kind === 'forguides' || t.kind === 'setup') return '';
    if (l.voice) return l.voice;
    if (V.helper && /-helper$/.test(l.id)) return V.helper;
    return (V.tracks || {})[t.id] || V.all;
  }
  /* BLD 983, Ashley Joins the Cast: the female voice is Ashley (Azure en-US-AshleyNeural, standard, plain, as Jenny was).
     Lessons, apps, and sealed libraries still call that voice 'jenny'; FEMALE names the clips it plays: public
     v1/ashley/<cyrb53 of "ashley" and the sentence>, locked HMAC(key, "ashley|" + sentence). Every Jenny clip is kept in R2
     (patches/bld983/JENNY-KEPT.md), so FEMALE = 'jenny' here and in read.js, gg-readings.js, gg-guided.js, and gg-member.js
     plays them again. KEEP_JENNY: Heartwood's locked clips (folder h) stay Jenny until they are recorded with its key. */
  var FEMALE = 'ashley', KEEP_JENNY = { h: 1 };
  function clipVoice(v) { return v === 'jenny' ? FEMALE : v; }
  // cyrb53 (a public domain 53-bit string hash, by bryc): the same sentence always gets the same name.
  function clipName(voice, text) {
    voice = clipVoice(voice);
    var h1 = 0xdeadbeef, h2 = 0x41c6ce57, s = voice + '\n' + String(text).replace(/\s+/g, ' ').trim();
    for (var i = 0, c; i < s.length; i++) { c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507); h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507); h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return voice + '/' + (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }
  /* BLD 1182: a clip re-recorded under its same name (a pronunciation fix: the SAY table in the recorder) gets a new address
     here, so the year long cache on audio.growwithgrounded.com hands out the new recording. {clip name: tag} */
  var REDO = { 'brian/8x40dgj1ig': 'r1182' }; // Grounded in Coffee, "the 5-4-3-2-1 grounding technique": read as a count
  function clipUrl(voice, text) { var n = clipName(voice, text); return REC.base + REC.round + '/' + n + '.mp3' + (REDO[n] ? '?' + REDO[n] : ''); }
  /* ---------------- locked clips for the sealed videos (BLD 781) ----------------
     Sealed videos (the Field Guide's For Guides videos, Guide trainings, and Learn, and Heartwood's Learn) play recorded
     clips that are locked: each one is encrypted (AES-GCM 256) with the audio key kept inside the sealed library the
     lesson came from, so anyone without a code gets only unreadable files. The caller passes cfg.sealed = {key: the
     library's audio object {v, round, folder, key}, voice: 'brian' or 'jenny'}. The 32 key bytes are used twice: to
     unlock (AES-GCM) and to name (HMAC SHA-256). A clip's name is the lowercase hex of the first 16 bytes of
     HMAC(key, voice + '|' + sentence), the exact sentence the player speaks, at <REC.base><round>/<folder>/<name>.bin;
     the file is a 12-byte IV, then the AES-GCM ciphertext (with its tag) of the mp3. A library without audio, a missing
     or locked clip, or a browser without WebCrypto plays the device voice (for that sentence only). */
  var SKEYS = {};
  function sealedOk(s) {
    var k = s && s.key;
    return !!(k && typeof k.key === 'string' && /^[a-z0-9]+$/i.test(String(k.round || '')) && /^[a-z0-9]+$/i.test(String(k.folder || '')) && (s.voice === 'brian' || s.voice === 'jenny')
      && window.crypto && crypto.subtle && window.TextEncoder && window.fetch && window.Blob && window.URL && URL.createObjectURL);
  }
  function sealedKeys(k) {
    if (!SKEYS[k.key]) SKEYS[k.key] = Promise.resolve().then(function () {
      var raw = Uint8Array.from(atob(k.key), function (c) { return c.charCodeAt(0); });
      if (raw.length !== 32) throw new Error('key');
      return Promise.all([crypto.subtle.importKey('raw', raw, { name: 'AES-GCM' }, false, ['decrypt']), crypto.subtle.importKey('raw', raw, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])]);
    });
    return SKEYS[k.key];
  }
  function sealedName(k, voice, text) {
    var v = voice === 'jenny' && KEEP_JENNY[k.folder] ? 'jenny' : clipVoice(voice);
    return sealedKeys(k).then(function (ks) { return crypto.subtle.sign('HMAC', ks[1], new TextEncoder().encode(v + '|' + text)); }).then(function (sig) {
      return Array.prototype.map.call(new Uint8Array(sig).slice(0, 16), function (b) { return (b < 16 ? '0' : '') + b.toString(16); }).join('');
    });
  }
  // Resolves a Blob URL of the unlocked mp3, or rejects (no clip, wrong key, no WebCrypto).
  function sealedClip(k, voice, text) {
    return sealedName(k, voice, text).then(function (n) { return fetch(REC.base + k.round + '/' + k.folder + '/' + n + '.bin'); })
      .then(function (r) { if (!r.ok) throw new Error('clip ' + r.status); return r.arrayBuffer(); })
      .then(function (buf) { if (buf.byteLength < 29) throw new Error('clip'); return sealedKeys(k).then(function (ks) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12) }, ks[0], buf.slice(12)); }); })
      .then(function (mp3) { return URL.createObjectURL(new Blob([mp3], { type: 'audio/mpeg' })); });
  }
  // A moment of silence, played on the first tap, so Safari lets the one audio element play the locked clips that
  // arrive after the tap (a clip that is fetched and unlocked first misses the tap itself).
  var SILENT = null;
  function silent() {
    if (SILENT) return SILENT;
    var n = 400, b = new Uint8Array(44 + n), d = new DataView(b.buffer), w = function (o, t) { for (var i = 0; i < t.length; i++) b[o + i] = t.charCodeAt(i); };
    w(0, 'RIFF'); d.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true);
    d.setUint32(24, 8000, true); d.setUint32(28, 8000, true); d.setUint16(32, 1, true); d.setUint16(34, 8, true); w(36, 'data'); d.setUint32(40, n, true);
    for (var i = 44; i < b.length; i++) b[i] = 128;
    return (SILENT = 'data:audio/wav;base64,' + btoa(String.fromCharCode.apply(null, b)));
  }
  // onstart (November 12, 2026) runs when the device voice really starts the line, so a breath circle can begin with it.
  function speak(t, onend, onstart) { try { if (window.GGRead && GGRead.available) { var o = {}; if (onend) o.onend = onend; if (onstart) o.onstart = onstart; GGRead.say(t, onend || onstart ? o : undefined); return true; } } catch (e) {} return false; }
  /* ---------------- beats (Learn Voice build, October 2026) ----------------
     Narration is spoken one sentence at a time with a real pause between, and each bullet, step, or card
     shows as its sentence starts. A scene can tune this with cue (the words never change):
       cue.w  {beatIndex: seconds}  a pause-and-do: wait this long after that sentence, with a countdown ring
       cue.p  {beatIndex: seconds}  a longer plain pause after that sentence, no ring
       cue.at [beatIndex, ...]      which sentence shows each item (otherwise matched by its words)
     A scene can also give beats: ['sentence', {t:'sentence', w:8}] instead of splitting say. */
  var ABBR = /\b(Mr|Mrs|Ms|Dr|St|Rev|Fr|Sr|Jr|vs|etc|No)\.$/i;
  function beatsOf(sc) {
    var cue = sc.cue || {};
    // bk (BLD 911): the part of the breath a line belongs to, by hand ('in', 'sip', 'hold', 'out', 'rest', or '-' for none).
    if (Array.isArray(sc.beats)) return sc.beats.map(function (b, i) { return typeof b === 'string' ? { t: b, w: +(cue.w || {})[i] || 0, p: +(cue.p || {})[i] || 0, bk: (cue.bk || {})[i] } : { t: b.t || '', w: +b.w || 0, p: +b.p || 0, bk: b.bk }; });
    var txt = String(sc.say || '').replace(/\s+/g, ' ').trim(); if (!txt) return [];
    var parts = txt.match(/[^.!?]+(?:[.!?]+["'\u201d\u2019)]*|$)/g) || [txt], out = [];
    parts.forEach(function (x) {
      x = x.trim(); if (!x) return;
      var prev = out[out.length - 1];
      if (prev && (ABBR.test(prev) || (/\d\.$/.test(prev) && /^\d/.test(x)) || x.length < 3)) out[out.length - 1] = prev + (/^\d/.test(x) && /\d\.$/.test(prev) ? '' : ' ') + x;
      else out.push(x);
    });
    return out.map(function (t, i) { return { t: t, w: +(cue.w || {})[i] || 0, p: +(cue.p || {})[i] || 0, bk: (cue.bk || {})[i] }; });
  }
  // BLD 994: the words of a candle or still scene fit the frame by their length, not only their count: more than three lines
  // or about 160 letters in all take the compact size (ln-cd-many), and about 200 or more (or seven lines) the long size
  // (ln-cd-long), so Psalm 23, Saint Francis, Psalm 121, Metta, and Just Like Me stay inside the frame at every size.
  function cdFit(items, sub) {
    var n = items.length, ch = items.join('').length + String(sub || '').length;
    return ch >= 200 || n >= 7 ? ' ln-cd-many ln-cd-long' : n > 3 || ch >= 160 ? ' ln-cd-many' : '';
  }
  var REV = { demo: '.ln-dm-pt', points: '.ln-pt', flow: '.ln-step', six: '.ln-sx', trees: '.ln-tr', levels: '.ln-lc', words: '.ln-wd p', parts: 'svg g.a', story: '.ln-st-b p', tale: '.ln-tl-s', candle: '.ln-cd-l' };
  var NUMW = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  var STOPW = /^(the|and|for|you|your|are|but|not|all|can|with|that|this|them|they|what|when|have|has|will|from|more|like|about|just|into|than|then|there|their|who|how|its|our|out|one's|things|thing|way|get|let|use|was|were|been|being|each|every|some|any|also|very|much|most|make|made|feel)$/;
  function words(t) { return String(t || '').toLowerCase().replace(/\b(\d{1,2})\b/g, function (m) { return NUMW[+m] || m; }).replace(/[^a-z' ]+/g, ' ').split(/\s+/).filter(function (w) { return w.length >= 3 && !STOPW.test(w); }); }
  // Which sentence shows each item: by hand (cue.at), by its words, or spread evenly.
  function revealMap(sc, items, beats) {
    var n = items.length, m = beats.length, at = (sc.cue || {}).at, map = [], prev = 0;
    if (!n || !m) return map;
    if (Array.isArray(at)) return items.map(function (x, j) { return Math.max(0, Math.min(m - 1, at[j] == null ? m - 1 : at[j])); });
    var bw = beats.map(function (b) { return ' ' + words(b.t).join(' ') + ' '; });
    var even = sc.k === 'story';
    items.forEach(function (el, j) {
      var k = -1;
      if (!even) {
        var key = el.querySelector('b'), kw = words((key || el).textContent);
        for (var i = prev; i < m && k < 0; i++) for (var q = 0; q < kw.length; q++) if (bw[i].indexOf(' ' + kw[q] + ' ') >= 0) { k = i; break; }
      }
      if (k < 0) k = Math.max(prev, Math.min(m - 1, Math.round(j * m / n)));
      map.push(k); prev = k;
    });
    return map;
  }
  // Only when the device voice has something to stop: on an iPhone, cancelling an idle device voice can take the sound
  // away from the recorded clips and the music (November 12, 2026).
  function hush() { try { var ss = window.speechSynthesis; if (ss && !ss.speaking && !ss.pending) return; if (window.GGRead) GGRead.stop(); else if (ss) ss.cancel(); } catch (e) {} }
  function allLessons(tracks) { var f = []; (tracks || []).forEach(function (t) { (t.lessons || []).forEach(function (l) { f.push({ t: t, l: l }); }); }); return f; }
  function certable(t) { return !!t && t.kind !== 'support' && t.kind !== 'guide' && t.kind !== 'forguides' && t.cert !== false && (t.cert === true || (t.lessons || []).length >= 3); }
  function trackDone(t, done) { return !!t && (t.lessons || []).length > 0 && t.lessons.every(function (l) { return done[l.id]; }); }

  // What the closing scene says, worked out from what is finished on this device.
  function ending(cfg) {
    var done = cfg.done || {}, flat = allLessons(cfg.tracks), i = -1;
    flat.forEach(function (x, j) { if (x.l.id === cfg.lesson.id) i = j; });
    var fin = flat.filter(function (x) { return done[x.l.id]; }).length, count = fin + ' of ' + flat.length + ' finished';
    var nx = null; for (var j = i + 1; j < flat.length; j++) if (!done[flat[j].l.id]) { nx = flat[j]; break; }
    if (!nx) for (var k = 0; k < flat.length; k++) if (!done[flat[k].l.id]) { nx = flat[k]; break; }
    var tr = cfg.track, tdone = trackDone(tr, done), cert = !!cfg.cert && tdone && certable(tr);
    // A caller's own closing card (Grounded Stories, BLD 784): cfg.ending {eyebrow, h, sub, say, ok, buttons: [[id, label, class, href]]}.
    if (cfg.ending) { var ce = { ok: true, custom: true, count: '', next: null, cert: false }; for (var ck in cfg.ending) ce[ck] = cfg.ending[ck]; return ce; }
    // A guide video's own last line already points to the full guide, so the closing only says the gentle line (Chris, October 17, 2026: it repeated). GWG BLD 828
    if (tr && tr.kind === 'guide') { var pr = cfg.pair || null; return { ok: true, guide: true, eyebrow: 'Here Whenever You Need It', h: 'Take all the time you need.', sub: pr ? 'There is a video ' + pr.sideName.replace(/^For/, 'for') + ' too.' : '', count: '', say: 'Take all the time you need.', next: null, pair: pr, cert: false }; }
    if (tr && tr.kind === 'forguides') {
      // For Guides (W1): Open the Full Section, Watch Again, Next Video, Back to the Series. Next is the next guide in order.
      var L = tr.lessons || [], at = -1; L.forEach(function (x, j) { if (x.id === cfg.lesson.id) at = j; });
      var nl = L[at + 1] || null; if (!nl) for (var q = 0; q < L.length; q++) if (!done[L[q].id] && L[q].id !== cfg.lesson.id) { nl = L[q]; break; }
      var fdone = trackDone(tr, done), fc = !!cfg.cert && fdone;
      return { ok: true, fg: true, eyebrow: fdone ? 'Ring Complete' : 'For Guides', h: fdone ? 'That\'s every video in ' + (tr.ring || 'this ring') + '.' : 'That\'s the video. Well done.', sub: fc ? 'Your Certificate of Completion is ready.' : nl ? 'Up next: ' + nl.title : 'The full section is here whenever you want it.', count: '', say: fdone ? 'That\'s every video in this ring. Well done. Your certificate is ready whenever you want it.' : 'That\'s the video. Well done. The full section is here whenever you want it.', next: nl ? { l: nl, t: tr } : null, cert: fc };
    }
    // Promo page videos (shared/page-videos.js sets promo: true; Chris, October 10, 2026): a warm thank you to close.
    if (tr && tr.promo) return { ok: true, support: true, eyebrow: 'Grow With Grounded', h: 'Thank you for watching.', sub: 'We would be glad to walk with you.', count: '', say: 'Thank you for watching. We would be glad to walk with you.', next: null, cert: false };
    if (tr && tr.kind === 'support') return { ok: true, support: true, eyebrow: 'Here Whenever You Need It', h: 'Take all the time you need.', sub: nx ? 'Another one, if it helps: ' + nx.l.title : 'Come back anytime.', count: '', say: 'Take all the time you need. This is here whenever you need it.', next: nx, cert: false };
    var upnext = nx ? 'Up next: ' + (nx.t !== tr ? nx.t.title + ', ' : '') + 'Lesson ' + (nx.l.n || '') + ', ' + nx.l.title : '';
    var certLine = cert ? ' Your certificate is ready whenever you want it.' : '';
    if (!nx) return { ok: true, eyebrow: 'Every Lesson Complete', h: "You've finished every lesson. Well done.", sub: cert ? 'Your certificate for ' + tr.title + ' is ready.' : 'Come back anytime to watch one again.', count: count, say: "That's it. You've finished every lesson. Well done." + certLine, next: null, cert: cert };
    if (tdone && (tr.lessons || []).length > 1) return { ok: true, eyebrow: 'Series Complete', h: "That's the whole series. Well done.", sub: 'You finished every lesson in ' + tr.title + '. ' + upnext, count: count, say: "That's it for this series. Well done." + certLine + ' Ready for the next one?', next: nx, cert: cert };
    return { ok: true, eyebrow: 'Lesson ' + (cfg.lesson.n || '') + ' Complete', h: "That's it for this lesson. Nice work.", sub: upnext, count: count, say: "That's it for this lesson. Nice work. Ready for the next one?", next: nx, cert: cert };
  }

  // Sources and Credits (GWG BLD 713): one quiet line under the closing scene, above the copyright line.
  // Lessons carry their own sources (sealed lessons), or shared/gg-sources.js lists them by id; story scenes credit Chris.
  /* ---------------- background music (GWG BLD 720) ----------------
     Soft music under the voice in every video. It fades in when Play is tapped, follows Pause, and fades out
     at the closing scene. Four moods, seven tracks each: learning (lessons, When Life Changes, For Guides), calm (Support for
     Right Now and Support for Guides), kids (Maple and Aspen), willow (Willow and Willow Guide). A video picks
     its mood from the lesson's music key, the listener's chosen mood, cfg.mood, its track kind, then its app, and
     one track from that mood by its lesson id. Safety videos (music: 'safety') always use the two softest Calm
     tracks, lower. Tracks live in /audio/music/<mood>-<n>.mp3 (96k, loudness evened), licensed for apps and
     websites; each carries its credit for the Sources line. With no tracks at all the Music settings stay
     hidden. Beside Voice and Speed, listeners choose Volume (Off, Soft, Medium), Mood (Automatic or one mood),
     and Another Track; all kept on this device. Volume runs through Web Audio where it can, because phones
     ignore an audio element's volume setting. A lesson with crisis: [lines] shows them in one quiet line of type under the video
     from the first scene to the last (Oak Safety, BLD 721). Since BLD 808 the voice never speaks crisis lines or helplines,
     except in videos about suicide or self-harm (Chris, October 15, 2026): this line carries the numbers instead. */
  // Seven licensed tracks per mood (Pixabay Content License, chosen by Chris, GWG BLD 721). Each video always gets the same one.
  // BLD 991: the new tracks live on R2 (music/v2), loudness evened to the site's tracks (about -20 LUFS); each carries its
  // file name, and shared/gg-sources.js (GGSources.audio) holds its credit.
  var MU2 = 'https://audio.growwithgrounded.com/music/v2/';
  var MUSIC = {
    learning: [
      { src: '/audio/music/learning-1.mp3', credit: "\"Fresh Acoustic Guitar and Felt Piano Harmony\" by juraganvisi, Pixabay" },
      { src: '/audio/music/learning-2.mp3', credit: "\"Guitar Music\" by andriig, Pixabay" },
      { src: '/audio/music/learning-3.mp3', credit: "\"Checkmate Chills\" by turning_pages, Pixabay" },
      { src: '/audio/music/learning-4.mp3', credit: "\"Sleepy Lofi Music\" by absolutesound, Pixabay" },
      { src: '/audio/music/learning-5.mp3', credit: "\"Lo-Fi Hip Hop\" by zephiramusic, Pixabay" },
      { src: '/audio/music/learning-6.mp3', credit: "\"Effortless Piano and Guitar Harmony\" by juraganvisi, Pixabay" },
      { src: '/audio/music/learning-7.mp3', credit: "\"Effortless Piano and Guitar Harmony\" by juraganvisi, Pixabay" }
    ],
    calm: [
      { src: '/audio/music/calm-1.mp3', credit: "\"Acoustic Music\" by andriig, Pixabay" },
      { src: '/audio/music/calm-2.mp3', credit: "\"Gentle Ambient Nature Music for Relaxation\" by desifreemusic, Pixabay" },
      { src: '/audio/music/calm-3.mp3', credit: "\"Angelic Vocalise, Nature Ambient\" by moonpetalmedia, Pixabay" },
      { src: '/audio/music/calm-4.mp3', credit: "\"Soft Ambient Textures with Subtle Bird Chirps\" by desifreemusic, Pixabay" },
      { src: '/audio/music/calm-5.mp3', credit: "\"Slow Morning Ritual\" by alex-morgan, Pixabay" },
      { src: '/audio/music/calm-6.mp3', credit: "\"Acoustic Music\" by andriig, Pixabay" },
      { src: '/audio/music/calm-7.mp3', credit: "\"Acoustic Music\" by andriih, Pixabay" },
      // BLD 991 (Chris, November 15, 2026, decision 6): the seven earth tracks join Calm for more variety.
      { src: MU2 + 'move-earth-1.mp3', file: 'move-earth-1.mp3' },
      { src: MU2 + 'move-earth-2.mp3', file: 'move-earth-2.mp3' },
      { src: MU2 + 'move-earth-3.mp3', file: 'move-earth-3.mp3' },
      { src: MU2 + 'move-earth-4.mp3', file: 'move-earth-4.mp3' },
      { src: MU2 + 'move-earth-5.mp3', file: 'move-earth-5.mp3' },
      { src: MU2 + 'move-earth-6.mp3', file: 'move-earth-6.mp3' },
      { src: MU2 + 'move-earth-7.mp3', file: 'move-earth-7.mp3' }
    ],
    kids: [
      { src: '/audio/music/kids-1.mp3', credit: "\"Cheerful Joyful Playful Music\" by viacheslavstarostin, Pixabay" },
      { src: '/audio/music/kids-2.mp3', credit: "\"Indie Folk\" by octosound, Pixabay" },
      { src: '/audio/music/kids-3.mp3', credit: "\"Playful Lo-Fi Piano with Mellow Focus Pads\" by juraganvisi, Pixabay" },
      { src: '/audio/music/kids-4.mp3', credit: "\"Happy Cute Love Gentle Piano Solo\" by art_roseman, Pixabay" },
      { src: '/audio/music/kids-5.mp3', credit: "\"Happy Piano\" by leberch, Pixabay" },
      { src: '/audio/music/kids-6.mp3', credit: "\"Ukulele\" by atlasaudio, Pixabay" },
      { src: '/audio/music/kids-7.mp3', credit: "\"Ukulele Music\" by tatamusic, Pixabay" }
    ],
    willow: [
      { src: '/audio/music/willow-1.mp3', credit: "\"Tender\" by alexgrohl, Pixabay" },
      { src: '/audio/music/willow-2.mp3', credit: "\"Beautiful Piano and Cello\" by denis-pavlov-music, Pixabay" },
      { src: '/audio/music/willow-3.mp3', credit: "\"Piano and Cello, Beautiful Poetic Music\" by denis-pavlov-music, Pixabay" },
      { src: '/audio/music/willow-4.mp3', credit: "\"Whispered Memories, Piano and Cello\" by icsilviu, Pixabay" },
      { src: '/audio/music/willow-5.mp3', credit: "\"Sad Piano Instrumental\" by trtasfiq, Pixabay" },
      { src: '/audio/music/willow-6.mp3', credit: "\"Piano Music\" by paulyudin, Pixabay" },
      { src: '/audio/music/willow-7.mp3', credit: "\"Piano Music\" by arpmedia, Pixabay" },
      // BLD 991 (decision 5): the cello and string pieces join Willow's music.
      { src: MU2 + 'calm-classical-7.mp3', file: 'calm-classical-7.mp3' },
      { src: MU2 + 'calm-classical-8.mp3', file: 'calm-classical-8.mp3' },
      { src: MU2 + 'calm-classical-9.mp3', file: 'calm-classical-9.mp3' },
      { src: MU2 + 'calm-classical-11.mp3', file: 'calm-classical-11.mp3' },
      { src: MU2 + 'calm-classical-12.mp3', file: 'calm-classical-12.mp3' },
      { src: MU2 + 'calm-classical-13.mp3', file: 'calm-classical-13.mp3' },
      { src: MU2 + 'calm-classical-14.mp3', file: 'calm-classical-14.mp3' },
      { src: MU2 + 'calm-classical-15.mp3', file: 'calm-classical-15.mp3' }
    ],
    // BLD 991: classical piano, cello, and strings for the Meditation videos, the eight longer Get Grounded Now practices, and
    // any meditation lesson (section: 'meditation'). Public domain, CC0, and CC BY-SA recordings; credits in shared/gg-sources.js.
    classical: [
      { src: MU2 + 'calm-classical-1.mp3', file: 'calm-classical-1.mp3' },
      { src: MU2 + 'calm-classical-2.mp3', file: 'calm-classical-2.mp3' },
      { src: MU2 + 'calm-classical-3.mp3', file: 'calm-classical-3.mp3' },
      { src: MU2 + 'calm-classical-4.mp3', file: 'calm-classical-4.mp3' },
      { src: MU2 + 'calm-classical-5.mp3', file: 'calm-classical-5.mp3' },
      { src: MU2 + 'calm-classical-6.mp3', file: 'calm-classical-6.mp3' },
      { src: MU2 + 'calm-classical-7.mp3', file: 'calm-classical-7.mp3' },
      { src: MU2 + 'calm-classical-8.mp3', file: 'calm-classical-8.mp3' },
      { src: MU2 + 'calm-classical-9.mp3', file: 'calm-classical-9.mp3' },
      { src: MU2 + 'calm-classical-10.mp3', file: 'calm-classical-10.mp3' },
      { src: MU2 + 'calm-classical-11.mp3', file: 'calm-classical-11.mp3' },
      { src: MU2 + 'calm-classical-12.mp3', file: 'calm-classical-12.mp3' },
      { src: MU2 + 'calm-classical-13.mp3', file: 'calm-classical-13.mp3' },
      { src: MU2 + 'calm-classical-14.mp3', file: 'calm-classical-14.mp3' },
      { src: MU2 + 'calm-classical-15.mp3', file: 'calm-classical-15.mp3' }
    ],
    // Safety videos (GWG BLD 721, Chris): only the two softest Calm tracks, played lower (SAFETY_SCALE).
    safety: [
      { src: '/audio/music/calm-2.mp3', credit: "\"Gentle Ambient Nature Music for Relaxation\" by desifreemusic, Pixabay" },
      { src: '/audio/music/calm-4.mp3', credit: "\"Soft Ambient Textures with Subtle Bird Chirps\" by desifreemusic, Pixabay" }
    ]
  };
  var MUSIC_V = 'mu2', LEVELS = { soft: 0.11, medium: 0.18 }, SAFETY_SCALE = 0.65;
  var MOODS = [['', 'Automatic'], ['learning', 'Learning'], ['calm', 'Calm'], ['classical', 'Classical'], ['kids', 'Kids'], ['willow', 'Willow']];
  var BG = { el: null, ctx: null, gain: null, src: '', fade: 0 };
  function musicHas() { for (var k in MUSIC) if (MUSIC[k] && MUSIC[k].length) return true; return false; }
  // Settings kept on this device (GWG BLD 721): gg-music is 'off', 'soft' (the default; the old 'on' reads as soft)
  // or 'medium'; gg-music-mood is '' (Automatic) or one mood; gg-music-pick holds Another Track turns per video.
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function musicVol() { var v = lsGet('gg-music'); return v === 'off' ? 'off' : v === 'medium' ? 'medium' : 'soft'; }
  function musicOn() { return musicVol() !== 'off'; }
  function musicMood() { var m = lsGet('gg-music-mood') || ''; return m && MUSIC.hasOwnProperty(m) && m !== 'safety' ? m : ''; }
  function musicTurns(id) { try { return +(JSON.parse(lsGet('gg-music-pick') || '{}')[id] || 0); } catch (e) { return 0; } }
  function musicTurn(id) { var o = {}; try { o = JSON.parse(lsGet('gg-music-pick') || '{}') || {}; } catch (e) {} o[id] = (+(o[id] || 0)) + 1; lsSet('gg-music-pick', JSON.stringify(o)); }
  function musicLevel(cfg) { return (LEVELS[musicVol()] || 0) * (moodOf(cfg) === 'safety' ? SAFETY_SCALE : 1); }
  // The track for one video: the same one every time (spread across the mood's list by the lesson id), moved
  // along by Another Track.
  function musicPick(cfg) { var list = MUSIC[moodOf(cfg)] || [], id = String((cfg.lesson || {}).id || ''), h = 0; if (!list.length) return null; for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0; return list[(h + musicTurns(id)) % list.length]; }
  function moodOf(cfg) {
    if (cfg.lesson && cfg.lesson.music === 'safety') return 'safety'; // Safety videos always keep their softest tracks
    if (musicMood()) return musicMood();
    if (classicalOf(cfg.lesson)) return 'classical'; // BLD 991: meditations and the eight longer practices
    if (cfg.lesson && cfg.lesson.music && MUSIC.hasOwnProperty(cfg.lesson.music)) return cfg.lesson.music;
    if (cfg.mood && MUSIC.hasOwnProperty(cfg.mood)) return cfg.mood;
    if (cfg.track && cfg.track.kind === 'support') return 'calm';
    if (cfg.app === 'maple' || cfg.app === 'aspen') return 'kids';
    if (cfg.app === 'pine' || cfg.app === 'birch') return 'learning'; // high schoolers and young adults get the learning tracks, not the kids' tracks
    if (cfg.app === 'willow') return 'willow';
    return 'learning';
  }
  // BLD 991: the 14 Meditation videos (and any lesson in the meditation section) and the eight longer Get Grounded Now
  // practices play classical. Rest in Prayer keeps Calm (avoid friction).
  var CLASSICAL_IDS = { 'gg-stop-after': 1, 'gg-rain-after': 1, 'gg-selfcompassion-after': 1, 'gg-soften-after': 1, 'gg-bodyscan-after': 1, 'gg-lovingkindness-after': 1, 'gg-calm-place-after': 1, 'gg-container-after': 1 };
  function classicalOf(l) { return !!l && (l.section === 'meditation' || CLASSICAL_IDS[l.id] === 1); }
  function medOf(l) { return !!l && l.section === 'meditation'; }
  /* BLD 991 Sound and Music: shared/gg-sound.js (one AudioContext for music, beds, and cues; the duck bus) and its plan of
     nature beds by scene (shared/gg-sound-plan.js). It loads with the player; a video with no bed fetches nothing more. */
  var SNDV = 'c271', SNDP = null;
  function needSound() {
    if (window.GGSound) return GGSound.ready();
    if (SNDP) return SNDP;
    SNDP = new Promise(function (ok) { var s = document.createElement('script'); s.src = url('/shared/gg-sound.js?v=' + SNDV); s.onload = function () { window.GGSound ? GGSound.ready().then(ok) : ok(null); }; s.onerror = function () { SNDP = null; ok(null); }; document.head.appendChild(s); });
    return SNDP;
  }
  function bgVol(v) { if (BG.gain) BG.gain.gain.value = v; else if (BG.el) BG.el.volume = v; }
  function bgFade(to, ms, done) {
    clearInterval(BG.fade); var from = BG.gain ? BG.gain.gain.value : (BG.el ? BG.el.volume : 0), t0 = Date.now();
    BG.fade = setInterval(function () { var k = Math.min(1, (Date.now() - t0) / ms); bgVol(from + (to - from) * k); if (k >= 1) { clearInterval(BG.fade); if (done) done(); } }, 50);
  }
  function bgPlay(cfg) {
    var m = musicPick(cfg); if (!m || !m.src || !musicOn()) return;
    try {
      var src = /^https?:/.test(m.src) ? m.src : url(m.src + '?v=' + MUSIC_V); // BLD 991: R2 tracks are versioned by their folder
      if (!BG.el) {
        BG.el = new Audio(); BG.el.loop = true; BG.el.preload = 'auto'; BG.el.crossOrigin = 'anonymous';
        var AC = window.AudioContext || window.webkitAudioContext;
        // BLD 991: through the shared sound context and its duck bus when shared/gg-sound.js is here.
        var GS = window.GGSound && GGSound.ctx() ? GGSound : null;
        if (AC) { try { BG.ctx = GS ? GS.ctx() : new AC(); BG.gain = BG.ctx.createGain(); BG.gain.gain.value = 0; BG.ctx.createMediaElementSource(BG.el).connect(BG.gain); BG.gain.connect(GS ? GS.bus() : BG.ctx.destination); } catch (e) { BG.ctx = BG.gain = null; } }
      }
      var go = function () {
        BG.want = true; bgWatch();
        if (BG.src !== src) { BG.el.src = src; BG.src = src; bgVol(0); }
        if (BG.ctx && BG.ctx.state === 'suspended') BG.ctx.resume();
        var pr = BG.el.play(); if (pr && pr.catch) pr.catch(function () {});
        bgFade(musicLevel(cfg), 1800);
      };
      if (BG.src && BG.src !== src && !BG.el.paused) bgFade(0, 400, go); else go(); // a new track fades the old one out first
    } catch (e) {}
  }
  // The music comes back on its own if the phone pauses it or puts its sound to sleep while a video plays.
  function bgWatch() {
    if (BG.w || !BG.el) return; BG.w = 1;
    BG.el.addEventListener('pause', function () { if (BG.want) setTimeout(bgNudge, 300); });
    if (BG.ctx) BG.ctx.onstatechange = function () { if (BG.want && BG.ctx.state !== 'running' && BG.ctx.state !== 'closed') setTimeout(bgNudge, 300); };
  }
  function bgNudge() {
    if (!BG.want || !BG.el || !musicOn()) return;
    try { if (BG.ctx && BG.ctx.state !== 'running' && BG.ctx.state !== 'closed' && BG.ctx.resume) { var r = BG.ctx.resume(); if (r && r.catch) r.catch(function () {}); } } catch (e) {}
    try { if (BG.el.paused && BG.src) { var p = BG.el.play(); if (p && p.catch) p.catch(function () {}); } } catch (e) {}
  }
  function bgStop(ms) { BG.want = false; if (!BG.el) return; bgFade(0, ms || 700, function () { try { BG.el.pause(); } catch (e) {} }); }
  function musicCredit(cfg) { var m = musicPick(cfg); return m && m.src && m.credit && musicOn() ? '<small class="gg-src-line"><span class="gg-src-k">Music:</span> ' + esc(m.credit) + '</small>' : ''; }
  // BLD 991: the Music line for a new track and the Sound line for each nature bed that played (shared/gg-sources.js).
  function audioCredit(cfg, beds) {
    var m = musicPick(cfg), files = (m && m.file && musicOn() ? [m.file] : []).concat(beds || []);
    var h = files.length && window.GGSources && GGSources.audio ? GGSources.audio(files) : '';
    return (m && m.file ? '' : musicCredit(cfg)) + h;
  }
  // Music settings beside Voice and Speed: Volume (Off, Soft, Medium), Mood (Automatic or one mood), Another Track.
  function musicSwitch(host, cfg, P) {
    if (!musicHas()) return;
    var w = document.createElement('div'); w.className = 'ln-mu'; w.setAttribute('role', 'group'); w.setAttribute('aria-label', 'Music');
    var safe = moodOf(cfg) === 'safety';
    w.innerHTML = '<span class="ln-mu-k">Music</span>'
      + '<label><span class="ggl-sr">Music volume</span><select data-mu="vol">' + [['off', 'Off'], ['soft', 'Soft'], ['medium', 'Medium']].map(function (o) { return '<option value="' + o[0] + '"' + (musicVol() === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>'
      + (safe ? '' : '<label><span class="ggl-sr">Music mood</span><select data-mu="mood">' + MOODS.map(function (o) { return '<option value="' + o[0] + '"' + (musicMood() === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>')
      + '<button type="button" class="ln-mu-b" data-mu="next"' + (musicOn() ? '' : ' hidden') + '>Another Track</button>'; // shows while music plays (BLD 788)
    var replay = function () { if (P.playing && !P.last && musicOn()) bgPlay(cfg); };
    w.addEventListener('change', function (e) {
      var k = e.target.getAttribute('data-mu');
      if (k === 'vol') { lsSet('gg-music', e.target.value); var nb = w.querySelector('[data-mu="next"]'); if (nb) nb.hidden = !musicOn(); if (!musicOn()) bgStop(300); else if (BG.el && !BG.el.paused) bgFade(musicLevel(cfg), 400); else replay(); }
      if (k === 'mood') { lsSet('gg-music-mood', e.target.value); replay(); }
    });
    w.addEventListener('click', function (e) { if (e.target.getAttribute('data-mu') !== 'next') return; musicTurn(String((cfg.lesson || {}).id || '')); if (musicOn()) { if (P.playing && !P.last) bgPlay(cfg); } });
    var vs = host.querySelector('.ln-vs'); if (vs) vs.appendChild(w);
  }
  // BLD 991 (decision 4): Nature Sounds, its own switch beside Music, shown only on a video that has a bed; kept on this device.
  function natureSwitch(host, cfg, P, onChange) {
    var l = cfg.lesson || {}; if (!window.GGSound || !GGSound.has(l.id) || moodOf(cfg) === 'safety' || host.querySelector('.ln-nat')) return;
    var w = document.createElement('div'); w.className = 'ln-mu ln-nat'; w.setAttribute('role', 'group'); w.setAttribute('aria-label', 'Nature Sounds');
    var on = GGSound.natureOn();
    w.innerHTML = '<span class="ln-mu-k">Nature Sounds</span><label><span class="ggl-sr">Nature Sounds</span><select data-mu="nat"><option value="on"' + (on ? ' selected' : '') + '>On</option><option value="off"' + (on ? '' : ' selected') + '>Off</option></select></label>';
    w.addEventListener('change', function (e) { if (e.target.getAttribute('data-mu') !== 'nat') return; GGSound.setNature(e.target.value !== 'off'); if (onChange) onChange(); });
    var vs = host.querySelector('.ln-vs'), mu = vs && vs.querySelector('.ln-mu'); if (mu && mu.nextSibling) vs.insertBefore(w, mu.nextSibling); else if (vs) vs.appendChild(w);
  }

  function srcLine(l) { if (l && typeof l.srcHtml === 'string') return l.srcHtml; /* a ready Sources line (Grounded Stories, BLD 784) */ try { return window.GGSources ? GGSources.lesson('', l, { tag: 'small' }) : ''; } catch (e) { return ''; } }
  function needSources() {
    if (window.GGSources || document.getElementById('gg-src-js')) return;
    var s = document.createElement('script'); s.id = 'gg-src-js'; s.src = url('/shared/gg-sources.js?v=c278'); document.head.appendChild(s);
  }
  // The watermark (GWG BLD 728): Grow With Grounded top left, the app's own mark bottom right, on every frame,
  // so a screen recording always shows where it came from. White on the colored cover, brown elsewhere (on a phone, the two marks without words);
  // the closing scene keeps only the top-left mark so its buttons stay clear. cfg.mark {tree, name} sets the
  // bottom-right mark (the Field Guide passes its series); otherwise it follows cfg.app.
  function wmark(cfg) {
    var m = cfg.mark || {}, tree = m.tree || (APPS[cfg.app] ? cfg.app : ''), name = m.name || (APPS[cfg.app] ? APPS[cfg.app].name : 'Field Guide');
    return '<div class="ln-wm ln-wm-tl" aria-hidden="true"><img src="' + url('/favicon.svg') + '" alt=""><span>Grow With Grounded</span></div>'
      + '<div class="ln-wm ln-wm-br" aria-hidden="true">' + (tree ? '<img src="' + MARK(tree + '-small') + '" alt="">' : '') + '<span>' + esc(name) + '<i> &middot; growwithgrounded.com</i></span></div>';
  }
  function player(host, cfg) {
    css(); needSources();
    if (CUR) CUR.stop();
    var l = cfg.lesson, acc = cfg.accent || '#8B5E1A', hasQuiz = (l.scenes || []).some(function (s) { return s.k === 'quiz'; });
    var answered = false, P = { i: -1, playing: false, tok: 0, hl: 0, tick: 0, nx: 0 }, BRX = breathEx(l);
    if (BRX) ringNeed();
    var N = (l.scenes || []).length + 1; // the closing scene is the last one
    host.innerHTML = '<div class="ggl-player"><div class="ln-stage"><div class="ln-canvas"></div>' + wmark(cfg) + '<div class="ggl-endbar" role="group" aria-label="What next"></div></div>'
      + '<div class="ln-prog" aria-hidden="true">' + new Array(N + 1).join('<span></span>') + '</div>'
      + (Array.isArray(l.crisis) && l.crisis.length ? '<p class="ln-crisis" role="note"><b>Support any time:</b> ' + l.crisis.map(esc).join(' &middot; ') + '</p>' : '')
      + '<p class="ln-cap" aria-live="polite"></p><p class="ln-link"></p><div class="ggl-quiz"></div>'
      + '<div class="ln-ctl"><button class="ggl-btn pri" data-g="play">Play</button><button class="ggl-btn" data-g="back" aria-label="Back one scene">Back</button><button class="ggl-btn" data-g="next" aria-label="Next scene">Next</button><button class="ggl-btn quiet" data-g="restart">Start Over</button><button class="ggl-btn quiet" data-g="read" aria-expanded="false">Read Instead</button>' + (BRX ? chimeBtn() : '') + '<span class="ggl-cn"></span></div>'
      + '<section class="ln-read" hidden tabindex="-1" aria-label="Read Instead"></section>'
      + '<div class="ln-vs"></div></div>';
    var st = $('.ln-stage', host), cv = $('.ln-canvas', host), bar = $('.ggl-endbar', host);
    try { if (window.GGRead && GGRead.settings) $('.ln-vs', host).appendChild(GGRead.settings()); } catch (e) {}
    // A lesson with recorded voices keeps only the Speed choice: the device voice menu steps aside.
    var rec = l.audio ? '' : recVoice(cfg);
    // Locked clips (BLD 781) when the lesson has no public recording and the caller gave its library's audio key.
    var SK = !l.audio && typeof cfg.clip === 'function' && window.Audio ? { voice: rec || l.voice || cfg.voice || 'brian', clip: cfg.clip } : l.audio || rec || !sealedOk(cfg.sealed) ? null : cfg.sealed, recd = !!(l.audio || rec || SK);
    if (recd) { var vsel = host.querySelector('.ln-vs .gg-vsel'); if (vsel && vsel.closest('label')) vsel.closest('label').style.display = 'none'; }
    musicSwitch(host, cfg, P);
    // BLD 991: nature beds by scene, the duck under each sentence, and the meditation bells.
    P.beds = {}; P.bell1 = false;
    needSound().then(function () { if (CUR === ctl && host.isConnected) natureSwitch(host, cfg, P, function () { if (P.playing && !P.last) bedAt(); }); });
    function bedAt() {
      var G = window.GGSound; if (!G) return;
      if (!P.playing || P.last || P.i < 0 || P.i >= N - 1) { G.bedOff(P.last ? 2.5 : 0.3); return; }
      var e = moodOf(cfg) === 'safety' ? null : G.at(l.id, P.i);
      if (!e || !G.natureOn()) { G.bedOff(2.5); return; }
      G.unlock(); G.bed(e[0], e[1], 3); P.beds[e[0]] = 1;
      var nx = G.at(l.id, P.i + 1); if (nx && nx[0] !== e[0]) G.preload(nx[0]);
    }
    function bedNext() { var G = window.GGSound; if (!G || !G.natureOn()) return; var nx = G.at(l.id, P.i + 1); if (nx) G.preload(nx[0]); }
    function bell(f) { var G = window.GGSound; if (!G || !musicOn() || !medOf(l)) return; G.cue(f, { gain: 0.55 }); }
    function fit() { if (!st.isConnected) return; var w = st.clientWidth; cv.style.transform = 'scale(' + (w / 960) + ')'; st.classList.toggle('ggl-small', w < 560); if (bar.classList.contains('on')) place(); if (typeof FG !== 'undefined' && FG && FG.b3) b3Layout(); }
    function place() { var over = st.clientWidth >= 560; bar.classList.toggle('over', over); if (over) st.appendChild(bar); else st.after(bar); }
    function stopTimers() { brGo(); P.tok++; clearInterval(P.hl); clearInterval(P.tick); clearTimeout(P.nx); clearTimeout(P.cw); clearInterval(P.tl); if (P.audio) { try { P.audio.onended = P.audio.onerror = P.audio.onloadedmetadata = P.audio.onplaying = P.audio.onratechange = P.audio.onseeked = P.audio.onpause = null; P.audio.pause(); } catch (e) {} P.audio = null; } var r = st && st.querySelector('.ln-wait'); if (r) r.remove(); }
    function setPlay(p) { P.playing = p; var b = $('[data-g="play"]', host); if (b) b.textContent = p ? 'Pause' : 'Play'; if (!p) { stopTimers(); hush(); bgStop(); if (window.GGSound) { GGSound.bedPause(); GGSound.duck(false); } } else if (!P.last) { if (window.GGSound) GGSound.unlock(); bgPlay(cfg); bedAt(); } }
    function finish() { if (!answered && hasQuiz) return; if (cfg.onDone) cfg.onDone(l.id); }
    function endScene() {
      if (hasQuiz && !answered && !(cfg.done || {})[l.id]) return { ok: false, eyebrow: 'Almost There', h: 'One question left.', sub: 'Answer it to finish this lesson.', say: 'One question left. Answer it to finish this lesson.', unfinished: true };
      finish(); return ending(cfg);
    }
    function endButtons(e) {
      var b = [];
      if (e.guide) {
        b.push(['guide', 'Open the Full Guide', 'pri']);
        // BLD 1077: a video whose topic has one of our own tools right there names it once in its closing scene, and its
        // closing bar adds that tool's button (go: [label, href]). Most guide videos have none and close as before.
        if (l.go && l.go[0] && l.go[1]) b.push(['go', esc(l.go[0]), '']);
        if (e.pair) b.push(['pair', 'Watch: ' + esc(e.pair.sideName), '']);
        b.push(['home', cfg.backLabel || (cfg.fromGuide ? 'Back to the Guide' : 'Back to Learn'), '']);
        b.push(['again', 'Watch Again', 'quiet']);
        bar.innerHTML = b.map(function (x) { return '<button class="ggl-btn ' + x[2] + '" data-g="e-' + x[0] + '">' + x[1] + '</button>'; }).join('');
        bar.classList.add('on'); place(); bar._next = null; return;
      }
      if (e.custom) { // the caller's own buttons (cfg.ending); a button with an href opens that page, the rest call cfg.onEnd(id, ctl)
        bar.innerHTML = (e.buttons || []).map(function (x) { return x[3] ? '<a class="ggl-btn ' + esc(x[2] || '') + '" href="' + esc(x[3]) + '" target="_blank" rel="noopener">' + esc(x[1]) + '</a>' : '<button class="ggl-btn ' + esc(x[2] || '') + '" data-g="' + (x[0] === 'again' ? 'e-again' : 'e-x-' + esc(x[0])) + '">' + esc(x[1]) + '</button>'; }).join('');
        bar.classList.add('on'); place(); bar._next = null; return;
      }
      if (e.fg) {
        b.push(['section', 'Open the Full Section', e.cert ? '' : 'pri']);
        if (e.cert) b.push(['cert', IC.award + 'Get Your Certificate', 'pri']);
        b.push(['again', 'Watch Again', '']);
        if (e.next) b.push(['open', 'Next Video', '']);
        b.push(['home', 'Back to the Series', 'quiet']);
        bar.innerHTML = b.map(function (x) { return '<button class="ggl-btn ' + x[2] + '" data-g="e-' + x[0] + '">' + x[1] + '</button>'; }).join('');
        bar.classList.add('on'); place(); bar._next = e.next; return;
      }
      if (e.unfinished) b.push(['answer', 'Answer the Question', 'pri']);
      if (e.cert) b.push(['cert', IC.award + 'Get Your Certificate', e.next ? '' : 'pri']);
      if (e.next) b.push(['open', e.support ? 'Play Another' : 'Next Lesson', e.support ? '' : 'pri']);
      b.push(['home', cfg.backLabel || (e.support ? 'Back to Learn' : 'Back to Lessons'), (e.next && !e.support) || e.cert || e.unfinished ? '' : 'pri']);
      if (!e.unfinished) b.push(['again', 'Watch Again', 'quiet']);
      bar.innerHTML = b.map(function (x) { return '<button class="ggl-btn ' + x[2] + '" data-g="e-' + x[0] + '">' + x[1] + '</button>'; }).join('');
      bar.classList.add('on'); place();
      bar._next = e.next;
    }
    // Chris, November 13, 2026 ("glitches every few seconds"): each scene's painting loads ahead of time, so a change of
    // scene swaps straight to the next painting with no empty frame while it loads.
    var AHEAD = {};
    function artAhead(i) {
      for (var j = i; j < Math.min(N - 1, i + 3); j++) {
        try { var s2 = stdScene(l.scenes[j], j, l, cfg.app); if (s2 && s2._sb) s2.sb.forEach(function (x) { if (x.src && !AHEAD[x.src]) { var im2 = new Image(); im2.decoding = 'async'; im2.src = x.src; AHEAD[x.src] = im2; } }); // BLD 1169
          if (!s2 || !s2.img) continue; var u = ART(s2.img, cfg.app); if (!u || AHEAD[u]) continue;
          var im = new Image(); im.decoding = 'async'; im.src = u; AHEAD[u] = im; if (im.decode) im.decode().catch(function () {}); } catch (e) {}
      }
    }
    // The closing scene's Sources line, then Music and Sound for what played (BLD 991), above the copyright line. When the
    // credits file is still on its way, the line is drawn again once it arrives.
    function endLine() {
      var lk = $('.ln-link', host); if (!lk) return;
      lk.innerHTML = srcLine(l) + audioCredit(cfg, Object.keys(P.beds || {})) + '<small class="ln-copyline">&copy; ' + new Date().getFullYear() + ' Grow With Grounded LLC. All rights reserved. To share or reuse these videos, words, or stories, ask us first.</small>';
      var sj = document.getElementById('gg-src-js');
      if (!window.GGSources && sj && !sj._ggEnd) { sj._ggEnd = 1; sj.addEventListener('load', function () { sj._ggEnd = 0; if (CUR === ctl && P.last) endLine(); }); }
    }
    function show(n) {
      P.i = Math.max(0, Math.min(N - 1, n)); var last = P.i === N - 1, sc, t;
      stopTimers(); t = P.tok; hush();
      if (cfg.onAt) cfg.onAt(last ? 0 : P.i);
      if (last) { var e = endScene(); sc = { k: 'end', ok: e.ok, eyebrow: e.eyebrow, h: e.h, sub: e.sub, count: e.count, say: e.say }; sc._e = e; }
      else { sc = stdScene(l.scenes[P.i], P.i, l, cfg.app); sc._brx = BRX && (sc.k === 'breathe' || sc._k0 === 'breathe'); }
      st.classList.remove('go');
      // BLD 911 Round 2: a breath scene that follows one on the same pace, as it plays, keeps the same breath clock, so the
      // breath carries on across the change of scene (a hold or a rest is never cut short).
      var carry = P.playing && P.brLock && isBr(P.sc) && isBr(sc) && P.i === P.brAt + 1 && brKey(P.sc) === brKey(sc) ? P.brT0 : 0;
      // BLD 908: a painting behind the scene (the content standard), blurred a little under a warm shade, words in light ink.
      cv.innerHTML = (sc._bd ? '<div class="ln-bd ln-bd-soft" data-d="' + sc._d + '"><img src="' + ART(sc.img, cfg.app) + '" alt=""></div><div class="ln-bd-sh"></div>' : '') + (sc._sb ? sbLayer(sc) : '') + scene(sc, acc);
      cv.className = 'ln-canvas ln-k-' + sc.k + (sc._bd ? ' ln-bdon' : '') + (sc._sb ? ' ln-sbon' : '');
      cv.style.removeProperty('--gc'); gfxPlace(sc); b3Set(sc);   // BLD 998: the body scan figure, or the outline graphic
      brPace(sc); figScene(sc);
      artAhead(P.i);
      st.classList.toggle('ln-on-cover', sc.k === 'title' || sc.k === 'parts' || sc.k === 'demo' || sc.k === 'paint' || sc.k === 'candle' || sc.k === 'figure' || sc.k === 'still' || !!sc._bd || !!sc._sb || (sc.k === 'big' && !!sc.bg)); st.classList.toggle('ln-on-demo', sc.k === 'demo'); st.classList.toggle('ln-on-end', last);
      bar.classList.remove('on', 'over'); bar.innerHTML = ''; if (bar.parentNode !== st) st.appendChild(bar);
      if (last) endButtons(sc._e);
      var ctl = $('.ln-ctl', host); if (ctl) ctl.classList.toggle('ln-ctl-end', last);   // BLD 929 (L5): no Play or Next on the closing screen
      $('.ln-link', host).innerHTML = sc.link && sc.link.href ? '<a href="' + esc(sc.link.href) + '" target="_blank" rel="noopener">' + esc(sc.link.label || 'Read the Full Story') + '</a>' : '';
      if (last) bgStop(2500);
      else if (P.playing) bgPlay(cfg);
      P.last = last; bedAt(); if (!P.playing) bedNext();
      if (P.playing && !last && P.i === 0 && !P.bell1) { P.bell1 = true; bell('bell-1.mp3'); }   // BLD 991: a meditation opens with the bowl
      if (last && P.playing && P.bell1) bell('bell-3.mp3');                                       // and closes with three soft chimes
      if (last) endLine();
      var B = beatsOf(sc); P.B = B; P.sc = sc; P.last = last; P.b = 0; P.ph = 'say'; P.t0 = Date.now(); P.brLock = !!carry; P.brDone = -1; P.brT0 = carry || Date.now(); P.brAt = P.i;
      $('.ln-cap', host).innerHTML = B.map(function (x) { return '<span class="w">' + esc(x.t) + '</span>'; }).join(' ');
      Array.prototype.forEach.call($('.ln-prog', host).children, function (b, k) { b.classList.toggle('on', k <= P.i); });
      $('.ggl-cn', host).textContent = last ? 'Finished' : 'Scene ' + (P.i + 1) + ' of ' + (N - 1);
      var qz = $('.ggl-quiz', host);
      qz.innerHTML = sc.k === 'quiz' ? '<div class="ln-opts">' + sc.opts.map(function (o, j) { return '<button class="ggl-btn" data-g="ans" data-v="' + j + '">' + esc(o) + '</button>'; }).join('') + '</div><div class="ggl-fb" aria-live="polite"></div>' : '';
      var tg = cv.querySelector('[data-tap]'), ptr = cv.querySelector('.ln-ptr'), ring = cv.querySelector('.ln-ring');
      if (tg && ptr) { var cr = cv.getBoundingClientRect(), r = tg.getBoundingClientRect(), k = cr.width / 960, x = (r.left - cr.left + r.width * .6) / k, y = (r.top - cr.top + r.height * .5) / k; cv.style.setProperty('--px', (x - 14) + 'px'); cv.style.setProperty('--py', (y - 4) + 'px'); if (ring) { ring.style.left = (x - 24) + 'px'; ring.style.top = (y - 24) + 'px'; } }
      P.tg = !!tg;
      // While playing, items wait for their sentence. Stepping by hand shows everything.
      var sel = REV[sc.k], items = sel ? Array.prototype.slice.call(cv.querySelectorAll(sel)) : [];
      P.items = items; P.map = revealMap(sc, items, B);
      if (P.playing || last) items.forEach(function (el) { el.classList.add('hold'); var pv = el.previousElementSibling; if (sc.k === 'flow' && pv && pv.classList.contains('ln-arr')) pv.classList.add('hold'); });
      gfxAt(P.playing ? -1 : Infinity);
      requestAnimationFrame(function () { requestAnimationFrame(function () { st.classList.add('go'); if (carry && P.brT0 === carry) brAnim(cv, ((Date.now() - carry) % BR_CYC + BR_CYC) % BR_CYC); else P.brT0 = Date.now(); }); });
      // The closing scene always speaks once, even when the lesson was stepped through by hand.
      if (!P.playing && !last) return;
      sbShow(0);
      run(t);
    }
    // The demo camera follows the newest item that has a move, ring, or screen (GWG BLD 824).
    function demoGo(el) {
      var cam = cv.querySelector('.ln-dm-cam'); if (!cam || !el) return;
      if (el.getAttribute('data-z')) cam.style.transform = demoCam(el.getAttribute('data-z').split(','));
      var sh = el.getAttribute('data-shot'); if (sh) Array.prototype.forEach.call(cam.querySelectorAll('img'), function (im) { im.classList.toggle('on', im.getAttribute('data-shot') === sh); });
      var mk = cam.querySelector('.ln-dm-mk[data-j="' + el.getAttribute('data-j') + '"]');
      Array.prototype.forEach.call(cam.querySelectorAll('.ln-dm-mk'), function (m) { m.classList.toggle('on', m === mk); });
    }
    /* BLD 989: the scene's graphic panel. It sits on the open side of the scene (the side away from the words of a painting
       scene, the right of any other), the words narrow beside it (CSS, ln-gx), and it steps with the sentences (gfxAt). */
    var GFX_CLEAR = { paint: 1, candle: 1, still: 1, figure: 1, title: 1, demo: 1 };
    function gfxSide(sc) {
      var o = function (x) { return x === 'r' ? 'l' : 'r'; };
      if (sc.k === 'paint') return o(SIDES[sc.side] ? sc.side : 'b');
      if (sc.k === 'candle') return o(SIDES[sc.side] ? sc.side : ((CANDLE[sc.img] || [])[2] || 'l'));
      if (sc.k === 'still') return o((STILL[sc.img] || { s: 'l' }).s);
      if (sc.k === 'figure') return sc.side === 'r' ? 'fr' : 'fl';
      if (sc.k === 'title') { var F = FRAME[heroId(sc.hero || 'oak')] || { s: 'l' }; return sc.img && sc.img !== 'tree' ? o(SIDES[sc.side] && sc.side !== 'b' ? sc.side : 'l') : o(F.s); }
      return 'r';
    }
    function gfxPlace(sc) {
      P.gx = null; var G = sc._gfx; if (!G || sc.k === 'end') return;
      var side = gfxSide(sc), dk = !!sc._bd || !!GFX_CLEAR[sc.k] || (sc.k === 'big' && !!sc.bg), w = document.createElement('div');
      w.className = 'ln-gfx ln-gfx-' + side + (GFX_CLEAR[sc.k] || (dk && G.g === 'tree') ? ' ln-gfx-card' : ''); // BLD 990: the painted tree sits on a soft card over any painting
      w.setAttribute('aria-hidden', 'true'); w.setAttribute('data-g', G.g); w.setAttribute('data-tok', G.tok);
      w.__gfx = { g: G.g, def: G.def, steps: G.steps, dk: dk, app: cfg.app, br: isBr(sc) ? brParts(sc) : '' };
      cv.appendChild(w); cv.classList.add('ln-gx', 'ln-gx-' + side.slice(-1));
      if (sc.k === 'flow') { var n = (sc.steps || []).length; cv.style.setProperty('--gc', String(n <= 3 ? n : n === 4 ? 2 : 3)); }
      P.gx = w;
      if (GFX_SHAPES[G.g]) ringNeed();
      if (window.GGGfx) GGGfx.draw(w); else gfxNeed();
    }
    function gfxAt(i) { b3At(i); var w = P.gx; if (!w) return; w.__gfxAt = i; if (window.GGGfx) { if (!w.__gfx.$) GGGfx.draw(w); else GGGfx.at(w, i); } }
    function reveal(i) {
      (P.items || []).forEach(function (el, j) { if (P.map[j] <= i && el.classList.contains('hold')) { if (P.sc && P.sc.k === 'demo') demoGo(el); el.style.transitionDelay = '0s'; el.classList.remove('hold'); var pv = el.previousElementSibling; if (pv && pv.classList.contains('ln-arr')) { pv.style.transitionDelay = '0s'; pv.classList.remove('hold'); } } });
    }
    // BLD 1169: the storybook painting for sentence i of the page (the newest one whose sentence has started)
    function sbShow(i) {
      var sc = P.sc, on = '', n = 0, pj = 0; if (!sc || !sc._sb) return;
      sc.sb.forEach(function (x) { if (x.b <= i && x.src) on = x.src; });
      if (on) Array.prototype.forEach.call(cv.querySelectorAll('.ln-sb img'), function (im) { im.classList.toggle('on', im.getAttribute('data-sb') === on); });
      (sc.paras || []).forEach(function (p, j) { if (i >= n) pj = j; n += p.length; });   // the paragraph sentence i belongs to
      cv.classList.add('ln-sbp');
      Array.prototype.forEach.call(cv.querySelectorAll('.ln-tl-p'), function (el, j) { el.classList.toggle('cur', j === pj); });
    }
    function capOn(i) { host.querySelectorAll('.ln-cap .w').forEach(function (w, j) { w.classList.toggle('on', j === i); }); }
    function ringOff() { var r = $('.ln-wait', st); if (r) r.remove(); }
    // A pause-and-do: a soft countdown ring, so people know it's their turn. BLD 1046a: in a breath scene the breath ring (or
    // the candle's glow) is the cue already, so the pill stays away; on a phone it sat over the breath words and the line under
    // the ring. ms: the wait, when it differs from the pill's seconds (brWaitMs).
    function waitRing(sec, t, go, ms) {
      ringOff();
      P.nx = setTimeout(function () { if (t !== P.tok) return; ringOff(); go(); }, ms || sec * 1000);
      if (isBr(P.sc)) return;
      var w = document.createElement('div'); w.className = 'ln-wait'; w.setAttribute('aria-hidden', 'true');
      w.innerHTML = '<svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" class="ln-wt0"/><circle cx="22" cy="22" r="19" class="ln-wt1" style="transition-duration:' + sec + 's"/></svg><span>Take your time</span>';
      st.appendChild(w);
      requestAnimationFrame(function () { requestAnimationFrame(function () { w.classList.add('run'); }); });
    }
    // The rest between sentences (Chris, October 13, 2026, after listening to samples): 0.45 seconds, and 0.65 in Sequoia and Willow.
    var GAP = cfg.app === 'sequoia' || cfg.app === 'willow' ? 650 : 450;
    // Speak the scene's sentences from P.b on, one at a time, then hold and move on.
    function run(t) {
      var sc = P.sc, B = P.B, last = P.last, sp = window.GGRead && GGRead.speed ? GGRead.speed() : 1;
      function after(i) {
        var b = B[i], gap = GAP + (P.map.indexOf(i) >= 0 ? (sc.k === 'words' ? 950 : 250) : 0) + (/\?["'\u201d\u2019)]*$/.test(b.t) ? 350 : 0);
        // BLD 911: once the breath clock is set, the next breath line waits for its own part of the breath, so a longer pause
        // written after a line gives way to it (a pause could push that line past its part, and it would wait a whole breath).
        gap = gap / sp + (b.p && !(P.brLock && isBr(sc) && brKindOf(B[i + 1])) ? b.p : 0) * 1000;
        if (b.w) { P.ph = 'wait'; capOn(-1); return waitRing(b.w, t, function () { P.ph = 'say'; P.b = i + 1; step(); }, brWaitMs(i, b.w)); }
        P.nx = setTimeout(function () { if (t !== P.tok) return; P.b = i + 1; step(); }, gap);
      }
      function step() {
        if (t !== P.tok) return;
        var i = P.b;
        if (i >= B.length) return done();
        var bw = brWait(i); if (bw > 0) { P.nx = setTimeout(function () { if (t === P.tok) step(); }, bw); return; }
        reveal(i); capOn(i); gfxAt(i); sbShow(i); P.ph = 'say';
        var b = B[i], ended = false, began = Date.now(), seen = false;
        var fin = function () { if (ended || t !== P.tok) return; ended = true; clearInterval(P.tick); if (window.GGSound) GGSound.duck(false); after(i); };
        if (window.GGSound) GGSound.duck(true, -4); // BLD 991: music and bed dip 4 dB under each sentence
        var est = Math.max(1400, b.t.split(/\s+/).length * 60000 / (165 * sp));
        brHold(i);
        if (clip(i, fin)) return;
        var spoke = speak(b.t, fin, function () { brVoiced(t); });
        if (!spoke) brVoiced(t);
        clearInterval(P.tick);
        P.tick = setInterval(function () {
          if (t !== P.tok) return clearInterval(P.tick);
          var ss = window.speechSynthesis, el = Date.now() - began;
          if (!spoke) { if (el >= est) fin(); return; }
          if (ss && ss.speaking) seen = true;
          // Some browsers drop the end of a line; never get stuck waiting for it.
          if ((seen && ss && !ss.speaking && el > 500) || el > est * 2.4 + 2500) fin();
        }, 250);
      }
      function done() {
        capOn(-1); reveal(B.length);
        if (sc.k === 'quiz' || last) { setPlay(false); return; }
        // hold counts from when the scene started, so a breathing scene keeps its full time on screen
        var hold = (P.tg ? 2600 : 0) + 900 + (+sc.hold || 0) * 1000, rem = Math.max(900, hold - (Date.now() - P.t0)), go = function () { if (t === P.tok && P.playing) show(P.i + 1); };
        if (!isBr(sc) && +sc.hold >= 6 && rem >= 5000) return waitRing(Math.round(rem / 1000), t, go);
        P.nx = setTimeout(go, rem);
      }
      // A recorded clip for this sentence, when a lesson has them: a page video's own folder (audio: 'pv', BLD 777),
      // or the recording round in this lesson's voice (BLD 778).
      function clipSrc(si, bi) {
        if (l.audio) return url('/audio/learn/' + (typeof l.audio === 'string' ? l.audio + '/' : '') + l.id + '-' + si + '-' + bi + '.mp3');
        var bb = si === P.i ? B[bi] : (beatsOf(l.scenes[si] || {})[bi]);
        return rec && bb ? clipUrl(rec, bb.t) : '';
      }
      // While one sentence plays, the next one downloads, so the rest between sentences stays even.
      function ahead(i) {
        var u = B[i + 1] ? clipSrc(P.i, i + 1) : P.i + 1 < N - 1 ? clipSrc(P.i + 1, 0) : '';
        if (!u || !window.Audio) return;
        try { var a = P.pre || (P.pre = new Audio()); a.preload = 'auto'; if (a.src !== u) { a.src = u; a.load(); } } catch (e) {}
      }
      function clip(i, fin) {
        if (SK) { sealedPlay(B[i].t, t, fin); sealedAhead(i); return true; }
        var src = clipSrc(P.i, i);
        ahead(i);
        return play(src, B[i].t, t, fin, l.audio ? '' : rec);
      }
      if (P.ph === 'wait' && B[P.b] && B[P.b].w) { var i0 = P.b; reveal(i0); gfxAt(i0); return waitRing(B[i0].w, t, function () { P.ph = 'say'; P.b = i0 + 1; step(); }, brWaitMs(i0, B[i0].w)); }
      brPre();
      step();
    }
    /* BLD 908: the 3D figure in a figure scene. One WebGL canvas per player, laid over the stage (outside the scaled
       canvas, so it draws at the screen's own size), driven frame by frame from the scene's breath clock (P.brT0), the
       same clock the circle, the words, and the narration use. A movement with no breath keeps its own pace.
       BLD 998: the same canvas and stage carry the body scan figure (B3, below); a change between the two kinds of scene
       makes a fresh stage (the body scan needs its drawing kept for the glow's mask). */
    var FG = { el: null, stage: null, tok: 0, raf: 0, t0: 0, mode: '', b3: null };
    function figScene(sc) {
      var tk = ++FG.tok; cancelAnimationFrame(FG.raf); st.classList.remove('ln-3d', 'ln-b3on');
      var B = sc && sc._b3 && sc._b3 === FG.b3 ? sc._b3 : null;
      if (!sc || (sc.k !== 'figure' && !B) || !fig3Able()) { if (FG.stage) try { FG.stage.pause(true); } catch (e) {} if (B) b3Back(); return; }
      fig3Load().then(function (buf) {
        if (tk !== FG.tok || !st.isConnected) return;
        var mode = B ? 'b3' : 'fig';
        if (FG.stage && FG.mode !== mode) figFree();
        FG.mode = mode;
        if (B) { try { b3Start(buf, B); } catch (e) { b3Back(); } return; }
        var mv = sc.move || 'stand-breath', E3 = window.GGFigure3D;
        if (!FG.el) { FG.el = document.createElement('canvas'); FG.el.setAttribute('aria-hidden', 'true'); }
        FG.el.className = 'ln-fig3 ln-fig3-' + (sc.side === 'r' ? 'l' : 'r');
        if (FG.el.parentNode !== st) st.insertBefore(FG.el, cv.nextSibling);
        if (!FG.stage) {
          var body = lsGet('gg-fig-body') === 'woman' ? 'woman' : 'man';
          FG.stage = E3.create(FG.el, buf, { dark: fig3Dark(), move: mv, body: body, still: brReduced(), paper: false, palette: 'paint', zoom: .8,
            extra: function (name) { return fetch(url('/shared/fig3d/figure-' + name + '.bin?v=' + FIGV)).then(function (r) { if (!r.ok) throw new Error(name); return r.arrayBuffer(); }); } });
          FG.el.addEventListener('webglcontextlost', function (e) { e.preventDefault(); F3.bad = true; st.classList.remove('ln-3d'); });
        } else { try { FG.stage.pause(false); FG.stage.move(mv); } catch (e) {} }
        if (FG.stage.has && !FG.stage.has(mv)) { try { FG.stage.move('stand-breath'); } catch (e) {} }
        try { if (FG.stage.snap) FG.stage.snap(); } catch (e) {}
        FG.t0 = Date.now(); st.classList.add('ln-3d');
        if (!brReduced()) figTick();
      }, function () { st.classList.remove('ln-3d'); if (B) b3Back(); });
    }
    // The loop point: a breath move's own loop is in 4, out 6 (40 percent in); the scene's pace is warped onto it.
    function figU(sc) {
      if (Array.isArray(sc.breath) || (sc._b3 && isBr(sc))) {
        var el = P.brPz != null ? P.brPz : ((Date.now() - P.brT0) % BR_CYC + BR_CYC) % BR_CYC;
        return el < BR_OUT ? .4 * el / BR_OUT : .4 + .6 * (el - BR_OUT) / (BR_CYC - BR_OUT);
      }
      var ld = 0; try { ld = FG.stage.loopDur(); } catch (e) {} return (Date.now() - FG.t0) / 1000 / (ld > 0 ? ld : 4);
    }
    function figTick() {
      cancelAnimationFrame(FG.raf);
      var sc = P.sc; if (!FG.stage || !sc || sc.k !== 'figure') return;
      try { if (FG.stage.seek) FG.stage.seek(figU(sc), { t: performance.now() }); } catch (e) {}
      if (st.isConnected) FG.raf = requestAnimationFrame(figTick);
    }
    function figFree() { FG.cache = null; cancelAnimationFrame(FG.raf); if (FG.stage) { try { FG.stage.dispose(); } catch (e) {} } FG.stage = null; if (FG.el && FG.el.parentNode) FG.el.parentNode.removeChild(FG.el); FG.el = null; FG.mode = ''; }
    function figOff() { FG.tok++; figFree(); b3Back(); }

    /* ---------------- BLD 998 Body Graphic: the body scan figure ----------------
       Chris approved the round 5 mockup, November 15, 2026 ("1": seated for most videos, lying for evening and rest
       videos, the warm ground glow for Roots; patches/bld998/r2). A scene whose graphic is the body outline (gfx kind body:
       body.N:region, + joins, ! squeeze, all, back, handheart, handbelly, roots; the plan tokens are unchanged) plays our 3D
       figure instead, resting in its own painting: seated cross legged on the cushion of Quiet Meditation, or lying on the
       mat of Stretch Room in a sleep, evening, or rest video. A soft honey glow follows the figure's own bones and lights
       the regions the plan names, step by step with the sentences; a hand rises to rest on the heart or the belly (a more
       facing camera, the relaxed hand); Roots pools a calm warm light on the ground under the seat. The figure breathes on
       the scene's breath clock (a breath scene) or its own slow breath (in 4, out 6).
       Placing: each painting is zoomed and panned so its cushion or mat lands on the open side, and the figure is sized to
       it; the words keep their place, and the figure takes the largest size (down to 6 in 10 of full) whose outline keeps
       clear of every word, card, and ring (B3F, each pose's outline in bands, measured from the engine). Where no size
       fits, or lying has no room, it sits instead; where neither fits, the outline graphic plays as before.
       The outline (gg-gfx.js BODY) stays drawn underneath as the fallback: no WebGL, Save Data, Simple Figure, a soft
       graphics chip, a lost context, and reduced motion (its still frame), the same rules the figure scenes follow. */
    var B3P = {
      // img: the painting; s: its zoom; at: the cushion or mat point (share of the painting) under the figure's root; len:
      // the root to head length at full size (a share of the painting's height, or width with by 'w'); mv: the move.
      seat: { img: 'way/quiet-meditation', s: 1.52, at: [.478, .705], len: .335, by: 'h', light: [.3, .7], mv: 'bs-seat' },
      face: { img: 'way/quiet-meditation', s: 1.58, at: [.478, .705], len: .335, by: 'h', light: [.3, .7], mv: 'bs-seat-f' },
      lie: { img: 'way/stretch-room', s: 1, at: [.49, .728], len: .21, by: 'w', light: [-.5, .8], mv: 'bs-lie', contact: 1 },
      // BLD 1001: on the chair (the engine's chair, feet flat on the floor in front of the Stretch Room mat; drop: the floor
      // under the feet, in root to head lengths below the root), and lying with a hand on the belly (belly: the hand move).
      chair: { img: 'way/stretch-room', s: 1.6, at: [.49, .9], drop: .98, len: .23, by: 'h', light: [.3, .7], mv: 'bs-chair' },
      lieb: { img: 'way/stretch-room', s: 1, at: [.49, .728], len: .21, by: 'w', light: [-.5, .8], mv: 'bs-lie', belly: 'bs-lie-belly', contact: 1 }
    };
    // Each pose's outline: bands of a tenth of the root to head length (y from the root, down is plus), with the left and
    // right edge of the drawn figure (the same unit, from the root). Measured on the engine with patches/bld998 tools.
    var B3F = {
      seat: [[-1.3, .02, .22], [-1.2, -.04, .26], [-1.1, -.05, .27], [-1, -.03, .27], [-.9, -.09, .3], [-.8, -.19, .37], [-.7, -.21, .41], [-.6, -.21, .48], [-.5, -.18, .54], [-.4, -.14, .6], [-.3, -.11, .65], [-.2, -.1, .79], [-.1, -.1, .86], [0, -.1, .86], [.1, -.09, .8], [.2, .03, .8], [.3, .29, .73]],
      face: [[-1.3, -.03, .16], [-1.2, -.08, .2], [-1.1, -.08, .2], [-1, -.06, .19], [-.9, -.25, .38], [-.8, -.37, .46], [-.7, -.39, .5], [-.6, -.39, .56], [-.5, -.4, .62], [-.4, -.41, .66], [-.3, -.41, .7], [-.2, -.4, .74], [-.1, -.38, .83], [0, -.35, .89], [.1, -.31, .89], [.2, -.3, .87], [.3, -.27, .63], [.4, -.01, .29]],
      lie: [[-.6, .11, .31], [-.5, -.43, 1.42], [-.4, -1.13, 1.42], [-.3, -1.22, 1.48], [-.2, -1.22, 1.5], [-.1, -1.2, 1.5], [0, -.87, 1.48], [.1, -.83, 1.44], [.2, .73, 1.37]],
      // BLD 1001: the figure on the chair (the chair's back and legs included, down to the shoes)
      chair: [[-1.3, .01, .21], [-1.2, -.04, .26], [-1.1, -.05, .27], [-1, -.03, .26], [-.9, -.12, .29], [-.8, -.2, .35], [-.7, -.34, .37], [-.6, -.51, .42], [-.5, -.51, .46], [-.4, -.51, .51], [-.3, -.51, .55], [-.2, -.5, .6], [-.1, -.5, .82], [0, -.5, .84], [.1, -.5, .79], [.2, -.49, .79], [.3, -.48, .78], [.4, -.48, .78], [.5, -.47, .77], [.6, -.47, .78], [.7, -.47, .98], [.8, -.47, 1.01], [.9, .03, .86], [1, .65, .79]]
    };
    B3F.lieb = B3F.lie;   // the resting hand lies inside the lying outline
    // Lying fits a sleep, evening, or rest video, on a list scene (its words sit above the mat).
    var B3_LIE = /(^|-)(night|sleep|bedtime|bed|evening|eve|rest|wind-down)(-|$)/, B3_LIET = /\b(sleep|bedtime|good night|evening|wind down)\b/i;
    // BLD 1001 (Chris, November 16, 2026): the pose follows the words. A video set in a chair (its title, or any sentence
    // naming the chair, apart from the wheelchair choice) sits on the chair, feet flat; a hand on the belly scene whose
    // words lie down (and offer no sitting first) lies on the mat with the hand resting on the belly.
    var B3_CHAIR = /\bchair\b/i, B3_WHEEL = /wheelchair/i, B3_LIEW = /\b(lie|lying)\s+(down|back)\b|\blying\b/i, B3_SITW = /\b(sit|sitting)\s+or\s+(lie|lying)\b/i;
    function b3Words(sc) { var t = [sc.h, sc.title, sc.sub, sc.body, sc.say]; (sc.beats || []).forEach(function (b) { t.push(typeof b === 'string' ? b : b && b.t); }); return t.filter(Boolean).join(' '); }
    function b3InChair() {
      if (l.__b3c != null) return l.__b3c;
      var yes = B3_CHAIR.test(String(l.title || ''));
      (l.scenes || []).forEach(function (s) { b3Words(s).split(/[.!?]+\s+/).forEach(function (x) { if (B3_CHAIR.test(x) && !B3_WHEEL.test(x)) yes = true; }); });
      try { Object.defineProperty(l, '__b3c', { value: yes, configurable: true }); } catch (e) {}
      return yes;
    }
    // The plan's words for the body (shared/gg-gfx.js REGION), onto the regions the glow lights.
    var B3R = { feet: 'feet', toes: 'feet', ankles: 'feet', legs: 'legs', knees: 'legs', calves: 'legs', thighs: 'legs', hips: 'hips', belly: 'belly', tummy: 'belly',
      chest: 'chest', heart: 'chest', back: 'back', hands: 'hands', fists: 'hands', fingers: 'hands', arms: 'arms', elbows: 'arms', shoulders: 'shoulders', neck: 'neck',
      jaw: 'jaw', face: 'face', eyes: 'face', forehead: 'face', head: 'head', handheart: 'handheart', handbelly: 'handbelly', roots: 'roots' };
    var B3ALL = ['feet', 'legs', 'hips', 'belly', 'chest', 'arms', 'hands', 'shoulders', 'neck', 'jaw', 'face', 'head'];
    var B3J = ['root', 'spine05', 'spine04', 'spine03', 'spine02', 'spine01', 'neck01', 'head'];
    ['L', 'R'].forEach(function (s) { ['clavicle', 'upperarm01', 'lowerarm01', 'wrist', 'upperleg01', 'lowerleg01', 'foot', 'toe1-1', 'finger3-1', 'finger3-3'].forEach(function (n) { B3J.push(n + '.' + s); }); });
    function b3L(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
    function b3Both(f) { return f('.L').concat(f('.R')); }
    // Soft light points on the bones for each region: [point, radius in torso lengths].
    var B3G = {
      feet: function (J) { return b3Both(function (s) { return [[b3L(J['foot' + s], J['toe1-1' + s], .45), .2], [J['toe1-1' + s], .14]]; }); },
      legs: function (J) { return b3Both(function (s) { var u = J['upperleg01' + s], k = J['lowerleg01' + s], f = J['foot' + s]; return [[b3L(u, k, .3), .17], [b3L(u, k, .65), .17], [k, .16], [b3L(k, f, .4), .15], [b3L(k, f, .75), .14]]; }); },
      hips: function (J) { return [[J['upperleg01.L'], .22], [J['upperleg01.R'], .22], [J.root, .24], [J.spine05, .2]]; },
      belly: function (J) { return [[b3L(J.spine05, J.spine04, .6), .24], [J.spine03, .25], [J.spine04, .24]]; },
      chest: function (J) { return [[J.spine02, .25], [J.spine01, .27], [b3L(J.spine01, J.neck01, .35), .22]]; },
      back: function (J) { return [[J.spine04, .2], [J.spine02, .2], [J.spine01, .2]]; },
      arms: function (J) { return b3Both(function (s) { var a = J['upperarm01' + s], e = J['lowerarm01' + s], w = J['wrist' + s]; return [[b3L(a, e, .35), .14], [b3L(a, e, .75), .13], [e, .12], [b3L(e, w, .5), .12]]; }); },
      hands: function (J) { return b3Both(function (s) { return [[J['wrist' + s], .12], [J['finger3-1' + s], .14], [J['finger3-3' + s], .1]]; }); },
      shoulders: function (J) { return b3Both(function (s) { return [[J['clavicle' + s], .17], [b3L(J['clavicle' + s], J['upperarm01' + s], .6), .19], [J['upperarm01' + s], .15]]; }); },
      neck: function (J) { return [[J.neck01, .15], [b3L(J.neck01, J.head, .45), .14]]; },
      jaw: function (J) { return [[b3L(J.neck01, J.head, .9), .15]]; },
      face: function (J) { return [[b3L(J.neck01, J.head, 1.25), .22]]; },
      head: function (J) { return [[b3L(J.neck01, J.head, 1.95), .2], [b3L(J.neck01, J.head, 1.6), .17]]; },
      handheart: function (J) { return [[b3L(J['wrist.R'], J['finger3-3.R'], .55), .2]]; },
      handbelly: function (J) { return [[b3L(J['wrist.R'], J['finger3-3.R'], .55), .2]]; },
      roots: function (J) { return [[J.root, .2], [J['foot.L'], .12], [J['foot.R'], .12]]; }
    };
    // Small regions on skin take a little more light around them, so the glow reads as warm light; the back (out of view)
    // shows as light around the body only.
    var B3LIFT = { face: 2.3, head: 1.8, jaw: 1.7, neck: 1.5, hands: 1.5, feet: 1.4, handheart: 1.6, handbelly: 1.6, back: 2.4 }, B3HALO = { back: 1 };
    // The scene's figure, chosen as the scene shows (before the stage loads): null keeps the outline graphic.
    function b3Set(sc) {
      b3Back();
      var G = sc && sc._gfx; if (!G || G.g !== 'body' || sc.k === 'end' || brReduced() || !fig3Able()) return;
      var all = (G.steps || []).map(function (x) { return String(x.v); }).join('+'), hand = /(^|\+)hand(heart|belly)!?(\+|$)/.test(all), roots = /(^|\+)roots!?(\+|$)/.test(all);
      var lie = !hand && !roots && sc.k === 'points' && (sc.items || []).length <= 4 && (B3_LIE.test(String(l.id || '')) || B3_LIET.test(String(l.title || '')));
      var words = b3Words(sc), lieb = /(^|\+)handbelly!?(\+|$)/.test(all) && B3_LIEW.test(words) && !B3_SITW.test(words), chair = !hand && !roots && b3InChair();
      var tries = lieb ? ['lieb', 'face'] : lie ? ['lie', chair ? 'chair' : 'seat'] : [hand ? 'face' : chair ? 'chair' : 'seat'], fit = null, pose = '';
      cv.classList.add('ln-b3');
      for (var i = 0; i < tries.length && !fit; i++) { pose = tries[i]; cv.classList.toggle('ln-b3-lie', pose === 'lie' || pose === 'lieb'); var C0 = FG.stage && FG.mode === 'b3' && FG.cache && FG.cache[pose]; fit = b3Fit(pose, C0 && C0.prof); }
      if (!fit) { cv.classList.remove('ln-b3', 'ln-b3-lie'); return; }
      var A = B3P[pose], bg = document.createElement('div'), im = new Image();
      bg.className = 'ln-b3bg'; bg.setAttribute('aria-hidden', 'true'); im.alt = ''; im.decoding = 'async'; im.src = ART(A.img, cfg.app);
      im.style.cssText = 'left:' + fit.ox.toFixed(1) + 'px;top:' + fit.oy.toFixed(1) + 'px;width:' + (960 * A.s).toFixed(1) + 'px;height:' + (540 * A.s).toFixed(1) + 'px;';
      bg.appendChild(im); cv.insertBefore(bg, cv.firstChild);
      if (sc._bd) { var sh = document.createElement('div'); sh.className = 'ln-b3sh'; bg.after(sh); }
      cv.classList.add('ln-b3-' + pose);
      var B = { pose: pose, A: A, fit: fit, G: G, base: A.mv, mv: A.mv, on: {}, hand: '', roots: false, v: {}, rootsP: 0, at: null, n: 0, ratio: null, handT: 0 }, C1 = FG.stage && FG.mode === 'b3' && FG.cache && FG.cache[pose];
      if (C1 && C1.ratio && C1.prof) { B.ratio = C1.ratio; B.prof = C1.prof; }
      sc._b3 = B; FG.b3 = B;
      st.setAttribute('data-b3', pose);
    }
    // The figure's place: the root on the cushion or mat (the painting panned within its zoom), and the largest size whose
    // outline keeps clear of the words. Units: the 960 by 540 frame.
    function b3Fit(pose, prof) {
      var A = B3P[pose], F = prof || B3F[pose], s = A.s, full = A.len * (A.by === 'w' ? 960 : 540) * s, rx = A.at[0] * 960 * s;
      if (rx > 952) return null;
      var cr = cv.getBoundingClientRect(), k = cr.width / 960 || 1, W = [], M = 14;
      Array.prototype.forEach.call(cv.querySelectorAll('h2,h3,h4,p,small,b,label,.ln-eb,.ln-in,.ln-b,.ln-brt i,.ln-sn,.ln-dot,.ln-brw,.ln-step,.ln-card,.ln-pn'), function (el) {
        if (el.closest('.ln-gfx,.ln-b3bg')) return; var cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') return;
        var rs = /^(DIV|SPAN)$/.test(el.tagName) && el.matches('.ln-dot,.ln-brw,.ln-step,.ln-card') ? [el.getBoundingClientRect()] : (function () { var r = document.createRange(); r.selectNodeContents(el); return Array.prototype.slice.call(r.getClientRects()); })();
        rs.forEach(function (q) { if (q.width >= 1 && q.height >= 1) W.push([(q.left - cr.left) / k - M, (q.top - cr.top) / k - M - 16, (q.right - cr.left) / k + M, (q.bottom - cr.top) / k + M + 16]); });
      });
      var nW = W.length;   // the words, cards, and rings (the light fades in past them)
      // the corner name (Get Grounded Now, the app) stays clear too
      Array.prototype.forEach.call(st.querySelectorAll('.ln-wm-br'), function (el) { var q = el.getBoundingClientRect(); if (q.width >= 1) W.push([(q.left - cr.left) / k - 8, (q.top - cr.top) / k - 8, (q.right - cr.left) / k + 8, (q.bottom - cr.top) / k + 8]); });
      var y0 = A.at[1] * 540 * s, best = null, lying = !!A.contact, want = lying ? y0 : A.drop ? 540 : .75 * 540;
      for (var f = 1; f >= .6 && !best; f -= .04) {
        // the painting's point lands under the root, or (drop) on the floor under the feet and the chair's legs
        var L = full * f, top = F[0][0] * L, bot = (F[F.length - 1][0] + .1) * L, cands = [], dL = (A.drop || 0) * L, yLo = 540 - 540 * s + y0 - dL, yHi = y0 - dL;
        for (var ry = Math.max(yLo, 22 - top); ry <= Math.min(yHi, 536 - bot); ry += 6) cands.push(ry);
        if (lying) cands = y0 - top >= 0 && y0 + bot <= 540 ? [y0] : [];
        cands.sort(function (a, b) { return Math.abs(a - want) - Math.abs(b - want); });
        for (var c = 0; c < cands.length && !best; c++) {
          var ry2 = cands[c], ok = true;
          for (var j = 0; j < F.length && ok; j++) {
            var bx0 = rx + F[j][1] * L - 4, bx1 = rx + F[j][2] * L + 4, by0 = ry2 + F[j][0] * L, by1 = by0 + .1 * L;
            if (bx1 > 956 || bx0 < 4) ok = false;
            for (var w = 0; w < W.length && ok; w++) if (bx0 < W[w][2] && bx1 > W[w][0] && by0 < W[w][3] && by1 > W[w][1]) ok = false;
          }
          if (ok) best = { f: f, L: L, rx: rx, ry: ry2, ox: 0, oy: ry2 + dL - y0, clip: W.slice(0, nW).reduce(function (m, q) { return q[3] > ry2 - 1.4 * L ? Math.max(m, q[2]) : m; }, 0) };
        }
      }
      return best;
    }
    // Back to the outline graphic and the scene's own painting (no 3D here, or it was lost).
    function b3Back() {
      var B = FG.b3; FG.b3 = null; st.classList.remove('ln-b3on'); st.removeAttribute('data-b3');
      if (B && P.sc && P.sc._b3 === B) P.sc._b3 = null;
      cv.classList.remove('ln-b3', 'ln-b3-seat', 'ln-b3-face', 'ln-b3-lie', 'ln-b3-chair', 'ln-b3-lieb');
      Array.prototype.forEach.call(cv.querySelectorAll('.ln-b3bg,.ln-b3sh'), function (e) { e.remove(); });
      if (FG.w && FG.w.parentNode) FG.w.parentNode.removeChild(FG.w);
      if (B && FG.mode === 'b3') { cancelAnimationFrame(FG.raf); if (FG.stage) try { FG.stage.pause(true); } catch (e) {} }
      if (B && P.gx && window.GGGfx) { try { GGGfx.at(P.gx, P.gx.__gfxAt); } catch (e) {} }
    }
    function b3Start(buf, B) {
      var E3 = window.GGFigure3D;
      if (!FG.w) {
        FG.w = document.createElement('div'); FG.w.className = 'ln-b3w'; FG.w.setAttribute('aria-hidden', 'true');
        ['ln-b3c', 'ln-b3h', '', 'ln-b3t', 'ln-b3r'].forEach(function (c) { if (c) { var e = document.createElement('canvas'); e.className = c; FG.w.appendChild(e); FG.w[c] = e; } else FG.w.appendChild(document.createComment('fig')); });
      }
      if (FG.w.parentNode !== st) st.insertBefore(FG.w, cv.nextSibling);
      if (!FG.el) {
        FG.el = document.createElement('canvas'); FG.el.setAttribute('aria-hidden', 'true');
        // the glow is laid only on the body: the tint is masked by the figure's own drawing, so the drawing is kept
        var g0 = HTMLCanvasElement.prototype.getContext;
        FG.el.getContext = function (t, a) { return g0.call(this, t, Object.assign({}, a || {}, { preserveDrawingBuffer: true })); };
      }
      FG.el.className = 'ln-fig3 ln-fig3b';
      if (FG.el.parentNode !== FG.w) FG.w.insertBefore(FG.el, FG.w['ln-b3t']);
      if (!FG.stage) { B.ratio = null; B.prof = null; FG.cache = {}; }
      B.n = 0; b3Layout();
      if (B.ratio && B.prof) st.classList.add('ln-b3on');
      if (!FG.stage) {
        var body = lsGet('gg-fig-body') === 'woman' ? 'woman' : 'man';
        FG.stage = E3.create(FG.el, buf, { dark: fig3Dark(), move: B.mv, body: body, still: false, paper: false, palette: 'paint', zoom: .9,
          extra: function (name) { return fetch(url('/shared/fig3d/figure-' + name + '.bin?v=' + FIGV)).then(function (r) { if (!r.ok) throw new Error(name); return r.arrayBuffer(); }); } });
        FG.el.addEventListener('webglcontextlost', function (e) { e.preventDefault(); F3.bad = true; if (FG.mode === 'b3') { b3Back(); figFree(); } });
      } else { FG.stage.pause(false); FG.stage.move(B.mv); }
      if (FG.stage.has && !FG.stage.has(B.mv)) throw new Error('move');
      FG.stage.light(B.A.light); FG.stage.props({ mat: false });
      try { if (FG.stage.floor) FG.stage.floor.visible = !B.A.contact; } catch (e) {}
      try { FG.stage.snap(); } catch (e) {}
      FG.t0 = Date.now(); B.last = 0;
      if (B.at != null) b3At(B.at);
      b3Tick();
    }
    // The canvases: the figure and its tint at the figure's box (sized and placed from its measured root and head), the
    // light, the contact shadow, and the ground glow over the whole stage.
    function b3Layout() {
      var B = FG.b3, w = FG.w; if (!B || !w || !FG.el) return;
      var W = st.clientWidth, H = st.clientHeight, k = W / 960; if (!W || !H) return;
      var r = B.ratio, f = B.fit, rx = f.rx * k, ry = f.ry * k, want = f.L * k, cw, ch, left, top;
      if (r) { var q = want / r.len; cw = r.cw * q; ch = r.ch * q; left = rx - r.ax * q; top = ry - r.ay * q; }
      else { cw = W * .5; ch = H * .9; left = W * .45; top = H * .05; }
      var d = Math.min(W < 600 ? 1.5 : 2, window.devicePixelRatio || 1), tn = w['ln-b3t'];
      [FG.el, tn].forEach(function (c) { c.style.left = left + 'px'; c.style.top = top + 'px'; c.style.width = cw + 'px'; c.style.height = ch + 'px'; });
      tn.width = Math.max(1, Math.round(cw * d)); tn.height = Math.max(1, Math.round(ch * d));
      ['ln-b3c', 'ln-b3h', 'ln-b3r'].forEach(function (n) { var c = w[n]; c.style.left = '0px'; c.style.top = '0px'; c.style.width = W + 'px'; c.style.height = H + 'px'; c.width = Math.round(W * d); c.height = Math.round(H * d); });
      B.box = { x: left, y: top, w: cw, h: ch }; B.d = d; B.k = k;
      if (FG.stage) { try { FG.stage.snap(); } catch (e) {} }
    }
    // The drawn outline in bands of a tenth of the root to head length, from the root (the B3F shape). A hand scene keeps
    // the measured bands of the facing seat too, so the hand may rise anywhere in it.
    function b3Prof(B, J) {
      try {
        var r = J.root, L = Math.hypot(r[0] - J.head[0], r[1] - J.head[1]), cw = Math.round(B.box.w), ch = Math.round(B.box.h); if (!(L > 8) || cw < 8 || ch < 8) return null;
        var c = document.createElement('canvas'); c.width = cw; c.height = ch; var x = c.getContext('2d'); x.drawImage(FG.el, 0, 0, cw, ch);
        var d = x.getImageData(0, 0, cw, ch).data, out = [], base = B3F[B.pose];
        for (var yb = -1.6; yb < (B.A.drop ? 1.2 : .8); yb += .1) {
          var ya = Math.max(0, Math.floor(r[1] + yb * L)), yz = Math.min(ch, Math.ceil(r[1] + (yb + .1) * L)), lo = 1e9, hi = -1e9;
          for (var yy = ya; yy < yz; yy++) for (var xx = 0; xx < cw; xx++) if (d[(yy * cw + xx) * 4 + 3] > 150) { if (xx < lo) lo = xx; if (xx > hi) hi = xx; }
          var q = Math.round(yb * 10) / 10;
          if (B.pose === 'face' || B.pose === 'lieb') base.forEach(function (b) { if (b[0] === q) { lo = Math.min(lo, r[0] + b[1] * L); hi = Math.max(hi, r[0] + b[2] * L); } });
          if (hi >= lo) out.push([q, (lo - r[0]) / L - .04, (hi - r[0]) / L + .04]);
        }
        return out.length > 4 ? out : null;
      } catch (e) { return null; }
    }
    // The painting follows the figure's place (the cushion or mat stays under the root).
    function b3Pan(B) { var im = cv.querySelector('.ln-b3bg img'); if (im) { im.style.left = B.fit.ox.toFixed(1) + 'px'; im.style.top = B.fit.oy.toFixed(1) + 'px'; } }
    function b3Joints() { try { var J = FG.stage.screen(B3J); for (var n in J) if (!J[n] || !isFinite(J[n][0])) return null; return J; } catch (e) { return null; } }
    // The regions lit at sentence i (the same steps the outline graphic takes; Infinity, stepping by hand, lights them all).
    function b3At(i) {
      var B = FG.b3; if (!B) return; B.at = i;
      var v = [], steps = B.G.steps || [];
      if (i === Infinity) steps.forEach(function (x) { v.push(x.v); }); else { var c = null; steps.forEach(function (x) { if (x.b <= i) c = x.v; }); if (c) v.push(c); }
      var on = {}, hand = '', roots = false;
      v.join('+').split('+').forEach(function (x) {
        var sq = /!$/.test(x), w = x.replace(/!$/, ''), r = w === 'all' ? 'all' : B3R[w]; if (!r) return;
        if (r === 'handheart' || r === 'handbelly') hand = hand || r; if (r === 'roots') roots = true;
        if (r === 'all') B3ALL.concat('all').forEach(function (a) { on[a] = Math.max(on[a] || 0, 1); }); else on[r] = Math.max(on[r] || 0, sq ? 2 : 1);
      });
      if (roots) on.roots = .55;
      var mv = hand === 'handheart' ? 'bs-heart' : hand === 'handbelly' ? B.A.belly || 'bs-belly' : B.base;
      if (hand === 'handbelly' && B.A.belly) on.belly = Math.max(on.belly || 0, .5);   // lying: the light on the hand and the belly under it
      if (mv !== B.mv || hand !== B.hand) { B.handT = performance.now(); }
      B.on = on; B.hand = hand; B.roots = roots;
      if (mv !== B.mv) { B.mv = mv; if (FG.stage && FG.mode === 'b3') try { FG.stage.move(mv); } catch (e) {} }
      st.setAttribute('data-b3on', Object.keys(on).filter(function (x) { return on[x]; }).join(' ')); st.setAttribute('data-b3mv', mv);
    }
    function b3Tick() {
      cancelAnimationFrame(FG.raf);
      var B = FG.b3, sc = P.sc; if (!B || !FG.stage || FG.mode !== 'b3' || !sc || sc._b3 !== B) return;
      var now = performance.now(), dt = B.last ? Math.min(100, now - B.last) : 16; B.last = now;
      try { FG.stage.seek(figU(sc), { t: now }); } catch (e) {}
      b3Draw(B, now, dt);
      if (st.isConnected) FG.raf = requestAnimationFrame(b3Tick);
    }
    function b3Blob(c, x, y, r, a, halo) {
      if (!(r > 1)) return; a = Math.max(0, Math.min(1, a));
      var g = c.createRadialGradient(x, y, 0, x, y, r);
      if (halo) { g.addColorStop(0, 'rgba(255,206,120,' + a + ')'); g.addColorStop(.5, 'rgba(240,170,80,' + (a * .45) + ')'); g.addColorStop(1, 'rgba(230,150,60,0)'); }
      else { g.addColorStop(0, 'rgba(246,182,80,' + a + ')'); g.addColorStop(.5, 'rgba(238,164,62,' + (a * .55) + ')'); g.addColorStop(1, 'rgba(232,150,52,0)'); }
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    }
    // The light fades in from the words' edge, so a halo or the ground glow never brightens behind the words.
    function b3Fade(c, B) {
      var x0 = B.fit.clip * B.k * B.d, x1 = x0 + 36 * B.k * B.d, h = c.canvas.height; if (!(x0 > 0)) return;
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, x0, h); c.globalCompositeOperation = 'destination-out';
      var g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.fillRect(x0, 0, x1 - x0, h); c.restore();
    }
    function b3Draw(B, now, dt) {
      var w = FG.w;
      if (!B.ratio) {
        // the first frames: measure the root and the head, then size and place the figure on the cushion or mat
        if (++B.n < 4) return;
        var J0 = b3Joints(); if (!J0) return;
        var len0 = Math.hypot(J0.root[0] - J0.head[0], J0.root[1] - J0.head[1]); if (!(len0 > 4)) return;
        B.ratio = { cw: B.box.w, ch: B.box.h, ax: J0.root[0], ay: J0.root[1], len: len0 };
        (FG.cache = FG.cache || {})[B.pose] = { ratio: B.ratio };
        b3Layout(); return;
      }
      if (!B.prof) {
        // then the figure's own outline, read from its drawing at this size: the place is solved again with it, so the
        // figure keeps clear of the words exactly (any body, any screen)
        if (++B.n < 7) return;
        var J1 = b3Joints(); if (!J1) return;
        B.prof = b3Prof(B, J1) || B3F[B.pose]; if (FG.cache && FG.cache[B.pose]) FG.cache[B.pose].prof = B.prof;
        var f2 = b3Fit(B.pose, B.prof); if (f2) { B.fit = f2; b3Pan(B); b3Layout(); }
        st.classList.add('ln-b3on'); return;
      }
      var J = b3Joints(); if (!J) return;
      var k = 1 - Math.exp(-dt / 700), names = Object.keys(B3G), on = B.on, held = !B.hand || now - B.handT > 1400;
      names.forEach(function (r) { var tgt = on[r] || 0; if ((r === 'handheart' || r === 'handbelly') && !held) tgt = 0; B.v[r] = (B.v[r] || 0) + (tgt - (B.v[r] || 0)) * k; });
      B.v.all = (B.v.all || 0) + ((on.all ? 1 : 0) - (B.v.all || 0)) * k;
      // the breath: a little brighter on the breath in, easing on the breath out
      var br = 1; try { var b = FG.stage.breath(FG.stage.now()); br = b.phase === 'in' ? b.x : b.phase === 'out' ? 1 - b.x : 1; } catch (e) {}
      var Am = .78 + .22 * br, tor = Math.hypot(J.root[0] - J.neck01[0], J.root[1] - J.neck01[1]), d = B.d, tn = w['ln-b3t'], hl = w['ln-b3h'];
      var tc = tn.getContext('2d'), hc = hl.getContext('2d');
      tc.setTransform(1, 0, 0, 1, 0, 0); hc.setTransform(1, 0, 0, 1, 0, 0); tc.clearRect(0, 0, tn.width, tn.height); hc.clearRect(0, 0, hl.width, hl.height);
      tc.setTransform(d, 0, 0, d, 0, 0); hc.setTransform(d, 0, 0, d, d * B.box.x, d * B.box.y);
      tc.globalCompositeOperation = 'lighter'; hc.globalCompositeOperation = 'lighter';
      var any = false, all = B.v.all;
      names.forEach(function (r) {
        var v = B.v[r]; if (!(v > .01)) return; any = true;
        var sq = on[r] === 2, rr = sq ? .85 : B.A.belly && (r === 'handbelly' || r === 'belly') ? .75 : 1, aa = sq ? 1.2 : r === 'handheart' || r === 'handbelly' ? (B.A.belly ? .9 : 1.25) : 1;   // lying (BLD 1001): a smaller, softer light, so the resting hand reads
        B3G[r](J).forEach(function (p) {
          if (!p[0]) return;
          if (!B3HALO[r]) b3Blob(tc, p[0][0], p[0][1], p[1] * tor * 1.3 * rr, v * Am * .78 * aa * (1 - all), 0);
          b3Blob(hc, p[0][0], p[0][1], p[1] * tor * (B3HALO[r] ? 3 : 2.2) * rr, v * Am * (all > .5 ? .17 : .28 * (B3LIFT[r] || 1)) * aa, 1);
        });
      });
      // Whole Body: one even honey wash over the whole figure, breathing
      if (all > .01) { any = true; tc.globalCompositeOperation = 'source-over'; tc.fillStyle = 'rgba(244,178,80,' + (.3 * all * Am) + ')'; tc.fillRect(0, 0, B.box.w, B.box.h); }
      if (any) { tc.globalCompositeOperation = 'destination-in'; tc.setTransform(1, 0, 0, 1, 0, 0); try { tc.drawImage(FG.el, 0, 0, tn.width, tn.height); } catch (e) {} tc.globalCompositeOperation = 'source-over'; }
      if (any) b3Fade(hc, B);
      b3Contact(B, J, tor);
      b3Roots(B, J, now, dt, br, tor);
    }
    // Lying: a soft contact shadow hugging the body on the mat (the engine's floor shadow is hidden for this pose).
    function b3Contact(B, J, tor) {
      var cs = FG.w['ln-b3c'], c = cs.getContext('2d'), d = B.d;
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cs.width, cs.height);
      if (!B.A.contact) return;
      c.setTransform(d, 0, 0, d, d * B.box.x, d * B.box.y);
      var pts = [[J.head, .16], [J.neck01, .14], [J.spine01, .2], [J.spine02, .2], [J.spine04, .2], [J.root, .21]];
      ['L', 'R'].forEach(function (s) { var u = J['upperleg01.' + s], kn = J['lowerleg01.' + s], f = J['foot.' + s]; pts.push([b3L(u, kn, .5), .13], [kn, .11], [b3L(kn, f, .5), .1], [f, .09], [J['lowerarm01.' + s], .08], [J['wrist.' + s], .08]); });
      pts.forEach(function (p) {
        var r = p[1] * tor; c.save(); c.translate(p[0][0], p[0][1] + tor * .07); c.scale(1, .42);
        var g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, 'rgba(46,28,12,.28)'); g.addColorStop(.6, 'rgba(46,28,12,.11)'); g.addColorStop(1, 'rgba(46,28,12,0)');
        c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill(); c.restore();
      });
    }
    // Roots: a soft warm light pools on the floor under the seat and spreads slowly outward, with three faint threads of
    // light sinking straight down and fading, a little deeper on each breath out.
    function b3Roots(B, J, now, dt, br, tor) {
      var cs = FG.w['ln-b3r'], c = cs.getContext('2d'), d = B.d;
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cs.width, cs.height);
      var tgt = B.roots ? 1 : 0; B.rootsP += (tgt - B.rootsP) * (1 - Math.exp(-dt / (B.roots ? 2600 : 700)));
      var Pq = B.rootsP; if (Pq < .01) return;
      c.setTransform(d, 0, 0, d, 0, 0);
      var bx = B.box.x, by = B.box.y, sx = J.root[0] + bx, fy = Math.max(J['foot.L'][1], J['foot.R'][1]) + by;
      var ground = Math.max(J.root[1] + by + tor * .3, fy) + tor * .04, deep = .88 + .12 * (1 - br);
      var rx = tor * (.5 + 1.1 * Pq) * deep, ry = rx * .36;
      c.save(); c.translate(sx, ground); c.scale(1, ry / rx);
      var g = c.createRadialGradient(0, 0, 0, 0, 0, rx);
      g.addColorStop(0, 'rgba(255,206,120,' + (.85 * Pq) + ')'); g.addColorStop(.35, 'rgba(246,178,84,' + (.5 * Pq) + ')'); g.addColorStop(.7, 'rgba(240,166,70,' + (.18 * Pq) + ')'); g.addColorStop(1, 'rgba(236,160,64,0)');
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, Math.PI * 2); c.fill(); c.restore();
      var t = now / 1000;
      [-.3, 0, .28].forEach(function (o, i) {
        var x = sx + o * rx, y0 = ground - ry * .15 + Math.abs(o) * ry * .4, len = tor * (.32 + .18 * (1 - Math.abs(o) * 1.6)) * Pq * deep;
        if (len < 2) return;
        var lg = c.createLinearGradient(0, y0, 0, y0 + len); lg.addColorStop(0, 'rgba(255,214,140,' + (.6 * Pq) + ')'); lg.addColorStop(1, 'rgba(240,170,80,0)');
        c.strokeStyle = lg; c.lineCap = 'round';
        c.lineWidth = Math.max(2, tor * .07); c.globalAlpha = .3; c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y0 + len); c.stroke();
        c.lineWidth = Math.max(1, tor * .03); c.globalAlpha = .35; c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y0 + len); c.stroke();
        c.globalAlpha = 1;
        var u = (t / 5 + i * .37) % 1, yb = y0 + u * len, a = .35 * Pq * (1 - u), bg = c.createRadialGradient(x, yb, 0, x, yb, tor * .07);
        bg.addColorStop(0, 'rgba(255,226,160,' + a + ')'); bg.addColorStop(1, 'rgba(255,200,110,0)');
        c.fillStyle = bg; c.beginPath(); c.arc(x, yb, tor * .07, 0, Math.PI * 2); c.fill();
      });
      c.globalAlpha = 1; b3Fade(c, B);
    }
    // GWG BLD 898 (Chris: "we just need to ensure all these things sync in all vids"): in a breathe scene, a sentence that
    // says breathe in starts as the circle begins to grow, and one that says breathe out as it begins to shrink. The first
    // such sentence sets the circle's cycle (in 4 seconds, out 6); each later one waits for its turn in the cycle.
    var BR_CYC = 10000, BR_OUT = 4000, BR_SIP = 0, BR_HOLD = 0, BR_REST = 0;
    // BLD 908: a breath scene may set its own pace (breath: [in, out] seconds); the circle, the words, the figure, and the
    // narration's in and out sentences all follow it. [4, 6] is the standard and needs no new keyframes.
    var BRK = {};
    function brPace(sc) {
      var b = isBr(sc) && Array.isArray(sc.breath) && sc.breath.length >= 2 ? sc.breath : null, four = !!b && b.length >= 4, a = b ? +b[0] : 4, o = b ? +b[four ? 2 : b.length - 1] : 6;
      if (!(a > 0 && o > 0)) { a = 4; o = 6; }
      var s3 = b && b.length >= 3 && +b[1] > 0 ? +b[1] : 0, r4 = four && +b[3] > 0 ? +b[3] : 0, hd = !!b && sc.k === 'breathe' && brHolds(sc);
      BR_CYC = (a + s3 + o + r4) * 1000; BR_OUT = (a + s3) * 1000; BR_SIP = s3 && !hd ? a * 1000 : 0; P.brNames = null;
      BR_HOLD = hd && s3 ? a * 1000 : 0; BR_REST = hd && r4 ? (a + s3 + o) * 1000 : 0;
      brCandle(sc);
      if (hd) { brPaceH(a, s3, o, r4); return; }
      if (s3) { brPace3(a, s3, o); return; }
      if (a === 4 && o === 6) return;
      var r = Math.round(a / (a + o) * 1000) / 10, id = String(r).replace('.', '_'), q = function (x) { return Math.max(0, Math.min(100, x)).toFixed(1) + '%'; };
      if (!BRK[id]) {
        var el = document.createElement('style'); el.textContent = '@keyframes lnBr' + id + '{0%{transform:scale(.45)}' + q(r) + '{transform:scale(1)}100%{transform:scale(.45)}}'
          + '@keyframes lnIn' + id + '{0%,' + q(r - 4) + '{opacity:1}' + q(r - 2) + ',100%{opacity:0}}@keyframes lnOut' + id + '{0%,' + q(r - 2) + '{opacity:0}' + q(r) + ',96%{opacity:1}100%{opacity:0}}';
        document.head.appendChild(el); BRK[id] = 1;
      }
      P.brNames = { brc: 'lnBr' + id, i0: 'lnIn' + id, i1: 'lnOut' + id };
      brAnim(cv, 0);
    }
    // BLD 911: in, one more sip, and a long breath out: the circle grows most of the way on the breath in, the rest on the
    // sip, then shrinks on the breath out; each word shows in its own part.
    function brPace3(a, s, o) {
      var T = a + s + o, ra = Math.round(a / T * 1000) / 10, rs = Math.round((a + s) / T * 1000) / 10, id = 's' + String(ra).replace('.', '_') + 'x' + String(rs).replace('.', '_'), q = function (x) { return Math.max(0, Math.min(100, x)).toFixed(1) + '%'; };
      if (!BRK[id]) {
        var el = document.createElement('style'); el.textContent = '@keyframes lnBr' + id + '{0%{transform:scale(.45)}' + q(ra) + '{transform:scale(.86)}' + q(rs) + '{transform:scale(1)}100%{transform:scale(.45)}}'
          + '@keyframes lnIn' + id + '{0%,' + q(ra - 1) + '{opacity:1}' + q(ra - .5) + ',100%{opacity:0}}'
          + '@keyframes lnSip' + id + '{0%,' + q(ra - .5) + '{opacity:0}' + q(ra) + ',' + q(rs - 1) + '{opacity:1}' + q(rs - .5) + ',100%{opacity:0}}'
          + '@keyframes lnOut' + id + '{0%,' + q(rs - .5) + '{opacity:0}' + q(rs) + ',96%{opacity:1}100%{opacity:0}}';   // BLD 1046a: one word at a time
        document.head.appendChild(el); BRK[id] = 1;
      }
      P.brNames = { brc: 'lnBr' + id, i0: 'lnIn' + id, i1: 'lnOut' + id, is: 'lnSip' + id };
      brAnim(cv, 0);
    }
    // BLD 911 Round 2: in, hold, out, and rest (Box Breathing), or in, hold, and out (4-7-8): the circle grows on the breath in,
    // stays still through the hold, shrinks on the breath out, and stays still through the rest; each word shows in its own part.
    function brPaceH(a, s, o, r) {
      var T = a + s + o + r, f = function (x) { return Math.round(x / T * 1000) / 10; }, pa = f(a), ph = f(a + s), po = f(a + s + o);
      var id = 'h' + [pa, ph, po].map(function (x) { return String(x).replace('.', '_'); }).join('x'), q = function (x) { return Math.max(0, Math.min(100, x)).toFixed(1) + '%'; };
      if (!BRK[id]) {
        var el = document.createElement('style'); el.textContent = '@keyframes lnBr' + id + '{0%{transform:scale(.45)}' + q(pa) + '{transform:scale(1)}' + q(ph) + '{transform:scale(1)}' + q(po) + '{transform:scale(.45)}100%{transform:scale(.45)}}'
          + '@keyframes lnIn' + id + '{0%,' + q(pa - 1) + '{opacity:1}' + q(s ? pa - .5 : ph - .5) + ',100%{opacity:0}}'
          + (s ? '@keyframes lnHo' + id + '{0%,' + q(pa - .5) + '{opacity:0}' + q(pa) + ',' + q(ph - 1) + '{opacity:1}' + q(ph - .5) + ',100%{opacity:0}}' : '')
          + '@keyframes lnOut' + id + '{0%,' + q(ph - .5) + '{opacity:0}' + q(ph) + ',' + q(r ? po - 1 : 96) + '{opacity:1}' + q(r ? po - .5 : 100) + ',100%{opacity:0}}'   // BLD 1046a: one word at a time
          + (r ? '@keyframes lnRe' + id + '{0%,' + q(po - .5) + '{opacity:0}' + q(po) + ',' + q(99) + '{opacity:1}100%{opacity:0}}' : '');
        document.head.appendChild(el); BRK[id] = 1;
      }
      P.brNames = { brc: 'lnBr' + id, i0: 'lnIn' + id, i1: 'lnOut' + id, is: s ? 'lnHo' + id : '', ir: r ? 'lnRe' + id : '' };
      brAnim(cv, 0);
    }
    function brCandle(sc) {
      P.brCg = '';
      if (!sc || sc.k !== 'candle' || !isBr(sc)) return;
      var r = Math.round(BR_OUT / BR_CYC * 1000) / 10, id = 'c' + String(r).replace('.', '_');
      if (!BRK[id]) { var el = document.createElement('style'); el.textContent = '@keyframes lnCg' + id + '{0%{opacity:.62;transform:scale(.92)}' + r.toFixed(1) + '%{opacity:1;transform:scale(1.08)}100%{opacity:.62;transform:scale(.92)}}'; document.head.appendChild(el); BRK[id] = 1; }
      P.brCg = 'lnCg' + id; brAnim(cv, 0);
    }
    // Sets (or restarts) the circle and the words on this scene's pace, starting off ms into the cycle.
    function brAnim(root, off) {
      var N2 = P.brNames;
      Array.prototype.forEach.call(root.querySelectorAll('.ln-cd-glow, .ln-cd-all'), function (e) {
        var cg = P.brCg || ''; e.style.animationName = 'none'; void e.offsetWidth; e.style.animationName = cg;
        e.style.animationDuration = cg ? (BR_CYC / 1000) + 's' : ''; e.style.animationDelay = cg ? (-off / 1000) + 's' : ''; e.style.animationDirection = cg ? 'normal' : ''; e.style.animationTimingFunction = cg ? 'ease-in-out' : '';
      });
      Array.prototype.forEach.call(root.querySelectorAll('.ln-brc, .ln-brt i'), function (e) {
        var nm = !N2 ? '' : e.classList.contains('ln-brc') ? N2.brc : e.classList.contains('ln-brs') ? (N2.is || '') : e.classList.contains('ln-brr') ? (N2.ir || '') : e.previousElementSibling ? N2.i1 : N2.i0;
        e.style.animationName = 'none'; void e.offsetWidth; e.style.animationName = nm; e.style.animationDuration = N2 ? (BR_CYC / 1000) + 's' : ''; e.style.animationDelay = (-off / 1000) + 's';
        // the sip and hold words start with no animation of their own (CSS), so they are given the full loop here
        if (e.tagName === 'I' && N2) { e.style.animationIterationCount = 'infinite'; e.style.animationTimingFunction = 'linear'; }
      });
    }
    function brKind(x) {
      var s = String(x || '').toLowerCase();
      // BLD 911: the sip of a three part breath ("One more sip.", "A little more.", "One more little sniff.").
      if (BR_SIP) { var sp = s.search(/\b(one more (little |small )?(sip|sniff)|a little more|a sip more|another sip|little sniff on top)\b/); if (sp >= 0) return 'sip'; }
      // BLD 911 Round 2: the holds ("Hold softly for four.") and the rest of Box Breathing ("Rest for four up the other side.").
      if (BR_HOLD && /^(and |now |then )?hold\b/.test(s)) return 'hold';
      if (BR_REST && /^(and |now |then )?rest\b/.test(s)) return 'rest';
      if (/^(big |a big )?sniff in\b|^(and )?sniff\b/.test(s)) return 'in';
      if (/^(and |then )?out\b/.test(s)) return 'out';
      // BLD 911 Round 2: also "Breathing in, I calm my body.", "And let it out slow.", "And a long sigh out.", "out long".
      var a = s.search(/\b(breathe in|breath in|breathing in|inhale|in through|smell the flower|fill (it|the|your))|^(and |once more, |again, )?in\b/),
        b = s.search(/\b(breathe out|breath out|breathing out|breathe all the way out|exhale|and out|out through|blow|whoosh|float down|let it float|let it out|sigh (it )?(all the way )?out|out long)\b/);
      if (a < 0 && b < 0) return ''; if (a < 0) return 'out'; if (b < 0) return 'in'; return a < b ? 'in' : 'out';
    }
    // A line's part of the breath: by hand (bk) or by its words.
    function brKindOf(b) {
      if (!b) return '';
      if (b.bk != null && b.bk !== '') { var k = b.bk === '-' ? '' : String(b.bk); return k === 'sip' && !BR_SIP || k === 'hold' && !BR_HOLD || k === 'rest' && !BR_REST ? '' : k; }
      return brKind(b.t);
    }
    function brReduced() { try { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
    function brKey(sc) { var b = Array.isArray(sc.breath) && sc.breath.length >= 2 ? sc.breath : [4, 6]; return (sc.k === 'breathe' && brHolds(sc) ? 'h' : '') + b.join(','); }
    // Where the breath is now: read from the circle's (or the candle glow's) own animation when it runs on this pace, so the
    // voice follows exactly what the viewer sees even when a busy device starts the animation a moment late.
    function brEl() {
      if (P.brPz != null) return P.brPz;
      var el = ((Date.now() - P.brT0) % BR_CYC + BR_CYC) % BR_CYC;
      try {
        var c = cv.querySelector('.ln-brc') || cv.querySelector('.ln-cd-glow, .ln-cd-all'), a = c && c.getAnimations ? c.getAnimations()[0] : null, tm = a && a.effect ? a.effect.getTiming() : null;
        if (tm && Math.abs(+tm.duration - BR_CYC) < 2 && a.currentTime != null) el = ((((+a.currentTime) - (+tm.delay || 0)) % BR_CYC) + BR_CYC) % BR_CYC;
      } catch (e) {}
      return el;
    }
    function brOff(k) { return k === 'out' ? BR_OUT : k === 'sip' ? BR_SIP : k === 'hold' ? BR_HOLD : k === 'rest' ? BR_REST : 0; }
    function brWait(i) {
      var sc = P.sc; if (!sc || !isBr(sc) || P.brDone === i || brReduced()) return 0;
      var k = brKindOf(P.B[i]); if (!k) { P.brDone = i; return 0; }
      if (!st.classList.contains('go')) return 40;
      P.brDone = i;
      if (!P.brLock) {
        P.brLock = true; var off = brOff(k);
        brAnim(cv, off);
        P.brT0 = Date.now() - off; return 0;
      }
      var el = brEl(), d = (brOff(k) - el + BR_CYC) % BR_CYC;
      // BLD 911 (Chris: "these guided vids need to have timing spot on"): a line that comes a moment late for its part
      // starts at once, inside its part, instead of waiting a whole breath.
      return d > BR_CYC - (BR_SIP || BR_HOLD ? 700 : 120) ? 0 : d;
    }
    // Chris, November 12, 2026: "make sure all breathe work videos sync voice and breathe graphics": the voice leads the circle. When a
    // breath line is due, the circle (and its words, the candle glow, and the figure) waits at the turn of the breath, a hair
    // before its part, until that line's clip or device voice really starts; then the part begins with the voice and runs
    // for the length the practice gives. With no voice at all the line starts at once, so the timer path stays as it was.
    // A voice that has not started in 4 seconds lets the circle go on by itself.
    var BR_PZ = '.ln-brc, .ln-brt i, .ln-cd-glow, .ln-cd-all', BR_HAIR = 5;
    /* BLD 1046a (Kayti, November 22, 2026: "The breathe in and out is glitching"): a breath scene that opens with a line of its
       own ("Let's try one together, right now.") ran the ring on a clock of its own under that line, counting 1, 2, 3, then
       jumped back to the start when the first breath line set the clock. Now the ring, its words, the candle glow, and the
       figure rest at the start of the first breath line's part (the ring's dot at its start, no count yet) until that line's
       voice begins, and then the breath begins with the voice. A scene whose first breath line comes after a pause-and-do, or
       that has no breath line, keeps its own clock as before. */
    function brRest(on) { Array.prototype.forEach.call(cv.querySelectorAll('svg.ln-ggbr'), function (s) { if (on) s.setAttribute('data-at', '-1'); else s.removeAttribute('data-at'); }); }
    function brPre() {
      var sc = P.sc, B = P.B || []; if (!P.playing || !sc || !isBr(sc) || P.brLock || P.brPz != null || brReduced()) return;
      for (var j = P.b; j < B.length; j++) {
        var k = brKindOf(B[j]); if (k) { var off = brOff(k) + BR_HAIR; brAnim(cv, off); brPlay(false); P.brPz = off; P.brPre = true; brRest(true); return; }
        if (B[j].w) return;
      }
    }
    /* BLD 1046a: a pause-and-do in a breath scene ends at the end of a whole breath, the one nearest its written seconds, so the
       next line or the next scene never cuts a breath off part way (the clip played its ten seconds from part way through the
       breath out, and the scene left with the next breath in just begun). The last line's wait leaves room for the scene's own
       rest after it. A pause it can't fit near its seconds keeps its seconds. */
    function brWaitMs(i, w) {
      var ms = w * 1000, sc = P.sc; if (!sc || !isBr(sc) || !P.brLock || P.brPz != null || brReduced()) return ms;
      var last = i >= P.B.length - 1, lead = last ? 900 : 0, to = (BR_CYC - brEl()) % BR_CYC, n = Math.max(0, Math.round((ms + lead - to) / BR_CYC)), T = to + n * BR_CYC, wt = T - lead;
      if (last) { var hold = (P.tg ? 2600 : 0) + 900 + (+sc.hold || 0) * 1000; if (T < hold - (Date.now() - P.t0)) return ms; }
      return wt >= ms * .5 && wt <= ms * 1.6 ? wt : ms;
    }
    function brPlay(on) { Array.prototype.forEach.call(cv.querySelectorAll(BR_PZ), function (e) { e.style.animationPlayState = on ? '' : 'paused'; }); }
    function brHold(i) {
      var sc = P.sc; if (!sc || !isBr(sc) || !P.brLock || brReduced() || !P.B[i]) return;
      var k = brKindOf(P.B[i]); if (!k) return;
      // BLD 1046a: a line that comes a moment late for its part (brWait lets it start at once) leaves the ring running on; the
      // hold set it back to the start of the part, so the dot and the count stepped back about half a second.
      if (P.brPz == null && (brEl() - brOff(k) + BR_CYC) % BR_CYC < (BR_SIP || BR_HOLD ? 700 : 120)) return;
      // BLD 1046a: it waits just inside its part (it waited a hair before, so a wait of a moment flashed the last count of
      // the part before, such as 6 of 6, with the words faded out between them).
      var off = brOff(k) + BR_HAIR;
      clearTimeout(P.bz); brAnim(cv, off); brPlay(false); P.brPz = off; P.brPre = false; P.brLn = { off: off, tok: P.tok, i: i };
      var t = P.tok; P.bz = setTimeout(function () { if (t === P.tok) brGo(true); }, 4000);
    }
    // A voice that starts after the circle went on by itself still sets the circle to its part.
    function brVoiced(t) {
      if (t !== P.tok) return;
      if (P.brPz != null) { if (P.brPre) return; return brGo(); }   // BLD 1046a: an opening line's voice leaves the ring resting
      var L = P.brLn; if (L && L.tok === t && L.i === P.b) { P.brLn = null; brAnim(cv, L.off); P.brT0 = Date.now() - L.off; }
    }
    function brGo(keep) {
      clearTimeout(P.bz); if (!keep) P.brLn = null; if (P.brPz == null) return;
      brRest(false); P.brPre = false; var off = P.brPz; P.brPz = null; P.brT0 = Date.now() - off; brPlay(true);
      if (window.CustomEvent) try { host.dispatchEvent(new CustomEvent('ggl-breath', { detail: { off: off, t: Date.now() } })); } catch (e) {}
    }
    // One audio element per player, unlocked by the Play tap and reused for every sentence, so Safari and iPhone keep
    // playing without a tap per sentence (BLD 777). A guard moves on if a clip or the device voice fallback never ends.
    // Silence each voice's recordings carry before and after the words (measured October 13, 2026: Brian about 0.14 and 0.36
    // seconds, Jenny about 0.21 and 0.87). The player skips most of it, so the rest between sentences is the rest we choose.
    // Page video clips (audio: 'pv') were trimmed in the files themselves, so they play whole.
    // BLD 983: Ashley carries about 0.21 and 0.83 seconds (16 sentences measured November 13, 2026).
    var TRIM = { brian: [0.10, 0.28], jenny: FEMALE === 'ashley' ? [0.15, 0.74] : [0.15, 0.78] };
    function play(src, text, t, fin, who) {
      var cut = TRIM[who] || [0, 0], LEAD = cut[0], TAIL = cut[1];
      if (!src || !window.Audio) return false;
      var a = P.el || (P.el = new Audio()), sp = window.GGRead && GGRead.speed ? GGRead.speed() : 1, ok = false;
      var est = Math.max(1400, text.split(/\s+/).length * 60000 / (165 * sp));
      function guard(ms) { clearTimeout(P.cw); P.cw = setTimeout(function () { if (t === P.tok) fin(); }, ms); }
      function voice() { if (ok || t !== P.tok) return; ok = true; clearInterval(P.tl); a.onended = a.onerror = a.onloadedmetadata = a.onplaying = a.onratechange = a.onseeked = a.onpause = null; if (!speak(text, fin, function () { brVoiced(t); })) brVoiced(t); guard(est * 2.4 + 2500); }
      P.audio = a;
      // Each recording carries about 0.2 seconds of silence before the voice and 0.9 after; skip most of both.
      var once = false, done1 = function () { if (once) return; once = true; clearTimeout(P.cw); clearInterval(P.tl); fin(); };
      var armed = false;
      a.onplaying = function () {
        armed = true; brVoiced(t); clearInterval(P.tl);
        if (!TAIL || !isFinite(a.duration) || a.duration < LEAD + TAIL + 0.4) return;
        var end = a.duration - TAIL;
        // watch the play position itself, so the finish lands just after the last word on every device
        P.tl = setInterval(function () { if (t !== P.tok) return clearInterval(P.tl); if (!a.paused && a.currentTime >= end) { clearInterval(P.tl); a.onpause = null; try { a.pause(); } catch (e) {} done1(); } }, 25);
      };
      a.onended = done1;
      a.onerror = voice;
      // A pause the player did not ask for (an iPhone hands the sound to something else mid line) waits for a tap.
      a.onpause = function () { if (!armed || once || a.ended || t !== P.tok || (isFinite(a.duration) && a.currentTime >= a.duration - 0.1)) return; ok = true; lost(t); };
      bgNudge();
      a.onloadedmetadata = function () { if (isFinite(a.duration) && a.duration > 0) { guard(a.duration * 1000 / sp + 3000); } };
      a.src = src; // from its own start: an iPhone jumps when a start time is asked for (BLD 1067)
      // Clips follow the listener's Slower, Normal, or Faster choice, like the device voice (BLD 777).
      try { a.defaultPlaybackRate = sp; a.playbackRate = sp; } catch (e) {}
      guard(est * 2.4 + 6000);
      var pr = a.play(); if (pr && pr.then) pr.then(function () { ok = true; }).catch(function (e) { if (e && e.name === 'NotAllowedError' && !ok) { ok = true; return lost(t); } if (!e || e.name !== 'AbortError') voice(); });
      return true;
    }
    // Sound and pictures keep one clock (November 12, 2026, an iPhone went quiet while the circle kept going): when the
    // phone stops the player's sound, the whole video pauses on that line, circle and all, and the next tap on Play picks
    // up from the same line with the sound unlocked again.
    function lost(t) {
      if (t !== P.tok || !P.playing) return;
      setPlay(false); brPlay(false); P.brLost = true;
      var c = $('.ln-ctl', host), n = c && c.querySelector('.ln-tap');
      if (c && !n) { n = document.createElement('span'); n.className = 'ln-tap'; n.setAttribute('role', 'status'); n.textContent = 'Tap Play to keep going.'; c.appendChild(n); }
    }
    // A quiz's "That's it." and its why, sentence by sentence in the lesson's recorded voice.
    function recSay(text, t, fin) {
      var L = beatsOf({ say: text }), k = 0;
      (function next() { if (t !== P.tok) return; if (k >= L.length) return fin(); var x = L[k++].t, f = function () { setTimeout(next, GAP); }; if (SK) sealedPlay(x, t, f); else play(clipUrl(rec, x), x, t, f, rec); })();
    }
    // Locked clips (BLD 781): each sentence is fetched and unlocked once per player, kept as a Blob URL until the player stops.
    P.clips = {};
    function sealedGet(text) { if (!P.clips[text]) P.clips[text] = (SK.clip ? Promise.resolve().then(function () { return SK.clip(SK.voice, text); }) : sealedClip(SK.key, SK.voice, text)).then(null, function () { return null; }); return P.clips[text]; }
    // While one sentence plays, the next one (or the next scene's first, or a question's reply) is fetched and unlocked.
    function sealedAhead(i) {
      var nx = P.B[i + 1];
      if (nx) sealedGet(nx.t);
      else if (P.i + 1 < N - 1) { var b0 = beatsOf(l.scenes[P.i + 1])[0]; if (b0) sealedGet(b0.t); }
      if (P.sc && P.sc.k === 'quiz') beatsOf({ say: "That's it. " + (P.sc.why || '') }).slice(0, 2).forEach(function (b) { sealedGet(b.t); });
    }
    function sealedPlay(text, t, fin) {
      var sp = window.GGRead && GGRead.speed ? GGRead.speed() : 1, est = Math.max(1400, text.split(/\s+/).length * 60000 / (165 * sp)), gone = false;
      function voice() {
        if (gone || t !== P.tok) return; gone = true; clearTimeout(P.cw);
        var spoke = speak(text, fin, function () { brVoiced(t); }); if (!spoke) brVoiced(t);
        P.cw = setTimeout(function () { if (t === P.tok) fin(); }, spoke ? est * 2.4 + 2500 : est);
      }
      // A clip that has not arrived in 8 seconds gives way to the device voice for this sentence.
      clearTimeout(P.cw); P.cw = setTimeout(voice, 8000);
      sealedGet(text).then(function (u) {
        if (gone || t !== P.tok) return;
        if (!u) return voice();
        gone = true; clearTimeout(P.cw);
        if (!play(u, text, t, fin, SK.voice)) { gone = false; voice(); }
      });
      return true;
    }
    function sealedFree() { if (SK && SK.clip) { P.clips = {}; return; } var C = P.clips; P.clips = {}; Object.keys(C).forEach(function (k) { C[k].then(function (u) { if (u) try { URL.revokeObjectURL(u); } catch (e) {} }); }); }
    // The first tap plays a moment of silence on the one audio element, so it may play the clips that follow.
    function unlock() {
      if (!SK || P.unl || !window.Audio) return; P.unl = true;
      try { var a = P.el || (P.el = new Audio()); a.onended = a.onerror = a.onloadedmetadata = a.onplaying = a.onratechange = a.onseeked = null; a.src = silent(); var pr = a.play(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {}
    }
    function answer(v) {
      var sc = l.scenes[P.i], ok = +v === sc.right, fb = $('.ggl-fb', host);
      host.querySelectorAll('.ln-opts .ggl-btn').forEach(function (b, j) { b.classList.toggle('ln-right', ok && j === +v); b.classList.toggle('ln-wrong', !ok && j === +v); });
      if (!ok) { fb.innerHTML = '<p class="ln-no"><b>Not quite.</b> Try another answer.</p>'; return; }
      answered = true; finish();
      fb.innerHTML = '<p class="ln-yes"><b>That\'s it.</b> ' + esc(sc.why || '') + '</p>';
      stopTimers(); var t = P.tok, said = false, spoke = (rec || SK) && window.Audio ? (recSay("That's it. " + (sc.why || ''), t, function () { said = true; }), 'rec') : speak("That's it. " + (sc.why || '')), start = Date.now();
      // Then roll on to the next scene (the closing breath, then the closing scene), so the lesson always ends with what comes next.
      P.tick = setInterval(function () {
        if (t !== P.tok) return clearInterval(P.tick);
        var busy = spoke === 'rec' ? !said : spoke && window.speechSynthesis && speechSynthesis.speaking;
        if (!busy && Date.now() - start > (spoke ? 1500 : 4000)) { clearInterval(P.tick); P.nx = setTimeout(function () { if (t === P.tok) { setPlay(true); show(Math.min(P.i + 1, N - 1)); } }, 1100); }
      }, 200);
    }
    /* Read Instead: the full script as text (every sentence, the pause-and-do moments, the question, and the sources) */
    function readHtml() {
      var h = '<h3>' + esc(l.title || '') + '</h3>' + (l.blurb ? '<p>' + esc(l.blurb) + '</p>' : '');
      (l.scenes || []).forEach(function (sc, j) {
        var hd = sc.k === 'quiz' ? (sc.q || 'Quick question') : (sc.h || sc.title || sc.eyebrow || '');
        if (hd && j) h += '<h4>' + esc(hd) + '</h4>';
        var B = beatsOf(sc);
        if (sc.k === 'quiz') {
          h += '<div class="ln-rd-q" role="group" aria-label="Answer">' + (sc.opts || []).map(function (o, k) { return '<button type="button" class="ggl-btn" data-g="rans" data-s="' + j + '" data-v="' + k + '">' + esc(o) + '</button>'; }).join('') + '</div><div class="ggl-fb" aria-live="polite"></div>';
          return;
        }
        var para = [];
        B.forEach(function (b) { para.push(esc(b.t)); if (b.w) { h += '<p>' + para.join(' ') + '</p><span class="ln-rd-do">Pause here and try it, about ' + Math.round(b.w) + ' seconds.</span>'; para = []; } });
        if (para.length) h += '<p>' + para.join(' ') + '</p>';
        if (sc.link && sc.link.href) h += '<p><a href="' + esc(sc.link.href) + '" target="_blank" rel="noopener">' + esc(sc.link.label || 'Read the Full Story') + '</a></p>';
      });
      return h + '<div class="ln-rd-end">' + srcLine(l) + '<p><button type="button" class="ggl-btn" data-g="read">Back to the Video</button></p></div>';
    }
    function readToggle(on) {
      var r = $('.ln-read', host), b = $('.ln-ctl [data-g="read"]', host);
      if (on) { setPlay(false); r.innerHTML = readHtml(); r.hidden = false; b.setAttribute('aria-expanded', 'true'); b.textContent = 'Back to the Video'; try { r.focus({ preventScroll: false }); } catch (e) {} watchRead(r); }
      else { r.hidden = true; r.innerHTML = ''; b.setAttribute('aria-expanded', 'false'); b.textContent = 'Read Instead'; try { b.focus(); } catch (e) {} }
    }
    // reading to the end counts the same as watching (once any question is answered)
    function watchRead(r) {
      var end = $('.ln-rd-end', r); if (!end) return;
      var go = function () { if (!hasQuiz || answered) finish(); };
      if (!('IntersectionObserver' in window)) return go();
      var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); go(); } }); io.observe(end);
    }
    function readAnswer(b) {
      var sc = l.scenes[+b.getAttribute('data-s')] || {}, v = +b.getAttribute('data-v'), ok = v === sc.right, wrap = b.parentNode, fb = wrap.nextElementSibling;
      wrap.querySelectorAll('.ggl-btn').forEach(function (x, j) { x.classList.toggle('ln-right', ok && j === v); x.classList.toggle('ln-wrong', !ok && j === v); });
      if (!ok) { fb.innerHTML = '<p class="ln-no"><b>Not quite.</b> Try another answer.</p>'; return; }
      answered = true; finish(); fb.innerHTML = '<p class="ln-yes"><b>That\'s it.</b> ' + esc(sc.why || '') + '</p>';
    }
    function onClick(ev) {
      var b = ev.target.closest('[data-g]'); if (!b || !host.contains(b)) return;
      var g = b.getAttribute('data-g');
      unlock(); if (BRX && window.GGBreathRing) GGBreathRing.unlock();
      var tp = host.querySelector('.ln-tap'); if (tp) tp.remove();
      if (P.brLost) { P.brLost = false; brPlay(true); }
      if (g === 'play') {
        if (P.playing) setPlay(false);
        else {
          var go = function () { setPlay(true); if (P.i < N - 1 && P.B && (P.b > 0 || P.ph === 'wait')) { stopTimers(); run(P.tok); } else show(P.i >= N - 1 ? 0 : P.i); };
          go();
        }
      }
      else if (g === 'read') readToggle($('.ln-read', host).hidden);
      else if (g === 'chime') { var on = !chimeIs(); if (window.GGBreathRing) GGBreathRing.setChime(on); else { try { localStorage.setItem('gg-breath-chime', on ? 'on' : 'off'); } catch (e) {} } b.outerHTML = chimeBtn(); }
      else if (g === 'rans') readAnswer(b);
      else if (g === 'back') show(P.i - 1);
      else if (g === 'next') show(P.i + 1);
      else if (g === 'restart') { setPlay(false); P.bell1 = false; show(0); }
      else if (g === 'e-again') { P.bell1 = false; setPlay(true); show(0); }
      else if (g === 'ans') answer(b.getAttribute('data-v'));
      else if (g === 'e-answer') { var q = -1; l.scenes.forEach(function (s, j) { if (s.k === 'quiz') q = j; }); show(q); }
      else if (g === 'e-open') { var nx = bar._next; ctl.stop(); if (nx && cfg.open) cfg.open(nx.l.id); }
      else if (g === 'e-home') { ctl.stop(); if (cfg.home) cfg.home(); }
      else if (g === 'e-cert') { if (cfg.cert) cfg.cert(cfg.track); }
      else if (g === 'e-section') { ctl.stop(); if (cfg.section) cfg.section(l.id); }
      else if (g === 'e-guide') { ctl.stop(); if (cfg.guide) cfg.guide(l.guide); }
      else if (g === 'e-pair') { ctl.stop(); if (cfg.pair && cfg.open) cfg.open(cfg.pair.id); }
      else if (g === 'e-go') { ctl.stop(); var gh = String((l.go || [])[1] || ''); if (!/^\/[^\/]/.test(gh)) return; if (cfg.go) cfg.go(gh); else { if (APP) close(true, true); location.assign(gh); } }
      else if (g.indexOf('e-x-') === 0) { if (cfg.onEnd) cfg.onEnd(g.slice(4), ctl); }
    }
    function onKey(e) {
      if (CUR !== ctl || !host.isConnected || /input|textarea|select/i.test((e.target && e.target.tagName) || '')) return;
      if (e.key === ' ' && !(e.target && e.target.closest && e.target.closest('button'))) { e.preventDefault(); $('[data-g="play"]', host).click(); }
      else if (e.key === 'ArrowRight') { unlock(); show(P.i + 1); } else if (e.key === 'ArrowLeft') { unlock(); show(P.i - 1); }
    }
    host.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', fit);
    var ctl = { stop: function () { setPlay(false); stopTimers(); hush(); bgStop(300); if (window.GGSound) { GGSound.bedOff(0.3); GGSound.duck(false); } sealedFree(); figOff(); host.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); window.removeEventListener('resize', fit); if (CUR === ctl) CUR = null; }, show: show };
    CUR = ctl;
    if (!window.GG_ART) artLoad().then(function (G) { if (G && CUR === ctl && !P.playing && P.i >= 0 && P.i < N - 1) show(P.i); });
    if (!window.GG_GFX) gfxLoad().then(function (G) { if (G && CUR === ctl && !P.playing && P.i >= 0 && P.i < N - 1) show(P.i); });
    fit();
    var at = Math.max(0, Math.min((cfg.at || 0), N - 2));
    if ((cfg.done || {})[l.id]) answered = true;
    show(at);
    return ctl;
  }

  function voiceCard() { return ''; } // the Before You Watch card is retired (recorded voices everywhere), Chris, October 10, 2026

  /* ---------------- the Learn tab in a tree app ---------------- */
  /* Watched marks live inside the unlocked profile's vault (GWG BLD 756), never open in browser storage.
     Nobody unlocked: kept in memory for this visit only. */
  var KEY = function (app) { return 'gg-learn:' + app; };
  var MEM = {}, MOVED = {};
  function who() { var G = window.GGP, a = G && G.active && G.active(); return a && G.data && G.data(a.id) ? a.id : null; }
  function box(id) { var v = window.GGP.data(id); if (!v.learn || typeof v.learn !== 'object' || Array.isArray(v.learn)) v.learn = {}; return v.learn; }
  function marksEvent(app) { try { window.dispatchEvent(new CustomEvent('gg-learn-marks', { detail: { app: app || null } })); } catch (e) {} }
  // The old open marks (gg-learn:<app>) move into the vault once, then leave browser storage.
  function migrate(id) {
    if (!id || MOVED[id]) return; MOVED[id] = 1;
    var moved = false;
    Object.keys(APPS).forEach(function (app) {
      var raw = null; try { raw = localStorage.getItem(KEY(app)); } catch (e) {}
      if (raw == null) return;
      var old = {}; try { old = JSON.parse(raw) || {}; } catch (e) {}
      var B = box(id), r = B[app] = B[app] && typeof B[app] === 'object' ? B[app] : { done: {}, at: {} };
      r.done = r.done || {}; r.at = r.at || {};
      Object.keys(old.done || {}).forEach(function (k) { var d = old.done[k]; if (!r.done[k] || (d && d < r.done[k])) r.done[k] = d; });
      Object.keys(old.at || {}).forEach(function (k) { if (r.at[k] == null) r.at[k] = old.at[k]; });
      moved = true;
    });
    if (!moved) return;
    Promise.resolve(window.GGP.save(id)).then(function () {
      Object.keys(APPS).forEach(function (app) { try { localStorage.removeItem(KEY(app)); } catch (e) {} });
      marksEvent(null);
    });
  }
  function load(app) {
    var id = who(), r;
    if (id) { migrate(id); r = box(id)[app] || {}; } else r = MEM[app] || {};
    return { done: Object.assign({}, r.done || {}), at: Object.assign({}, r.at || {}) };
  }
  function keep(app, d) {
    var id = who(), rec = { done: Object.assign({}, d.done || {}), at: Object.assign({}, d.at || {}) };
    if (id) { box(id)[app] = rec; window.GGP.save(id); } else MEM[app] = rec;
    marksEvent(app);
  }
  function watched(app, lid) { return !!load(app).done[lid]; }
  (function hook(n) {
    if (window.GGP && GGP.on) { GGP.on(function (type) { if (type === 'change' || type === 'ready' || type === 'data') { migrate(who()); marksEvent(null); } }); if (GGP.ready && GGP.ready.then) GGP.ready.then(function () { migrate(who()); marksEvent(null); }); return; }
    if (n < 40) setTimeout(function () { hook(n + 1); }, 250);
  })(0);
  function script(src, test) { return new Promise(function (ok) { if (test()) return ok(); var s = document.createElement('script'); s.src = src; s.onload = function () { ok(); }; s.onerror = function () { ok(); }; document.head.appendChild(s); }); }
  var GUIDE_SRC = { willow: '/willow/guide-videos.js?v=c278', oak: '/oak/guide-videos.js?v=c289', aspen: '/aspen/guide-videos.js?v=c278', maple: '/maple/guide-videos.js?v=c289', sequoia: '/sequoia/guide-videos.js?v=c289', pine: '/pine/guide-videos.js?v=c259', birch: '/birch/guide-videos.js?v=c259', grove: '/grove/guide-videos.js?v=c289' };
  function needGuides(app) { return GUIDE_SRC[app] ? script(url(GUIDE_SRC[app]), function () { return !!(window.GG_LEARN_GUIDES && window.GG_LEARN_GUIDES[app]); }) : Promise.resolve(); }
  // One track per ring: kind 'guide'. Each lesson knows its guide, its side, and its pair.
  function guideTracks(app) {
    var D = (window.GG_LEARN_GUIDES || {})[app]; if (!D || !D.guides) return [];
    return (D.rings || []).map(function (r) {
      var ls = [];
      D.guides.filter(function (g) { return g.ring === r[0]; }).forEach(function (g) {
        ['you', 'helper'].forEach(function (k) { var l = g[k]; if (!l) return; l.guide = g.id; l.guideTitle = g.title; l.pairId = (g[k === 'you' ? 'helper' : 'you'] || {}).id; ls.push(l); });
      });
      return { id: 'wlc-' + app + '-' + r[0], kind: 'guide', title: r[1], lessons: ls, lowkey: r[0] === 'sober' ? 'sober' : undefined };
    }).filter(function (t) { return t.lessons.length; });
  }
  // Health and Ability videos (GWG BLD 756): one support track per app, loaded when the Support group opens.
  var LIFE_SRC = '/shared/learn-life.js?v=b949', LIFE_APPS = ['maple', 'aspen', 'pine', 'birch', 'oak', 'sequoia', 'grove'], LIFE_ID = /^(mp|as|pn|br|ok|sq|gr)-ha-/;
  function needLife(app) {
    if (LIFE_APPS.indexOf(app) < 0) return Promise.resolve();
    return script(url(LIFE_SRC), function () { return !!window.GG_LEARN_LIFE; }).then(function () {
      return script(url('/shared/gg-life.js?v=c197'), function () { return !!window.GGLife; });
    });
  }
  // The tracks of shared/learn-life.js (group: 'life'), with the videos that fit the person's choice first
  // (GGLife.order, nothing removed); with no choice, the how-to on the setting comes first.
  function lifeTracks(app) {
    var X = (window.GG_LEARN_LIFE || {})[app], fit = lifeFirst();
    return ((X && X.tracks) || []).filter(function (t) { return t && Array.isArray(t.lessons) && t.lessons.length; }).map(function (t) {
      var ls = t.lessons.slice();
      if (fit && window.GGLife) ls = GGLife.order(ls, function (l) { return l.life || []; });
      else ls.sort(function (a, b) { return (b.howto ? 1 : 0) - (a.howto ? 1 : 0); });
      return Object.assign({}, t, { kind: 'support', group: 'life', title: t.title || X.title || 'Health and Ability', lessons: ls });
    });
  }
  function lifeFirst() { try { return !!(window.GGLife && (GGLife.has() || GGLife.gentle())); } catch (e) { return false; } }
  function needPrint() { return script(url('/shared/gg-print.js?v=c288'), function () { return !!window.GGPrint; }); }
  // Written pages (GWG BLD 787): shared/learn-pages.js, loaded the first time a page or a track with pages shows.
  function needPages() { return script(url('/shared/learn-pages.js?v=' + V), function () { return !!window.GG_LEARN_PAGES; }); }
  function pageOf(app, id) { var P = ((window.GG_LEARN_PAGES || {})[app]) || []; for (var i = 0; i < P.length; i++) if (P[i] && P[i].id === id) return P[i]; return null; }
  // A page's sections: ['p', text], ['lab', text], ['ul', [line or [bold, rest], ...]] (the For Guides part blocks).
  function blocksHtml(bl) {
    return (bl || []).map(function (b) {
      if (!Array.isArray(b)) return '';
      if (b[0] === 'p') return '<p>' + esc(b[1]) + '</p>';
      if (b[0] === 'lab') return '<p class="ggl-pg-lab"><b>' + esc(b[1]) + '</b></p>';
      if (b[0] === 'link' && /^(https:\/\/|\/)/.test(String(b[2] || ''))) return '<p class="ggl-pg-link"><a href="' + esc(b[2]) + '" target="_blank" rel="noopener">' + esc(b[1]) + '</a>' + (b[3] ? ' ' + esc(b[3]) : '') + '</p>';
      if (b[0] === 'ul') return '<ul>' + (b[1] || []).map(function (x) { return '<li>' + (Array.isArray(x) ? '<b>' + esc(x[0]) + '</b> ' + esc(x[1] || '') : esc(x)) + '</li>'; }).join('') + '</ul>';
      return '';
    }).join('');
  }
  function pageBody(p) {
    return (p.lead ? '<p class="ggl-pg-lead">' + esc(p.lead) + '</p>' : '') + (p.sections || []).map(function (sc) { return (sc.h ? '<h2>' + esc(sc.h) + '</h2>' : '') + blocksHtml(sc.b); }).join('');
  }
  // BLD 939 (Chris: "Only these: suicide, self-harm, safety and abuse"): the printed page names 988 and 911 only when it
  // carries a crisis line, the same rule as the line under a video; every other printout ends with the plain support line.
  function pageCrisis(p) { return !!(Array.isArray(p.crisis) && p.crisis.length); }
  // Print a page (a new tab with the page alone and a Print button; a hidden frame when pop-ups are blocked).
  function printPage(app, p) {
    var meta = APPS[app] || { name: 'Grow With Grounded', color: '#8B5E1A' }, src = window.GGSources ? GGSources.line(p.sources || []) : '';
    var html = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(p.title) + '</title>'
      + '<link rel="stylesheet" href="' + url('/fonts/fonts.css') + '"><style>body{margin:0;background:#FFFCF6;color:#2C1810;font-family:Barlow,Helvetica,Arial,sans-serif;font-size:16px;line-height:1.6;}'
      + '.bar{position:sticky;top:0;display:flex;gap:10px;align-items:center;padding:10px 14px;background:#2E2118;color:#F6EFE2;}.bar b{font-family:"Cormorant Garamond",Georgia,serif;font-size:20px;margin-right:auto;}'
      + '.bar button{min-height:44px;padding:8px 16px;border-radius:10px;border:1.5px solid #D9A847;background:#D9A847;color:#2E2118;font:inherit;font-weight:600;cursor:pointer;}'
      + 'main{max-width:7in;margin:0 auto;padding:28px 18px 40px;}.eb{font-family:"Barlow Condensed",sans-serif;letter-spacing:1.5px;text-transform:uppercase;font-weight:600;color:' + meta.color + ';}'
      + 'h1{font-family:"Cormorant Garamond",Georgia,serif;font-weight:600;font-size:34px;line-height:1.1;margin:4px 0 10px;}h2{font-family:"Cormorant Garamond",Georgia,serif;font-weight:600;font-size:23px;margin:20px 0 6px;}'
      + '.ggl-pg-lead{font-size:18px;}ul{padding-left:22px;}li{margin:4px 0;}.gg-src{font-size:12.5px;margin-top:18px;}.gg-src p{margin:2px 0;}.foot{font-size:12px;color:#6B5A4D;border-top:1px solid #DDD0B8;margin-top:18px;padding-top:8px;}'
      + 'a{color:inherit;}@media print{.bar{display:none;}main{padding:0;max-width:none;}@page{margin:.7in;}}</style></head><body>'
      + '<div class="bar"><b>' + esc(p.title) + '</b><button type="button" onclick="window.print()">Print or Save as PDF</button></div>'
      + '<main><div class="eb">' + esc(meta.name) + ', a page to read</div><h1>' + esc(p.title) + '</h1>' + pageBody(p) + src
      + '<p class="foot">From ' + esc(meta.name) + ' by Grow With Grounded, growwithgrounded.com. General spiritual and emotional support. ' + (pageCrisis(p) ? 'Emergency: 911. Crisis: call or text 988. ' : '') + '&copy; ' + new Date().getFullYear() + ' Grow With Grounded LLC. Yours to print for personal use.</p></main></body></html>';
    var w = null; try { w = window.open('', '_blank'); } catch (e) { w = null; }
    if (w && w.document) { w.document.open(); w.document.write(html); w.document.close(); try { w.focus(); } catch (e) {} return; }
    var f = document.createElement('iframe'); f.setAttribute('aria-hidden', 'true'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;';
    document.body.appendChild(f); f.contentDocument.open(); f.contentDocument.write(html); f.contentDocument.close();
    setTimeout(function () { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) {} setTimeout(function () { f.remove(); }, 60000); }, 900);
  }

  var APP = null; // {app, root, view, lesson, depth}
  // Browser Back inside Learn (GWG BLD 780). Opening Learn adds one history entry (same address, so the apps' hash
  // routing never sees a change) and opening a video from the Learn list adds a second. Back steps from the video to
  // the list, then closes Learn. Each entry's state says what it shows: {ggLearn: 1 or 2, ggLesson: id or null}.
  // Closing with the X (or Escape, or a guide link) goes back over these entries, so none is left behind.
  // A popstate that belongs to Learn or a page video stops here when this listener runs first; the apps' own popstate
  // handlers also ask GGHistOwn(e) first and step aside (a browser may run their listener before this one).
  var HIST = { skip: false, after: null, t: 0 };
  window.GGHistOwn = window.GGHistOwn || function (e) { if (!e || e.type !== 'popstate') return false; var st = e.state; return !!(window.GG_HIST_SKIP || (st && (st.ggLearn || st.ggPageVideo)) || document.querySelector('.ggl-app')); };
  function hSkip() { HIST.skip = true; window.GG_HIST_SKIP = true; clearTimeout(HIST.t); HIST.t = setTimeout(hDone, 800); }
  function hState(level, id) { var s = {}, h = history.state; if (h && typeof h === 'object') for (var k in h) if (k !== 'ggPageVideo') s[k] = h[k]; s.ggLearn = level; s.ggLesson = id || null; return s; }
  function hPush(level, id) { try { history.pushState(hState(level, id), '', location.href); if (APP) APP.depth = level; } catch (e) {} }
  function hSet(id) { if (!APP || !APP.depth) return; try { history.replaceState(hState(APP.depth, id), '', location.href); } catch (e) {} }
  function hDone() { clearTimeout(HIST.t); HIST.skip = false; window.GG_HIST_SKIP = false; var f = HIST.after; HIST.after = null; if (f) f(); }
  function onPop(e) {
    var st = e.state || {}, lv = st.ggLearn || 0;
    if (HIST.skip) { e.stopImmediatePropagation(); hDone(); return; }
    if (!APP) { if (lv) { e.stopImmediatePropagation(); hSkip(); try { history.back(); } catch (x) { hDone(); } } return; } // Forward onto an old Learn entry: step off it
    e.stopImmediatePropagation();
    APP.depth = lv;
    if (!lv) { close(false, true); return; }
    if (st.ggLesson && /^page:/.test(st.ggLesson)) showPage(st.ggLesson.slice(5), true); else if (st.ggLesson) lesson(st.ggLesson, true); else list(true);
  }
  window.addEventListener('popstate', onPop, true);
  // Closes Learn, then runs then() once the browser has stepped back over Learn's entries.
  function closeThen(then) { if (APP && APP.depth) { HIST.after = then; close(); } else { close(); if (then) then(); } }
  // Back to the Learn list from a video: one step back in history when the video was opened from the list.
  function goList() {
    if (!APP) return;
    if (APP.depth === 2) { try { history.back(); return; } catch (e) {} }
    list();
  }
  function open(app, lessonId, opts) {
    var meta = APPS[app]; if (!meta) return;
    css();
    var pg = opts && opts.page;
    script(url('/shared/learn-lessons.js?v=' + V), function () { return !!window.GG_LEARN; }).then(function () { return needGuides(app); }).then(function () { return need30(app); }).then(function () { return (lessonId && LIFE_ID.test(lessonId)) || (opts && opts.cat === 'sup') ? needLife(app) : null; }).then(function () { return pg || hasPages(app) ? needPages() : null; }).then(function () {
      var keep = APP ? APP.depth : 0;
      if (APP) close(true, true);
      needPrint(); // ready ahead of time, so a certificate or flyer opens on the first tap
      var root = document.createElement('div');
      root.className = 'ggl ggl-app'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Learn ' + meta.name);
      root.style.setProperty('--ggl-acc', meta.btn); root.style.setProperty('--ggl-bar', meta.color);
      root.style.setProperty('--ggl-lite', ({ maple: '#F2A06E', aspen: '#7FC8CC', pine: '#9CC795', birch: '#D9BE5C', oak: '#9DB8D0', sequoia: '#E8A48E', willow: '#C9C3DA', grove: '#9FCB9F' })[app]);
      root.innerHTML = '<div class="ggl-top"><img src="' + MARK(app + '-tab') + '" alt=""><b>Learn ' + esc(meta.name) + '</b><button class="ggl-x" data-l="close">' + esc(meta.back) + '</button></div><div class="ggl-in" id="ggl-in"></div>';
      document.body.appendChild(root);
      APP = { app: app, root: root, prevFocus: document.activeElement, overflow: document.body.style.overflow, fromGuide: !!(opts && opts.from === 'guide'), depth: keep };
      if (opts && opts.solo) { APP.solo = true; APP.cat = opts.cat || null; APP.only = opts.tracks || null; APP.skip = opts.skip || null; APP.back = opts.back || meta.back; }
      document.body.style.overflow = 'hidden';
      root.addEventListener('click', appClick); root.addEventListener('input', appInput);
      document.addEventListener('keydown', appKey);
      if (!keep) hPush(1, lessonId || (pg ? 'page:' + pg : null));
      if (lessonId) lesson(lessonId); else if (pg) showPage(pg); else list();
    });
  }
  // close(quiet, keepHistory): keepHistory when the browser already stepped back (Back), or Learn reopens in place.
  function close(quiet, keepHistory) {
    if (!APP) return;
    if (CUR) CUR.stop();
    document.removeEventListener('keydown', appKey);
    APP.root.remove(); document.body.style.overflow = APP.overflow || '';
    var f = APP.prevFocus, d = APP.depth; APP = null;
    if (!keepHistory && d) { hSkip(); try { history.go(-d); } catch (e) { hDone(); } }
    if (!quiet && f && f.focus) try { f.focus(); } catch (e) {}
    try { window.dispatchEvent(new CustomEvent('gg-learn-close')); } catch (e) {} // pages can refresh watched marks
  }
  // Escape steps back one level: a video to the Learn list (or back to the guide it came from), the list to closed.
  function appKey(e) {
    if (e.key !== 'Escape' || !APP) return;
    e.preventDefault();
    var qi = e.target && e.target.id === 'ggl-q' ? e.target : null;
    if (qi && qi.value) { qi.value = ''; APP.q = ''; if (APP.paint) APP.paint(); return; }
    if (APP.view === 'lesson') { if ((APP.gv && APP.fromGuide) || soloDirect()) close(); else goList(); } else close();
  }
  // One click (GWG BLD 997): a lesson opened alone with {solo: true} goes back to the page that opened it.
  function soloDirect() { return !!(APP && APP.solo && !APP.cat); }
  function tracksFor(app) {
    var L = (window.GG_LEARN || {})[app] || {}, base = (L.tracks || []).filter(function (t) { return t && Array.isArray(t.lessons) && t.lessons.length; });
    var lt = lifeTracks(app), sup = base.filter(function (t) { return t.kind === 'support'; }), rest = base.filter(function (t) { return t.kind !== 'support'; });
    if (lt.length) sup = lifeFirst() ? lt.concat(sup) : sup.concat(lt);
    return lowkey(app, rest.concat(sup, sober30(app), guideTracks(app))); // Get Set Up (the device voice video) retired, Chris, October 10, 2026
  }
  // Early Days: 30 Days (GWG BLD 837, shared/sober-30.js): a Learn track in Birch, Oak, and Sequoia, listed for anyone who chose
  // Living Sober (lowkey 'sober30'). It still opens by a lesson id, so the Living Sober card can start any day.
  var DECLARED = ['birch', 'oak', 'sequoia'];
  function need30(app) { return DECLARED.indexOf(app) >= 0 ? script(url('/shared/sober-30.js?v=c288'), function () { return !!window.GGSober30; }) : Promise.resolve(); }
  function sober30(app) {
    var S = window.GGSober30; if (DECLARED.indexOf(app) < 0 || !S || !S.track || !Array.isArray(S.track.lessons) || !S.track.lessons.length) return [];
    return [Object.assign({}, S.track, { lowkey: 'sober30' })];
  }
  // Living Sober (GWG BLD 789): a track with lowkey: 'sober' is listed only when Living Sober is chosen (shared/gg-life.js),
  // and then first among its kind. Otherwise it stays unlisted: it still opens by its id or a lesson id.
  // Declared in Birch, Oak, and Sequoia (GWG BLD 837): there its 'sober' tracks are listed for everyone, first once chosen;
  // 'sober30' (Early Days: 30 Days) is listed once Living Sober is chosen.
  function soberOn(app) { try { return app === 'grove' ? !!(window.GROVE_SOBER_ON && GROVE_SOBER_ON()) : !!(window.GGLife && GGLife.sober && GGLife.sober(app)); } catch (e) { return false; } }
  function lowkey(app, ts) {
    if (!ts.some(function (t) { return t.lowkey; })) return ts;
    var on = soberOn(app), open = on || DECLARED.indexOf(app) >= 0, lk = [], other = [];
    ts.forEach(function (t) { if (t.lowkey === 'sober' || t.lowkey === 'sober30') lk.push(on || (open && t.lowkey === 'sober') ? t : Object.assign({}, t, { unlisted: true })); else other.push(t); });
    if (!on) return other.concat(lk);
    var out = other.slice();
    lk.forEach(function (t) { var i = -1; out.some(function (x, j) { if (x.kind === t.kind) { i = j; return true; } return false; }); if (i < 0) out.push(t); else out.splice(i, 0, t); });
    return out;
  }
  function find(app, id) { var r = null; tracksFor(app).forEach(function (t) { t.lessons.forEach(function (l) { if (l.id === id) r = { t: t, l: l }; }); }); return r; }
  // Who each video is for (GWG BLD 743): a small, quiet label from the lesson's 'for' key (shared/learn-lessons.js).
  var FOR_LABEL = { person: 'For the person in hospice', family: 'For family and caregivers', both: 'For both', you: 'For you', helper: 'For the helper', grownup: 'For the grown-up', kids: 'For kids' };
  function forTag(l, cls) { var t = l && FOR_LABEL[l['for']]; return t ? '<span class="' + cls + '">' + esc(t) + '</span>' : ''; }
  function list(fromPop) {
    if (CUR) CUR.stop();
    APP.view = 'list'; if (!fromPop) hSet(null);
    var app = APP.app, meta = APPS[app], L = (window.GG_LEARN || {})[app] || {}, every = tracksFor(app).filter(function (t) { return !t.unlisted && (!APP.only || APP.only.indexOf(t.id) >= 0) && (!APP.skip || APP.skip.indexOf(t.id) < 0); }), D = load(app);
    var gd = every.filter(function (t) { return t.kind === 'guide'; }), tr = every.filter(function (t) { return t.kind !== 'support' && t.kind !== 'guide'; }), sup = every.filter(function (t) { return t.kind === 'support'; }), counted = tr.filter(function (t) { return t.kind !== 'setup'; });
    var all = counted.reduce(function (n, t) { return n + t.lessons.length; }, 0), fin = counted.reduce(function (n, t) { return n + t.lessons.filter(function (l) { return D.done[l.id]; }).length; }, 0);
    var el = $('#ggl-in', APP.root);
    var card = function (t, bare) {
      var isSup = t.kind === 'support', n = t.lessons.filter(function (l) { return D.done[l.id]; }).length, ok = n === t.lessons.length && certable(t);
      return '<div class="ggl-card"><div class="ggl-spread"><div>' + (bare === true ? '' : '<h3>' + esc(t.title) + '</h3>' + (t.who ? '<p class="ggl-muted">' + esc(t.who) + '</p>' : '')) + '</div>' + (isSup ? '' : '<span class="ggl-muted">' + n + ' of ' + t.lessons.length + '</span>') + '</div>'
        + '<div class="ln-list">' + t.lessons.map(function (l) { var d = D.done[l.id] && !isSup; return '<button class="ln-item' + (d ? ' done' : '') + '" data-l="open" data-v="' + esc(l.id) + '"><span class="ln-n">' + (d ? IC.check : isSup ? IC.play : esc(String(l.n || ''))) + '</span><span class="ln-t"><b>' + esc(l.title) + '</b>' + forTag(l, 'ln-for') + '<small>' + (l.blurb ? esc(l.blurb) + ' ' : '') + 'About ' + esc(String(l.mins || 2)) + ' minutes' + (D.at[l.id] && !D.done[l.id] && !isSup ? '. Pick up where you left off.' : '') + '</small></span>' + IC.play + '</button>'; }).join('') + '</div>'
        + pagesHtml(t)
        + (ok ? '<div class="ggl-row"><button class="ggl-btn pri" data-l="cert" data-v="' + esc(t.id) + '">' + IC.award + 'Get Your Certificate</button></div>' : certable(t) ? '<p class="ggl-muted" style="margin-top:10px;font-size:15px">Finish every lesson in this series for a Certificate of Completion.</p>' : '') + '</div>';
    };
    // A track's written pages (GWG BLD 787), after its videos.
    var pagesHtml = function (t) {
      var ps = (t.pages || []).map(function (id) { return pageOf(app, id); }).filter(Boolean); if (!ps.length) return '';
      return '<p class="ggl-eb ggl-pg-eb">A page to read</p><div class="ln-list">' + ps.map(function (p) { return '<button class="ln-item" data-l="page" data-v="' + esc(p.id) + '"><span class="ln-n">' + IC.page + '</span><span class="ln-t"><b>' + esc(p.title) + '</b><small>' + (p.blurb ? esc(p.blurb) + ' ' : '') + 'About ' + esc(String(p.mins || 3)) + ' minutes to read.</small></span>' + IC.page + '</button>'; }).join('') + '</div>';
    };
    // When Life Changes: a quiet check for each video watched, no counts.
    var gcard = function (t) {
      return '<div class="ggl-card"><h3>' + esc(t.title) + '</h3><div class="ln-list">' + t.lessons.map(function (l) { var d = !!D.done[l.id]; return '<button class="ln-item' + (d ? ' done' : '') + '" data-l="open" data-v="' + esc(l.id) + '"><span class="ln-n">' + (d ? IC.check : IC.play) + '</span><span class="ln-t"><b>' + esc(l.guideTitle || l.title) + '</b><small>' + esc(l.sideName || '') + '. About ' + esc(String(l.mins || 3)) + ' minutes' + (d ? '. Watched.' : '') + '</small></span>' + IC.play + '</button>'; }).join('') + '</div></div>';
    };
    var GD = (window.GG_LEARN_GUIDES || {})[app] || {}, S = L.support || {};
    var hn = APP.solo ? 'h1' : 'h2', H2 = function (t) { return '<' + hn + ' style="font-family:\'Cormorant Garamond\',serif;font-weight:600;font-size:30px;margin:2px 0 0">' + esc(t) + '</' + hn + '>'; };
    var back = function (to, label) { return '<button class="ggl-link" data-l="' + to[0] + '"' + (to[1] ? ' data-v="' + esc(to[1]) + '"' : '') + '>&larr; ' + esc(label) + '</button>'; };
    var watched = function (ts) { var n = 0; ts.forEach(function (t) { t.lessons.forEach(function (l) { if (D.done[l.id]) n++; }); }); return n; };
    var size = function (ts) { return ts.reduce(function (n, t) { return n + t.lessons.length; }, 0); };
    var cats = [];
    if (tr.length) cats.push({ k: 'les', eb: 'Lessons', title: L.lessonsTitle || 'Learn Step by Step', intro: L.lessonsIntro || 'Short lessons on how ' + meta.name + ' works, in order. Start with Get Set Up.', n: all ? fin + ' of ' + all + ' lessons finished' : size(tr) + ' lessons' });
    if (gd.length) cats.push({ k: 'gd', eb: 'How to Show Up', title: GD.title || 'When Life Changes', intro: GD.intro || '', n: size(gd) + ' videos in ' + gd.length + (gd.length === 1 ? ' group' : ' groups') + ', ' + watched(gd) + ' watched' });
    if (sup.length) cats.push({ k: 'sup', eb: S.eyebrow || 'Support', title: S.title || 'Support for Right Now', intro: S.intro || '', n: size(sup) + ' short videos' });
    if (L.supportFirst) cats.sort(function (a, b) { return ['sup', 'gd', 'les'].indexOf(a.k) - ['sup', 'gd', 'les'].indexOf(b.k); });
    var catCard = function (c) { return '<button class="ggl-card ggl-cat" data-l="' + (c.door ? 'door' : 'cat') + '" data-v="' + c.k + '"><span class="ggl-eb">' + esc(c.eb) + '</span><h3>' + esc(c.title) + '</h3>' + (c.intro ? '<p class="ggl-muted" style="margin:0">' + esc(c.intro) + '</p>' : '') + '<p class="ggl-cat-n">' + esc(c.n) + '<span class="ggl-cat-go">' + (c.door ? IC.go : IC.play) + '</span></p></button>'; };
    // When Life Changes is one door (GWG BLD 790): where the tree shows its When Life Changes cards in the page, the card
    // and its tab close Learn and open them there. Elsewhere the videos stay in Learn as before.
    var door = lcDoor(app), guides = {};
    gd.forEach(function (t) { t.lessons.forEach(function (l) { guides[l.guide || l.id] = 1; }); });
    var nGuides = Object.keys(guides).length, gw = watched(gd);
    cats.forEach(function (c) { if (c.k === 'gd' && door) { c.door = true; c.n = nGuides + (nGuides === 1 ? ' guide' : ' guides') + ', each with two short videos' + (gw ? ', ' + gw + ' watched' : ''); } });
    var cat = APP.cat && cats.some(function (c) { return c.k === APP.cat && !c.door; }) ? APP.cat : null, q = String(APP.q || '');
    // The top: the search bar and a tab for each category (All first). Search looks across every listed track.
    var chip = function (k, label, on, isDoor) { return '<button type="button" class="ggl-chip' + (on ? ' on' : '') + '" aria-pressed="' + (on ? 'true' : 'false') + '" data-l="' + (isDoor ? 'door' : k ? 'cat' : 'cats') + '"' + (k ? ' data-v="' + k + '"' : '') + (isDoor ? ' aria-label="' + esc(label) + ', opens the guides in ' + esc(meta.name) + '"' : '') + '>' + esc(label) + (isDoor ? IC.go : '') + '</button>'; };
    var top = cats.length ? '<div class="ggl-find" role="search"><input class="ggl-q" id="ggl-q" type="search" placeholder="Search the lessons and videos" aria-label="Search Learn ' + esc(meta.name) + '" value="' + esc(q) + '" enterkeyhint="search" autocomplete="off">'
      + '<div class="ggl-chips" role="group" aria-label="Learn categories">' + chip('', 'All', !cat) + cats.map(function (c) { return chip(c.k, c.title, cat === c.k, c.door); }).join('') + '</div></div><p class="ggl-sr" id="ggl-qn" aria-live="polite"></p>' : '';
    // One click (GWG BLD 997): a solo category shows its own list only, with one way back; one track is named by itself.
    var one = APP.solo && (cat === 'sup' || cat === 'les') && (cat === 'sup' ? sup : tr).length === 1 ? (cat === 'sup' ? sup : tr)[0] : null;
    if (APP.solo) APP.soloTitle = one ? one.title : cat === 'les' ? (L.lessonsTitle || 'Learn Step by Step') : (S.title || 'Support for Right Now');
    var head = APP.solo && cat ? '<button class="ggl-link" data-l="close">&larr; ' + esc(APP.back) + '</button>' : '<div class="ggl-eb">Learn</div><h1>' + esc(L.title || ('Learn ' + meta.name)) + '</h1>' + (cat ? '' : '<p class="ggl-muted">' + esc(L.intro || 'Short animated lessons, narrated aloud. Watch them in any order, as often as you like.') + '</p>');
    if (APP.solo && cat) top = '';
    var catHtml = function () {
      if (one) return '<div class="ggl-eb" style="margin-top:18px">' + esc(cat === 'sup' ? (S.eyebrow || 'Support') : 'Lessons') + '</div>' + H2(one.title) + (one.who ? '<p class="ggl-muted">' + esc(String(one.who).replace(/([^.!?])$/, '$1.')) + '</p>' : '') + card(one, true);
      if (cat === 'les') return '<div class="ggl-eb" style="margin-top:18px">Lessons</div>' + H2(L.lessonsTitle || 'Learn Step by Step') + (all ? '<p style="margin-top:6px"><b>' + fin + ' of ' + all + '</b> lessons finished on this device.</p>' : '') + tr.map(card).join('');
      if (cat === 'sup') return '<div class="ggl-eb" style="margin-top:18px">' + esc(S.eyebrow || 'Support') + '</div>' + H2(S.title || 'Support for Right Now') + (S.intro ? '<p class="ggl-muted">' + esc(S.intro) + '</p>' : '') + sup.map(card).join('');
      if (cat === 'gd') {
        var ring = APP.ring ? gd.filter(function (t) { return t.id === APP.ring; })[0] : null;
        return ring ? '<div style="margin-top:12px">' + back(['cat', 'gd'], 'Back to ' + (GD.title || 'When Life Changes')) + '</div><div class="ggl-eb" style="margin-top:6px">' + esc(GD.title || 'When Life Changes') + '</div>' + H2(ring.title) + gcard(ring)
          : '<div class="ggl-eb" style="margin-top:18px">How to Show Up</div>' + H2(GD.title || 'When Life Changes') + (GD.intro ? '<p class="ggl-muted">' + esc(GD.intro) + '</p>' : '')
            + '<div class="ggl-cats">' + gd.map(function (t) { var w = watched([t]); return '<button class="ggl-card ggl-cat" data-l="ring" data-v="' + esc(t.id) + '"><h3>' + esc(t.title) + '</h3><p class="ggl-cat-n">' + t.lessons.length + ' videos' + (w ? ', ' + w + ' watched' : '') + '<span class="ggl-cat-go">' + IC.play + '</span></p></button>'; }).join('') + '</div>';
      }
      return '<h2 class="ggl-sr">Videos</h2>' + voiceCard()
        + (cats.length ? '<div class="ggl-cats">' + cats.map(catCard).join('') + '</div>' : '<div class="ggl-card"><p>New lessons are on the way. Check back soon.</p></div>')
        + '<div class="ggl-card"><h3>Share ' + esc(meta.name) + '</h3><p class="ggl-muted">Print a one-page flyer for a bulletin board at school, church, or work. Its QR code opens ' + esc(meta.name) + '.</p><div class="ggl-row"><button class="ggl-btn" data-l="flyer">' + IC.print + 'Print the ' + esc(meta.name === 'The Grove' ? 'Grove' : meta.name) + ' Flyer</button></div></div>'
        + '<p class="ggl-muted" style="font-size:14px;margin-top:16px">Lessons are optional. Your progress stays locked in your profile and goes along in your Grow With Grounded backup.</p>';
    };
    // Search results: every word typed appears in the title, the blurb, or the track's name. The listed tracks only, so
    // a low-key track (Living Sober) is found once it is chosen, like the list.
    var results = function (qq) {
      var ws = qq.toLowerCase().split(/\s+/).filter(Boolean), out = [], hit = function (t) { t = t.toLowerCase(); return ws.every(function (w) { return t.indexOf(w) >= 0; }); };
      tracksFor(app).filter(function (t) { return !t.unlisted; }).forEach(function (t) {
        var gv = t.kind === 'guide', where = gv ? (GD.title || 'When Life Changes') + ', ' + t.title : t.kind === 'support' ? (S.title || 'Support for Right Now') + ', ' + t.title : t.title;
        t.lessons.forEach(function (l) { if (hit([l.title, l.guideTitle, l.blurb, l.sideName, t.title, where].join(' '))) out.push({ l: l, t: t, gv: gv, where: where }); });
        (t.pages || []).map(function (id) { return pageOf(app, id); }).filter(Boolean).forEach(function (p) { if (hit([p.title, p.blurb, t.title].join(' '))) out.push({ p: p, where: t.title }); });
      });
      var n = out.length;
      var body = n ? '<div class="ggl-card ggl-res"><h3>' + n + (n === 1 ? ' match' : ' matches') + '</h3><div class="ln-list">' + out.map(function (x) {
        if (x.p) return '<button class="ln-item" data-l="page" data-v="' + esc(x.p.id) + '"><span class="ln-n">' + IC.page + '</span><span class="ln-t"><b>' + esc(x.p.title) + '</b><span class="ggl-res-k">' + esc(x.where) + ', A Page to Read</span><small>About ' + esc(String(x.p.mins || 3)) + ' minutes to read.</small></span>' + IC.page + '</button>';
        var l = x.l, sp = x.t.kind === 'support', d = !!D.done[l.id] && !sp;
        return '<button class="ln-item' + (d ? ' done' : '') + '" data-l="open" data-v="' + esc(l.id) + '"><span class="ln-n">' + (d ? IC.check : IC.play) + '</span><span class="ln-t"><b>' + esc(x.gv ? (l.guideTitle || l.title) : l.title) + '</b><span class="ggl-res-k">' + esc(x.where) + (x.gv && l.sideName ? ', ' + esc(l.sideName) : '') + '</span><small>' + (l.blurb && !x.gv ? esc(l.blurb) + ' ' : '') + 'About ' + esc(String(l.mins || 2)) + ' minutes' + (d ? '. Watched.' : '') + '</small></span>' + IC.play + '</button>';
      }).join('') + '</div></div>'
        : '<div class="ggl-card ggl-res"><p style="margin:0">Try another word for \u201c' + esc(qq) + '\u201d, or tap a category above to browse.</p></div>';
      return { n: n, html: body };
    };
    var paint = function () {
      var qq = String(APP.q || '').trim(), box = $('#ggl-body', el), live = $('#ggl-qn', el); if (!box) return;
      if (qq) { var r = results(qq); box.innerHTML = r.html; if (live) live.textContent = r.n + (r.n === 1 ? ' match' : ' matches'); }
      else { box.innerHTML = catHtml(); if (live) live.textContent = ''; }
    };
    APP.paint = paint;
    el.innerHTML = head + top + '<div id="ggl-body"></div>';
    paint();
    APP.root.scrollTop = 0; var h = $('h1', el); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }
  // The tree's own When Life Changes view, when it has one in the page (GWG BLD 790). A tree can name its own opener as
  // window.GG_LC_OPEN[app]() (it opens the All cards); otherwise Learn uses the tree's own tab opener. Null keeps the videos in Learn.
  // The browser puts the page back where it was when Learn opened, so Learn then brings the guides into view itself.
  function lcDoor(app) {
    var W = window, own = (W.GG_LC_OPEN || {})[app], fn = null, at = null;
    if (typeof own === 'function') fn = function () { own(); };
    else if ((app === 'maple' || app === 'aspen') && typeof W.go === 'function' && document.getElementById('view-life')) { fn = function () { W.go('life'); }; at = '#view-life'; }
    else if (/^(pine|birch|oak|sequoia)$/.test(app) && typeof W.lcOpen === 'function' && document.getElementById('client-life')) { fn = function () { W.lcOpen('client', null); }; at = '#client-life'; }
    else if (app === 'willow' && W.W && typeof W.W.go === 'function' && document.getElementById('w-view')) { fn = function () { try { if (W.W.S && W.W.S.guide) W.W.S.guide.open = null; } catch (e) {} W.W.go('guides'); }; at = '#w-view'; }
    else if (app === 'grove' && document.querySelector('#tabs [data-tab="life"]')) { fn = function () { var t = document.querySelector('#tabs [data-tab="life"]'); if (t) t.click(); else location.hash = '#life'; }; at = '#app'; }
    if (!fn) return null;
    return function () {
      fn();
      if (at) setTimeout(function () {
        var v = document.querySelector(at); if (!v) return;
        try {
          var to = function (y) { window.scrollTo({ top: Math.max(0, y), behavior: 'instant' }); }, y = v.getBoundingClientRect().top + window.scrollY;
          to(y);
          // A sticky bar across the top (a tree's tab bar) keeps the heading in view below it.
          for (var n = document.elementFromPoint(innerWidth / 2, 2); n && n !== document.body; n = n.parentElement) {
            var ps = getComputedStyle(n).position; if (ps === 'fixed' || ps === 'sticky') { var bt = n.getBoundingClientRect().bottom; if (bt > 0 && bt < innerHeight / 2) to(y - bt - 8); break; }
          }
        } catch (e) {}
      }, 140);
    };
  }
  function lesson(id, fromPop) {
    var app = APP.app, f = find(app, id); if (!f) return list(fromPop);
    if (!fromPop) { if (APP.view === 'list' && APP.depth === 1) hPush(2, id); else hSet(id); }
    APP.view = 'lesson'; APP.gv = f.t.kind === 'guide';
    var D = load(app), el = $('#ggl-in', APP.root), meta = APPS[app];
    var sup = f.t.kind === 'support', gv = f.t.kind === 'guide', pair = gv && f.l.pairId ? (find(app, f.l.pairId) || {}).l : null;
    var solo = soloDirect(), sb = APP.solo ? (solo ? APP.back : 'Back to ' + (APP.soloTitle || 'Learn')) : null;
    el.innerHTML = '<button class="ggl-link" data-l="' + ((gv && APP.fromGuide) || solo ? 'close' : 'home') + '">&larr; ' + (sb ? esc(sb) : gv ? (APP.fromGuide ? 'Back to the Guide' : 'Back to Learn') : sup ? 'Back to Learn' : 'All lessons') + '</button><div class="ggl-eb" style="margin-top:6px">' + (gv ? esc(((window.GG_LEARN_GUIDES || {})[app] || {}).title || 'When Life Changes') + ', ' + esc(f.l.sideName || '') : esc(f.t.title) + (sup ? '' : ', Lesson ' + esc(String(f.l.n || '')))) + '</div><h1>' + esc(gv ? (f.l.guideTitle || f.l.title) : f.l.title) + '</h1>' + (gv ? '' : forTag(f.l, 'ggl-for')) + '<div id="ggl-host"></div>';
    APP.root.scrollTop = 0;
    player($('#ggl-host', el), {
      app: app, lesson: f.l, track: f.t, tracks: f.t.unlisted ? [f.t] : tracksFor(app).filter(function (t) { return !t.unlisted && (t.kind === 'support') === sup && (t.kind === 'guide') === gv; }), done: D.done, at: D.at[f.l.id] || 0, accent: meta.btn,
      pair: pair, fromGuide: gv && APP.fromGuide, backLabel: sb,
      guide: function (gid) { closeThen(function () { var go = (window.GG_GUIDE_OPEN || {})[app]; if (typeof go === 'function') go(gid); else location.hash = '#guide=' + encodeURIComponent(gid); }); },
      onAt: function (i) { var d = load(app); d.at[f.l.id] = i; keep(app, d); },
      onDone: function (lid) { var d = load(app); if (!d.done[lid]) { d.done[lid] = today(); keep(app, d); } D.done[lid] = d.done[lid]; },
      open: function (nid) { lesson(nid); },
      home: function () { if ((gv && APP && APP.fromGuide) || soloDirect()) close(); else goList(); },
      cert: function (t) { cert(app, t); }
    });
  }
  function cert(app, t) {
    var D = load(app), when = t.lessons.map(function (l) { return D.done[l.id]; }).filter(Boolean).sort().pop() || today();
    var name = prompt('Name to print on the certificate:', ''); if (name === null) return; name = name.trim(); if (!name) return;
    needPrint().then(function () { if (window.GGPrint) GGPrint.certificate({ tree: app, name: name, title: t.certTitle || (APPS[app].name + ': ' + t.title), body: t.certLine || ('For finishing every lesson in the ' + t.title + ' series.'), date: when, kind: 'series' }); });
  }
  function hasPages(app) { return ((window.GG_LEARN || {})[app] || { tracks: [] }).tracks.some(function (t) { return t && t.pages && t.pages.length; }); }
  // A written page inside Learn (GWG BLD 787): the page, its Sources line, Print, and Back.
  function showPage(id, fromPop) {
    if (!APP) return;
    var app = APP.app, p = pageOf(app, id); if (!p) return list(fromPop);
    if (CUR) CUR.stop();
    if (!fromPop) { if (APP.view === 'list' && APP.depth === 1) hPush(2, 'page:' + id); else hSet('page:' + id); }
    APP.view = 'page';
    var tr = ((window.GG_LEARN || {})[app] || { tracks: [] }).tracks.filter(function (t) { return (t.pages || []).indexOf(id) >= 0; })[0];
    var el = $('#ggl-in', APP.root);
    el.innerHTML = '<button class="ggl-link" data-l="home">&larr; ' + (tr ? 'Back to ' + esc(tr.title) : 'Back to Learn') + '</button>'
      + '<article class="ggl-page"><div class="ggl-eb" style="margin-top:6px">' + (tr ? esc(tr.title) + ', ' : '') + 'A Page to Read</div><h1>' + esc(p.title) + '</h1>'
      + '<p class="ggl-muted" style="margin:0">About ' + esc(String(p.mins || 3)) + ' minutes to read.</p>'
      + (p.print !== false ? '<div class="ggl-row"><button class="ggl-btn" data-l="pprint" data-v="' + esc(p.id) + '">' + IC.print + 'Print This Page</button></div>' : '')
      + '<div class="ggl-pg">' + pageBody(p) + '</div><div class="ggl-pg-src"></div></article>'
      + '<div class="ggl-row"><button class="ggl-btn" data-l="home">' + (tr ? 'Back to ' + esc(tr.title) : 'Back to Learn') + '</button></div>';
    APP.root.scrollTop = 0; var h = $('h1', el); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
    needSources();
    (function src(n) { var box = $('.ggl-pg-src', el); if (!box || !box.isConnected) return; if (window.GGSources) { box.innerHTML = GGSources.line(p.sources || []); return; } if (n < 40) setTimeout(function () { src(n + 1); }, 100); })(0);
  }
  // GGLearn.page(app, id): open a written page in the app's Learn.
  function page(app, id) { open(app, null, { page: id }); }
  // After a tab is tapped, focus stays on that tab (the list redraws under it).
  function chipFocus(b) {
    if (!APP || !b || !b.classList || !b.classList.contains('ggl-chip')) return;
    var v = b.getAttribute('data-v'), n = APP.root.querySelector('.ggl-chip[data-l="' + b.getAttribute('data-l') + '"]' + (v ? '[data-v="' + v + '"]' : ':not([data-v])'));
    if (n) try { n.focus({ preventScroll: true }); } catch (e) {}
  }
  // Typing in the search bar redraws the results only, so the cursor stays put. Health and Ability videos load on the first word.
  function appInput(e) {
    var t = e.target; if (!APP || !t || t.id !== 'ggl-q') return;
    APP.q = t.value; if (APP.paint) APP.paint();
    if (t.value && !APP.lifeAsked) { APP.lifeAsked = true; var at = APP.app; needLife(at).then(function () { if (APP && APP.app === at && APP.view === 'list' && APP.q && APP.paint) APP.paint(); }); }
  }
  function appClick(e) {
    var b = e.target.closest('[data-l]'); if (!b || !APP) return;
    var a = b.getAttribute('data-l'), v = b.getAttribute('data-v');
    if (a === 'close') close();
    else if (a === 'home') goList();
    else if (a === 'cats') { APP.cat = null; APP.ring = null; APP.q = ''; list(); chipFocus(b); }
    else if (a === 'cat') { APP.cat = v; APP.ring = null; APP.q = ''; if (v === 'sup') { var at = APP.app; needLife(at).then(function () { if (APP && APP.app === at && APP.cat === 'sup') { list(); chipFocus(b); } }); } else { list(); chipFocus(b); } }
    else if (a === 'door') { var dr = lcDoor(APP.app); if (dr) closeThen(dr); else { APP.cat = 'gd'; APP.ring = null; APP.q = ''; list(); } }
    else if (a === 'ring') { APP.cat = 'gd'; APP.ring = v; list(); }
    else if (a === 'open') lesson(v);
    else if (a === 'page') showPage(v);
    else if (a === 'pprint') { var pp = pageOf(APP.app, v); if (pp) printPage(APP.app, pp); }
    else if (a === 'cert') { var t = tracksFor(APP.app).filter(function (x) { return x.id === v; })[0]; if (t) cert(APP.app, t); }
    else if (a === 'flyer') { var app = APP.app; needPrint().then(function () { if (window.GGPrint) GGPrint.flyer(app); }); }
  }

  // Links (GWG BLD 787): #learn=<lesson id> or #page=<page id> on a tree app's page (/oak/, /maple/, ...) opens that video or
  // page in the app's Learn. The video waits on its Play button, so sound starts only after a tap (like #watch). The hash
  // comes off the address first, so Back and closing Learn land on the app itself.
  function fromLink() {
    var m = /^#(learn|page)=([A-Za-z0-9_-]+)$/.exec(location.hash || ''); if (!m) return;
    var app = String(location.pathname.replace(/^\/field-guide\/vault\//, '/').split('/')[1] || ''); if (!APPS[app]) return; // BLD 1198: Willow lives in the Field Guide's vault
    try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) {}
    if (m[1] === 'learn') open(app, m[2]); else open(app, null, { page: m[2] });
  }
  window.addEventListener('hashchange', fromLink);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fromLink); else setTimeout(fromLink, 0);

  window.GGLearn = { music: MUSIC, musicState: function () { return { playing: !!BG.el && !BG.el.paused, src: BG.src, vol: Math.round((BG.gain ? BG.gain.gain.value : (BG.el ? BG.el.volume : 0)) * 100) / 100 }; }, guideTracks: guideTracks, watched: watched, marks: function (app) { return load(app); }, needLife: needLife, voiceCard: voiceCard, beatsOf: beatsOf, rec: REC, recVoice: recVoice, clipName: clipName, sealedName: sealedName, sealedClip: sealedClip, sealedOk: sealedOk, silent: silent, clipUrl: clipUrl, scene: scene, player: player, open: open, page: page, close: close, ending: ending, certable: certable, trackDone: trackDone, css: css, apps: APPS, version: V };
})();
