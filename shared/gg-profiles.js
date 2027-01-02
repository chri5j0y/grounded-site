/* =====================================================================
   GROUNDED PROFILES
   One private profile per person, shared by every page on
   growwithgrounded.com. Everything stays locked in this browser, and,
   once Accounts are live (BLD 938, below), a profile brought to a
   Grounded Account also syncs, still locked, to the person's devices.

   How it is locked
   - Each profile's saved data (its "vault") is encrypted with its own
     random key. That key is locked with the person's passcode
     (PBKDF2, 250,000 rounds, then AES-GCM). We never see either.
   - Kids and Middle school: the key is also kept inside the vault of
     each grown-up who agreed for them, so a grown-up can open it with
     the grown-up's own passcode.
   - High school: only the teen's passcode opens it. A grown-up can
     clear it (erased, never read) if the teen forgets.
   - Name, picture, age, and a small "shared" record (progress, never
     answers) are not encrypted, so a family
     view can show them.

   For tools
     GGP.ready                     promise, resolves once a saved unlock is resumed
     GGP.active()                  the unlocked profile, or null
     GGP.openIds()                 ids you can read now (the active one, plus
                                   kids a grown-up can open)
     GGP.data(id, 'grove')         that tool's saved object (edit it, then save)
     GGP.save(id)                  lock and store it again
     GGP.shared(id) / setShared(id, obj)
     GGP.require({ reason, age })  promise: true once someone is unlocked
     GGP.on(fn)                    fn(type) on 'ready', 'change', 'data'
     GGP.lock(), GGP.openDialog(), GGP.createDialog(), GGP.manage(id)

   Willow helpers (Willow Build Session 2)
   - A grown-up can be a helper for another grown-up in Willow. The
     person's key is kept inside the helper's vault, the same way a kid's
     key is kept for a grown-up, so the helper opens it with their own
     passcode. The person's record lists its helpers; a helper who is
     removed loses the key the next time they unlock.
   - A helper never switches into being the person. Willow shows the
     helper only what the person chose to share.
     GGP.helpers(id)                  helper ids for a person
     GGP.helping()                    people the active helper can open
     GGP.addHelper(id, helperId, pass)  pass: the helper's own passcode
                                      (not needed when the helper is the
                                      one unlocked)
     GGP.removeHelper(id, helperId)
     GGP.createDialog({ forOther: true, keepMe: true })
                                      set up a profile for someone you
                                      love; you stay unlocked as their helper

   Sequoia, the tree for older adults (GWG BLD 733)
   - A grown-up's profile keeps the age "adult". Anyone who says they are
     55 or older may choose their tree: Oak, or Sequoia (built for 60 and
     up; Chris, November 5, 2026, BLD 929: 55 or older may still choose it). The choice sits beside the name and picture (p.tree), changeable
     any time in Manage my profile, and sets where "My tree" goes.
   - Helpers work in Sequoia the Willow way, only when the person turns on
     Add a Helper in their own Sequoia settings.
     GGP.tree(id)                    'sequoia', 'birch', or 'oak' for a grown-up
     GGP.setTree(id, tree)           'sequoia', 'birch', or 'oak'

   Birch, the tree for young adults (GWG BLD 742)
   - The same pattern as Sequoia: the age stays "adult" and p.tree is
     'birch'. Anyone who says they are 25 or younger may choose Birch
     (built for ages 18 to 25) or Oak (built for 26 to 59, BLD 929), and switch any
     time. Saying yes opens the tree pick with Birch chosen.
   - Helpers work in Birch the Sequoia way, only when the person turns on
     Add a Helper in their own Birch settings (birch.helpersOn).

   Health and Ability (GWG BLD 756, shared/gg-life.js)
   - The choice is kept inside the vault, at the top beside email
     (vault.life), shared by every tree; never in the open list or shared.
     Manage my profile has a Health and Ability row (Maple and Aspen: Their
     Health and Ability, set by a grown-up with the child). A new profile made
     with carry (Start My Birch, Start My Oak; Start My Aspen and Start My
     Pine, GWG BLD 758, with opt.lifeFrom) asks "Bring your Health and
     Ability choices?" and copies it only on a yes. Move My Tree keeps it,
     since it is the same profile. Clear My Choices erases it.
   - Learn watched marks are kept in the vault too (vault.learn, gg-learn.js).

   Pine, the tree for high schoolers (GWG BLD 739)
   - A High school profile (age "pine") tends its tree in Pine. The
     privacy model above stays the same: only the teen's passcode opens
     answers and journal, and a grown-up sees only the shared record.

   Root Words (GWG BLD 780, shared/gg-rootwords.js, loaded when needed)
   - Adults and High school: the profile's own key is also locked with 12
     Root Words (PBKDF2, 250,000 rounds, then AES-GCM, the same as the
     passcode), kept beside the passcode lock as p.rw {salt, iv, ct}.
     Either one opens the vault. The words are shown once when the profile
     is made, and kept only inside the locked vault (vault.rootWords), so
     Manage My Profile can show them again after the passcode.
   - Forgot your passcode: Use My Root Words opens the vault and sets a new
     passcode. The data, the key, and the Root Words stay the same; the old
     passcode stops working. Kids and Middle school keep the grown-up way.
   - A profile made before Root Words has only the passcode lock and opens
     as always; Manage My Profile offers Make My Root Words.
   - Gentle reminders, once each, after a first check-in and after a month
     of tending (vault.keepSafe): Save a Backup and See My Root Words.
     GGP.rootWords(id)               see (or make) the Root Words, after the passcode
     GGP.rootState(id)               'has', 'none', or '' (not for this profile)

   One Password and Face ID (GWG BLD 1047)
   - A grown-up's own profile in The Grounded Way lives in a Grounded Account (Willow, The Grove, Heartwood, and
     Grounded Live need no account; neither do kids and teens, who ride with a grown-up). Its code is 'acct': the profile's
     own key is locked with the account password (p.salt, p.wrap, the same PBKDF2 and AES-GCM), and again with a key made
     from the account key (p.acct {a, iv, ct}: HKDF "gg-acct-v1 profile|<id>"), so the account's Root Words, a new password,
     and signing in on a new device all open it, and there is one password and one set of Root Words. The account key is
     only in memory for a moment (GGAccount.onKeys); nothing here can open p.acct without the password or the Root Words.
   - A profile made before keeps its passcode, and moves over on its next unlock while signed in, once the account
     password is typed too (One Password). Until then it opens as always.
   - Face ID or fingerprint, where the browser offers a passkey with the PRF extension: the passkey's secret, made by the
     phone and released only after Face ID, locks the profile's key on this device (localStorage gg-passkeys, a locked box
     only). Nothing goes to our server. The password always still works.
     GGP.account.need(opt)         true when making this profile asks for a Grounded Account
     GGP.passkey.can()             Promise of true where Face ID unlock works in this browser

   The Family Planner key (GWG BLD 950, shared/gg-planner.js)
   - A family's planner is locked with its own key, kept inside each family
     member's vault (vault.planner). GGP.giveTo(id, pass, 'planner', rec)
     places that one record in another profile on this device: a child a
     grown-up opens already, or a teen or another grown-up who types their own
     passcode right there. It writes only that record and reads nothing back.

   Household on One Device (GWG BLD 980, shared/gg-house.js, loaded when needed)
   - Profiles on one device can form a household that shares the Family Kitchen, Grounded Money, and the Family
     Planner. Either side adds, and the other says yes: a grown-up adds a profile (it sees Join This Household? the
     next time it opens), or a new profile asks during setup (a household grown-up says yes).
   - Each profile gets a key pair the first time it opens here: the public half in the open list (p.pub), the
     private half inside the locked vault (vault.hkey). A household key is passed to a new member locked to that
     public half, so no passcode is ever shared and no profile's private data is ever read by another.
   - The household's shared things live in one box (gg-house:<id>) locked with the household key, which each member
     keeps inside their own vault (vault.house). Check-ins, journal, and growth plan never enter it.
     GGP.house.load()                 promise of GGHouse (shared/gg-house.js)
     GGP.house.from(id, pass)         a household grown-up types their passcode here: their vault.house only
     GGP.house.made(id)               what a new profile's setup knows (who made it, the grown-up's vault.house)
     GGP.onSave(fn)                   fn(ids) after a profile open here saves
   ===================================================================== */
(function () {
  if (window.GGP) return;

  var TERMS_V = '2026-11-27', PRIVACY_V = '2026-11-27';   // BLD 938: both move to the launch date when Accounts go live (GO-LIVE.md)
  /* BLD 938 Accounts and Sync: the one site setting. Accounts stay hidden, and their files never load, until this is true.
     Turn it on only after the server is live (grounded-workshop patches/bld938/GO-LIVE.md). Tests turn it on for a page with
     window.GG_ACCOUNTS_LIVE = true before this file runs. */
  var ACCOUNTS_LIVE = true;
  var LIST = 'gg-profiles-v1', BOX = 'gg-p:', PING_LOCK = 'gg-lock-ping', PING_OPEN = 'gg-open-ping';
  var HOME = /(^|\.)growwithgrounded\.com$|^localhost$|^127\.0\.0\.1$/.test(location.hostname) ? '' : 'https://growwithgrounded.com';
  var AGES = [
    { id: 'adult', name: 'Adult', who: 'Grown-ups', tool: 'Oak', href: '/home/' },
    { id: 'pine', name: 'High school', who: 'Ages 14 to 17', tool: 'Pine', href: '/home/' },   // Pine, built for ages 14 to 17 (GWG BLD 739)
    { id: 'aspen', name: 'Middle school', who: 'Ages 11 to 13', tool: 'Aspen', href: '/home/' },
    { id: 'maple', name: 'Kids', who: 'Ages 5 to 10', tool: 'Maple', href: '/home/' }
  ];
  var AGE = {}; AGES.forEach(function (a) { AGE[a.id] = a; });
  // A grown-up's own tree (Sequoia, GWG BLD 733). The age stays "adult" either way.
  // Birch (GWG BLD 742) joins the same way: p.tree 'birch', the age still "adult".
  var TREE = { oak: { id: 'oak', tool: 'Oak', href: '/home/', who: 'Built for adults, ages 26 to 59' }, birch: { id: 'birch', tool: 'Birch', href: '/home/', who: 'Built for young adults, ages 18 to 25' }, sequoia: { id: 'sequoia', tool: 'Sequoia', href: '/home/', who: 'Built for older adults, ages 60 and up' } };
  // Which trees each age question offers: 25 or younger (Birch first), 55 or older.
  var BAND = { young: ['birch', 'oak'], older: ['oak', 'sequoia'] };
  function treeOf(p) { return p && p.age === 'adult' && (p.tree === 'sequoia' || p.tree === 'birch') ? p.tree : 'oak'; }
  function toolOf(p) { var a = AGE[(p && p.age)] || AGE.adult, t = treeOf(p); if (p && p.age === 'adult' && t !== 'oak') return { id: a.id, name: a.name, who: a.who, tool: TREE[t].tool, href: TREE[t].href }; return a; }
  var PICS = ['fox', 'owl', 'bunny', 'turtle', 'bee', 'frog', 'ladybug', 'sunflower', 'butterfly'];
  var isMinor = function (age) { return age && age !== 'adult'; };
  var grownOpens = function (age) { return age === 'maple' || age === 'aspen'; };

  /* ---------- small helpers ---------- */
  var enc = new TextEncoder(), dec = new TextDecoder();
  function b64(u8) { var s = ''; for (var i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return btoa(s); }
  function unb64(s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function todayStr() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function slug(s) { return String(s || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''); }

  function readList() { try { var j = JSON.parse(localStorage.getItem(LIST)); return (j && j.list) || []; } catch (e) { return []; } }
  function writeList(l) { localStorage.setItem(LIST, JSON.stringify({ v: 1, list: l })); }
  function getP(id) { return readList().filter(function (p) { return p.id === id; })[0] || null; }
  function putP(p) { var l = readList(), i = -1; l.forEach(function (x, j) { if (x.id === p.id) i = j; }); if (i >= 0) l[i] = p; else l.push(p); writeList(l); acctList(p.id); }
  function dropP(id) { var was = acctCarried(id); writeList(readList().filter(function (p) { return p.id !== id; })); localStorage.removeItem(BOX + id); acctDropped(id, was); }

  /* ---------- crypto ---------- */
  var subtle = window.crypto && crypto.subtle;
  function passKey(pass, salt) {
    return subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']).then(function (base) {
      return subtle.deriveKey({ name: 'PBKDF2', salt: salt, iterations: 250000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    });
  }
  function rawKey(raw) { return subtle.importKey('raw', raw, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']); }
  function seal(key, bytes) {
    var iv = crypto.getRandomValues(new Uint8Array(12));
    return subtle.encrypt({ name: 'AES-GCM', iv: iv }, key, bytes).then(function (ct) { return { iv: b64(iv), ct: b64(new Uint8Array(ct)) }; });
  }
  function unseal(key, box) { return subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, key, unb64(box.ct)).then(function (pt) { return new Uint8Array(pt); }); }
  // BLD 1047: a grown-up's own profile opens with the account password (code 'acct')
  function isAcct(p) { return !!(p && p.code === 'acct'); }
  function codeName(p) { return isAcct(p) ? 'password' : p && p.code === 'pics' ? 'picture code' : 'passcode'; }
  function normPw(p, pass) { return isAcct(p) ? String(pass == null ? '' : pass).normalize('NFKC') : pass; }
  // The words for a grown-up's code field, for one grown-up or a list to choose from
  function gpName(list) { list = [].concat(list || []).filter(Boolean); var a = list.filter(isAcct).length; return !a ? 'passcode' : a === list.length ? 'password' : 'password or passcode'; }
  // passcode opens the profile's own key
  function rawFromPass(p, pass) {
    return passKey(normPw(p, pass), unb64(p.salt)).then(function (k) { return unseal(k, p.wrap); }).catch(function () { throw new Error(p.code === 'pics' ? 'Those pictures did not match. Try again.' : isAcct(p) ? 'That password did not work. Try again.' : 'That passcode did not work. Try again.'); });
  }
  /* BLD 1047: the account key's lock on a profile. base is the account key as an HKDF key (never readable), made for a
     moment while the account key is in memory. */
  function acctBase(ak) { return subtle.importKey('raw', ak, 'HKDF', false, ['deriveKey']); }
  function acctKeyFor(base, pid) { return subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(0), info: enc.encode('gg-acct-v1 profile|' + pid) }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); }
  function acctSeal(p, base, accountId, raw) { return acctKeyFor(base, p.id).then(function (k) { return seal(k, raw); }).then(function (w) { p.acct = { a: accountId, iv: w.iv, ct: w.ct }; return p; }); }
  function acctRaw(p, base) { if (!p || !p.acct || !p.acct.iv) return Promise.reject(new Error('none')); return acctKeyFor(base, p.id).then(function (k) { return unseal(k, p.acct); }); }
  function wrapRaw(pass, raw) {
    var salt = crypto.getRandomValues(new Uint8Array(16));
    return passKey(pass, salt).then(function (k) { return seal(k, raw); }).then(function (w) { return { salt: b64(salt), wrap: w }; });
  }
  function readVault(id, raw) {
    var box = null; try { box = JSON.parse(localStorage.getItem(BOX + id)); } catch (e) {}
    if (!box) return Promise.resolve(blankVault());
    return rawKey(raw).then(function (k) { return unseal(k, box); }).then(function (b) { return renameParts(Object.assign(blankVault(), JSON.parse(dec.decode(b)))); });
  }
  // The six parts rename (Rebrand Session 4): each tree app's record moves to the new part names.
  // gg-app.js holds the rule (GGParts). The Grove's record is never touched, since its strands are not parts.
  function renameParts(v) {
    var P = window.GGParts; if (P && typeof P.fix === 'function' && v && typeof v === 'object') ['maple', 'aspen', 'oak'].forEach(function (t) { if (v[t] && typeof v[t] === 'object') P.fix(v[t]); });
    // BLD 885: renamed practices carry forward in saved plans and day marks (shared/gg-practice-alias.js).
    if (window.GGPracticeAlias && v && typeof v === 'object') { try { window.GGPracticeAlias.fixVault(v); } catch (e) {} }
    return v;
  }
  function writeVault(id, raw, data) {
    return rawKey(raw).then(function (k) { return seal(k, enc.encode(JSON.stringify(data))); }).then(function (box) { localStorage.setItem(BOX + id, JSON.stringify(box)); acctSaved(id); });
  }
  function blankVault() { return { v: 1, keys: {}, email: '', stories: { saved: {}, read: {} } }; }

  /* ---------- Root Words (GWG BLD 780) ---------- */
  var ROOT_SRC = '/shared/gg-rootwords.js?v=c259', rootP = null;
  function needRoot() {
    if (window.GGRoot) return Promise.resolve(window.GGRoot);
    if (!rootP) rootP = new Promise(function (ok, no) {
      var s = document.createElement('script'); s.src = HOME + ROOT_SRC;
      s.onload = function () { if (window.GGRoot) ok(window.GGRoot); else { rootP = null; no(new Error('Root Words could not load. Check the connection and try again.')); } };
      s.onerror = function () { rootP = null; s.remove(); no(new Error('Root Words could not load. Check the connection and try again.')); };
      document.head.appendChild(s);
    });
    return rootP;
  }
  // Adults and High school have Root Words; Kids and Middle school keep the grown-up way.
  // BLD 1047: a profile that opens with the account password keeps the account's Root Words instead (one set).
  function rootOk(p) { return !!(p && (p.age === 'adult' || p.age === 'pine') && p.code !== 'pics' && p.code !== 'acct'); }
  // New words lock the profile's key: p.rw beside the passcode lock, and the words inside the vault.
  function rootMake(p, raw, vault) {
    return needRoot().then(function (R) {
      var words = R.make();
      return R.wrap(raw, words).then(function (w) { p.rw = w; vault.rootWords = words.join(' '); return words; });
    });
  }
  function rootShow(id, words, again) {
    var p = getP(id), self = cur && cur.id === id;
    return needRoot().then(function (R) {
      return R.show({ words: words, who: p ? p.name : '', again: again, title: self || !p ? 'Your Root Words' : p.name + '\'s Root Words',
        lead: self || !p ? 'If you ever forget your passcode, these 12 words open your tree again, so you can choose a new passcode.' : 'If ' + p.name + ' ever forgets the passcode, these 12 words open their tree again. Give them to ' + p.name + ', or keep them safe together.' });
    });
  }

  /* ---------- Household on One Device (GWG BLD 980) ---------- */
  var HOUSE_SRC = '/shared/gg-house.js?v=c026', houseP = null, MADE = {}, saveHooks = [];
  function houseHere() { try { var j = JSON.parse(localStorage.getItem('gg-house-v1')); return !!(j && Array.isArray(j.list) && j.list.length); } catch (e) { return false; } }
  function needHouse() {
    if (window.GGHouse) return Promise.resolve(window.GGHouse);
    if (!houseP) houseP = new Promise(function (ok, no) {
      var s = document.createElement('script'); s.src = HOME + HOUSE_SRC;
      s.onload = function () { if (window.GGHouse) ok(window.GGHouse); else { houseP = null; no(new Error('Household could not load. Check the connection and try again.')); } };
      s.onerror = function () { houseP = null; s.remove(); no(new Error('Household could not load. Check the connection and try again.')); };
      document.head.appendChild(s);
    });
    return houseP;
  }
  // The profile's own key pair: the public half in the open list, the private half locked in its vault.
  function pubMake(id, raw, data) {
    var p = getP(id); if (!p || p.pub || !subtle || !raw || !data) return Promise.resolve(false);
    var A = { name: 'ECDH', namedCurve: 'P-256' };
    return subtle.generateKey(A, true, ['deriveBits']).then(function (kp) {
      return Promise.all([subtle.exportKey('jwk', kp.publicKey), subtle.exportKey('jwk', kp.privateKey)]);
    }).then(function (j) {
      var q = getP(id); if (!q || q.pub) return false;
      data.hkey = { x: j[1].x, y: j[1].y, d: j[1].d, at: todayStr() };
      return writeVault(id, raw, data).then(function () { var q2 = getP(id); if (!q2) return false; q2.pub = { x: j[0].x, y: j[0].y }; putP(q2); return true; });
    }).catch(function () { return false; });
  }
  // Every profile open here gets its key pair, one after another, soon after a switch settles.
  function pubsSoon() {
    setTimeout(function () {
      Object.keys(open).reduce(function (pr, id) { return pr.then(function () { var o = open[id], p = getP(id); return o && p && !p.pub ? pubMake(id, o.raw, o.data) : null; }); }, Promise.resolve()).then(function () {
        if (cur && houseHere()) needHouse().catch(function () {});
      });
    }, 900);
  }

  /* ---------- session (BLD 1042 Shared Device Privacy) ----------
     An unlock stays while the person uses it, across page loads and tabs, and locks after IDLE with no use on any
     Grounded page (a tap, a key, a scroll, or a voice or sound playing), or after its full length (8 hours) at the most.
     The last use time sits in localStorage (SEEN, a time only), so every tab and the next page load read the same one.
     Use is counted only while a profile is open in that tab, so a tap before a resume can never keep an old unlock. */
  var IDLE = 20 * 60000, SEEN = 'gg-profiles-seen', seenAt = 0;
  function seenRead() { var t = seenAt; try { var x = +localStorage.getItem(SEEN) || 0; if (x > t) t = x; } catch (e) {} return t; }
  function seen(force) {
    if (!cur) return; var n = Date.now(); if (!force && n - seenAt < 10000) return;
    seenAt = n; try { localStorage.setItem(SEEN, String(n)); } catch (e) {}
  }
  function idleOver() { return Date.now() - seenRead() > IDLE; }
  function idb() { return new Promise(function (res, rej) { var r = indexedDB.open('gg-session', 1); r.onupgradeneeded = function () { r.result.createObjectStore('s'); }; r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; }); }
  function sessPut(v) { return idb().then(function (db) { return new Promise(function (res) { var t = db.transaction('s', 'readwrite'); t.objectStore('s').put(v, 'cur'); t.oncomplete = res; t.onerror = res; }); }).catch(function () {}); }
  function sessGet() { return idb().then(function (db) { return new Promise(function (res) { var q = db.transaction('s', 'readonly').objectStore('s').get('cur'); q.onsuccess = function () { res(q.result || null); }; q.onerror = function () { res(null); }; }); }).catch(function () { return null; }); }
  function sessClear() { return idb().then(function (db) { return new Promise(function (res) { var t = db.transaction('s', 'readwrite'); t.objectStore('s').delete('cur'); t.oncomplete = res; t.onerror = res; }); }).catch(function () {}); }

  /* ---------- state ---------- */
  var cur = null;   // { id, until }
  var open = {};    // id -> { raw, data }
  var subs = [];
  function emit(type) { subs.slice().forEach(function (fn) { try { fn(type); } catch (e) { console.error(e); } }); paintAll(); }

  function openWithRaw(id, raw, until, silent) {
    var fresh = !localStorage.getItem(BOX + id);   // BLD 938: a profile brought down by an account, opening here for the first time
    return readVault(id, raw).then(function (data) {
      open = {}; open[id] = { raw: raw, data: data };
      cur = { id: id, until: until };
      if (!silent) seen(true);
      rmAskClear(id);   // BLD 1042: the profile's own key opened it, so a removal request for it ends here
      var p = getP(id), jobs = [];
      var dropped = false;
      if (p && p.age === 'adult') Object.keys(data.keys || {}).forEach(function (kid) {
        var kp = getP(kid);
        if (!kp) { delete data.keys[kid]; dropped = true; return; }
        // Willow: a grown-up's key stays only while this helper is still on their list
        if (kp.age === 'adult' && (kp.helpers || []).indexOf(id) < 0) { delete data.keys[kid]; dropped = true; return; }
        // BLD 1042: a teen's Pine opens only with the teen's own passcode, so a key kept from Maple or Aspen goes now
        if (kp.age !== 'adult' && !grownOpens(kp.age)) { delete data.keys[kid]; dropped = true; return; }
        var kr = unb64(data.keys[kid]);
        jobs.push(readVault(kid, kr).then(function (kd) { open[kid] = { raw: kr, data: kd }; }).catch(function () {}));
      });
      return Promise.all(jobs).then(function () {
        if (dropped) return writeVault(id, raw, data);
      }).then(function () {
        return acctOpened(id, fresh);
      }).then(function () {
        return sessPut({ id: id, raw: raw, until: until });
      }).then(function () {
        if (!silent) { try { localStorage.setItem(PING_OPEN, String(Date.now())); } catch (e) {} }
        emit('change');
        if (data.moveCarry) carryIn(id);
        pubsSoon();   // BLD 980
      });
    });
  }
  function lock(silent) {
    open = {}; cur = null; seenAt = 0;
    return sessClear().then(function () {
      if (!silent) { try { localStorage.setItem(PING_LOCK, String(Date.now())); } catch (e) {} }
      emit('change');
    });
  }
  function resume() {
    return sessGet().then(function (s) {
      if (!s || !(s.until > Date.now()) || !getP(s.id) || idleOver()) { if (s) return sessClear(); return; }
      return openWithRaw(s.id, s.raw, s.until, true).catch(function () { return sessClear(); });
    });
  }
  function idleCheck() { if (cur && (Date.now() > cur.until || idleOver())) lock(); }
  setInterval(idleCheck, 15000);
  // Coming back to a page checks first, before any tap can count as use.
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') idleCheck(); });
  window.addEventListener('pageshow', idleCheck); window.addEventListener('focus', idleCheck);
  ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll', 'input'].forEach(function (t) { window.addEventListener(t, function () { if (cur && !idleOver()) seen(); }, { capture: true, passive: true }); });
  // A video, a meditation, or a check-in voice that plays counts as use, so a long practice keeps its place.
  try {
    var mp = window.HTMLMediaElement && HTMLMediaElement.prototype, mplay = mp && mp.play;
    if (mplay && !mplay.ggSeen) { mp.play = function () { if (cur && !idleOver()) seen(); return mplay.apply(this, arguments); }; mp.play.ggSeen = true; }
    var sp = window.SpeechSynthesis && SpeechSynthesis.prototype, sspeak = sp && sp.speak;
    if (sspeak && !sspeak.ggSeen) { sp.speak = function () { if (cur && !idleOver()) seen(); return sspeak.apply(this, arguments); }; sp.speak.ggSeen = true; }
  } catch (e) {}
  window.addEventListener('storage', function (e) {
    if (e.key === PING_LOCK) { if (cur) lock(true); }
    else if (e.key === PING_OPEN) { resume(); }
    else if (e.key === LIST) { paintAll(); }
    else if (e.key && e.key.indexOf(BOX) === 0) {
      var id = e.key.slice(BOX.length);
      if (open[id]) readVault(id, open[id].raw).then(function (d) { open[id].data = d; emit('data'); }).catch(function () {});
    }
  });

  function save(id) {
    var ids = id ? [id] : Object.keys(open);
    if (cur && ids.indexOf(cur.id) > -1) keepSafeCheck();
    return Promise.all(ids.map(function (i) { return open[i] ? writeVault(i, open[i].raw, open[i].data) : null; })).then(function (r) {
      saveHooks.slice().forEach(function (fn) { try { fn(ids); } catch (e) {} });   // BLD 980
      return r;
    });
  }

  /* ---------- creating a profile ---------- */
  // o: { name, avatar, age, pass, code, hours, grownId, grownPass }
  function createProfile(o) {
    var raw = crypto.getRandomValues(new Uint8Array(32)), id = uid(), grown = null;
    var grownStep = Promise.resolve();
    // Willow: set up for someone you love, with the unlocked grown-up as their helper
    var helperOf = (!isMinor(o.age) && o.helperOf && cur && cur.id === o.helperOf && open[o.helperOf]) ? o.helperOf : null;
    // BLD 1073: a teen's or kid's own profile in their own Grounded Account: the parent approved it with the Household invite
    var ownMinor = !!(o.own && isMinor(o.age) && o.code === 'acct' && o.acct && o.acct.base);
    if (isMinor(o.age) && !ownMinor) {
      if (!o.grownId) return Promise.reject(new Error('A grown-up needs to agree first.'));
      grown = getP(o.grownId);
      if (open[o.grownId] && cur && cur.id === o.grownId) grownStep = Promise.resolve(open[o.grownId]);
      else grownStep = rawFromPass(grown, o.grownPass).then(function (gr) { return readVault(grown.id, gr).then(function (gd) { return { raw: gr, data: gd }; }); });
    }
    var acctOn = o.code === 'acct' && o.acct && o.acct.base && (o.age === 'adult' || ownMinor);
    return grownStep.then(function (g) {
      return wrapRaw(acctOn ? String(o.pass).normalize('NFKC') : o.pass, raw).then(function (w) {
        var p = {
          id: id, name: o.name, avatar: o.avatar || '', age: o.age, code: acctOn ? 'acct' : o.code === 'acct' ? 'text' : (o.code || 'text'),
          salt: w.salt, wrap: w.wrap, created: todayStr(),
          agreed: { date: todayStr(), terms: TERMS_V, privacy: PRIVACY_V, by: grown ? 'grownup' : ownMinor ? 'household' : 'self', grownup: grown ? grown.name : '' },
          grown: grown ? [grown.id] : [], shared: {}, helpers: helperOf ? [helperOf] : []
        };
        if (o.age === 'adult' && (o.tree === 'sequoia' || o.tree === 'birch')) p.tree = o.tree;
        var vault = blankVault();
        if (o.carry) Object.keys(o.carry).forEach(function (k) { vault[k] = o.carry[k]; });
        // Root Words (GWG BLD 780): made now for adults and teens. If they cannot load, the profile is
        // made as before, and Manage My Profile offers Make My Root Words later.
        return (acctOn ? acctSeal(p, o.acct.base, o.acct.a, raw) : rootOk(p) ? rootMake(p, raw, vault).catch(function () { return null; }) : Promise.resolve(null)).then(function () {
          putP(p);
          if (acctOn) acctCarry(id, true);   // BLD 1047: the account's own profile rides in the account from the start
          return writeVault(id, raw, vault);
        }).then(function () {
          // BLD 980: the key pair from the start, and what the household step may need (the grown-up's household key)
          MADE[id] = { by: cur ? cur.id : '', grownId: grown ? grown.id : '', helperOf: helperOf || '', gHouse: g && g.data && g.data.house ? JSON.parse(JSON.stringify(g.data.house)) : null };
          return pubMake(id, raw, vault);
        }).then(function () {
          if (g && grownOpens(o.age)) { g.data.keys = g.data.keys || {}; g.data.keys[id] = b64(raw); return writeVault(grown.id, g.raw, g.data); }
          if (helperOf) { var h = open[helperOf]; h.data.keys = h.data.keys || {}; h.data.keys[id] = b64(raw); return writeVault(helperOf, h.raw, h.data); }
        }).then(function () {
          if (helperOf) { open[id] = { raw: raw, data: vault }; emit('change'); return id; }
          var until = Date.now() + (o.hours || 8) * 3600000;
          // a grown-up who was already unlocked stays unlocked and can open the child
          if (grown && cur && cur.id === grown.id && grownOpens(o.age)) { open[id] = { raw: raw, data: vault }; emit('change'); return id; }
          return openWithRaw(id, raw, until).then(function () { return id; });
        });
      });
    });
  }

  /* ---------- Oak profiles made before Grounded profiles ---------- */
  function legacyOak() { try { return JSON.parse(localStorage.getItem('oak:profiles')) || []; } catch (e) { return []; } }
  function openLegacyOak(lp, pass) {
    return passKey(pass, unb64(lp.salt)).then(function (k) {
      var box = JSON.parse(localStorage.getItem('oak:p:' + lp.id) || 'null');
      if (!box) return { avatar: '', history: [] };
      return unseal(k, box).then(function (b) { var o = JSON.parse(dec.decode(b)); return window.GGParts ? window.GGParts.fix(o) : o; });
    }).catch(function () { throw new Error('That passcode did not work. Try again.'); });
  }
  function retireLegacyOak(lp) {
    localStorage.removeItem('oak:p:' + lp.id);
    var l = legacyOak().filter(function (x) { return x.id !== lp.id; });
    if (l.length) localStorage.setItem('oak:profiles', JSON.stringify(l)); else localStorage.removeItem('oak:profiles');
  }

  /* =====================================================================
     LOOK AND FEEL
     ===================================================================== */
  var CSS = '' +
    '.ggp-root{--ggp-bg:#FAF7F2;--ggp-card:#FFFFFF;--ggp-ink:#2C1810;--ggp-soft:#6B5A48;--ggp-line:#E6D9C2;--ggp-gold:#8B5E1A;--ggp-gold-soft:#F4EAD6;--ggp-on-gold:#FFFFFF;--ggp-warn:#9B3B2B;}' +
    '.ggp-root,.ggp-root *{box-sizing:border-box;}' +
    '.ggp-btn{flex:none;display:inline-flex;align-items:center;justify-content:center;width:42px;height:42px;border-radius:50%;border:1px solid rgba(128,112,90,.45);background:transparent;color:inherit;cursor:pointer;margin:0 2px 0 6px;padding:0;position:relative;overflow:visible;}' +
    '.ggp-btn:hover{background:rgba(160,120,60,.14);}' +
    '@media (max-width:600px){.ggp-btn{width:36px;height:36px;margin:0 2px;}.gg-theme{width:36px !important;height:36px !important;margin:0 2px !important;}.topbar-inner:has(.brand-sep) .brand-word,.topbar-in:has(.brand-sep) .brand-word{display:none !important;}}' +
    '@media (max-width:350px){.topbar-inner .brand-word{display:none !important;}}' +
    '@media (max-width:380px){.topbar-inner:has(.brand-sep),.topbar-in:has(.brand-sep){gap:4px !important;padding-left:8px !important;padding-right:8px !important;}.topbar .size-btn{min-width:38px !important;}.ggp-btn,.gg-theme{margin:0 1px !important;}}' +
    // BLD 1126 (Chris, December 2, 2026, on his iPad: no clear sign in): signed out, the header carries a Sign In pill
    '.ggp-signin{flex:none;display:inline-flex;align-items:center;justify-content:center;height:42px;padding:0 16px;border-radius:999px;border:1px solid rgba(128,112,90,.55);background:transparent;color:inherit;font-family:\'Barlow Condensed\',Barlow,system-ui,sans-serif;font-weight:700;font-size:15px;line-height:1;letter-spacing:1px;text-transform:uppercase;text-decoration:none;white-space:nowrap;cursor:pointer;margin:0 2px 0 6px;}' +
    '.ggp-signin[hidden],.ggp-btn[hidden]{display:none !important;}' +
    '.ggp-signin:hover,.ggp-signin:focus-visible{background:rgba(160,120,60,.14);}' +
    '@media (max-width:600px){.ggp-signin{height:36px;padding:0 12px;font-size:14px;letter-spacing:.6px;margin:0 2px;}}' +
    '@media (max-width:380px){.ggp-signin{padding:0 9px;font-size:13.5px;letter-spacing:.3px;margin:0 1px !important;}}' +
    // with both Sign In and the profiles button (a profile on this device, signed out), a narrow phone shows the tree mark alone
    '@media (max-width:440px){html.ggp-both .brand-name,html.ggp-both .brand-word,html.ggp-both .brand-sep{display:none !important;}}' +
    '.ggp-btn .gga,.ggp-btn img,.ggp-btn svg.gga-svg{border-radius:50%;}' +
    '.ggp-btn .ggp-dot{position:absolute;right:-1px;bottom:-1px;width:12px;height:12px;border-radius:50%;background:#4E8A4A;border:2px solid #FAF7F2;}' +
    '.ggp-pop{position:absolute;z-index:9998;width:min(340px,calc(100vw - 20px));background:var(--ggp-card);color:var(--ggp-ink);border:1px solid var(--ggp-line);border-radius:16px;box-shadow:0 18px 40px rgba(0,0,0,.18);padding:14px;font:15px/1.4 Barlow,system-ui,sans-serif;text-align:left;}' +
    '.ggp-pop[hidden]{display:none;}' +
    '.ggp-who{display:flex;gap:12px;align-items:center;padding:4px 4px 12px;border-bottom:1px solid var(--ggp-line);margin-bottom:8px;}' +
    '.ggp-who b{display:block;font-size:17px;font-weight:600;}' +
    '.ggp-who small,.ggp-small{display:block;color:var(--ggp-soft);font-size:13px;line-height:1.35;}' +
    '.ggp-item{display:flex;width:100%;align-items:center;gap:10px;padding:9px 10px;border-radius:10px;border:0;background:none;color:var(--ggp-ink) !important;font:15px Barlow,system-ui,sans-serif !important;text-align:left;cursor:pointer;text-decoration:none !important;text-transform:none !important;letter-spacing:0 !important;}' +
    '.ggp-item:hover,.ggp-item:focus-visible{background:var(--ggp-gold-soft);}' +
    '.ggp-item .gga{flex:none;}' +
    '.ggp-h{font:700 12px "Barlow Condensed",Barlow,sans-serif;letter-spacing:1.4px;text-transform:uppercase;color:var(--ggp-gold);margin:10px 10px 4px;}' +
    '.ggp-back{position:fixed;inset:0;z-index:9990;background:rgba(20,16,12,.55);display:flex;align-items:flex-start;justify-content:center;padding:4vh 14px;overflow-y:auto;}' +
    '.ggp-dlg{width:min(520px,100%);background:var(--ggp-bg);color:var(--ggp-ink);border-radius:20px;box-shadow:0 24px 60px rgba(0,0,0,.3);padding:24px 22px 20px;font:16px/1.5 Barlow,system-ui,sans-serif;text-align:left;margin:auto 0;}' +
    '.ggp-dlg h2{font:600 28px/1.15 "Cormorant Garamond",Georgia,serif;margin:0 0 6px;color:var(--ggp-ink);}' +
    '.ggp-dlg p{margin:0 0 12px;}' +
    '.ggp-dlg label.ggp-l{display:block;font-weight:600;font-size:14px;margin:14px 0 5px;}' +
    '.ggp-dlg input[type=text],.ggp-dlg input[type=email],.ggp-dlg input[type=password],.ggp-dlg select{width:100%;font:16px Barlow,system-ui,sans-serif;padding:11px 12px;border:1px solid var(--ggp-line);border-radius:10px;background:var(--ggp-card);color:var(--ggp-ink);}' +
    // Passcode and name boxes keep the dialog's own ink and paper, even with a browser's saved-passcode fill (GWG BLD 743).
    '.ggp-root{color-scheme:light;}.ggp-dlg input[type=text],.ggp-dlg input[type=email],.ggp-dlg input[type=password]{-webkit-text-fill-color:var(--ggp-ink);caret-color:var(--ggp-ink);opacity:1;}' +
    '.ggp-dlg input:-webkit-autofill{-webkit-box-shadow:0 0 0 40px var(--ggp-card) inset;box-shadow:0 0 0 40px var(--ggp-card) inset;}' +
    '.ggp-row{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;margin-top:18px;}' +
    '.ggp-b{font:600 15px Barlow,system-ui,sans-serif;border-radius:999px;padding:11px 20px;cursor:pointer;border:1px solid var(--ggp-gold);background:transparent;color:var(--ggp-gold);text-transform:none;letter-spacing:0;}' +
    '.ggp-b.ggp-go{background:var(--ggp-gold);color:var(--ggp-on-gold);}' +
    '.ggp-b[disabled]{opacity:.55;cursor:default;}' +
    '.ggp-link{background:none;border:0;padding:0;color:var(--ggp-gold);font:inherit;font-size:14px;text-decoration:underline;cursor:pointer;}' +
    '.ggp-msg{color:var(--ggp-warn);font-size:14px;min-height:1.2em;margin-top:10px !important;}' +
    '.ggp-note{background:var(--ggp-gold-soft);border-radius:12px;padding:12px 14px;font-size:14.5px;margin:12px 0 !important;}' +
    '.ggp-ages{display:grid;grid-template-columns:1fr 1fr;gap:8px;}' +
    '.ggp-age{border:1.5px solid var(--ggp-line);background:var(--ggp-card);color:var(--ggp-ink);border-radius:12px;padding:10px 12px;text-align:left;cursor:pointer;font:15px Barlow,system-ui,sans-serif;}' +
    '.ggp-age b{display:block;font-weight:600;}.ggp-age span{font-size:13px;color:var(--ggp-soft);}' +
    '.ggp-age[aria-pressed=true]{border-color:var(--ggp-gold);background:var(--ggp-gold-soft);}' +
    '.ggp-people{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px;margin-top:8px;}' +
    '.ggp-person{display:flex;flex-direction:column;align-items:center;gap:6px;padding:14px 8px;border:1.5px solid var(--ggp-line);border-radius:14px;background:var(--ggp-card);color:var(--ggp-ink);cursor:pointer;font:15px Barlow,system-ui,sans-serif;text-align:center;}' +
    '.ggp-person:hover,.ggp-person[aria-pressed=true]{border-color:var(--ggp-gold);}' +
    '.ggp-person b{font-weight:600;}.ggp-person span{font-size:12.5px;color:var(--ggp-soft);}' +
    '.ggp-pics{display:grid;grid-template-columns:repeat(3,72px);gap:10px;justify-content:center;margin:8px 0;}' +
    '.ggp-pic{width:72px;height:72px;border-radius:50%;border:2px solid transparent;background:none;padding:2px;cursor:pointer;}' +
    '.ggp-pic:hover,.ggp-pic:focus-visible{border-color:var(--ggp-gold);}' +
    '.ggp-slots{display:flex;gap:10px;justify-content:center;margin:6px 0 2px;}' +
    '.ggp-slot{width:48px;height:48px;border-radius:50%;border:2px dashed var(--ggp-line);display:grid;place-items:center;}' +
    '.ggp-check{display:flex;gap:10px;align-items:flex-start;margin-top:14px;font-size:15px;}' +
    '.ggp-check input{margin-top:4px;width:18px;height:18px;flex:none;accent-color:#8B5E1A;}' +
    '.ggp-dlg a{color:var(--ggp-gold);}' +
    '.ggp-picrow{display:flex;gap:14px;align-items:center;margin-top:10px;}' +
    '.ggp-step{font:700 13px "Barlow Condensed",Barlow,sans-serif;letter-spacing:1.3px;text-transform:uppercase;color:var(--ggp-gold);margin:14px 0 4px !important;}' +
    '.ggp-steps{margin:12px 0 0;padding-left:22px;}.ggp-steps li{margin:0 0 6px;}' +
    '.ggp-qrrow{display:flex;gap:16px;align-items:center;flex-wrap:wrap;margin-top:8px;}.ggp-qrtext{flex:1 1 180px;min-width:0;}.ggp-qrtext p{margin:0 0 6px;}' +
    '.ggp-qr{flex:none;width:156px;height:156px;background:#FFFFFF;border-radius:12px;padding:6px;}.ggp-qr svg{display:block;width:100%;height:100%;}' +
    '.ggp-bring{overflow-wrap:anywhere;word-break:break-word;}' +
    '.ggp-sep{border:0;border-top:1px solid var(--ggp-line);margin:18px 0 6px;}' +
    '.ggp-form{margin:0;}.ggp-dlg input[readonly]{opacity:.8;}.ggp-prov{display:flex;flex-direction:column;gap:8px;margin:12px 0 4px;}.ggp-provb,.ggp-bio{width:100%;}' +
    '.ggp-toast{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:10001;background:#2C1810;color:#FAF7F2;padding:11px 18px;border-radius:999px;font:15px Barlow,system-ui,sans-serif;box-shadow:0 10px 26px rgba(0,0,0,.25);max-width:calc(100vw - 30px);text-align:center;}' +
    /* page features */
    '.ggp-story-save{display:inline-flex;align-items:center;gap:6px;font:600 14px Barlow,system-ui,sans-serif;background:none;border:1px solid currentColor;border-radius:999px;padding:6px 12px;color:#8B5E1A;cursor:pointer;margin-top:10px;}' +
    '.ggp-story-save[aria-pressed=true]{background:#8B5E1A;color:#fff;border-color:#8B5E1A;}' +
    '.ggp-read-tag{display:inline-block;font:600 12px Barlow,system-ui,sans-serif;color:#4E6A3B;background:#E3EADB;border-radius:999px;padding:2px 10px;margin-left:8px;vertical-align:middle;}' +
    '.ggp-welcome{max-width:1100px;margin:22px auto 0;padding:0 20px;}' +
    '.ggp-welcome > div{display:flex;flex-wrap:wrap;gap:14px 20px;align-items:center;background:#FFFFFF;border:1px solid #E6D9C2;border-radius:18px;padding:16px 20px;box-shadow:0 6px 18px rgba(44,24,16,.06);}' +
    '.ggp-welcome h2{font:600 26px/1.1 "Cormorant Garamond",Georgia,serif;margin:0;color:#2C1810;}' +
    '.ggp-welcome .ggp-chips{display:flex;flex-wrap:wrap;gap:8px;flex:1;}' +
    '.ggp-welcome a.ggp-chip{font:15px Barlow,system-ui,sans-serif;color:#2C1810;background:#F4EAD6;border-radius:999px;padding:7px 14px;text-decoration:none;}' +
    '.ggp-welcome a.ggp-chip:hover{background:#EADBBE;}';
  var DARK = '' +
    '.ggp-root{--ggp-bg:#1E1A15;--ggp-card:#28221B;--ggp-ink:#F3EDE3;--ggp-soft:#C2B6A4;--ggp-line:#3E352B;--ggp-gold:#D9A847;--ggp-gold-soft:#342A1D;--ggp-on-gold:#1E1A15;--ggp-warn:#F09A86;}' +
    '.ggp-root{color-scheme:dark;}' +
    '.ggp-btn .ggp-dot{border-color:#1E1A15;}' +
    '.ggp-welcome > div{background:#28221B;border-color:#3E352B;}' +
    '.ggp-welcome h2{color:#F3EDE3;}' +
    '.ggp-welcome a.ggp-chip{color:#F3EDE3;background:#342A1D;}' +
    '.ggp-story-save{color:#D9A847;}' +
    '.ggp-story-save[aria-pressed=true]{background:#D9A847;color:#1E1A15;border-color:#D9A847;}';
  function themed(rules) {
    var parts = rules.split('}').filter(function (r) { return r.indexOf('{') > -1; });
    function scope(prefix) { return parts.map(function (r) { var i = r.indexOf('{'); return r.slice(0, i).split(',').map(function (x) { return prefix + ' ' + x.trim(); }).join(',') + r.slice(i) + '}'; }).join(''); }
    return '@media (prefers-color-scheme: dark){' + scope(':root:not([data-theme="light"])') + '}' + scope(':root[data-theme="dark"]');
  }
  function addCSS() { if (document.getElementById('ggp-css')) return; var s = document.createElement('style'); s.id = 'ggp-css'; s.textContent = CSS + themed(DARK); document.head.appendChild(s); }

  function av(value, name, size) {
    if (window.GGAv) return GGAv.html(value || '', name || '', size || 40);
    var i = String(name || '?').trim().charAt(0).toUpperCase() || '?';
    return '<span style="display:inline-grid;place-items:center;width:' + size + 'px;height:' + size + 'px;border-radius:50%;background:#F4EAD6;color:#8B5E1A;font:600 ' + Math.round(size * .45) + 'px Barlow,sans-serif">' + esc(i) + '</span>';
  }
  var PERSON_SVG = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20.5c0-4.1 3.4-7 7.5-7s7.5 2.9 7.5 7"/></svg>';
  function loadAvatars(cb) {
    if (window.GGAv) { cb && cb(); return; }
    var s = document.querySelector('script[data-ggav]');
    if (!s) { s = document.createElement('script'); s.src = HOME + '/shared/gg-avatars.js?v=b949'; s.setAttribute('data-ggav', '1'); document.head.appendChild(s); }
    s.addEventListener('load', function () { paintAll(); cb && cb(); });
  }
  function toast(msg) {
    var t = document.createElement('div'); t.className = 'ggp-toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 3400);
  }
  function ageName(a) { return (AGE[a] || AGE.adult).name; }
  // BLD 1042: an unlock lasts while it is used (IDLE, the session part above), 8 hours at the most. #ggp-hx holds the 8.
  var HOURS = function () { return '<input type="hidden" id="ggp-hx" value="8"><p class="ggp-small ggp-stay">Stays open while you use it, and locks after 20 minutes away.</p>'; };
  var TERMS_LINKS = '<a href="' + HOME + '/terms.html" target="_blank" rel="noopener">Terms of Use</a> and <a href="' + HOME + '/privacy.html" target="_blank" rel="noopener">Privacy Policy</a>';

  /* ---------- dialog shell ---------- */
  var dlgOpen = null;
  function dialog(render, onClose) {
    closeDialog(true);
    addCSS();
    var back = document.createElement('div'); back.className = 'ggp-back ggp-root';
    back.innerHTML = '<div class="ggp-dlg" role="dialog" aria-modal="true" aria-labelledby="ggp-title"></div>';
    document.body.appendChild(back);
    var box = back.firstChild, lastFocus = document.activeElement;
    var d = {
      el: box,
      show: function (html) { box.innerHTML = html + '<p class="ggp-msg" role="alert" id="ggp-msg"></p>'; var f = box.querySelector('[autofocus],input,select,button'); if (f) setTimeout(function () { f.focus(); }, 30); },
      msg: function (m) { var e = box.querySelector('#ggp-msg'); if (e) e.textContent = m || ''; },
      busy: function (on) { box.querySelectorAll('.ggp-go').forEach(function (b) { b.disabled = !!on; }); if (on) d.msg('One moment...'); },
      close: function (result) { back.remove(); dlgOpen = null; document.removeEventListener('keydown', key); if (lastFocus && lastFocus.focus) lastFocus.focus(); if (onClose) onClose(result); }
    };
    function key(e) { if (e.key === 'Escape' && !document.querySelector('.gga-back')) d.close(false); }
    document.addEventListener('keydown', key);
    back.addEventListener('click', function (e) { if (e.target === back) d.close(false); });
    dlgOpen = d; render(d);
    return d;
  }
  function closeDialog(silent) { if (dlgOpen) { var d = dlgOpen; dlgOpen = null; d.close(silent ? undefined : false); } }
  function $(d, sel) { return d.el.querySelector(sel); }
  function run(d, fn) { d.busy(true); return Promise.resolve().then(fn).then(function (r) { d.busy(false); d.msg(''); return r; }, function (err) { d.busy(false); d.msg(err && err.message ? err.message : 'Something went wrong.'); throw err; }); }

  /* ---------- picture code (Kids) ---------- */
  function picPad(d, holder, onDone) {
    var seq = [];
    function paint() {
      holder.innerHTML = '<div class="ggp-slots" aria-live="polite">' + [0, 1, 2].map(function (i) { return '<span class="ggp-slot">' + (seq[i] ? av('av:' + seq[i], seq[i], 40) : '') + '</span>'; }).join('') + '</div>' +
        '<div class="ggp-pics">' + PICS.map(function (p) { return '<button type="button" class="ggp-pic" data-pic="' + p + '" aria-label="' + p + '">' + av('av:' + p, p, 64) + '</button>'; }).join('') + '</div>' +
        '<p style="text-align:center"><button type="button" class="ggp-link" data-clear>Start over</button></p>';
      holder.querySelectorAll('[data-pic]').forEach(function (b) { b.onclick = function () { if (seq.length < 3) { seq.push(b.dataset.pic); paint(); if (seq.length === 3) onDone('pics:' + seq.join('-')); } }; });
      holder.querySelector('[data-clear]').onclick = function () { seq = []; paint(); onDone(null); };
    }
    paint();
    return { reset: function () { seq = []; paint(); } };
  }

  /* ---------- grown-up agreement block ---------- */
  function adults() { return readList().filter(function (p) { return p.age === 'adult'; }); }
  function grownBlock(kidName, age) {
    var act = cur && getP(cur.id);
    var who = (act && act.age === 'adult')
      ? '<input type="hidden" id="ggp-gid" value="' + act.id + '"><p class="ggp-small">Agreeing as ' + esc(act.name) + '.</p>'
      : (adults().length
        ? '<label class="ggp-l" for="ggp-gid">Grown-up</label><select id="ggp-gid">' + adults().map(function (a) { return '<option value="' + a.id + '">' + esc(a.name) + '</option>'; }).join('') + '</select><label class="ggp-l" for="ggp-gpass">Grown-up\'s ' + gpName(adults()) + '</label><input type="password" id="ggp-gpass" autocomplete="current-password">'
        : '');
    var what = age === 'pine'
      ? '<div class="ggp-note"><b>For both of you:</b> the grown-up will see progress, like which parts are growing and days tended. Answers and journal entries stay private to the teen, locked with the teen\'s own passcode.</div>'
      : '<div class="ggp-note">Grown-ups who agree can open ' + (kidName ? esc(kidName) + (/s$/i.test(kidName) ? '\'' : '\'s') : 'this') + ' profile with their own ' + gpName(act && act.age === 'adult' ? act : adults()) + ', so every child has someone beside them when something is hard.</div>';
    return '<hr class="ggp-sep"><p><b>A grown-up needs to agree.</b></p>' + what + who +
      '<label class="ggp-check"><input type="checkbox" id="ggp-agree"> <span>I am ' + esc(kidName || 'this child') + '\'s parent, guardian, or another responsible grown-up. I have read and agree to the ' + TERMS_LINKS + ' on their behalf.</span></label>';
  }
  function readGrown(d) {
    var gid = $(d, '#ggp-gid'), gp = $(d, '#ggp-gpass');
    if (!gid) throw new Error('A grown-up needs their own profile first.');
    if (!$(d, '#ggp-agree').checked) throw new Error('The grown-up needs to check the box to agree.');
    if (gp && !gp.value) throw new Error('Type the grown-up\'s ' + codeName(getP(gid.value)) + '.');
    return { grownId: gid.value, grownPass: gp ? gp.value : null };
  }

  /* =====================================================================
     CREATE
     ===================================================================== */
  /* Sequoia (GWG BLD 733): anyone who says they are 55 or older may choose their tree.
     Birch (GWG BLD 742): anyone who says they are 25 or younger may choose Birch or Oak; a yes picks Birch. */
  function treeBtns(st) {
    var list = BAND[st.band] || [];
    return list.map(function (t) { return '<button type="button" class="ggp-age" data-tree="' + t + '" aria-pressed="' + (st.tree === t) + '"><b>' + TREE[t].tool + '</b><span>' + TREE[t].who + '</span></button>'; }).join('');
  }
  function treeBlock(st, other) {
    return '<div id="ggp-treebox"' + (st.age === 'adult' ? '' : ' hidden') + '>' +
      '<label class="ggp-check"><input type="checkbox" id="ggp-young"' + (st.band === 'young' ? ' checked' : '') + '> <span>' + (other ? 'They are' : 'I am') + ' 25 or younger</span></label>' +
      '<label class="ggp-check"><input type="checkbox" id="ggp-older"' + (st.band === 'older' ? ' checked' : '') + '> <span>' + (other ? 'They are' : 'I am') + ' 55 or older</span></label>' +
      '<div id="ggp-treepick"' + (st.band ? '' : ' hidden') + '><label class="ggp-l">' + (other ? 'Their tree' : 'My tree') + '</label><div class="ggp-ages" id="ggp-trees">' + treeBtns(st) + '</div>' +
      '<span class="ggp-small">Change it any time in Manage My Profile.</span></div></div>';
  }
  function treeWire(d, st) {
    var yk = $(d, '#ggp-young'), ok = $(d, '#ggp-older'); if (!yk || !ok) return;
    function paint() {
      $(d, '#ggp-treepick').hidden = !st.band;
      $(d, '#ggp-trees').innerHTML = treeBtns(st);
      d.el.querySelectorAll('[data-tree]').forEach(function (b) { b.onclick = function () { st.tree = b.dataset.tree; d.el.querySelectorAll('[data-tree]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); }; });
    }
    // The two questions never both apply, so checking one clears the other.
    yk.onchange = function () { if (yk.checked) { ok.checked = false; st.band = 'young'; st.tree = 'birch'; } else { st.band = ''; st.tree = 'oak'; } paint(); };
    ok.onchange = function () { if (ok.checked) { yk.checked = false; st.band = 'older'; st.tree = 'oak'; } else { st.band = ''; st.tree = 'oak'; } paint(); };
    paint();
  }
  function createDialog(opt) {
    opt = opt || {};
    return new Promise(function (resolve) {
      var st = { name: opt.name || '', avatar: opt.avatar || '', age: opt.forOther ? 'adult' : (opt.age || (cur ? '' : 'adult')), pass: null, band: opt.tree === 'sequoia' ? 'older' : opt.tree === 'birch' ? 'young' : '', tree: opt.tree === 'sequoia' || opt.tree === 'birch' ? opt.tree : 'oak' };
      var other = !!opt.forOther, keep = other && opt.keepMe && cur && getP(cur.id) && getP(cur.id).age === 'adult' ? cur.id : null;
      if (!st.age) { var a = cur && getP(cur.id); st.age = a && a.age === 'adult' ? '' : 'adult'; }
      // A new adult or teen profile shows its Root Words before the dialog's promise resolves (GWG BLD 780).
      var after = null;
      /* BLD 929 (M3): when Home already knows the stage of life (opt.fixed), the age question and the tree check boxes step
         aside for one quiet line naming the tree. */
      var fixAge = !!(opt.fixed && st.age), fixTree = fixAge && st.age === 'adult' && !!opt.tree;
      /* BLD 1073 One Smooth Setup (opt.own): the profile for the Grounded Account just made on this device, straight after
         its Root Words. The name and the tree come filled in (a teen or kid picks between their two trees), and the account
         key held for a moment since the sign up locks it, so no password is typed again. The person agreed to the Terms
         with the account (a teen's or kid's parent approved the Household invite), so no second agreement is asked. */
      var own = !!(opt.own && acIn() && !other);
      function ownHeld() { var i = GGAccount.info(), h = AC.made; return h && i && h.a === i.accountId && Date.now() < h.until ? h : null; }
      function ownO() { return { name: st.name, avatar: st.avatar, age: st.age, pass: st.pass, code: 'text', hours: st.hours || 8, own: true, tree: st.age === 'adult' && st.band && BAND[st.band].indexOf(st.tree) >= 0 ? st.tree : 'oak' }; }
      function ownGo(d) {
        var h = ownHeld();
        if (!h) return step2acct(d);   // the key went quiet (a reload, or a long pause): the password once, then the tree
        st.acct = { mode: 'held', email: GGAccount.info().email }; st.pass = h.pw;
        acctGo(d, ownO());
      }
      dialog(function (d) { step1(d); }, function (r) { if (after) after.then(function () { resolve(true); }); else resolve(!!r); });
      function treeLine() {
        var w = st.age === 'adult' ? TREE[st.tree] || TREE.oak : AGE[st.age], who = String(w.who || '').replace(/^Built for /, '');
        who = who.charAt(0).toLowerCase() + who.slice(1);
        return '<p class="ggp-small ggp-treeline">' + (other || st.age !== 'adult' ? 'Their tree: ' : 'Your tree: ') + esc(w.tool) + ', built for ' + esc(who) + '.' + (st.age === 'adult' ? ' Change it any time in ' + (!other && acctNeed(opt) ? 'Your Tree' : 'Manage My Profile') + '.' : '') + '</p>'; // BLD 1123: an account's tree is changed in Your Tree
      }
      function step1(d) {
        d.show('<h2 id="ggp-title">' + (other ? 'A profile for someone you love' : own ? 'Your Tree' : 'Create a Grounded profile') + '</h2>' +
          (opt.reason ? '<p>' + esc(opt.reason) + '</p>' : '<p>Your profile keeps what you save across every Grounded tool, locked with a ' + (st.age === 'adult' && !other && acctNeed(opt) ? 'password' : 'passcode') + ' only you know.</p>') +
          '<label class="ggp-l" for="ggp-name">' + (other ? 'Their first name, or what you call them' : 'First name or a nickname') + '</label><input type="text" id="ggp-name" maxlength="30" autocomplete="off" value="' + esc(st.name) + '">' +
          (other || fixAge ? '' : '<label class="ggp-l">' + (own ? 'My grade in school' : 'Who is this profile for?') + '</label><div class="ggp-ages">' + AGES.filter(function (a) { return !opt.ages || opt.ages.indexOf(a.id) >= 0; }).map(function (a) { return '<button type="button" class="ggp-age" data-age="' + a.id + '" aria-pressed="' + (st.age === a.id) + '"><b>' + (own ? a.tool + ', ' + a.name : a.name) + '</b><span>' + a.who + '</span></button>'; }).join('') + '</div>') +
          (fixTree || (fixAge && st.age !== 'adult') ? treeLine() : treeBlock(st, other)) +
          '<div class="ggp-picrow"><span id="ggp-av">' + av(st.avatar, st.name || '?', 56) + '</span><button type="button" class="ggp-link" id="ggp-pick">Choose a picture</button></div>' +
          (own ? '<p class="ggp-small">Grounded tools are for reflection and growth, alongside the doctors, therapists, and other professionals in your life.</p>' : '') +
          '<div class="ggp-row"><button type="button" class="ggp-b" data-x>' + (own ? 'Later' : 'Cancel') + '</button><button type="button" class="ggp-b ggp-go" data-next>' + (own ? 'Save My Tree' : 'Next') + '</button></div>');
        $(d, '[data-x]').onclick = function () { d.close(false); };
        d.el.querySelectorAll('[data-age]').forEach(function (b) { b.onclick = function () { st.age = b.dataset.age; d.el.querySelectorAll('[data-age]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); var tb = $(d, '#ggp-treebox'); if (tb) tb.hidden = st.age !== 'adult'; }; });
        treeWire(d, st);
        $(d, '#ggp-pick').onclick = function () {
          st.name = $(d, '#ggp-name').value.trim();
          loadAvatars(function () { GGAv.pick({ value: st.avatar, name: st.name || '?', photo: true, prefer: st.age === 'adult' ? 'bold' : 'friendly', onPick: function (v) { st.avatar = v; $(d, '#ggp-av').innerHTML = av(v, st.name, 56); } }); });
        };
        $(d, '[data-next]').onclick = function () {
          st.name = $(d, '#ggp-name').value.trim();
          if (!st.name) return d.msg('Add a name first.');
          if (!st.age) return d.msg('Choose who this profile is for.');
          if (readList().some(function (p) { return p.name.toLowerCase() === st.name.toLowerCase(); })) return d.msg('There is already a profile with that name on this device. Add a last initial to tell them apart.');
          // BLD 1073: a person's own profile for the account just made (a Household invite's teen or kid included)
          if (own) return ownGo(d);
          if (isMinor(st.age) && !adults().length) return noGrown(d);
          // BLD 1047: a grown-up's own profile lives in a Grounded Account, with one password
          if (st.age === 'adult' && !other && acctNeed(opt)) return step2acct(d);
          st.acct = null;
          step2(d);
        };
      }
      // BLD 1047: the account step. Signed in: the account password opens this tree too. Signed out: Create My Account
      // (or I Have an Account), real email and password fields, so the phone's saved passwords and Face ID fill them.
      function step2acct(d) {
        var inA = acIn(), info = inA && GGAccount.info();
        var mode = inA ? 'in' : st.acctMode === 'signin' ? 'signin' : 'signup';
        st.acct = { mode: mode, email: inA ? info.email : st.acct && st.acct.email || '' };
        var em = esc(st.acct.email);
        var body = mode === 'in'
          ? '<h2 id="ggp-title">One Password</h2><p>Your Grounded Account password opens ' + (st.name ? esc(st.name) + (/s$/i.test(st.name) ? '\'' : '\'s') : 'this') + ' tree too, so there is one password to remember.</p>' +
            '<form class="ggp-form" data-ggp-form novalidate action="#" method="post"><label class="ggp-l" for="ggp-aem">Email</label><input type="email" id="ggp-aem" name="username" autocomplete="username" value="' + em + '" readonly>' +
            '<label class="ggp-l" for="ggp-apw">Password</label><input type="password" id="ggp-apw" name="password" autocomplete="current-password"><button type="submit" hidden tabindex="-1" aria-hidden="true"></button></form>'
          : mode === 'signin'
          ? '<h2 id="ggp-title">Sign In</h2><p>Sign in to your Grounded Account, and your tree comes to this device. The same password opens it.</p>' + provBox() +
            '<form class="ggp-form" data-ggp-form novalidate action="#" method="post"><label class="ggp-l" for="ggp-aem">Email</label><input type="email" id="ggp-aem" name="username" autocomplete="username" inputmode="email" autocapitalize="off" spellcheck="false" value="' + em + '">' +
            '<label class="ggp-l" for="ggp-apw">Password</label><input type="password" id="ggp-apw" name="password" autocomplete="current-password"><button type="submit" hidden tabindex="-1" aria-hidden="true"></button></form>' +
            '<p class="ggp-small" style="margin-top:10px"><button type="button" class="ggp-link" data-amode="signup">Create My Account</button> &nbsp; <button type="button" class="ggp-link" data-aforgot>Forgot My Password</button></p>'
          : '<h2 id="ggp-title">Save Your Tree</h2><p>Your Grounded Account keeps your tree and brings it to every device you sign in on. One email and one password open everything, and it is all locked on this device first, so only you can open it. Your account costs nothing; Membership is the paid part on top.</p>' + provBox() +
            '<form class="ggp-form" data-ggp-form novalidate action="#" method="post"><label class="ggp-l" for="ggp-aem">Email</label><input type="email" id="ggp-aem" name="username" autocomplete="username" inputmode="email" autocapitalize="off" spellcheck="false" value="' + em + '">' +
            '<label class="ggp-l" for="ggp-apw">Password</label><input type="password" id="ggp-apw" name="password" autocomplete="new-password"><span class="ggp-small">At least 10 characters. A short phrase of four or more words is strong and easy to remember. Your phone can save it and fill it with Face ID.</span><button type="submit" hidden tabindex="-1" aria-hidden="true"></button></form>' +
            '<p class="ggp-small" style="margin-top:10px">Already have an account? <button type="button" class="ggp-link" data-amode="signin">I Have an Account</button></p>';
        d.show(body + HOURS() + '<div class="ggp-row"><button type="button" class="ggp-b" data-back>Back</button><button type="button" class="ggp-b ggp-go" data-next>Next</button></div>');
        provWire(d);
        $(d, '[data-back]').onclick = function () { step1(d); };
        d.el.querySelectorAll('[data-amode]').forEach(function (b) { b.onclick = function () { st.acct.email = $(d, '#ggp-aem').value.trim(); st.acctMode = b.dataset.amode; step2acct(d); }; });
        var af = $(d, '[data-aforgot]'); if (af) af.onclick = function () { d.close(false); acctSheet('forgot'); };
        function next() {
          var e = $(d, '#ggp-aem').value.trim(), pw = $(d, '#ggp-apw').value;
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return d.msg('Check the email address and try again.');
          if (!pw) return d.msg('Type your password.');
          if (mode === 'signup' && pw.normalize('NFKC').length < 10) return d.msg('Choose a password of at least 10 characters. A short phrase of four or more words is strong and easy to remember.');
          st.acct.email = e; st.pass = pw; st.hours = +$(d, '#ggp-hx').value;
          if (own && mode === 'in') return acctGo(d, ownO());   // BLD 1073
          step3(d);
        }
        $(d, '[data-next]').onclick = next;
        var fm = $(d, '[data-ggp-form]'); formWire(fm, next);
      }
      function noGrown(d) {
        d.show('<h2 id="ggp-title">A grown-up comes first</h2><p>Profiles for kids and teens need a grown-up to agree to our terms. Please create the grown-up\'s own profile first, then add ' + esc(st.name) + '.</p>' +
          '<div class="ggp-row"><button type="button" class="ggp-b" data-back>Back</button><button type="button" class="ggp-b ggp-go" data-adult>Create the grown-up\'s profile</button></div>');
        $(d, '[data-back]').onclick = function () { step1(d); };
        $(d, '[data-adult]').onclick = function () { st.name = ''; st.avatar = ''; st.age = 'adult'; step1(d); };
      }
      function step2(d) {
        var kid = st.age === 'maple', min = st.age === 'adult' || st.age === 'pine' ? 6 : 4;
        d.show('<h2 id="ggp-title">' + (kid ? 'Pick a secret picture code' : 'Choose a passcode') + '</h2>' +
          (kid ? '<p>' + esc(st.name) + ', tap three pictures in an order you will remember. That is your secret code.</p><div id="ggp-pad"></div><p class="ggp-small" id="ggp-again" style="text-align:center"></p>'
            : other ? '<p>At least ' + min + ' characters. Choose it together with ' + esc(st.name) + ' if you can, so it opens their own tree. ' + (keep ? 'You will still open it with your own passcode, as their helper.' : '') + '</p><label class="ggp-l" for="ggp-p1">Passcode</label><input type="password" id="ggp-p1" autocomplete="new-password"><label class="ggp-l" for="ggp-p2">Type it again</label><input type="password" id="ggp-p2" autocomplete="new-password">'
            : '<p>At least ' + min + ' characters. Only you will know it.</p><label class="ggp-l" for="ggp-p1">Passcode</label><input type="password" id="ggp-p1" autocomplete="new-password"><label class="ggp-l" for="ggp-p2">Type it again</label><input type="password" id="ggp-p2" autocomplete="new-password">') +
          HOURS() +
          (st.age === 'adult' || st.age === 'pine' ? '<p class="ggp-note"><b>Please remember your passcode.</b> It never leaves this device, so no one, including us, can recover it. Next you get 12 Root Words that can open ' + (other ? 'their' : 'your') + ' tree if the passcode is ever forgotten, and you can save a locked backup any time.</p>' : '') +
          '<div class="ggp-row"><button type="button" class="ggp-b" data-back>Back</button><button type="button" class="ggp-b ggp-go" data-next' + (kid ? ' disabled' : '') + '>Next</button></div>');
        $(d, '[data-back]').onclick = function () { step1(d); };
        var first = null, pad;
        if (kid) pad = picPad(d, $(d, '#ggp-pad'), function (v) {
          if (!v) { $(d, '[data-next]').disabled = true; return; }
          if (!first) { first = v; $(d, '#ggp-again').textContent = 'Now tap the same three again to be sure.'; setTimeout(function () { pad.reset(); }, 350); }
          else if (v === first) { st.pass = v; $(d, '#ggp-again').textContent = 'Matched! Tap Next.'; $(d, '[data-next]').disabled = false; }
          else { first = null; d.msg('Those did not match. Let\'s start again.'); $(d, '#ggp-again').textContent = ''; setTimeout(function () { pad.reset(); }, 350); }
        });
        $(d, '[data-next]').onclick = function () {
          st.hours = +$(d, '#ggp-hx').value;
          if (!kid) {
            var p1 = $(d, '#ggp-p1').value, p2 = $(d, '#ggp-p2').value;
            if (p1.length < min) return d.msg('Your passcode needs at least ' + min + ' characters.');
            if (p1 !== p2) return d.msg('The two passcodes do not match.');
            st.pass = p1;
          }
          if (!st.pass) return d.msg('Pick your picture code first.');
          step3(d);
        };
      }
      // Start My Birch and Start My Oak (Pine): bring the Health and Ability choice only on a yes.
      // Start My Aspen and Start My Pine (GWG BLD 758) name the profile it comes from (opt.lifeFrom),
      // since a grown-up may be the one unlocked; opt.lifeWho names the child for the grown-up.
      var lifeSrc = opt.lifeFrom && open[opt.lifeFrom] ? opt.lifeFrom : (cur && cur.id);
      var lifeFrom = (function () { var v = opt.carry && lifeSrc && open[lifeSrc] && open[lifeSrc].data, l = v && v.life; return l && ((l.ids || []).length || l.none || l.rather || l.gentle) ? l : null; })();
      function step3(d) {
        var minor = isMinor(st.age);
        var AM = st.acct && st.acct.mode;
        d.show('<h2 id="ggp-title">Almost There</h2>' +
          '<p>Grounded tools are for reflection and growth, alongside the doctors, therapists, and other professionals in your life.</p>' +
          '<p class="ggp-small">Everything saved in this profile is locked with ' + (st.age === 'maple' ? 'the picture code' : AM ? 'your password' : 'the passcode') + ', so only you can open it.</p>' +
          (minor ? grownBlock(st.name, st.age)
            : other ? '<label class="ggp-check"><input type="checkbox" id="ggp-agree"> <span>I am 18 or older. I am setting this up with ' + esc(st.name) + ', or for them with their permission or as someone who cares for them, and I have read and agree to the ' + TERMS_LINKS + '.</span></label>'
            : '<label class="ggp-check"><input type="checkbox" id="ggp-agree"> <span>I am 18 or older, and I have read and agree to the ' + TERMS_LINKS + '.</span></label>') +
          (lifeFrom && (!minor || opt.lifeFrom) ? '<hr class="ggp-sep"><p style="margin:0"><b>Bring ' + (opt.lifeWho ? esc(opt.lifeWho) + '\'s' : 'your') + ' Health and Ability choices?</b></p><label class="ggp-check" style="margin-top:6px"><input type="checkbox" id="ggp-life"> <span>Yes, copy them into the new profile, locked there too. You can change them any time.</span></label>' : '') +
          '<div class="ggp-row"><button type="button" class="ggp-b" data-back>Back</button><button type="button" class="ggp-b ggp-go" data-go>' + (AM === 'signup' ? 'Create My Account' : AM === 'signin' ? 'Sign In' : AM ? 'Save My Tree' : 'Create profile') + '</button></div>');
        $(d, '[data-back]').onclick = function () { st.pass = null; if (AM) step2acct(d); else step2(d); };
        $(d, '[data-go]').onclick = function () {
          var o = { name: st.name, avatar: st.avatar, age: st.age, pass: st.pass, code: st.age === 'maple' ? 'pics' : 'text', hours: st.hours, carry: opt.carry || null, helperOf: keep, tree: st.age === 'adult' && st.band && BAND[st.band].indexOf(st.tree) >= 0 ? st.tree : 'oak' };
          try { if (minor) Object.assign(o, readGrown(d)); else if (!$(d, '#ggp-agree').checked) throw new Error('Please check the box to agree.'); }
          catch (e) { return d.msg(e.message); }
          var lb = $(d, '#ggp-life');
          if (lifeFrom && lb && lb.checked) { o.carry = Object.assign({}, o.carry || {}); o.carry.life = { ids: (lifeFrom.ids || []).slice(), none: !!lifeFrom.none, rather: !!lifeFrom.rather, gentle: !!lifeFrom.gentle, shareHelpers: false, set: todayStr() }; }
          else if (o.carry && o.carry.life) { o.carry = Object.assign({}, o.carry); delete o.carry.life; }
          if (AM) return acctGo(d, o);
          run(d, function () { return createProfile(o); }).then(function (id) {
            var fin = function () {
              toast(st.name + '\'s profile is ready.');
              if (opt.onCreated) opt.onCreated(id);
              try { window.dispatchEvent(new CustomEvent('ggp-created', { detail: { id: id, name: st.name } })); } catch (e) {}
            };
            var rw = open[id] && open[id].data && open[id].data.rootWords;
            // BLD 980: a new profile meets one more step, Join a Household on This Device?, when a household is here
            var hs = houseHere() ? function () { return needHouse().then(function (H) { return H.setup(id); }).catch(function () {}); } : null;
            if (rw) after = rootShow(id, rw.split(' '), false).catch(function () {}).then(hs).then(fin);
            else if (hs) after = Promise.resolve().then(hs).then(fin);
            d.close(true);
            if (!rw && !hs) fin();
          }).catch(function () {});
        };
      }
      // BLD 1047: make the account (or sign in), then the profile that opens with its password
      function acctGo(d, o) {
        var A = st.acct, held = null, words = null, found = null;
        var keyed = function (ak, x) { return acctBase(ak).then(function (b) { held = { base: b, a: x.accountId, pw: x.password }; }); };
        AC.making = true;
        run(d, function () {
          var step = A.mode === 'held' ? Promise.resolve().then(function () { var h = ownHeld(); if (!h) throw new Error('Type your password once more, and your tree is saved.'); held = { base: h.base, a: h.a, pw: h.pw }; })   // BLD 1073
            : A.mode === 'in' ? GGAccount.withKey(st.pass, function (ak, x) { return keyed(ak, { accountId: x.accountId, password: String(st.pass).normalize('NFKC') }); }).catch(function (e) { if (e && e.why === 'nomatch') throw new Error('That password did not open your account. Try again.'); throw e; })
            : A.mode === 'signup' ? GGAccount.signUp({ email: A.email, password: st.pass, adult: true, oauth: st.oauth || undefined, keyed: keyed }).then(function (r) { words = r && r.words; })
            : GGAccount.signIn({ email: A.email, password: st.pass, oauth: st.oauth || undefined, keyed: keyed }).then(function () {
                // a tree that already lives in this account comes down first, so no second one is made
                return Promise.race([GGSync.sync().catch(function () {}), new Promise(function (ok) { setTimeout(ok, 15000); })]).then(function () { found = ownProfile(held.a); });
              });
          return step.then(function () {
            if (!held) throw new Error('Something went wrong. Try again in a little while.');
            // BLD 1073: a tree already made for this account (another tab, or another device) opens instead of a second one
            if (!found && o.own) found = ownProfile(held.a);
            if (found) return acctOpenOwn(found, held);
            o.code = 'acct'; o.pass = held.pw; o.acct = { base: held.base, a: held.a };
            return createProfile(o);
          });
        }).then(function (id) {
          AC.making = false; st.oauth = null; if (o.own) AC.made = null;
          if (found) { d.close(true); if (!isAcct(getP(found.id))) { setTimeout(function () { openDialog({ id: found.id, reason: 'Welcome back. Your tree is here. Type its passcode once more, and your account password opens it from now on.' }); }, 250); AC.offer = { id: found.id, base: held.base, a: held.a, pw: held.pw, until: Date.now() + 300000 }; } else toast('Welcome back, ' + found.name + '. Your tree is here.'); return; }
          var fin = function () {
            toast(st.name + '\'s profile is ready.');
            if (opt.onCreated) opt.onCreated(id);
            try { window.dispatchEvent(new CustomEvent('ggp-created', { detail: { id: id, name: st.name } })); } catch (e) {}
          };
          var hs = houseHere() && !o.own ? function () { return needHouse().then(function (H) { return H.setup(id); }).catch(function () {}); } : null;
          if (words) after = acctWordsShow(words).catch(function () {}).then(hs).then(fin);
          else if (hs) after = Promise.resolve().then(hs).then(fin);
          d.close(true);
          if (!words && !hs) fin();
        }).catch(function (e) {
          AC.making = false;
          // signed up or in already: step back to One Password so nothing is made twice
          if (acIn() && A.mode !== 'in') { A.mode = 'in'; st.acctMode = ''; }
        });
      }
    });
  }

  /* =====================================================================
     OPEN (unlock, switch person, forgot passcode)
     ===================================================================== */
  function openDialog(opt) {
    opt = opt || {};
    return new Promise(function (resolve) {
      dialog(function (d) { var one = opt.id && getP(opt.id); if (one) askCode(d, one); else pickPerson(d); }, function (r) { resolve(!!r); });
      function pickPerson(d) {
        var list = readList(), legacy = legacyOak(), act = cur && getP(cur.id);
        if (!list.length && !legacy.length) { d.close(); createDialog(opt).then(resolve); return; }
        d.show('<h2 id="ggp-title">' + (act ? 'Switch person' : 'Open your profile') + '</h2>' +
          (opt.reason ? '<p>' + esc(opt.reason) + '</p>' : '<p>Tap your name to open your profile.</p>') +
          '<div class="ggp-people">' + list.map(function (p) {
            var here = act && act.id === p.id;
            return '<button type="button" class="ggp-person" data-id="' + p.id + '"' + (here ? ' aria-pressed="true"' : '') + '>' + av(p.avatar, p.name, 56) + '<b>' + esc(p.name) + '</b><span>' + (here ? 'Open now' : ageName(p.age)) + '</span></button>';
          }).join('') + legacy.map(function (lp) {
            return '<button type="button" class="ggp-person" data-legacy="' + lp.id + '">' + av('', lp.name, 56) + '<b>' + esc(lp.name) + '</b><span>From Oak</span></button>';
          }).join('') + '</div>' +
          '<div class="ggp-row" style="justify-content:space-between"><button type="button" class="ggp-link" data-restore>Load a backup</button><span style="display:flex;gap:8px"><button type="button" class="ggp-b" data-x>Cancel</button><button type="button" class="ggp-b ggp-go" data-new>New profile</button></span></div>');
        $(d, '[data-x]').onclick = function () { d.close(false); };
        $(d, '[data-new]').onclick = function () { d.close(); createDialog(opt).then(resolve); };
        $(d, '[data-restore]').onclick = function () { d.close(false); backupGo('pick'); };
        d.el.querySelectorAll('[data-id]').forEach(function (b) { b.onclick = function () { askCode(d, getP(b.dataset.id)); }; });
        d.el.querySelectorAll('[data-legacy]').forEach(function (b) { b.onclick = function () { legacyOpen(d, legacy.filter(function (x) { return x.id === b.dataset.legacy; })[0]); }; });
      }
      function finish(d, p, how) {
        d.close(true); toast('Welcome, ' + p.name + '.');
        if (needsTerms(p)) { setTimeout(function () { termsUpdate(p); }, 200); return; }
        // BLD 1047: One Password first (a passcode profile while signed in), then Face ID next time, one at a time
        setTimeout(function () { afterOpen(p.id, how); }, 700);
      }
      function askCode(d, p) {
        var act = cur && getP(cur.id);
        if (act && act.id === p.id) { d.close(true); return; }
        // a grown-up who is open can switch to a child they care for without a code
        if (act && act.age === 'adult' && open[p.id] && p.age !== 'adult') {
          var kr = open[p.id].raw;
          run(d, function () { return openWithRaw(p.id, kr, cur.until); }).then(function () { finish(d, p); }).catch(function () {});
          return;
        }
        var kid = p.code === 'pics', code = null, ac = isAcct(p), pk = !kid && pkGet(p.id);
        // BLD 1047: a real sign in form, so the phone's saved passwords and Face ID fill the account password
        var em = ac ? acctEmailFor(p) : '';
        d.show('<div style="display:flex;gap:12px;align-items:center;margin-bottom:6px">' + av(p.avatar, p.name, 56) + '<h2 id="ggp-title" style="margin:0">Hi, ' + esc(p.name) + '</h2></div>' +
          (kid ? '<p>Tap your three secret pictures.</p><div id="ggp-pad"></div>'
            : '<form class="ggp-form" data-ggp-form novalidate action="#" method="post">' +
              (ac ? '<p class="ggp-small">Your Grounded Account password opens your tree.</p>' + (em ? '<label class="ggp-l" for="ggp-user">Email</label><input type="email" id="ggp-user" name="username" autocomplete="username" value="' + esc(em) + '" readonly>' : '') : '') +
              '<label class="ggp-l" for="ggp-pass">' + (ac ? 'Password' : 'Passcode') + '</label><input type="password" id="ggp-pass" name="password" autocomplete="current-password">' +
              '<button type="submit" hidden tabindex="-1" aria-hidden="true"></button></form>' +
              (pk ? '<p style="margin:14px 0 0"><button type="button" class="ggp-b ggp-bio" data-bio>' + esc('Open With ' + bioName()) + '</button></p>' : '')) +
          HOURS() +
          '<div class="ggp-row" style="justify-content:space-between"><button type="button" class="ggp-link" data-forgot>Forgot ' + (kid ? 'the pictures' : ac ? 'the password' : 'the passcode') + '?</button><span style="display:flex;gap:8px"><button type="button" class="ggp-b" data-back>Back</button><button type="button" class="ggp-b ggp-go" data-go>Open</button></span></div>');
        $(d, '[data-back]').onclick = function () { pickPerson(d); };
        $(d, '[data-forgot]').onclick = function () { forgot(d, p); };
        function go() {
          var pass = kid ? code : $(d, '#ggp-pass').value; if (!pass) return d.msg(kid ? 'Tap three pictures.' : ac ? 'Type your password.' : 'Type the passcode.');
          var hours = +$(d, '#ggp-hx').value;
          run(d, function () { return rawFromPass(p, pass).then(function (raw) { return openWithRaw(p.id, raw, Date.now() + hours * 3600000).then(function () { if (ac) acctMend(p.id, raw, pass); }); }); })
            .then(function () { finish(d, p, kid ? null : { pass: pass }); }).catch(function () { if (kid && pad) pad.reset(); });
        }
        var pad = kid ? picPad(d, $(d, '#ggp-pad'), function (v) { code = v; if (v) go(); }) : null;
        $(d, '[data-go]').onclick = go;
        var fm = $(d, '[data-ggp-form]'); formWire(fm, go);
        var bio = $(d, '[data-bio]');
        if (bio) bio.onclick = function () {
          run(d, function () { return pkOpen(p.id).then(function (raw) { return openWithRaw(p.id, raw, Date.now() + 8 * 3600000); }); })
            .then(function () { finish(d, p, { bio: true }); }).catch(function () {});
        };
      }
      // Root Words (GWG BLD 780): the 12 words open the profile's own key, then a new passcode is set.
      function rootForgot(d, p) {
        var found = null;
        needRoot().then(function (R) {
          return R.ask({ title: 'Use My Root Words', lead: 'Type ' + p.name + '\'s 12 Root Words in order. Capital letters and extra spaces do not matter, and the first four letters of each word are enough.',
            verify: function (words) {
              var q = getP(p.id);
              return R.unwrap(q && q.rw, words).then(function (raw) { found = raw; return true; }, function () { return 'Those Root Words do not open ' + p.name + '\'s profile. Check the order and try again.'; });
            } });
        }).then(function (words) { if (words && found) newCode(d, getP(p.id), found, null, true); }, function (e) { d.msg(e.message); });
      }
      // BLD 1042: removing a grown-up's profile from Forgot. The passcode or the Root Words prove it is them; with
      // neither, anyone here may ask, the profile waits RM_WAIT days (its own passcode opening it clears the ask), and
      // then the name typed again removes it.
      function rmForgot(d, p) {
        p = getP(p.id) || p;
        var ask = rmAsks()[p.id], ready = ask && Date.now() - ask.at >= RM_WAIT, nm = esc(p.name), warn = onlyWarn(p.id), cw = codeName(p);
        if (!ask) {
          d.show('<h2 id="ggp-title">Remove ' + nm + '\'s Profile?</h2>' +
            '<p>' + nm + '\'s ' + cw + ' or Root Words show it is ' + nm + '. Without them, removing this profile waits one week, so ' + nm + ' has time to see it. Opening the profile with its ' + cw + ' during that week keeps it right here and ends the request.</p>' +
            warn + '<label class="ggp-l" for="ggp-rmname">To ask, type the name ' + nm + '</label><input type="text" id="ggp-rmname" autocomplete="off">' +
            '<div class="ggp-row"><button type="button" class="ggp-b" data-back>Back</button><button type="button" class="ggp-b ggp-go" data-ask>Ask to Remove</button></div>');
          $(d, '[data-back]').onclick = function () { forgot(d, p); };
          $(d, '[data-ask]').onclick = function () {
            if (!sameName($(d, '#ggp-rmname').value, p.name)) return d.msg('Type the name ' + p.name + ' to ask.');
            rmAskSet(p.id, { at: Date.now() }); toast('Request saved. ' + p.name + '\'s profile can be removed on ' + dayText(Date.now() + RM_WAIT) + '.'); rmForgot(d, p);
          };
          return;
        }
        if (!ready) {
          d.show('<h2 id="ggp-title">' + nm + '\'s Profile Waits One Week</h2>' +
            '<p>Someone asked to remove this profile on ' + esc(dayText(ask.at)) + '. It can be removed on ' + esc(dayText(ask.at + RM_WAIT)) + '. Opening it with its ' + cw + ' before then keeps it right here.</p>' + warn +
            '<div class="ggp-row"><button type="button" class="ggp-b" data-back>Back</button><button type="button" class="ggp-b" data-keep>Keep This Profile</button></div>');
          $(d, '[data-back]').onclick = function () { askCode(d, p); };
          $(d, '[data-keep]').onclick = function () { rmAskSet(p.id, null); toast(p.name + '\'s profile stays right here.'); askCode(d, p); };
          return;
        }
        d.show('<h2 id="ggp-title">Remove ' + nm + '\'s Profile?</h2>' +
          '<p>The week of waiting is done. Removing it erases ' + nm + '\'s profile and everything saved in it from this device, for good. A backup file made before still opens with the ' + cw + ' or Root Words from then.</p>' + warn +
          '<label class="ggp-l" for="ggp-rmname">To remove it, type the name ' + nm + '</label><input type="text" id="ggp-rmname" autocomplete="off">' +
          '<div class="ggp-row"><button type="button" class="ggp-b" data-keep>Keep This Profile</button><button type="button" class="ggp-b ggp-go" data-rmgo>Remove Profile</button></div>');
        $(d, '[data-keep]').onclick = function () { rmAskSet(p.id, null); toast(p.name + '\'s profile stays right here.'); askCode(d, p); };
        $(d, '[data-rmgo]').onclick = function () {
          if (!sameName($(d, '#ggp-rmname').value, p.name)) return d.msg('Type the name ' + p.name + ' to remove it.');
          removeProfile(p.id).then(function () { toast('Profile removed.'); pickPerson(d); });
        };
      }
      function forgot(d, p) {
        p = getP(p.id) || p;
        var hasRoot = rootOk(p) && !!(p.rw && p.rw.salt);
        // BLD 1047: a profile that opens with the account password comes back through the account's Root Words
        if (p.age === 'adult' && isAcct(p)) {
          d.show('<h2 id="ggp-title">Forgot Your Password</h2><p>Your profile opens with your Grounded Account password. Your account\'s <b>Root Words</b> open it again: we email you a link, then you type your 12 Root Words and choose a new password. Everything in your tree stays.</p>' +
            '<p class="ggp-small">A backup file from before opens with the password you had then.</p>' +
            '<div class="ggp-row"><button type="button" class="ggp-b" data-back>Back</button><button type="button" class="ggp-b" data-rm>Remove This Profile</button><button type="button" class="ggp-b ggp-go" data-acforgot>Send the Link</button></div>');
          $(d, '[data-back]').onclick = function () { askCode(d, p); };
          $(d, '[data-rm]').onclick = function () { rmForgot(d, p); };
          $(d, '[data-acforgot]').onclick = function () { d.close(false); acctSheet('forgot'); };
          return;
        }
        if (p.age === 'adult') {
          d.show('<h2 id="ggp-title">Forgot your passcode</h2><p>Your profile is locked with a passcode only you know. It never leaves this device, so no one, including us, can open it without it.</p>' +
            (hasRoot ? '<p>Your <b>Root Words</b> can open it: the 12 words you kept when you made this profile. Then you choose a new passcode, and everything stays.</p><p class="ggp-small">A backup file from before also opens with the passcode or the Root Words you had then.</p>'
              : '<p>If you have a backup file from before, load it and use the passcode or Root Words you had then. You can also make a new profile with another name right away, or remove this one after a week of waiting.</p>') +
            '<div class="ggp-row"><button type="button" class="ggp-b" data-back>Back</button><button type="button" class="ggp-b" data-rm>Remove This Profile</button>' + (hasRoot ? '<button type="button" class="ggp-b ggp-go" data-root>Use My Root Words</button>' : '') + '</div>');
          $(d, '[data-back]').onclick = function () { askCode(d, p); };
          var rb = $(d, '[data-root]'); if (rb) rb.onclick = function () { rootForgot(d, p); };
          $(d, '[data-rm]').onclick = function () { rmForgot(d, p); };
          return;
        }
        var teen = p.age === 'pine', ok = grownOf(p);
        d.show('<h2 id="ggp-title">' + (teen ? 'Forgot your passcode' : 'A grown-up can help') + '</h2>' +
          (teen && hasRoot ? '<p>Your <b>Root Words</b> open your tree again, with everything in it: the 12 words you kept when you made this profile. Then you choose a new passcode.</p><div class="ggp-row" style="justify-content:flex-start;margin-top:0"><button type="button" class="ggp-b ggp-go" data-root>Use My Root Words</button></div><hr class="ggp-sep"><p class="ggp-small"><b>No Root Words?</b> A grown-up can clear your answers and journal so you can start fresh with a new passcode. Nobody, not even a grown-up, can open them. Your beds, days tended, and butterflies stay.</p>'
            : teen ? '<p>Your answers and journal are locked with your passcode, so nobody, not even a grown-up, can open them. A grown-up can clear them so you can start fresh with a new passcode. Your beds, days tended, and butterflies stay.</p>'
            : '<p>A grown-up who cares for ' + esc(p.name) + ' can open this profile with their own passcode, then set a new ' + (p.code === 'pics' ? 'picture code' : 'passcode') + '.</p>') +
          (ok.length ? '<label class="ggp-l" for="ggp-gid">Grown-up</label><select id="ggp-gid">' + ok.map(function (a) { return '<option value="' + a.id + '">' + esc(a.name) + '</option>'; }).join('') + '</select><label class="ggp-l" for="ggp-gpass">Grown-up\'s ' + gpName(ok) + '</label><input type="password" id="ggp-gpass" autocomplete="current-password">' : '<p class="ggp-note">There is no grown-up profile on this device yet.</p>') +
          '<div class="ggp-row"><button type="button" class="ggp-b" data-back>Back</button>' + (ok.length ? '<button type="button" class="ggp-b ggp-go" data-go>' + (teen ? 'Clear and start fresh' : 'Open') + '</button>' : '') + '</div>');
        $(d, '[data-back]').onclick = function () { askCode(d, p); };
        var rb2 = $(d, '[data-root]'); if (rb2) rb2.onclick = function () { rootForgot(d, p); };
        if (!ok.length) return;
        $(d, '[data-go]').onclick = function () {
          var g = getP($(d, '#ggp-gid').value), gp = $(d, '#ggp-gpass').value;
          if (!gp) return d.msg('Type the grown-up\'s ' + codeName(g) + '.');
          run(d, function () {
            return rawFromPass(g, gp).then(function (gr) { return readVault(g.id, gr).then(function (gd) { return { raw: gr, data: gd }; }); });
          }).then(function (G) {
            if (teen) {
              if (!confirm('Clear ' + p.name + '\'s answers and journal? They will be erased, never read. Beds, days tended, and butterflies stay.')) return;
              newCode(d, p, null, G);
            } else {
              var k = G.data.keys && G.data.keys[p.id];
              if (!k) return d.msg(g.name + ' is not one of ' + p.name + '\'s grown-ups on this device. Try another grown-up.');
              newCode(d, p, unb64(k), G);
            }
          }).catch(function () {});
        };
      }
      // set a new code; raw given = keep data, raw null = clear private data (teens)
      // viaRoot (GWG BLD 780): opened with the Root Words, so the key, the data, and the Root Words stay.
      function newCode(d, p, raw, G, viaRoot) {
        var kid = p.code === 'pics', min = p.age === 'pine' || p.age === 'adult' ? 6 : 4, val = null, first = null;
        d.show('<h2 id="ggp-title">' + (kid ? 'A new picture code for ' : 'A new passcode for ') + esc(p.name) + '</h2>' +
          (viaRoot ? '<p>Your Root Words opened it. Choose a new passcode. Everything in your profile stays, your Root Words still work, and the old passcode stops working.</p>' : '') +
          (raw ? '' : '<p class="ggp-note">' + esc(p.name) + ', choose your new passcode yourself, so it stays private to you.</p>') +
          (kid ? '<div id="ggp-pad"></div><p class="ggp-small" id="ggp-again" style="text-align:center">Tap three pictures.</p>'
            : '<label class="ggp-l" for="ggp-p1">New passcode, at least ' + min + ' characters</label><input type="password" id="ggp-p1" autocomplete="new-password"><label class="ggp-l" for="ggp-p2">Type it again</label><input type="password" id="ggp-p2" autocomplete="new-password">') +
          HOURS() +
          '<div class="ggp-row"><button type="button" class="ggp-b ggp-go" data-go>Save and open</button></div>');
        var pad = kid ? picPad(d, $(d, '#ggp-pad'), function (v) {
          if (!v) return; if (!first) { first = v; $(d, '#ggp-again').textContent = 'Now the same three again.'; setTimeout(function () { pad.reset(); }, 350); }
          else if (v === first) { val = v; $(d, '#ggp-again').textContent = 'Matched.'; } else { first = null; val = null; d.msg('Those did not match. Start again.'); setTimeout(function () { pad.reset(); }, 350); }
        }) : null;
        $(d, '[data-go]').onclick = function () {
          if (!kid) { var a = $(d, '#ggp-p1').value, b = $(d, '#ggp-p2').value; if (a.length < min) return d.msg('At least ' + min + ' characters.'); if (a !== b) return d.msg('The two do not match.'); val = a; }
          if (!val) return d.msg('Tap your three pictures twice.');
          var hours = +$(d, '#ggp-hx').value;
          var fresh = null;
          run(d, function () {
            var r = raw || crypto.getRandomValues(new Uint8Array(32));
            return wrapRaw(val, r).then(function (w) {
              var q = getP(p.id); q.salt = w.salt; q.wrap = w.wrap;
              if (raw) { putP(q); return openWithRaw(p.id, r, Date.now() + hours * 3600000); }
              // A teen's fresh start: a new key, so new Root Words too (the old ones opened only the old key).
              q.cleared = todayStr(); delete q.rw;
              var vault = blankVault();
              return (rootOk(q) ? rootMake(q, r, vault).then(function (ws) { fresh = ws; }, function () {}) : Promise.resolve()).then(function () {
                putP(q); return writeVault(p.id, r, vault);
              }).then(function () { return openWithRaw(p.id, r, Date.now() + hours * 3600000); });
            });
          }).then(function () {
            d.close(true); toast(viaRoot ? 'New passcode saved. Your Root Words still work.' : raw ? 'New code saved.' : 'A fresh start. Your beds and butterflies are still here.');
            if (fresh) rootShow(p.id, fresh, false).catch(function () {});
          }).catch(function () {});
        };
      }
      function legacyOpen(d, lp) {
        d.show('<h2 id="ggp-title">Welcome back, ' + esc(lp.name) + '</h2><p>Your Oak profile is moving into Grounded profiles, so it works across every Grounded tool. Your check-ins come with you, still locked with the same passcode.</p>' +
          '<label class="ggp-l" for="ggp-pass">Your Oak passcode</label><input type="password" id="ggp-pass" autocomplete="current-password">' + HOURS() +
          '<label class="ggp-check"><input type="checkbox" id="ggp-agree"> <span>I am 18 or older, and I have read and agree to the ' + TERMS_LINKS + '.</span></label>' +
          '<div class="ggp-row"><button type="button" class="ggp-b" data-back>Back</button><button type="button" class="ggp-b ggp-go" data-go>Move my profile</button></div>');
        $(d, '[data-back]').onclick = function () { pickPerson(d); };
        $(d, '[data-go]').onclick = function () {
          var pass = $(d, '#ggp-pass').value, hours = +$(d, '#ggp-hx').value;
          if (!pass) return d.msg('Type your passcode.');
          if (!$(d, '#ggp-agree').checked) return d.msg('Please check the box to agree.');
          run(d, function () {
            return openLegacyOak(lp, pass).then(function (data) {
              var name = lp.name; if (readList().some(function (p) { return p.name.toLowerCase() === name.toLowerCase(); })) name = name + ' (Oak)';
              return createProfile({ name: name, avatar: data.avatar || '', age: 'adult', pass: pass, code: 'text', hours: hours, carry: { oak: { history: data.history || [] } } });
            }).then(function () { retireLegacyOak(lp); });
          }).then(function () { d.close(true); toast('Your profile moved in. Welcome, ' + lp.name + '.'); }).catch(function () {});
        };
      }
    });
  }

  function needsTerms(p) { return p && p.agreed && (p.agreed.terms !== TERMS_V || p.agreed.privacy !== PRIVACY_V); }
  function termsUpdate(p) {
    dialog(function (d) {
      var minor = isMinor(p.age);
      d.show('<h2 id="ggp-title">We updated our terms</h2><p>Please take a look at the updated ' + TERMS_LINKS + ' before saving anything new.</p>' +
        (minor ? grownBlock(p.name, p.age) : '<label class="ggp-check"><input type="checkbox" id="ggp-agree"> <span>I have read and agree to the updated ' + TERMS_LINKS + '.</span></label>') +
        '<div class="ggp-row"><button type="button" class="ggp-b" data-x>Maybe later</button><button type="button" class="ggp-b ggp-go" data-go>Agree</button></div>');
      $(d, '[data-x]').onclick = function () { d.close(false); lock(); toast('Locked. Agree to the updated terms to keep saving.'); };
      $(d, '[data-go]').onclick = function () {
        var g = null;
        try { if (minor) g = readGrown(d); else if (!$(d, '#ggp-agree').checked) throw new Error('Please check the box to agree.'); } catch (e) { return d.msg(e.message); }
        run(d, function () { return g && g.grownPass ? rawFromPass(getP(g.grownId), g.grownPass) : null; }).then(function () {
          var q = getP(p.id); q.agreed = { date: todayStr(), terms: TERMS_V, privacy: PRIVACY_V, by: minor ? 'grownup' : 'self', grownup: minor ? getP(g.grownId).name : '' }; putP(q);
          d.close(true); toast('Thank you.');
        }).catch(function () {});
      };
    });
  }

  /* =====================================================================
     MANAGE
     ===================================================================== */
  /* ---------- BLD 1042 Shared Device Privacy: proof from a grown-up, the waiting removal, the only grown-up ---------- */
  var RMASK = 'gg-profiles-rm', RM_WAIT = 7 * 86400000;
  function rmAsks() { try { return JSON.parse(localStorage.getItem(RMASK)) || {}; } catch (e) { return {}; } }
  function rmAskSet(id, v) { var a = rmAsks(); if (v) a[id] = v; else delete a[id]; try { if (Object.keys(a).length) localStorage.setItem(RMASK, JSON.stringify(a)); else localStorage.removeItem(RMASK); } catch (e) {} }
  function rmAskClear(id) {
    var a = rmAsks()[id]; if (!a) return; rmAskSet(id, null);
    setTimeout(function () { toast('Your profile stays right here. The request to remove it, made ' + dayText(a.at) + ', is cleared.'); }, 600);
  }
  function dayText(t) { return new Date(t).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }); }
  function sameName(a, b) { return String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase() && !!String(a || '').trim(); }
  // A child's grown-ups who are on this device, or every grown-up here when none of them are.
  function grownOf(p) { var g = (p.grown || []).map(getP).filter(function (x) { return x && x.age === 'adult'; }); return g.length ? g : adults(); }
  // Kids (Maple and Aspen) whose only grown-up here is this one.
  function onlyKids(id) { return readList().filter(function (k) { if (!grownOpens(k.age)) return false; var g = (k.grown || []).filter(function (x) { var q = getP(x); return q && q.age === 'adult'; }); return g.length === 1 && g[0] === id; }); }
  function onlyWarn(id, canAdd) {
    var ks = onlyKids(id), g = getP(id); if (!ks.length || !g) return '';
    var names = ks.map(function (k) { return esc(k.name); }), list = names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0];
    return '<div class="ggp-note ggp-only"><p style="margin:0 0 6px"><b>' + esc(g.name) + ' is the only grown-up for ' + list + ' on this device.</b></p><p style="margin:0">Add another grown-up first, so someone here can still open ' + (ks.length > 1 ? 'their profiles' : esc(ks[0].name) + '\'s profile') + ', help with a forgotten ' + (ks.length > 1 || ks[0].code === 'pics' ? 'code' : 'passcode') + ', and see ' + (ks.length > 1 ? 'their' : esc(ks[0].name) + '\'s') + ' days tended. ' + (canAdd ? '' : 'In ' + (ks.length > 1 ? 'each child\'s' : esc(ks[0].name) + '\'s') + ' profile: Manage My Profile, then Add another grown-up.') + '</p>' +
      (canAdd ? '<p style="margin:8px 0 0;display:flex;flex-wrap:wrap;gap:8px">' + ks.filter(function (k) { return open[k.id]; }).map(function (k) { return '<button type="button" class="ggp-b" data-addfor="' + k.id + '">Add a Grown-up for ' + esc(k.name) + '</button>'; }).join('') + '</p>' : '') + '</div>';
  }
  // A grown-up confirms a change on a child's profile with their own passcode. done(G): G is { id, raw, data }.
  function grownProof(d, p, done, name, age, removing, back) {
    var ok = grownOf(p), nm = esc(name || p.name);
    var what = removing ? 'removes ' + nm + '\'s profile' : 'changes ' + nm + '\'s age';
    d.show('<h2 id="ggp-title">A Grown-up Confirms</h2>' +
      (ok.length ? '<p>Only a grown-up ' + what + '. A grown-up types their own ' + gpName(ok) + ' here.' + (age ? ' New age: ' + esc(ageName(age)) + '.' : '') + '</p><label class="ggp-l" for="ggp-gid">Grown-up</label><select id="ggp-gid">' + ok.map(function (a) { return '<option value="' + a.id + '">' + esc(a.name) + '</option>'; }).join('') + '</select><label class="ggp-l" for="ggp-gpass">Grown-up\'s ' + gpName(ok) + '</label><input type="password" id="ggp-gpass" autocomplete="current-password">'
        : '<p>A grown-up ' + what + '. Once a grown-up has a profile on this device, they confirm it here with their passcode.</p>') +
      '<div class="ggp-row"><button type="button" class="ggp-b" data-back>Back</button>' + (ok.length ? '<button type="button" class="ggp-b ggp-go" data-gok>Confirm</button>' : '') + '</div>');
    $(d, '[data-back]').onclick = function () { d.grownOk = null; if (back) back(); };
    if (!ok.length) return;
    function go() {
      var g = getP($(d, '#ggp-gid').value), gp = $(d, '#ggp-gpass').value;
      if (!gp) return d.msg('Type the grown-up\'s ' + codeName(g) + '.');
      run(d, function () { return rawFromPass(g, gp).then(function (gr) { return readVault(g.id, gr).then(function (gd) { return { id: g.id, raw: gr, data: gd }; }); }); })
        .then(function (G) { done(G); }).catch(function () {});
    }
    $(d, '[data-gok]').onclick = go;
    $(d, '#ggp-gpass').addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
  }
  function removeProfile(id) {
    rmAskSet(id, null);
    readList().forEach(function (q) { if (q.grown && q.grown.indexOf(id) > -1) { q.grown = q.grown.filter(function (g) { return g !== id; }); putP(q); } if (q.helpers && q.helpers.indexOf(id) > -1) { q.helpers = q.helpers.filter(function (g) { return g !== id; }); putP(q); } });
    Object.keys(open).forEach(function (o) { if (open[o].data.keys && open[o].data.keys[id]) { delete open[o].data.keys[id]; writeVault(o, open[o].raw, open[o].data); } });
    var wasActive = cur && cur.id === id;
    pkSet(id, null);   // BLD 1047: its Face ID lock on this device goes too
    dropP(id); delete open[id];
    if (window.GGGrowth && GGGrowth.forget) GGGrowth.forget(id);
    if (window.GGHouse && GGHouse.forget) GGHouse.forget(id);   // BLD 980
    return wasActive ? lock() : Promise.resolve(emit('change'));
  }
  function manage(id) {
    id = id || (cur && cur.id); var p = getP(id);
    if (!p || !open[id]) return openDialog();
    dialog(function (d) { view(d); });
    function view(d) {
      p = getP(id); var v = open[id].data, isAdult = p.age === 'adult', act = getP(cur.id);
      var kids = isAdult ? Object.keys(v.keys || {}).map(getP).filter(Boolean) : [];
      var grown = (p.grown || []).map(getP).filter(Boolean);
      d.show('<div style="display:flex;gap:14px;align-items:center"><button type="button" class="ggp-pic" style="width:76px;height:76px" id="ggp-pick" aria-label="Change picture">' + av(p.avatar, p.name, 68) + '</button><div><h2 id="ggp-title" style="margin:0">' + esc(p.name) + '</h2><span class="ggp-small">' + ageName(p.age) + ' profile' + (cur.id === id ? ', unlocked on this device' : ', opened by ' + esc(act.name)) + '</span></div></div>' +
        '<label class="ggp-l" for="ggp-name">Name</label><input type="text" id="ggp-name" maxlength="30" value="' + esc(p.name) + '">' +
        '<label class="ggp-l">Age</label><select id="ggp-age">' + AGES.map(function (a) { return '<option value="' + a.id + '"' + (a.id === p.age ? ' selected' : '') + '>' + a.name + ' (' + a.who + ')</option>'; }).join('') + '</select>' +
        (isAdult ? (function () { var t = treeOf(p), band = t === 'birch' ? 'young' : t === 'sequoia' ? 'older' : '', me = cur.id === id ? 'I am' : 'They are';
          return '<label class="ggp-check"><input type="checkbox" id="ggp-young"' + (band === 'young' ? ' checked' : '') + '> <span>' + me + ' 25 or younger</span></label>' +
            '<label class="ggp-check"><input type="checkbox" id="ggp-older"' + (band === 'older' ? ' checked' : '') + '> <span>' + me + ' 55 or older</span></label>' +
            '<div id="ggp-treepick"' + (band ? '' : ' hidden') + '><label class="ggp-l" for="ggp-tree">Tree</label><select id="ggp-tree">' + (BAND[band] || []).map(function (x) { return '<option value="' + x + '"' + (t === x ? ' selected' : '') + '>' + TREE[x].tool + ' (' + TREE[x].who + ')</option>'; }).join('') + '</select><span class="ggp-small">Sets where My tree opens. Check-ins already saved stay where they are.</span></div>'; })() : '') +
        (isAdult ? '<label class="ggp-l" for="ggp-email">Email, optional</label><input type="email" id="ggp-email" value="' + esc(v.email || '') + '" placeholder="Fills in contact forms on this site"><span class="ggp-small">It stays in your locked profile and is only sent if you send a form.</span>' : '') +
        '<div class="ggp-row"><button type="button" class="ggp-b ggp-go" data-save>Save changes</button></div>' +
        (cur.id === id || grownOpens(p.age) ? '<hr class="ggp-sep"><p style="margin:0 0 4px"><b>' + (grownOpens(p.age) ? 'Their Health and Ability' : 'Health and Ability') + '</b></p><p class="ggp-small">' + (grownOpens(p.age) ? 'Set it together with ' + esc(p.name) + ', so guides and practices that fit show first. It stays locked in this profile, and questions and scores stay the same.' : 'Choose what is part of your life right now, so guides and practices that fit show first. It stays locked in your profile, and questions and scores stay the same.') + '</p><button type="button" class="ggp-link" data-life>' + (grownOpens(p.age) ? 'Open Their Health and Ability' : 'Open Health and Ability') + '</button>' : '') +
        (cur.id === id && isAcct(p) ? '<hr class="ggp-sep"><p style="margin:0 0 4px"><b>Keep It Safe</b></p><p class="ggp-small">One password opens your tree: your Grounded Account password. Your account\'s 12 Root Words open it again if the password ever slips your mind. A backup file keeps everything for a lost or broken phone.</p>' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px"><button type="button" class="ggp-b" data-acwords>See My Root Words</button><button type="button" class="ggp-b" data-bkall>Save a Backup</button></div>' : '') +
        (cur.id === id && p.age === 'adult' ? '<div data-bioset></div>' : '') +
        (cur.id === id && rootOk(p) ? '<hr class="ggp-sep"><p style="margin:0 0 4px"><b>Keep It Safe</b></p><p class="ggp-small">' + (v.rootWords ? 'Your 12 Root Words open your profile if the passcode is ever forgotten. See them again after your passcode.' : 'Make 12 Root Words that open your profile if the passcode is ever forgotten. Nothing leaves this device.') + ' A backup file keeps everything for a lost or broken phone.</p>' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:8px"><button type="button" class="ggp-b" data-rw>' + (v.rootWords ? 'See My Root Words' : 'Make My Root Words') + '</button><button type="button" class="ggp-b" data-bkall>Save a Backup</button></div>' +
          (v.rootWords ? '<p class="ggp-small" style="margin-top:8px"><button type="button" class="ggp-link" data-rwnew>Make a new set of Root Words</button></p>' : '') : '') +
        (kids.filter(function (k) { return k.age !== 'adult'; }).length ? '<hr class="ggp-sep"><p><b>Kids you can open</b></p><p class="ggp-small">' + kids.filter(function (k) { return k.age !== 'adult'; }).map(function (k) { return esc(k.name); }).join(', ') + '</p>' : '') +
        (kids.filter(function (k) { return k.age === 'adult'; }).length ? '<hr class="ggp-sep"><p><b>People you help</b></p><p class="ggp-small">' + kids.filter(function (k) { return k.age === 'adult'; }).map(function (k) { return esc(k.name); }).join(', ') + '</p>' : '') +
        (isAdult && (p.helpers || []).length ? '<hr class="ggp-sep"><p><b>Helpers</b></p><p class="ggp-small">They open this profile in Willow, Birch, or Sequoia with their own passcode, and see only what you choose to share there.</p>' + (p.helpers || []).map(getP).filter(Boolean).map(function (h) { return '<p class="ggp-small" style="display:flex;justify-content:space-between;gap:10px;align-items:center"><span>' + esc(h.name) + '</span>' + (cur.id === id ? '<button type="button" class="ggp-link" data-rmhelper="' + h.id + '">Remove</button>' : '') + '</p>'; }).join('') : '') +
        (grownOpens(p.age) ? '<hr class="ggp-sep"><p><b>Grown-ups who can open this profile</b></p><p class="ggp-small">' + (grown.length ? grown.map(function (g) { return esc(g.name); }).join(', ') : 'None yet') + '</p><button type="button" class="ggp-link" data-addgrown>Add another grown-up</button>' : '') +
        '<hr class="ggp-sep"><div style="display:flex;flex-direction:column;align-items:flex-start;gap:10px">' +
        '<button type="button" class="ggp-link" data-code>' + (isAcct(p) ? 'Change My Password' : 'Change ' + (p.code === 'pics' ? 'picture code' : 'passcode')) + '</button>' +
        '<button type="button" class="ggp-b ggp-go" data-move>Move to Another Device</button>' +
        '<button type="button" class="ggp-link" data-backup>Download a locked backup</button>' +
        (isAdult && cur.id !== id ? '' : '<button type="button" class="ggp-link" data-rm style="color:var(--ggp-warn)">Remove this profile from this device</button>') + '</div>' +
        '<div class="ggp-row"><button type="button" class="ggp-b" data-x>Done</button></div>');
      $(d, '[data-x]').onclick = function () { d.close(true); };
      var olderBox = $(d, '#ggp-older'), youngBox = $(d, '#ggp-young');
      function bandPaint(band, pick) { $(d, '#ggp-treepick').hidden = !band; $(d, '#ggp-tree').innerHTML = (BAND[band] || []).map(function (x) { return '<option value="' + x + '"' + (x === pick ? ' selected' : '') + '>' + TREE[x].tool + ' (' + TREE[x].who + ')</option>'; }).join(''); }
      if (olderBox && youngBox) {
        youngBox.onchange = function () { if (youngBox.checked) olderBox.checked = false; bandPaint(youngBox.checked ? 'young' : '', 'birch'); };
        olderBox.onchange = function () { if (olderBox.checked) youngBox.checked = false; bandPaint(olderBox.checked ? 'older' : '', treeOf(p) === 'sequoia' ? 'sequoia' : 'oak'); };
      }
      $(d, '#ggp-pick').onclick = function () { loadAvatars(function () { GGAv.pick({ value: p.avatar, name: p.name, photo: true, prefer: isAdult ? 'bold' : 'friendly', onPick: function (val) { var q = getP(id); q.avatar = val; putP(q); emit('change'); view(d); } }); }); };
      $(d, '[data-save]').onclick = function () {
        var name = $(d, '#ggp-name').value.trim(), age = $(d, '#ggp-age').value;
        if (!name) return d.msg('Add a name.');
        if (readList().some(function (x) { return x.id !== id && x.name.toLowerCase() === name.toLowerCase(); })) return d.msg('Another profile already has that name.');
        if ((p.age === 'adult') !== (age === 'adult')) return d.msg('A profile can move between school ages, but not between Adult and kids or teens. Create a new profile instead.');
        // BLD 1042: only a grown-up changes a child's age (and so the tree): the grown-up who has this child open, or one
        // of the child's grown-ups typing their own passcode here.
        var byGrown = act && act.age === 'adult' && act.id !== id;
        if (isMinor(p.age) && age !== p.age && !byGrown && !d.grownOk) return grownProof(d, p, function (G) { view(d); $(d, '#ggp-name').value = name; $(d, '#ggp-age').value = age; d.grownOk = G; $(d, '[data-save]').click(); }, name, age, false, function () { view(d); });
        var G = d.grownOk && d.grownOk !== true ? d.grownOk : null; d.grownOk = null;
        var toPine = grownOpens(p.age) && age === 'pine';
        if (toPine) {
          if (!confirm('Moving to High school makes answers and journal private to ' + name + ', opened only with ' + name + '\'s own passcode. Continue?')) return;
          Object.keys(open).forEach(function (o) { if (open[o].data.keys && open[o].data.keys[id]) { delete open[o].data.keys[id]; writeVault(o, open[o].raw, open[o].data); } });
          if (G && G.data.keys && G.data.keys[id]) { delete G.data.keys[id]; writeVault(G.id, G.raw, G.data); }
        }
        var q = getP(id); q.name = name; q.age = age;
        if (isAdult) { var ob = $(d, '#ggp-older'), yb = $(d, '#ggp-young'), ts = $(d, '#ggp-tree'); if (ob && ob.checked && ts && ts.value === 'sequoia') q.tree = 'sequoia'; else if (yb && yb.checked && ts && ts.value === 'birch') q.tree = 'birch'; else delete q.tree; }
        putP(q);
        if (isAdult) { v.email = ($(d, '#ggp-email').value || '').trim(); }
        if (toPine && cur.id !== id) {   // the grown-up hands the key back: Pine opens with the teen's own passcode
          return save(id).then(function () { delete open[id]; emit('change'); d.close(true); toast('Saved. ' + name + '\'s Pine opens with ' + name + '\'s own passcode.'); });
        }
        save(id).then(function () { emit('change'); toast('Saved.'); view(d); });
      };
      var ag = $(d, '[data-addgrown]'); if (ag) ag.onclick = function () { addGrown(d); };
      var lf = $(d, '[data-life]'); if (lf) lf.onclick = function () { lifeGo(function () { GGLife.dialog(lifeTree(p), { id: id, forChild: grownOpens(p.age) }); }); };
      d.el.querySelectorAll('[data-rmhelper]').forEach(function (b) { b.onclick = function () { var h = getP(b.dataset.rmhelper); if (!h || !confirm('Remove ' + h.name + ' as a helper? They will no longer open ' + p.name + '\'s profile.')) return; removeHelper(id, h.id); toast(h.name + ' is no longer a helper.'); view(d); }; });
      $(d, '[data-code]').onclick = function () { if (isAcct(p)) { d.close(true); acctSheet('password'); return; } changeCode(d); };
      var acw = $(d, '[data-acwords]'); if (acw) acw.onclick = function () { d.close(true); acctSheet('account'); };
      var bs = $(d, '[data-bioset]'); if (bs) bioSet(bs, id, function () { view(d); });
      $(d, '[data-backup]').onclick = function () { backup(id); };
      $(d, '[data-move]').onclick = function () { moveDialog(id); };
      var rwb = $(d, '[data-rw]'); if (rwb) rwb.onclick = function () { rootPass(d, false); };
      var rwn = $(d, '[data-rwnew]'); if (rwn) rwn.onclick = function () { if (confirm('Make a new set of Root Words? The old set will no longer open this profile. Backups saved before keep the old set.')) rootPass(d, true); };
      var bka = $(d, '[data-bkall]'); if (bka) bka.onclick = function () { d.close(true); backupGo('make'); };
      var rmb = $(d, '[data-rm]'); if (rmb) rmb.onclick = function () { rmManage(d); };
    }
    // BLD 1042: removing from Manage My Profile. A grown-up or a teen types their own passcode; a child's profile takes a
    // grown-up (the one who has it open, or one typing their passcode). A grown-up who is a child's only grown-up sees
    // that first, with a way to add another grown-up.
    function rmManage(d) {
      var kidP = grownOpens(p.age), act = getP(cur.id), byGrown = kidP && act && act.age === 'adult' && act.id !== id;
      if (kidP && !byGrown) return grownProof(d, p, function () { rmGo(d, null); }, null, null, true, function () { view(d); });
      var warn = p.age === 'adult' ? onlyWarn(id, true) : '', own = cur.id === id;
      d.show('<h2 id="ggp-title">Remove ' + esc(p.name) + '\'s Profile?</h2>' +
        '<p>This erases ' + esc(p.name) + '\'s profile and everything saved in it from this device, for good. A backup file keeps a copy, opened with the passcode or Root Words from when it was made.</p>' +
        (acctCarried(id) ? '<p>' + esc(p.name) + '\'s profile is in your Grounded Account, so it leaves the account too and stays gone on every device.</p>' : '') + warn +
        (own ? '<label class="ggp-l" for="ggp-rmpass">' + (p.code === 'pics' ? 'Your picture code' : isAcct(p) ? 'Your password' : 'Your passcode') + '</label>' + (p.code === 'pics' ? '<div id="ggp-pad"></div>' : '<input type="password" id="ggp-rmpass" autocomplete="current-password">') : '') +
        '<div class="ggp-row"><button type="button" class="ggp-b" data-back>Back</button><button type="button" class="ggp-b ggp-go" data-rmgo>Remove Profile</button></div>');
      $(d, '[data-back]').onclick = function () { view(d); };
      d.el.querySelectorAll('[data-addfor]').forEach(function (b) { b.onclick = function () { d.close(true); manage(b.dataset.addfor); setTimeout(function () { var g = document.querySelector('.ggp-dlg [data-addgrown]'); if (g) g.click(); }, 60); }; });
      var code = null;
      if (own && p.code === 'pics') picPad(d, $(d, '#ggp-pad'), function (v) { code = v; });
      $(d, '[data-rmgo]').onclick = function () {
        var pass = own ? (p.code === 'pics' ? code : $(d, '#ggp-rmpass').value) : null;
        if (own && !pass) return d.msg(p.code === 'pics' ? 'Tap your three pictures.' : isAcct(p) ? 'Type your password.' : 'Type your passcode.');
        rmGo(d, pass);
      };
    }
    function rmGo(d, pass) {
      run(d, function () { return pass ? rawFromPass(getP(id), pass) : null; })
        .then(function () { return removeProfile(id); }).then(function () { d.close(true); toast('Profile removed.'); }).catch(function () {});
    }
    // Root Words (GWG BLD 780): the passcode first, then the words (made now when there are none yet, or anew).
    function rootPass(d, anew) {
      d.show('<h2 id="ggp-title">' + (anew ? 'New Root Words' : open[id].data.rootWords ? 'See My Root Words' : 'Make My Root Words') + '</h2><p>Type your passcode first, so only you see them.</p>' +
        '<label class="ggp-l" for="ggp-pass">Passcode</label><input type="password" id="ggp-pass" autocomplete="current-password">' +
        '<div class="ggp-row"><button type="button" class="ggp-b" data-back>Back</button><button type="button" class="ggp-b ggp-go" data-go>Continue</button></div>');
      $(d, '[data-back]').onclick = function () { view(d); };
      function go() {
        var pass = $(d, '#ggp-pass').value; if (!pass) return d.msg('Type your passcode.');
        run(d, function () { return rawFromPass(getP(id), pass).then(function () { return rootReady(id, anew); }); })
          .then(function (r) { view(d); return rootShow(id, r.words, !r.made); }).catch(function () {});
      }
      $(d, '[data-go]').onclick = go;
      $(d, '#ggp-pass').addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
    }
    function addGrown(d) {
      var others = adults().filter(function (a) { return (p.grown || []).indexOf(a.id) < 0; });
      d.show('<h2 id="ggp-title">Add a grown-up</h2>' + (others.length ? '<p>The grown-up types their own ' + gpName(others) + ' to confirm.</p><label class="ggp-l" for="ggp-gid">Grown-up</label><select id="ggp-gid">' + others.map(function (a) { return '<option value="' + a.id + '">' + esc(a.name) + '</option>'; }).join('') + '</select><label class="ggp-l" for="ggp-gpass">Their ' + gpName(others) + '</label><input type="password" id="ggp-gpass" autocomplete="current-password">' : '<p>Every grown-up on this device can already open this profile. Another grown-up can create their own profile first.</p>') +
        '<div class="ggp-row"><button type="button" class="ggp-b" data-back>Back</button>' + (others.length ? '<button type="button" class="ggp-b ggp-go" data-go>Add</button>' : '') + '</div>');
      $(d, '[data-back]').onclick = function () { view(d); };
      if (!others.length) return;
      $(d, '[data-go]').onclick = function () {
        var g = getP($(d, '#ggp-gid').value), gp = $(d, '#ggp-gpass').value;
        run(d, function () {
          return rawFromPass(g, gp).then(function (gr) { return readVault(g.id, gr).then(function (gd) { gd.keys = gd.keys || {}; gd.keys[id] = b64(open[id].raw); return writeVault(g.id, gr, gd); }); });
        }).then(function () { var q = getP(id); q.grown = (q.grown || []).concat(g.id); putP(q); toast(g.name + ' can now open ' + p.name + '\'s profile.'); view(d); }).catch(function () {});
      };
    }
    function changeCode(d) {
      var kid = p.code === 'pics', min = p.age === 'adult' || p.age === 'pine' ? 6 : 4, val = null, first = null;
      d.show('<h2 id="ggp-title">' + (kid ? 'New picture code' : 'New passcode') + '</h2>' +
        (kid ? '<div id="ggp-pad"></div><p class="ggp-small" id="ggp-again" style="text-align:center">Tap three pictures.</p>' : '<label class="ggp-l" for="ggp-p1">New passcode, at least ' + min + ' characters</label><input type="password" id="ggp-p1" autocomplete="new-password"><label class="ggp-l" for="ggp-p2">Type it again</label><input type="password" id="ggp-p2" autocomplete="new-password">') +
        '<div class="ggp-row"><button type="button" class="ggp-b" data-back>Back</button><button type="button" class="ggp-b ggp-go" data-go>Save</button></div>');
      $(d, '[data-back]').onclick = function () { view(d); };
      var pad = kid ? picPad(d, $(d, '#ggp-pad'), function (v2) {
        if (!v2) return; if (!first) { first = v2; $(d, '#ggp-again').textContent = 'Now the same three again.'; setTimeout(function () { pad.reset(); }, 350); }
        else if (v2 === first) { val = v2; $(d, '#ggp-again').textContent = 'Matched.'; } else { first = null; val = null; d.msg('Those did not match.'); setTimeout(function () { pad.reset(); }, 350); }
      }) : null;
      $(d, '[data-go]').onclick = function () {
        if (!kid) { var a = $(d, '#ggp-p1').value, b = $(d, '#ggp-p2').value; if (a.length < min) return d.msg('At least ' + min + ' characters.'); if (a !== b) return d.msg('The two do not match.'); val = a; }
        if (!val) return d.msg('Tap three pictures twice.');
        run(d, function () { return wrapRaw(val, open[id].raw).then(function (w) { var q = getP(id); q.salt = w.salt; q.wrap = w.wrap; putP(q); }); })
          .then(function () { toast('Saved. Old backups still open with the old code.'); view(d); }).catch(function () {});
      };
    }
  }

  /* ---------- Root Words for an open profile (GWG BLD 780) ---------- */
  // Resolves {words, made}: the kept words, or new ones locked in now (made true).
  function rootReady(id, anew) {
    var o = open[id], p = getP(id);
    if (!o || !rootOk(p)) return Promise.reject(new Error('Open the profile first.'));
    if (o.data.rootWords && p.rw && !anew) return Promise.resolve({ words: o.data.rootWords.split(' '), made: false });
    return rootMake(p, o.raw, o.data).then(function (words) { putP(p); return save(id).then(function () { emit('data'); return { words: words, made: true }; }); });
  }
  // GGP.rootWords(id): from Settings or a reminder, the passcode first, then the words.
  function rootWords(id) {
    id = id || (cur && cur.id); var p = getP(id);
    if (!p || !open[id] || !cur || cur.id !== id) return openDialog();
    if (isAcct(p)) { acctSheet('account'); return Promise.resolve(false); }   // BLD 1047: one set of Root Words, the account's
    if (!rootOk(p)) { toast('A grown-up keeps ' + p.name + '\'s tree safe.'); return Promise.resolve(false); }
    return new Promise(function (resolve) {
      var words = null, made = false;
      dialog(function (d) {
        var has = !!open[id].data.rootWords;
        d.show('<h2 id="ggp-title">' + (has ? 'See My Root Words' : 'Make My Root Words') + '</h2><p>' + (has ? 'Type your passcode first, so only you see them.' : '12 plain words that open your profile if the passcode is ever forgotten. Nothing leaves this device. Type your passcode first.') + '</p>' +
          '<label class="ggp-l" for="ggp-pass">Passcode</label><input type="password" id="ggp-pass" autocomplete="current-password">' +
          '<div class="ggp-row"><button type="button" class="ggp-b" data-x>Cancel</button><button type="button" class="ggp-b ggp-go" data-go>Continue</button></div>');
        $(d, '[data-x]').onclick = function () { d.close(false); };
        function go() {
          var pass = $(d, '#ggp-pass').value; if (!pass) return d.msg('Type your passcode.');
          run(d, function () { return rawFromPass(getP(id), pass).then(function () { return rootReady(id, false); }); })
            .then(function (r) { words = r.words; made = r.made; d.close(true); }).catch(function () {});
        }
        $(d, '[data-go]').onclick = go;
        $(d, '#ggp-pass').addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
      }, function () { if (words) rootShow(id, words, !made).then(function () { resolve(true); }); else resolve(false); });
    });
  }
  function rootState(id) { id = id || (cur && cur.id); var p = getP(id); if (isAcct(p)) return 'has'; if (!rootOk(p)) return ''; return p.rw && p.rw.salt ? 'has' : 'none'; }

  /* ---------- gentle reminders after big moments (GWG BLD 780) ----------
     Once each, kept in the vault (vault.keepSafe): a first check-in in any tree, and a month of tending. */
  var MONTH_DAYS = 30, ksT = null;
  function firstCheckin(v) {
    return ['oak', 'birch', 'pine', 'sequoia'].some(function (t) { return v[t] && Array.isArray(v[t].history) && v[t].history.length > 0; }) ||
      !!(v.willow && Array.isArray(v.willow.checkins) && v.willow.checkins.some(function (c) { return c && c.by !== 'observed'; }));
  }
  function firstTended(v) {
    var first = null;
    Object.keys(v || {}).forEach(function (t) {
      var r = v[t], days = r && typeof r === 'object' ? ((r.tend && r.tend.days) || (t === 'willow' ? r.days : null)) : null;
      if (!days || typeof days !== 'object') return;
      Object.keys(days).forEach(function (k) { var x = days[k]; if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || !x) return; if (typeof x === 'object' && !((x.d && x.d.length) || (x.a && x.a.length) || (x.done && x.done.length))) return; if (!first || k < first) first = k; });
    });
    return first;
  }
  function daysAgo(n) { var d = new Date(); d.setDate(d.getDate() - n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function keepSafeCheck() {
    clearTimeout(ksT);
    ksT = setTimeout(function () {
      var p = cur && getP(cur.id), o = p && open[p.id]; if (!o || !rootOk(p) || document.querySelector('.ggr-remind,.ggr-back')) return;
      // BLD 927: one note at a time. A page that has a window or a check-in open says so (GGRemindWait), and the note waits.
      try { if (typeof window.GGRemindWait === 'function' && window.GGRemindWait()) { keepSafeCheck(); return; } } catch (e) {}
      var v = o.data, ks = v.keepSafe || {}, moment = null, lead = '';
      var ft = firstTended(v);
      if (!ks.first && firstCheckin(v)) { moment = 'first'; lead = 'Your first check-in is saved.'; }
      else if (!ks.month && ft && ft <= daysAgo(MONTH_DAYS)) { moment = 'month'; lead = 'A month of tending your tree.'; }
      if (!moment) return;
      v.keepSafe = ks; ks[moment] = todayStr();
      writeVault(p.id, o.raw, v).then(function () {
        needRoot().then(function (R) {
          R.remind({ lead: lead, wordsLabel: p.rw ? 'See My Root Words' : 'Make My Root Words', onBackup: function () { backupGo('make'); }, onWords: function () { rootWords(p.id); } });
        }, function () {});
      });
    }, 1500);
  }

  /* ---------- backups (still locked) ---------- */
  function backup(id) {
    id = id || (cur && cur.id); var p = getP(id); if (!p) return;
    var run2 = open[id] ? save(id) : Promise.resolve();
    run2.then(function () {
      var file = { app: 'grounded-profile', v: 1, saved: new Date().toISOString(), profile: p, box: JSON.parse(localStorage.getItem(BOX + id) || 'null') };
      var blob = new Blob([JSON.stringify(file)], { type: 'application/json' }), a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = 'grounded-profile-' + slug(p.name) + '-' + todayStr() + '.json';
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
      toast('Backup downloaded. It stays locked with the ' + codeName(p) + '.');
    });
  }
  function restore(done) {
    var inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
    inp.onchange = function () {
      var f = inp.files[0]; if (!f) return; var r = new FileReader();
      r.onload = function () {
        try {
          var j = JSON.parse(r.result); if (j.app !== 'grounded-profile' || !j.profile || !j.profile.wrap) throw 0;
          var ex = getP(j.profile.id);
          if (ex && !confirm('This replaces ' + ex.name + '\'s profile on this device with the backup from ' + new Date(j.saved).toLocaleDateString() + '. Continue?')) return;
          putP(j.profile); if (j.box) localStorage.setItem(BOX + j.profile.id, JSON.stringify(j.box));
          if (cur && cur.id === j.profile.id) lock(true);
          toast(j.profile.name + '\'s profile is restored. Open it with its ' + (isAcct(j.profile) ? 'password' : 'passcode or Root Words') + '.'); done && done();
        } catch (e) { alert('That file is not a Grounded profile backup.'); }
      };
      r.readAsText(f);
    };
    inp.click();
  }

  /* ---------- Move to Another Device (GWG BLD 922) ----------
     One locked file for this profile, made the same way as Download a locked backup. This browser's Membership
     (GGMember.carry: the Member lock key, kind, and end date) rides inside the profile's own sealed vault box as
     vault.moveCarry, so only this profile's passcode or Root Words open it; it never sits in clear text, in a link, or in
     the QR code. Picture code profiles move without Membership, since three pictures make a short lock.
     Where the browser shares files (Safari on a Mac, iPhone, iPad), Send My Profile opens the share sheet, so AirDrop
     works; elsewhere it downloads. The QR code and link open /home/#bring-in on the other device: Bring In My Profile,
     open the file, then the passcode. When that profile opens there and the browser has no Membership open,
     GGMember.adopt opens it from the file, and moveCarry leaves the vault. */
  var BRING_URL = 'https://growwithgrounded.com/home/#bring-in', BRING_SHOW = 'growwithgrounded.com/home/#bring-in';
  var BRING = false;
  try { if (location.hash === '#bring-in') { BRING = true; history.replaceState(history.state, '', location.pathname + location.search); } } catch (e) {}
  function moveFile(id) {
    var p = getP(id); if (!p || !open[id]) return Promise.reject(new Error('Open this profile first.'));
    var M = window.GGMember, wantM = p.code !== 'pics' && M && M.carry && M.has && M.has();
    return save(id).then(function () { return wantM ? M.carry() : null; }).then(function (mc) {
      var data = Object.assign({}, open[id].data); delete data.moveCarry;
      if (mc) data.moveCarry = { member: mc, at: Date.now() };
      return rawKey(open[id].raw).then(function (k) { return seal(k, enc.encode(JSON.stringify(data))); }).then(function (box) {
        var file = { app: 'grounded-profile', v: 1, move: 1, saved: new Date().toISOString(), profile: getP(id), box: box };
        var name = 'grounded-profile-' + slug(p.name) + '-' + todayStr() + '.json';
        var blob = new Blob([JSON.stringify(file)], { type: 'application/json' }), f = null;
        try { f = new File([blob], name, { type: 'application/json' }); } catch (e) {}
        return { blob: blob, file: f, name: name, member: !!mc };
      });
    });
  }
  function shareOk(f) { try { return !!(f && navigator.share && navigator.canShare && navigator.canShare({ files: [f] })); } catch (e) { return false; } }
  function nativeApp() { try { var C = window.Capacitor; return !!(C && C.isNativePlatform && C.isNativePlatform() && window.GGApp && GGApp.share); } catch (e) { return false; } }
  var QRP = null;
  function needQR() {
    if (window.qrcode) return Promise.resolve(true);
    if (!QRP) QRP = new Promise(function (ok) { var s = document.createElement('script'); s.src = HOME + '/shared/vendor/qrcode.js?v=b921'; s.onload = function () { ok(!!window.qrcode); }; s.onerror = function () { QRP = null; s.remove(); ok(false); }; document.head.appendChild(s); });
    return QRP;
  }
  function qrSvg(text) { var q = window.qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true, alt: 'QR code for Bring In My Profile' }); }
  function moveDialog(id) {
    id = id || (cur && cur.id); var p = getP(id);
    if (!p || !open[id]) return openDialog();
    var M = window.GGMember, member = !!(M && M.has && M.has()), pics = p.code === 'pics', made = null;
    dialog(function (d) {
      d.show('<h2 id="ggp-title">Move to Another Device</h2>' +
        '<p>' + (cur && cur.id === id ? 'Your profile' : esc(p.name) + '\'s profile') + ' goes as one locked file. On the other device it opens with ' + (pics ? 'the same picture code' : isAcct(p) ? 'the same password' : 'the same passcode' + (p.rw ? ' or Root Words' : '')) + '.</p>' +
        '<p class="ggp-step">1. Send the file</p>' +
        '<div class="ggp-row" style="justify-content:flex-start;margin-top:6px"><button type="button" class="ggp-b ggp-go" data-send disabled>Send My Profile</button></div>' +
        '<p class="ggp-small" id="ggp-how" style="margin-top:8px">Getting the file ready...</p>' +
        (member ? '<p class="ggp-note" id="ggp-mline">' + (pics ? 'Membership opens on the other device with your Membership code.' : 'Getting your Membership ready to come along...') + '</p>' : '') +
        '<hr class="ggp-sep"><p class="ggp-step">2. On the other device</p>' +
        '<div class="ggp-qrrow"><div class="ggp-qr" id="ggp-qr" role="img" aria-label="QR code that opens Bring In My Profile"></div>' +
        '<div class="ggp-qrtext"><p class="ggp-small">Scan this with the camera, or open this link in the browser there:</p><p class="ggp-small"><a href="' + BRING_URL + '" class="ggp-bring" data-bringlink>' + BRING_SHOW + '</a></p><p class="ggp-small"><button type="button" class="ggp-link" data-copy>Copy Link</button></p></div></div>' +
        '<ol class="ggp-steps"><li>The link opens Bring In My Profile.</li><li>Open the file you sent.</li><li>Enter your ' + codeName(p) + ', and everything is there.</li></ol>' +
        '<div class="ggp-row"><button type="button" class="ggp-b" data-x>Done</button></div>');
      $(d, '[data-x]').onclick = function () { d.close(true); };
      $(d, '[data-copy]').onclick = function () {
        var b = this; Promise.resolve().then(function () { return navigator.clipboard.writeText(BRING_URL); }).then(function () { b.textContent = 'Link Copied'; }, function () { b.textContent = BRING_URL; });
      };
      needQR().then(function (ok) { var q = $(d, '#ggp-qr'); if (!q) return; if (ok) { try { q.innerHTML = qrSvg(BRING_URL); } catch (e) { q.hidden = true; } } else q.hidden = true; });
      moveFile(id).then(function (m) {
        made = m; var send = $(d, '[data-send]'), how = $(d, '#ggp-how'), ml = $(d, '#ggp-mline'); if (!send) return;
        var sheet = nativeApp() || shareOk(m.file);
        how.textContent = sheet ? 'Choose AirDrop to send it to your nearby iPhone, iPad, or Mac. Messages, Mail, and Save to Files work too.'
          : 'It saves to your Downloads. Then send it to your other device by email, iCloud Drive, or a USB drive.';
        if (ml && !pics) ml.textContent = m.member ? 'Your Membership comes along, locked inside the file.' : 'Membership opens on the other device with your Membership code.';
        send.disabled = false;
        send.onclick = function () {
          var done = function () { if (how) how.textContent = sheet ? 'Sent. Now open Bring In My Profile on the other device.' : 'Saved to your Downloads as ' + m.name + '. Now send it to your other device and open Bring In My Profile there.'; };
          if (nativeApp()) { Promise.resolve(GGApp.share(m.blob, m.name, 'My Grounded Profile')).then(done, function () {}); return; }
          if (sheet) {
            navigator.share({ files: [m.file], title: 'My Grounded Profile' }).then(done, function (e) { if (e && e.name !== 'AbortError') { download(m); done(); } });
            return;
          }
          download(m); done();
        };
      }, function (e) { var how = $(d, '#ggp-how'); if (how) how.textContent = e && e.message ? e.message : 'Something went wrong. Try again.'; });
    });
    function download(m) {
      var a = document.createElement('a'); a.href = URL.createObjectURL(m.blob); a.download = m.name;
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
    }
  }
  function bringIn() {
    dialog(function (d) { first(d); });
    function first(d) {
      d.show('<h2 id="ggp-title">Bring In My Profile</h2><p>Bring your profile here from your other device. It stays locked the whole way, and opens with its own password or passcode.</p>' +
        '<ol class="ggp-steps"><li>Open the file you sent. On an iPhone or iPad it is in Files, usually in Downloads. On a computer, look in Downloads or your email.</li><li>Enter your password or passcode, and your profile opens here.</li></ol>' +
        '<p class="ggp-small">A backup saved on this device? <button type="button" class="ggp-link" data-ldbk>Load a Backup</button></p>' +
        '<div class="ggp-row"><button type="button" class="ggp-b" data-x>Cancel</button><button type="button" class="ggp-b ggp-go" data-file>Open the File</button></div>');
      $(d, '[data-x]').onclick = function () { d.close(false); };
      $(d, '[data-ldbk]').onclick = function () { d.close(false); backupGo('pick'); };
      $(d, '[data-file]').onclick = function () {
        var inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
        inp.onchange = function () { var f = inp.files && inp.files[0]; if (f) read(d, f); };
        inp.click();
      };
    }
    function read(d, f) {
      var r = new FileReader();
      r.onload = function () {
        var j = null; try { j = JSON.parse(r.result); } catch (e) {}
        if (j && j.app === 'grounded-profile' && j.profile && j.profile.id && j.profile.wrap && j.box) return place(d, j);
        if (j && j.app === 'grow-with-grounded-backup') { d.close(false); return backupGo('load', f); }
        d.msg('Choose the Grounded profile file you sent from your other device. Its name starts with grounded-profile.');
      };
      r.onerror = function () { d.msg('That file could not be read. Try again.'); };
      r.readAsText(f);
    }
    function place(d, j) {
      var id = j.profile.id, ex = getP(id);
      if (!ex) return put(d, j);
      var when = j.saved ? new Date(j.saved).toLocaleDateString() : 'your other device';
      d.show('<h2 id="ggp-title">' + esc(ex.name) + ' Is Already Here</h2><p>Replace this device\'s copy with the one you brought?</p>' +
        '<p class="ggp-small">The one you brought is from ' + esc(when) + '. Keeping this device\'s copy leaves everything here just as it is.</p>' +
        '<div class="ggp-row"><button type="button" class="ggp-b" data-keep>Keep This Device\'s Copy</button><button type="button" class="ggp-b ggp-go" data-swap>Replace With the One I Brought</button></div>');
      $(d, '[data-keep]').onclick = function () { d.close(false); toast('Everything on this device stays as it is.'); };
      $(d, '[data-swap]').onclick = function () { put(d, j); };
    }
    function put(d, j) {
      var id = j.profile.id;
      try { putP(j.profile); localStorage.setItem(BOX + id, JSON.stringify(j.box)); } catch (e) { return d.msg('This device is out of space. Free some room and try again.'); }
      var step = cur && cur.id === id ? lock(true) : Promise.resolve(emit('change'));
      step.then(function () { d.close(true); toast(j.profile.name + '\'s profile is here. Enter the ' + codeName(j.profile) + ' to open it.'); setTimeout(function () { openDialog({ id: id }); }, 250); });
    }
  }
  // When a moved profile opens here, its Membership opens too (only when this browser has none open).
  function carryIn(id) {
    var o = open[id], mc = o && o.data && o.data.moveCarry, M = window.GGMember;
    if (!mc || !M || !M.adopt) return;
    M.adopt(mc.member).then(function (r) {
      if (!r || r.why === 'offline' || r.why === 'none' || r.why === 'renew') return; // tries again the next time it opens
      if (open[id] && open[id].data.moveCarry) { delete open[id].data.moveCarry; writeVault(id, open[id].raw, open[id].data); }
      if (r.ok && !r.already) setTimeout(function () { toast('Membership is open on this device too.'); }, 3500);
    });
  }

  /* One Grow With Grounded Backup (shared/gg-backup.js), loaded only when someone asks for it. */
  function backupGo(act, opts) {
    var run = function () { if (window.GGBackup) GGBackup[act](opts); };
    if (window.GGBackup) return run();
    var s = document.createElement('script'); s.src = HOME + '/shared/gg-backup.js?v=c140'; s.onload = run;
    s.onerror = function () { toast('The backup tool could not load. Check the connection and try again.'); };
    document.head.appendChild(s);
  }
  window.GGBackupGo = backupGo;

  /* Health and Ability (shared/gg-life.js), loaded when Manage my profile opens it, if the page has not already. */
  function lifeGo(fn) {
    if (window.GGLife) return fn();
    var s = document.querySelector('script[data-gglife]');
    if (!s) { s = document.createElement('script'); s.src = HOME + '/shared/gg-life.js?v=c197'; s.setAttribute('data-gglife', '1'); document.head.appendChild(s); }
    s.addEventListener('load', function () { if (window.GGLife) fn(); });
    s.addEventListener('error', function () { toast('That could not load. Check the connection and try again.'); });
  }
  function lifeTree(p) { return !p ? 'oak' : p.age === 'adult' ? treeOf(p) : p.age; }

  /* =====================================================================
     NAVIGATION BUTTON
     ===================================================================== */
  var navBtn = null, pop = null, siBtn = null;
  function mountNav() {
    if (navBtn || document.body.hasAttribute('data-no-profiles')) return;
    var menu = document.getElementById('site-menu') || document.querySelector('.site-menu');
    if (!menu) return;
    addCSS();
    navBtn = document.createElement('button'); navBtn.type = 'button'; navBtn.className = 'ggp-btn ggp-root'; navBtn.setAttribute('aria-haspopup', 'true'); navBtn.setAttribute('aria-expanded', 'false');
    var anchor = document.querySelector('.gg-theme') || document.querySelector('.size-btn') || document.getElementById('size-btn') || document.querySelector('.menu-btn');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(navBtn, anchor);
    else if (menu.parentNode) menu.parentNode.appendChild(navBtn);
    // BLD 1126: the Sign In pill sits just before the account button; it opens the sign in sheet in The Grounded Way
    // (/home/#signin, which BLD 1124 built; inside The Grounded Way the same address opens the sheet in place)
    if (LIVE) {
      siBtn = document.createElement('a'); siBtn.className = 'ggp-signin ggp-root'; siBtn.href = HOME + '/home/#signin'; siBtn.textContent = 'Sign In'; siBtn.hidden = true;
      navBtn.parentNode.insertBefore(siBtn, navBtn);
    }
    pop = document.createElement('div'); pop.className = 'ggp-pop ggp-root'; pop.hidden = true; pop.setAttribute('role', 'menu'); document.body.appendChild(pop);
    navBtn.addEventListener('click', function (e) { e.stopPropagation(); if (pop.hidden) showPop(); else hidePop(); });
    document.addEventListener('click', function (e) { if (!pop.hidden && !pop.contains(e.target)) hidePop(); });
    // one menu at a time: the Services or Tools panel, or the phone menu, opening closes this one; this one opening closes them
    document.addEventListener('gg:menu-open', function (e) { if (!pop.hidden && !(e.detail && e.detail.from === 'profiles')) hidePop(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) { hidePop(); navBtn.focus(); } });
    window.addEventListener('resize', hidePop);
    paintNav();
  }
  /* BLD 1126 (Chris, December 2, 2026): signed out, the header shows Sign In on every page; signed in, the account button
     as before. A device with profiles on it, or a profile open, keeps the account button beside Sign In, so those
     profiles stay one tap away in its menu. Before the account files finish loading, a device that never signed in shows
     Sign In at once; one that has signed in before waits for them, so a signed in person never sees Sign In flash. */
  function signedOut() {
    if (!LIVE) return false;
    if (AC.booted || AC.failed) return !acIn();
    return !Object.keys(knownGet()).length;
  }
  function paintNav() {
    if (!navBtn) return;
    var p = cur && getP(cur.id), out = signedOut(), n = readList().length + legacyOak().length;
    if (siBtn) siBtn.hidden = !out;
    navBtn.hidden = out && !p && !n;
    document.documentElement.classList.toggle('ggp-both', !!siBtn && !siBtn.hidden && !navBtn.hidden);
    if (p) { navBtn.innerHTML = av(p.avatar, p.name, 36) + '<span class="ggp-dot" aria-hidden="true"></span>'; navBtn.setAttribute('aria-label', p.name + '\'s profile is open. Profile menu'); navBtn.title = p.name; navBtn.style.borderColor = 'transparent'; }
    else { navBtn.innerHTML = PERSON_SVG; navBtn.setAttribute('aria-label', out ? 'Profiles here. Profile menu' : 'My Account. Account menu'); navBtn.title = out ? 'Your Profiles' : 'My Account'; navBtn.style.borderColor = ''; }
    if (navBtn.hidden) hidePop();
  }
  function hidePop() { if (pop && !pop.hidden) { pop.hidden = true; navBtn.setAttribute('aria-expanded', 'false'); } }
  function showPop() { try { document.dispatchEvent(new CustomEvent('gg:menu-open', { detail: { from: 'profiles' } })); } catch (e) {}
    var p = cur && getP(cur.id), html = '';
    function item(act, label, extra) { return '<button type="button" class="ggp-item" role="menuitem" data-a="' + act + '"' + (extra || '') + '>' + label + '</button>'; }
    function link(href, label) { return '<a class="ggp-item" role="menuitem" href="' + HOME + href + '">' + label + '</a>'; }
    if (p) {
      var a = AGE[p.age] || AGE.adult, v = open[p.id].data, nSaved = Object.keys((v.stories || {}).saved || {}).length;
      html += '<div class="ggp-who">' + av(p.avatar, p.name, 48) + '<div><b>' + esc(p.name) + '</b><small>' + a.name + '. Unlocked on this device, and locks after 20 minutes away.</small></div></div>';
      // BLD 963 (Kaden, through Chris, November 10, 2026: he could not find Membership, Household, and the rest): the account
      // places lead the menu, each opening its own sheet inside The Grounded Way. Sign Out shows once signed in to an account.
      var kidP = p.age === 'maple' || p.age === 'aspen', acc = LIVE && window.GGAccount && typeof GGAccount.state === 'function', inA = acc && GGAccount.state() !== 'out';
      if (acc && !kidP) html += inA ? link('/home/#me=account', 'My Account') : link('/home/#signin', 'Sign In');   // BLD 1124: Sign In opens the sign in sheet in one tap
      if (!kidP) html += link('/home/#me=membership', 'Membership');
      if (!kidP) html += link('/home/#me=household', 'Household');
      html += link('/home/#me=settings', 'Settings');
      // BLD 1236 (Chris, January 2, 2027: "we should have a link to the field guide"): Field Guide sits after Settings, before
      // Sign Out, for every grown-up with a profile open (no kid or teen tree). The Field Guide's lock screen says who it is for.
      if (!kidP && p.age !== 'pine') html += link('/field-guide/', 'Field Guide');
      if (inA) html += item('signout', 'Sign Out');
      html += '<div class="ggp-h">Your Grounded Way</div>';
      // BLD 935 (audit M6): inside The Grounded Way the menu skips Open The Grounded Way; My Growth Plan replaces the old tree app name.
      if (!/^\/home\//.test(location.pathname)) html += link('/home/', 'Open The Grounded Way');
      if (p.age !== 'maple' && p.age !== 'aspen') html += link('/home/#week', 'My Week');
      html += link('/grove/', 'The Grove');
      if (p.age !== 'maple' && p.age !== 'aspen') html += link('/home/#grow', 'My Growth Plan');
      // BLD 1198: Willow rests in the Field Guide's vault, so its links show only on Willow's own page there.
      var WL = /^\/field-guide\/vault\/willow\//.test(location.pathname) ? location.pathname.replace(/[^/]*$/, '') : '';
      if (WL && v.willow && v.willow.started) html += link(WL, 'My tree in Willow');
      helping().map(getP).filter(Boolean).forEach(function (q) { var sq = seqHelp(q.id), bh = birchHelp(q.id), oh = oakHelp(q.id); if (sq || bh || oh) html += link('/home/', 'Helping ' + esc(q.name)); if (WL && ((!sq && !bh && !oh) || (open[q.id].data.willow && open[q.id].data.willow.started))) html += link(WL + '#for=' + q.id, (q.shared && q.shared.remembered ? 'Remembering ' : 'Caring for ') + esc(q.name) + ' in Willow'); });
      html += item('manage', isAcct(p) ? 'Your Tree' : 'Manage My Profile');   // BLD 1075: an account's tree is part of My Account
      var kids = Object.keys(open).filter(function (k) { return k !== p.id; }).map(getP).filter(function (k) { return k && k.age !== 'adult'; });
      if (kids.length) { html += '<div class="ggp-h">Kids you care for</div>' + kids.map(function (k) { return item('as', av(k.avatar, k.name, 28) + '<span>Switch to ' + esc(k.name) + '</span>', ' data-id="' + k.id + '"'); }).join(''); }
      html += '<div class="ggp-h">This device</div>' + item('switch', /^\/(?:field-guide\/vault\/)?(willow|grove|heartwood|live)(\/|$)/.test(location.pathname) ? 'Who Is Tending?' : 'Switch Account') + item('move', 'Move to Another Device') + item('bk', 'Back Up Everything') + item('ld', 'Load a Backup') + item('lock', 'Lock');
    } else {
      var n = readList().length + legacyOak().length;
      html += '<div class="ggp-who">' + '<span style="display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:var(--ggp-gold-soft);color:var(--ggp-gold)">' + PERSON_SVG + '</span><div><b>' + (n ? 'Welcome Back' : 'Welcome to Grounded') + '</b><small>' + (n ? 'Open your profile here, or Sign In to your Grounded Account.' : 'Get Started with your own tree, or Sign In, and your tree is here.') + '</small></div></div>';
      // BLD 1124 (Chris, December 2, 2026: "you either sign in or sign up"): signed out, the menu offers Get Started and
      // Sign In, one tap each, on every page. Bring In My Profile lives in Settings in The Grounded Way (and /home/#bring-in).
      // Once a profile is on this device, Open a Profile and the backup items join.
      var si = LIVE ? link('/home/#signin', 'Sign In') : '';
      if (n) html += link('/home/', 'Open The Grounded Way') + item('open', 'Open a Profile') + si + item('bk', 'Back Up Everything') + item('ld', 'Load a Backup');
      else html += link('/home/#start', 'Get Started') + si;
    }
    pop.innerHTML = html;
    pop.querySelectorAll('[data-a]').forEach(function (b) {
      b.onclick = function () {
        hidePop(); var act = b.dataset.a;
        if (act === 'manage') manage();
        else if (act === 'switch' && window.GGHome && typeof GGHome.openWho === 'function' && /^\/home\//.test(location.pathname)) GGHome.openWho();   // BLD 1075: Switch Account
        else if (act === 'switch' || act === 'open') openDialog();
        else if (act === 'create') createDialog();
        else if (act === 'restore') restore(function () { openDialog(); });
        else if (act === 'move') moveDialog();
        else if (act === 'bring') bringIn();
        else if (act === 'bk') backupGo('make');
        else if (act === 'ld') backupGo('pick');
        else if (act === 'signout') { if (window.confirm('Sign out of your Grounded Account on this device? Your profiles stay here, still locked.')) GGAccount.signOut({ erase: false }).then(function () { toast('Signed out. Everything here stays locked on this device.'); }, function () { toast('That did not sign out. Try again from My Account.'); }); }
        else if (act === 'lock') lock().then(function () { toast('Locked. Everything is safe on this device.'); });
        else if (act === 'as') { var k = getP(b.dataset.id); openWithRaw(k.id, open[k.id].raw, cur.until).then(function () { toast('Now in ' + k.name + '\'s profile.'); }); }
      };
    });
    pop.hidden = false; navBtn.setAttribute('aria-expanded', 'true');
    var r = navBtn.getBoundingClientRect(), w = pop.offsetWidth;
    pop.style.top = (r.bottom + window.scrollY + 8) + 'px';
    pop.style.left = (Math.max(10, Math.min(r.right - w, window.innerWidth - w - 10)) + window.scrollX) + 'px';
    var f = pop.querySelector('button,a'); if (f) f.focus();
  }

  /* =====================================================================
     PAGE FEATURES: stories, contact forms, home welcome
     ===================================================================== */
  function vaultNow() { return cur && open[cur.id] ? open[cur.id].data : null; }
  function storyInfo(el) {
    if (el._ggp) return el._ggp;
    var h = el.querySelector('h1,h2,h3'); if (!h) return null;
    var sub = el.querySelector('a[href*="stories.html#"]'), prev = el.querySelector('a[href$=".html"]');
    return (el._ggp = { t: h.textContent.trim(), s: slug(h.textContent), u: (prev && prev.getAttribute('href')) || (sub && sub.href) || location.pathname });
  }
  function markRead(s) { var v = vaultNow(); if (!v) return; v.stories = v.stories || { saved: {}, read: {} }; v.stories.read = v.stories.read || {}; if (!v.stories.read[s]) { v.stories.read[s] = todayStr(); save(cur.id); } }
  function paintStories() {
    var cards = document.querySelectorAll('article.card.story');
    var storyPage = !document.querySelector('.theme-filter') && document.querySelector('script[src*="read.js"]') && document.querySelector('main h1');
    var v = vaultNow(), st = v ? (v.stories || { saved: {}, read: {} }) : null;
    cards.forEach(function (c) {
      var info = storyInfo(c); if (!info) return;
      var btn = c.querySelector('.ggp-story-save:not(#ggp-page-save)'), tag = c.querySelector('.ggp-read-tag');
      if (!v) { if (btn) btn.remove(); if (tag) tag.remove(); return; }
      if (!btn) {
        btn = document.createElement('button'); btn.type = 'button'; btn.className = 'ggp-story-save';
        (c.querySelector('.card-actions') || c).appendChild(btn);
        btn.onclick = function () { var vv = vaultNow(); if (!vv) return; var s2 = vv.stories.saved; if (s2[info.s]) delete s2[info.s]; else s2[info.s] = { t: info.t, u: info.u, d: todayStr() }; save(cur.id); paintStories(); };
        c.querySelectorAll('a[href*="stories.html#"],a[href$=".html"]').forEach(function (l) { l.addEventListener('click', function () { markRead(info.s); }); });
      }
      var on = !!(st.saved || {})[info.s];
      btn.setAttribute('aria-pressed', String(on)); btn.textContent = on ? 'Saved' : 'Save for later';
      var h = c.querySelector('h3');
      if ((st.read || {})[info.s]) { if (!tag && h) { tag = document.createElement('span'); tag.className = 'ggp-read-tag'; tag.textContent = 'Read'; h.appendChild(tag); } }
      else if (tag) tag.remove();
    });
    // a "Saved" filter on the Stories page
    var filter = document.querySelector('.theme-filter');
    if (filter && cards.length) {
      var sb = filter.querySelector('.ggp-saved-filter');
      if (!v) { if (sb) { if (sb.getAttribute('aria-pressed') === 'true') filter.querySelector('button').click(); sb.remove(); } }
      else {
        if (!sb) {
          sb = document.createElement('button'); sb.type = 'button'; sb.className = 'ggp-saved-filter'; filter.appendChild(sb);
          sb.onclick = function () {
            filter.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === sb)); });
            var saved = (vaultNow().stories || {}).saved || {};
            document.querySelectorAll('article.card.story').forEach(function (c) { var i = storyInfo(c); c.hidden = !(i && saved[i.s]); });
          };
          if (location.hash === '#saved') setTimeout(function () { sb.click(); filter.scrollIntoView({ block: 'start' }); }, 50);
        }
        var n = Object.keys(st.saved || {}).length; sb.textContent = 'Saved' + (n ? ' (' + n + ')' : '');
        if (sb.getAttribute('aria-pressed') === 'true') sb.onclick();
      }
    }
    // a story preview page
    if (storyPage && v) {
      var h1 = document.querySelector('main h1'), s = h1._ggs || (h1._ggs = slug(h1.textContent));
      markRead(s);
      var b = document.getElementById('ggp-page-save');
      if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'ggp-page-save'; b.className = 'ggp-story-save'; h1.insertAdjacentElement('afterend', b);
        b.onclick = function () { var vv = vaultNow(); if (!vv) return; var s2 = vv.stories.saved; if (s2[s]) delete s2[s]; else s2[s] = { t: h1.textContent.trim(), u: location.pathname.split('/').pop(), d: todayStr() }; save(cur.id); paintStories(); }; }
      var on2 = !!((vaultNow().stories || {}).saved || {})[s]; b.setAttribute('aria-pressed', String(on2)); b.textContent = on2 ? 'Saved' : 'Save for later';
    } else if (storyPage) { var old = document.getElementById('ggp-page-save'); if (old) old.remove(); }
  }
  function fillForms() {
    var p = cur && getP(cur.id), v = vaultNow(); if (!p || p.age !== 'adult') return;
    document.querySelectorAll('form#inquiry, form.inquiry').forEach(function (f) {
      var n = f.querySelector('input[name="name"]'), e = f.querySelector('input[name="email"]');
      if (n && !n.value) n.value = p.name;
      if (e && !e.value && v.email) e.value = v.email;
    });
  }
  function welcome() {
    var isHome = /(^\/$|\/index\.html$)/.test(location.pathname) && document.querySelector('.hero');
    var box = document.getElementById('ggp-welcome');
    var p = cur && getP(cur.id);
    if (!isHome) return;
    if (!p) { if (box) box.remove(); return; }
    // Your tree is yours. The grove is ours. (Rebrand Session 5)
    var v = vaultNow(), chips = [], ta = toolOf(p), sq = ta.tool === 'Sequoia', pn = ta.tool === 'Pine', bc = ta.tool === 'Birch';
    chips.push(['/home/', 'Tend my tree']);
    chips.push(['/grove/', 'Visit The Grove']);
    var h = ((sq ? v.sequoia : pn ? v.pine : bc ? v.birch : v.oak) || {}).history || [];
    if (h.length) { var last = h[h.length - 1]; chips.push(['/home/#checkin', 'Last ' + ta.tool + ' check-in: ' + new Date(last.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })]); }
    else { chips.push(['/home/#checkin', 'Take ' + (/^[AEIOU]/.test(ta.tool) ? 'an ' : 'a ') + ta.tool + ' check-in']); }
    // BLD 1198: Willow rests in the Field Guide's vault; its chips show only on Willow's own page there.
    var WL = /^\/field-guide\/vault\/willow\//.test(location.pathname) ? location.pathname.replace(/[^/]*$/, '') : '';
    if (WL && v.willow && v.willow.started) chips.push([WL, 'My tree in Willow']);
    helping().map(getP).filter(Boolean).forEach(function (q) { if (seqHelp(q.id) || birchHelp(q.id) || oakHelp(q.id)) chips.push(['/home/', 'Helping ' + q.name]); else if (WL) chips.push([WL + '#for=' + q.id, (q.shared && q.shared.remembered ? 'Remembering ' : 'Caring for ') + q.name]); });
    var ns = Object.keys((v.stories || {}).saved || {}).length; /* BLD 1170: Grounded Stories is retired, so no Saved Stories chip */ void ns;
    var html = '<div><h2>Welcome back, ' + esc(p.name) + '.</h2><div class="ggp-chips">' + chips.map(function (c) { return '<a class="ggp-chip" href="' + HOME + c[0] + '">' + esc(c[1]) + '</a>'; }).join('') + '</div></div>';
    if (!box) { box = document.createElement('section'); box.id = 'ggp-welcome'; box.className = 'ggp-welcome'; box.setAttribute('aria-label', 'Welcome back'); document.querySelector('.hero').insertAdjacentElement('afterend', box); }
    box.innerHTML = html;
  }
  function paintAll() { try { paintNav(); paintStories(); fillForms(); welcome(); } catch (e) { console.error(e); } }

  /* ---------- Willow helpers ---------- */
  // BLD 950: the Family Planner record into another profile on this device (only that record; nothing is read back).
  var GIVE = ['planner'];
  function giveTo(id, pass, tool, rec) {
    var p = getP(id);
    if (!cur || !open[cur.id]) return Promise.reject(new Error('Open your own profile first.'));
    if (!p || GIVE.indexOf(tool) < 0 || !rec || typeof rec !== 'object') return Promise.reject(new Error('Choose someone on this device.'));
    var val = JSON.parse(JSON.stringify(rec));
    if (open[id]) { open[id].data[tool] = val; return writeVault(id, open[id].raw, open[id].data).then(function () { return true; }); }
    return rawFromPass(p, pass || '').then(function (raw) {
      return readVault(id, raw).then(function (d) { d[tool] = val; return writeVault(id, raw, d); });
    }).then(function () { return true; });
  }
  function addHelper(id, helperId, helperPass) {
    var p = getP(id), h = getP(helperId);
    if (!p || !h || !open[id]) return Promise.reject(new Error('Open their profile first.'));
    if (p.age !== 'adult' || h.age !== 'adult') return Promise.reject(new Error('Helpers are for grown-ups.'));
    if (id === helperId) return Promise.reject(new Error('Choose someone else as a helper.'));
    var step = open[helperId] && cur && cur.id === helperId ? Promise.resolve(open[helperId])
      : rawFromPass(h, helperPass || '').then(function (hr) { return readVault(helperId, hr).then(function (hd) { return { raw: hr, data: hd }; }); });
    return step.then(function (H) {
      H.data.keys = H.data.keys || {}; H.data.keys[id] = b64(open[id].raw);
      return writeVault(helperId, H.raw, H.data);
    }).then(function () {
      var q = getP(id); q.helpers = (q.helpers || []).filter(function (x) { return x !== helperId; }).concat(helperId); putP(q); emit('change'); return true;
    });
  }
  function removeHelper(id, helperId) {
    var q = getP(id); if (!q) return false;
    q.helpers = (q.helpers || []).filter(function (x) { return x !== helperId; }); putP(q);
    if (open[helperId] && open[helperId].data.keys && open[helperId].data.keys[id]) { delete open[helperId].data.keys[id]; writeVault(helperId, open[helperId].raw, open[helperId].data); }
    emit('change'); return true;
  }
  // Sequoia (GWG BLD 733): a person you help who turned on Add a Helper in Sequoia.
  function seqHelp(id) { var o = open[id], s = o && o.data && o.data.sequoia; return !!(s && s.helpersOn); }
  // Birch (GWG BLD 742): a person you help who turned on Add a Helper in Birch.
  function birchHelp(id) { var o = open[id], s = o && o.data && o.data.birch; return !!(s && s.helpersOn); }
  function oakHelp(id) { var o = open[id], s = o && o.data && o.data.oak; return !!(s && s.helpersOn); }
  function helping() {
    var a = cur && getP(cur.id); if (!a || a.age !== 'adult') return [];
    return Object.keys(open).filter(function (k) { var q = getP(k); return k !== a.id && q && q.age === 'adult' && (q.helpers || []).indexOf(a.id) > -1; });
  }

  /* =====================================================================
     MOVE-ON OFFERS (GWG BLD 758)
     Each tree offers the next one when its time comes, always as an offer:
     the person (or the grown-up, for kids) chooses, and nothing moves on its
     own. A step that is declined is never offered on Today again; the way
     back stays in that tree's Settings.
       Adults, on the birthday: 18 Pine to Birch, 26 Birch to Oak, 60 Oak to
       Sequoia. The birthday is optional, kept locked in the vault
       (vault.birth, 'YYYY-MM-DD'), shared by every tree of the profile, and
       carried by Start My Birch and Start My Oak.
       Kids, by grade: after grade 5, Maple to Aspen; after grade 8, Aspen to
       Pine. Offered at the start of the next school year (August 1), or as
       soon as a grown-up marks the grade finished.
     GGP.moveOn.birthday(id) / setBirthday(id, 'YYYY-MM-DD' or '')
     GGP.moveOn.age(id, fallback)     whole years from the birthday, else the
                                      tree's older optional age number
     GGP.moveOn.isBirthday(id)        true on the birthday itself
     GGP.moveOn.schoolYear(date)      the year a school year starts in
     GGP.moveOn.gradeDue(top, list, finished)  list: [{ date, grade }]
     GGP.moveOn.birthdayHtml(id, o)   the Settings section for the birthday
     GGP.moveOn.stayNote(date, tree, start)  the quiet line after a decline
     ===================================================================== */
  var SCHOOL_MONTH = 8;
  function ymd(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function okBirth(v) { if (!/^\d{4}-\d{2}-\d{2}$/.test(String(v || ''))) return false; var d = new Date(v + 'T12:00:00'); return !isNaN(d) && ymd(d) === v && v <= todayStr() && +v.slice(0, 4) >= 1900; }
  function birthOf(id) { id = id || (cur && cur.id); var o = open[id], b = o && o.data && o.data.birth; return okBirth(b) ? b : null; }
  function yearsFrom(b) { var t = todayStr(), n = +t.slice(0, 4) - +b.slice(0, 4); if (t.slice(5) < b.slice(5)) n--; return n; }
  function schoolYear(v) { var s = String(v || '').slice(0, 10); if (!/^\d{4}-\d{2}/.test(s)) return null; var y = +s.slice(0, 4), m = +s.slice(5, 7); return m >= SCHOOL_MONTH ? y : y - 1; }
  var MOVE = {
    SCHOOL_MONTH: SCHOOL_MONTH,
    birthday: birthOf,
    setBirthday: function (id, v) {
      id = id || (cur && cur.id); var o = open[id]; if (!o) return Promise.reject(new Error('Open the profile first.'));
      v = String(v || '').trim();
      if (v && !okBirth(v)) return Promise.reject(new Error('That date does not look right.'));
      if (v) o.data.birth = v; else delete o.data.birth;
      return save(id).then(function () { emit('data'); return v || null; });
    },
    age: function (id, fallback) { var b = birthOf(id); if (b) return yearsFrom(b); var a = parseInt(fallback, 10); return isNaN(a) ? null : a; },
    isBirthday: function (id) { var b = birthOf(id); return !!b && b.slice(5) === todayStr().slice(5); },
    schoolYear: schoolYear,
    gradeDue: function (top, list, finished) {
      if (finished) return true;
      var now = schoolYear(todayStr());
      return (list || []).some(function (e) { var y = e && String(e.grade) === String(top) ? schoolYear(e.date) : null; return y != null && y < now; });
    },
    // o: { section, why, cls, label }  the select class and the line of why.
    birthdayHtml: function (id, o) {
      o = o || {}; var b = birthOf(id), can = !!(id && open[id]);
      return '<section id="' + esc(o.section || 'gg-set-birthday') + '"><h3>Your Birthday (Optional)</h3><p class="gt-small">' + esc(o.why || '') + ' It stays locked in your profile.</p>' +
        '<input type="date" aria-label="Your birthday" id="' + esc(o.section || 'gg-set-birthday') + '-in" class="' + esc(o.cls || 'sq-select') + '" min="1900-01-01" max="' + todayStr() + '" value="' + (b || '') + '"' + (can ? '' : ' disabled') + ' onchange="GGP.moveOn.pick(\'' + esc(id || '') + '\', this.value)">' +
        (b ? ' <button type="button" class="text-btn" onclick="GGP.moveOn.pick(\'' + esc(id) + '\', \'\')">Clear</button>' : '') + '</section>';
    },
    pick: function (id, v) {
      MOVE.setBirthday(id, v).then(function (r) { toast(r ? 'Birthday saved.' : 'Birthday cleared.'); if (window.GGTend && GGTend.render) GGTend.render(); })
        .catch(function (e) { toast(e.message); });
    },
    // whose: 'your' (the default) or a child's name for a grown-up reading.
    stayNote: function (date, tree, start, whose) {
      var d = String(date || '').slice(0, 10), t = /^\d{4}-\d{2}-\d{2}$/.test(d) ? new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : '';
      return '<p class="gt-small gg-stay-note"><b>' + esc(tree) + ' stays ' + (whose ? esc(whose) + '\'s' : 'your') + ' tree' + (t ? ', chosen ' + esc(t) : '') + '.</b> Today will let it rest. ' + esc(start) + ' is right here whenever it fits.</p>';
    }
  };

  /* =====================================================================
     PUBLIC
     ===================================================================== */

  /* =====================================================================
     BLD 938: ACCOUNTS AND SYNC (shared/gg-account.js and shared/gg-sync.js, grounded-workshop patches/bld938/STAGE2.md)
     Accounts are optional (Chris, November 7, 2026, answer 3): this device stays the default home of every profile, and
     nothing here runs until ACCOUNTS_LIVE (top of this file) is true. Then this file loads gg-account.js and gg-sync.js
     on every page that has profiles, and keeps these docs in step with the account:
       acct:profiles   the profile list: each carried profile's open header (name, picture, age, tree, passcode lock,
                       Root Words lock, grown, helpers, shared, agreed). It holds no profile key.
       p:<id>          a carried profile's vault, only while it is open here (closed, its adapter answers null, so a
                       shared family computer keeps each profile private: the safer default built into gg-sync.js)
       pine:<id>       a teen's Pine vault, carried whole as its sealed box, so only the teen's passcode opens it
     A profile rides in the account once it is brought there (Bring to My Account, made only for a profile open here,
     so its passcode was typed), and a child or teen rides with a grown-up who was brought. A profile coming down to a new
     device opens with its own passcode, and its vault comes down on that first open. Removing a carried profile removes
     it from the account; Erase This Device Too removes every carried profile from this browser.
     The Family Kitchen and Grounded Money shared spaces are wired in home/home.js.
     ===================================================================== */
  var LIVE = ACCOUNTS_LIVE === true || window.GG_ACCOUNTS_LIVE === true;
  var ACCT_SRC = ['/shared/gg-account.js?v=c259', '/shared/gg-sync.js?v=c235'], CARRY = 'gg-acct-carry';
  var HEAD = ['id', 'name', 'avatar', 'age', 'tree', 'code', 'salt', 'wrap', 'rw', 'acct', 'grown', 'helpers', 'shared', 'agreed', 'created', 'pub', 'kidAcct'];   // BLD 1047: acct; BLD 1075: kidAcct, a kid's own account
  var AC = { on: false, booted: false, failed: false, acct: '', ids: [], reg: {}, q: 0, quiet: {}, ready: null };
  function acIn() { return !!(AC.on && window.GGAccount && GGAccount.state() !== 'out' && AC.acct); }
  function carryLoad() {
    var i = window.GGAccount && GGAccount.info(), j = null;
    AC.acct = i ? i.accountId : '';
    try { j = JSON.parse(localStorage.getItem(CARRY)); } catch (e) {}
    AC.ids = j && i && j.a === i.accountId && Array.isArray(j.ids) ? j.ids.filter(function (x) { return typeof x === 'string'; }) : [];
  }
  function carrySave() { if (!AC.acct) return; try { localStorage.setItem(CARRY, JSON.stringify({ a: AC.acct, ids: AC.ids })); } catch (e) {} }
  // Carried: brought to the account, or a child or teen whose grown-up was.
  function acctCarried(id) {
    if (!AC.acct) return false;
    if (AC.ids.indexOf(id) >= 0) return true;
    var p = getP(id);
    return !!(p && isMinor(p.age) && (p.grown || []).some(function (g) { return AC.ids.indexOf(g) >= 0; }));
  }
  function head(p) { var h = {}; HEAD.forEach(function (k) { if (p[k] !== undefined) h[k] = p[k]; }); return h; }
  // BLD 1075: a kid's tree that lives in the kid's own account, opened here by the grown-up with the guardian key (on the
  // kid's own device it is simply that account's own tree)
  function guardedKid(p) { return !!(p && p.kidAcct && p.kidAcct !== AC.acct); }
  function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  // Replace the parts of a vault in place, so tools holding the vault keep the one that is saved.
  function fillIn(t, d) { Object.keys(t).forEach(function (k) { if (!(k in d)) delete t[k]; }); Object.keys(d).forEach(function (k) { if (!same(t[k], d[k])) t[k] = d[k]; }); }

  function listGet() {
    if (!acIn()) return null;
    var o = {}; readList().forEach(function (p) { if (acctCarried(p.id)) o[p.id] = head(p); });
    // BLD 1074: a profile removed from the account here leaves a small marker (its id and the time), so the removal travels
    // even when it was the account's last profile on this device, and every device takes it off too
    var g = goneGet(); if (Object.keys(g).length) o._gone = g;
    return o;
  }
  /* BLD 1074 (Caleb's phone, November 27, 2026: a removed profile came back): the ids this device took out of the account,
     kept 60 days (gg-acct-gone: {id: time}). Bringing a profile back to the account clears its marker. */
  var GONE = 'gg-acct-gone';
  function goneGet() {
    var g = {}; try { g = JSON.parse(localStorage.getItem(GONE)) || {}; } catch (e) {}
    var o = {}, t = Date.now(); Object.keys(g).forEach(function (id) { if (typeof id === 'string' && +g[id] > t - 60 * 864e5) o[id] = +g[id]; });
    return o;
  }
  function goneSet(id, on) { var g = goneGet(); if (on) g[id] = Date.now(); else delete g[id]; try { if (Object.keys(g).length) localStorage.setItem(GONE, JSON.stringify(g)); else localStorage.removeItem(GONE); } catch (e) {} }
  function listPut(now) {
    if (!now || typeof now !== 'object' || !acIn()) return;
    var before = readList().filter(function (p) { return acctCarried(p.id); }).map(function (p) { return p.id; }), moved = false;
    AC.q++;
    try {
      var gone = goneGet(), gn = now._gone && typeof now._gone === 'object' ? now._gone : {};
      Object.keys(now).forEach(function (id) {
        var h = now[id]; if (!h || typeof h !== 'object' || h.id !== id || typeof h.name !== 'string' || !AGE[h.age]) return;
        if (gone[id] || gn[id]) return;   // BLD 1074: removed from the account on a device: it never comes back
        var cur0 = getP(id), next = Object.assign({}, cur0 || {});
        HEAD.forEach(function (k) { if (k in h) next[k] = h[k]; else delete next[k]; });
        if (!cur0 || !same(cur0, next)) { putP(next); moved = true; }
        if (AC.ids.indexOf(id) < 0 && !(isMinor(next.age) && (next.grown || []).some(function (g) { return AC.ids.indexOf(g) >= 0 || now[g]; }))) AC.ids.push(id);
      });
      // removed on another device: it leaves this device too
      before.forEach(function (id) {
        if (!(!now[id] || gn[id]) || !getP(id)) return;
        AC.ids = AC.ids.filter(function (x) { return x !== id; }); moved = true;
        removeProfile(id);
      });
    } finally { AC.q--; }
    carrySave(); acctReg();
    if (moved) emit('change');
    if (AC.held) heldTry();   // BLD 1047: signed in on a new device, the own profile opens once it is here
  }
  function regVault(id) {
    var p = getP(id); if (!p || !window.GGSync) return;
    if (guardedKid(p)) { if (AC.reg['p:' + id]) { delete AC.reg['p:' + id]; GGSync.drop('p:' + id); } return guardReg(id); }   // BLD 1075
    var name = (p.age === 'pine' ? 'pine:' : 'p:') + id;
    if (AC.reg[name]) return;
    AC.reg[name] = 1;
    if (p.age === 'pine') {
      GGSync.doc(name, {
        get: function () { if (!acIn() || !acctCarried(id) || !getP(id)) return null; var b = null; try { b = JSON.parse(localStorage.getItem(BOX + id)); } catch (e) {} return b && b.iv && b.ct ? b : {}; },
        put: function (box) {
          if (!box || typeof box.iv !== 'string' || typeof box.ct !== 'string') return;
          try { localStorage.setItem(BOX + id, JSON.stringify({ iv: box.iv, ct: box.ct })); } catch (e) { return; }
          if (open[id]) return readVault(id, open[id].raw).then(function (d) { fillIn(open[id].data, d); emit('data'); }).catch(function () {});
        }
      }, { opaque: true });
      return;
    }
    GGSync.doc(name, {
      get: function () { return acIn() && open[id] && acctCarried(id) ? open[id].data : null; },
      put: function (data) {
        if (!open[id] || !data || typeof data !== 'object') return;
        fillIn(open[id].data, data);
        AC.quiet[id] = (AC.quiet[id] || 0) + 1;
        var done = function () { AC.quiet[id]--; kidsIn(id); emit('data'); };
        return writeVault(id, open[id].raw, open[id].data).then(done, done);
      }
    });
  }
  // A grown-up's vault that came down holds each child's key: open those children here too.
  function kidsIn(id) {
    var d = open[id] && open[id].data; if (!d || !d.keys || !cur || cur.id !== id) return;
    var jobs = [];
    Object.keys(d.keys).forEach(function (kid) {
      var kp = getP(kid); if (open[kid] || !kp || !grownOpens(kp.age)) return;
      var kr = unb64(d.keys[kid]);
      jobs.push(readVault(kid, kr).then(function (kd) { open[kid] = { raw: kr, data: kd }; }).catch(function () {}));
    });
    if (jobs.length) Promise.all(jobs).then(function () { acctReg(); emit('change'); GGSync.sync().catch(function () {}); });
  }
  function acctReg() {
    if (!acIn() || !window.GGSync) return;
    if (!AC.reg['acct:profiles']) { AC.reg['acct:profiles'] = 1; GGSync.doc('acct:profiles', { get: listGet, put: listPut }); }
    readList().forEach(function (p) { if (acctCarried(p.id) && (p.age === 'pine' || open[p.id])) regVault(p.id); });
    touchedFlush();
    guardsUp();   // BLD 1075
  }
  // The save hooks (putP, dropP, writeVault)
  function acctList(id) { if (!AC.q && acIn() && acctCarried(id)) GGSync.changed('acct:profiles'); }
  function acctDropped(id, was) {
    if (AC.q || !acIn() || !was) return;
    goneSet(id, true);   // BLD 1074
    AC.ids = AC.ids.filter(function (x) { return x !== id; }); carrySave();
    ['p:', 'pine:'].forEach(function (k) { delete AC.reg[k + id]; GGSync.removeDoc(k + id).catch(function () {}); });
    GGSync.changed('acct:profiles');
  }
  // Saved while signed out: noted (ids only), so the next sign in merges this copy instead of taking the server's.
  var TOUCH = 'gg-acct-touched';
  function touched() { try { var t = JSON.parse(localStorage.getItem(TOUCH)); return Array.isArray(t) ? t : []; } catch (e) { return []; } }
  function touchedFlush() {
    var t = touched(), keep = t.filter(function (id) { if (AC.reg['p:' + id] && open[id]) { GGSync.changed('p:' + id); return false; } return !!getP(id); });
    if (keep.length !== t.length) { try { if (keep.length) localStorage.setItem(TOUCH, JSON.stringify(keep)); else localStorage.removeItem(TOUCH); } catch (e) {} }
  }
  function acctSaved(id) {
    if (AC.on && !acIn()) {
      var j = null; try { j = JSON.parse(localStorage.getItem(CARRY)); } catch (e) {}
      var t = touched();
      if (j && Array.isArray(j.ids) && j.ids.indexOf(id) >= 0 && t.indexOf(id) < 0) { t.push(id); try { localStorage.setItem(TOUCH, JSON.stringify(t)); } catch (e) {} }
      return;
    }
    if (AC.quiet[id] || !acIn()) return;
    var gp = getP(id); if (guardedKid(gp)) { if (AC.reg['g:' + gp.kidAcct + '|p:' + id]) GGSync.changed('g:' + gp.kidAcct + '|p:' + id); return; }   // BLD 1075
    var n = AC.reg['p:' + id] ? 'p:' + id : AC.reg['pine:' + id] ? 'pine:' + id : '';
    if (n) GGSync.changed(n); else if (GGSync.spaces().length && GGSync.poke) GGSync.poke();
  }
  // A profile opened: its doc joins in; a profile opening on this device for the first time waits for its vault.
  function acctOpened(id, fresh) {
    if (!acIn()) return Promise.resolve();
    acctReg();
    var s = GGSync.sync().catch(function () {});
    if (!fresh || !acctCarried(id)) return Promise.resolve();
    return Promise.race([s, new Promise(function (ok) { setTimeout(ok, 15000); })]);
  }
  // BLD 1075: the accounts that signed in on this device, so Switch Account can fill in each email (kept until that
  // account's tree leaves this device)
  var KNOWN = 'gg-acct-known';
  function knownGet() { try { var k = JSON.parse(localStorage.getItem(KNOWN)); return k && typeof k === 'object' ? k : {}; } catch (e) { return {}; } }
  function knownKeep() {
    var k = knownGet(), i = acIn() && GGAccount.info(), has = {};
    readList().forEach(function (p) { if (isAcct(p) && p.acct && p.acct.a) has[p.acct.a] = 1; });
    if (i && i.accountId && i.email) k[i.accountId] = i.email;
    Object.keys(k).forEach(function (a) { if (!has[a] && !(i && i.accountId === a)) delete k[a]; });
    try { if (Object.keys(k).length) localStorage.setItem(KNOWN, JSON.stringify(k)); else localStorage.removeItem(KNOWN); } catch (e) {}
  }
  function acctEvent(t, d) {
    if (t === 'state') {
      var was = AC.acct; carryLoad(); knownKeep();
      if (!acIn()) AC.made = null;   // BLD 1073: signed out, the waiting key goes
      if (acIn()) {
        // signing in or making an account with a grown-up open here brings that grown-up (and their children) along
        var p = cur && getP(cur.id);
        // BLD 1074 (Chris, November 27, 2026: "it just added this profile without me doing it"; "same account, same profile"):
        // signing in never brings a tree from this device into the account; trees on this device stay as they are, here,
        // and the account's one tree opens
        acctReg();
        if (!was) GGSync.sync().catch(function () {});
      }
      paintNav();   // BLD 1126: Sign In or the account button, as the account changes
    } else if (t === 'erase') {
      // Erase This Device Too: every carried profile leaves this browser
      var ids = readList().filter(function (p) { return acctCarried(p.id); }).map(function (p) { return p.id; });
      ((d && d.docs) || []).forEach(function (n) { var m = /^(?:p|pine):(.+)$/.exec(n); if (m && ids.indexOf(m[1]) < 0 && getP(m[1])) ids.push(m[1]); });
      AC.q++;
      try { ids.forEach(function (id) { if (getP(id)) removeProfile(id); }); } finally { AC.q--; }
      AC.ids = []; try { localStorage.removeItem(CARRY); } catch (e) {}
      knownKeep();
    }
  }
  function acctBring(id) {
    var p = getP(id);
    if (!acIn()) return Promise.reject(new Error('Sign in to your Grounded Account first.'));
    if (!p || p.age !== 'adult' || !open[id]) return Promise.reject(new Error('Open this profile with its passcode, then bring it to your account.'));
    goneSet(id, false);   // BLD 1074
    if (AC.ids.indexOf(id) < 0) AC.ids.push(id);
    carrySave(); acctReg(); GGSync.changed('acct:profiles'); GGSync.changed('p:' + id);
    return GGSync.sync();
  }
  /* =====================================================================
     BLD 1075 YOUR ACCOUNT IS YOUR PROFILE: kids in their own accounts (the guardian key) and the move
     - A kid's tree moves into the kid's own Grounded Account (Give Riley a Kid Account). Its header keeps kidAcct (the kid's
       account id) and is locked with the kid's password and the kid's account key, so the kid signs in on their own device
       and the tree opens there. On the grown-up's devices it still opens with the key in the grown-up's vault, and it syncs
       to the kid's account through the guardian key (GGSync.guard, X-GG-For). The grown-up's own account keeps only the
       header, never the kid's vault again.
     - The move: copy, check, then tidy. Every tree that moves is first set aside here, still locked, for 30 days
       (gg-move-old:<id>), with Undo the Move. A tree is written into its new account, read back down from the server,
       and compared piece by piece with the original before anything else changes. A move cut off halfway leaves the tree
       where it was, set aside copy and all. The journal (gg-move-1075) holds ids and steps only.
     ===================================================================== */
  var GUARD = { ready: {}, words: {} }, guardP = null;
  var MV = 'gg-move-1075', OLDK = 'gg-move-old:', MV_DAYS = 30 * 86400000, MV_SHOW = 60 * 86400000;
  function guardsUp() {
    if (guardP || !acIn() || !GGAccount.oneLive || !GGAccount.oneLive() || !readList().some(guardedKid)) return guardP || Promise.resolve();
    guardP = GGAccount.household.get().then(function (h) {
      return Promise.all(((h && h.people) || []).map(function (m) {
        if (!m.guard || !m.account || GUARD.ready[m.account]) return null;
        return GGAccount.guardOpen(m.guard, m.account).then(function (ak) { return GGAccount.ctxFor(m.account, ak).then(function (ctx) { ak.fill(0); GGSync.guard(ctx); GUARD.ready[m.account] = 1; }); }).catch(function () {});
      }));
    }).then(function () { readList().filter(guardedKid).forEach(function (p) { if (open[p.id]) guardReg(p.id); }); }, function () {})
      .then(function () { guardP = null; if (readList().some(function (p) { return guardedKid(p) && AC.reg['g:' + p.kidAcct + '|p:' + p.id]; })) GGSync.sync().catch(function () {}); });
    return guardP;
  }
  function guardReg(id) {
    var p = getP(id); if (!p || !p.kidAcct || !GUARD.ready[p.kidAcct]) return;
    var g = p.kidAcct, ln = 'g:' + g + '|acct:profiles', n = 'g:' + g + '|p:' + id;
    if (!AC.reg[ln]) {
      AC.reg[ln] = 1;
      GGSync.guardDoc(g, 'acct:profiles', {
        get: function () { var o = {}; readList().forEach(function (q) { if (q.kidAcct === g) o[q.id] = head(q); }); return Object.keys(o).length ? o : null; },
        // the kid's own device may change a name, a picture, or the tree; the lock fields follow a new password
        put: function (now) {
          if (!now || typeof now !== 'object') return;
          Object.keys(now).forEach(function (kid) {
            var h = now[kid], q = getP(kid); if (!q || !h || h.id !== kid || q.kidAcct !== g) return;
            var nx = Object.assign({}, q); ['name', 'avatar', 'tree', 'salt', 'wrap', 'acct', 'code', 'shared', 'pub'].forEach(function (k) { if (k in h) nx[k] = h[k]; });
            if (!same(nx, q)) { putP(nx); emit('change'); }
          });
        }
      });
    }
    if (!AC.reg[n] && open[id]) {
      AC.reg[n] = 1;
      GGSync.guardDoc(g, 'p:' + id, {
        get: function () { return open[id] ? open[id].data : null; },
        put: function (data) {
          if (!open[id] || !data || typeof data !== 'object') return;
          fillIn(open[id].data, data); AC.quiet[id] = (AC.quiet[id] || 0) + 1;
          var done = function () { AC.quiet[id]--; emit('data'); };
          return writeVault(id, open[id].raw, open[id].data).then(done, done);
        }
      });
    }
    if (GUARD.words[g] && !AC.reg['g:' + g + '|acct:rootwords']) {
      AC.reg['g:' + g + '|acct:rootwords'] = 1;
      GGSync.guardDoc(g, 'acct:rootwords', { get: function () { return GUARD.words[g] ? { words: GUARD.words[g] } : null; }, put: function () {} }, { opaque: true });
    }
  }

  /* ---------- the journal and the set aside copies ---------- */
  function mvGet() { try { var j = JSON.parse(localStorage.getItem(MV)); return j && j.v === 1 ? j : null; } catch (e) { return null; } }
  function mvPut(j) { try { if (j) localStorage.setItem(MV, JSON.stringify(j)); else localStorage.removeItem(MV); } catch (e) {} }
  function mvRow(id, o) { var j = mvGet() || { v: 1, at: Date.now(), rows: {} }; j.rows[id] = Object.assign(j.rows[id] || {}, o, { t: Date.now() }); mvPut(j); return j.rows[id]; }
  // The set aside copies live in this device's larger store (IndexedDB, gg-aside), held in memory once loaded, so a family
  // computer whose small store is nearly full can still move and remove its trees (BLD 1075 fix: "This device is full").
  // Copies made before the fix stay readable where they were.
  var ASIDE = {}, ASIDE_DB = null;
  function asideDb() {
    if (!ASIDE_DB) ASIDE_DB = new Promise(function (res, rej) { try { var r = indexedDB.open('gg-aside', 1); r.onupgradeneeded = function () { r.result.createObjectStore('old'); }; r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; } catch (e) { rej(e); } });
    return ASIDE_DB;
  }
  function asideTx(mode, fn) { return asideDb().then(function (db) { return new Promise(function (res, rej) { var t = db.transaction('old', mode), st = t.objectStore('old'), out = fn(st); t.oncomplete = function () { res(out && 'result' in out ? out.result : undefined); }; t.onerror = t.onabort = function () { rej(t.error); }; }); }); }
  function asideLoad() {
    return asideTx('readonly', function (st) { var keys = st.getAllKeys(), vals = st.getAll(); return { get result() { var o = {}; (keys.result || []).forEach(function (k, i) { o[k] = vals.result[i]; }); return o; } }; })
      .then(function (o) { Object.keys(o || {}).forEach(function (k) { if (o[k]) ASIDE[k] = o[k]; }); }).catch(function () {});
  }
  function asideDrop(id) { delete ASIDE[id]; try { localStorage.removeItem(OLDK + id); } catch (e) {} return asideTx('readwrite', function (st) { st.delete(id); }).catch(function () {}); }
  function oldIds() { var out = Object.keys(ASIDE); try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(OLDK) === 0 && out.indexOf(k.slice(OLDK.length)) < 0) out.push(k.slice(OLDK.length)); } } catch (e) {} return out; }
  function oldGet(id) { if (ASIDE[id]) return ASIDE[id]; try { return JSON.parse(localStorage.getItem(OLDK + id)); } catch (e) { return null; } }
  // The tree as it is now, header and locked box, kept here for 30 days (the first copy wins: a second move keeps the oldest).
  // Resolves once the copy is safely stored; nothing moves or goes before that.
  function setAside(id) {
    var p = getP(id); if (!p) return Promise.resolve(false);
    if (oldGet(id)) return Promise.resolve(true);
    var rec = { p: snap(p), box: localStorage.getItem(BOX + id), at: Date.now() };
    return asideTx('readwrite', function (st) { st.put(rec, id); }).then(function () { ASIDE[id] = rec; return true; }, function () {
      try { localStorage.setItem(OLDK + id, JSON.stringify(rec)); return true; } catch (e) { throw new Error('This device is full. Save a backup first, then try again.'); }
    });
  }
  function mvSweep() {
    var now = Date.now();
    oldIds().forEach(function (id) { var o = oldGet(id); if (!o || now - (+o.at || 0) > MV_DAYS) asideDrop(id); });
    var j = mvGet(); if (j && now - (+j.at || 0) > MV_SHOW && !oldIds().length) mvPut(null);
  }
  // Undo the Move: every tree set aside comes back exactly as it was on this device (accounts already made stay, and each
  // person can still sign in to theirs)
  function mvUndo() {
    var ids = oldIds(), back = 0;
    AC.q++;
    try {
      ids.forEach(function (id) {
        var o = oldGet(id); if (!o || !o.p || o.p.id !== id) return;
        if (open[id]) { delete open[id]; if (cur && cur.id === id) cur = null; }
        var l = readList().filter(function (q) { return q.id !== id; }); l.push(o.p); writeList(l);
        try { if (o.box) localStorage.setItem(BOX + id, o.box); } catch (e) {}
        asideDrop(id);
        ['p:', 'pine:'].forEach(function (k) { if (AC.reg[k + id]) { delete AC.reg[k + id]; GGSync.drop(k + id); } });
        back++;
      });
    } finally { AC.q--; }
    var j = mvGet(); if (j) { Object.keys(j.rows).forEach(function (id) { j.rows[id].step = 'undone'; }); mvPut(j); }
    emit('change');
    return back;
  }

  /* ---------- what is on this device ---------- */
  function mvKind(p, me) {
    if (guardedKid(p)) return 'kidDone';
    if (isAcct(p) && p.acct && p.acct.a) return p.acct.a === me ? 'own' : 'other';
    if (p.age === 'maple' || p.age === 'aspen') return 'kid';
    if (p.age === 'pine') return 'teen';
    if ((p.helpers || []).length) return 'loved';
    if (me && acctCarried(p.id)) return 'extra';
    return 'adult';
  }
  function mvList() {
    var i = acIn() && GGAccount.info(), me = i ? i.accountId : '', j = mvGet() || { rows: {} };
    var rows = readList().map(function (p) { return { id: p.id, name: p.name, age: p.age, tree: treeOf(p), kind: mvKind(p, me), open: !!open[p.id], step: (j.rows[p.id] || {}).step || '' }; });
    // more than one tree that is this account's own (Caleb's two): the first made stays, each other one is an extra
    var own = rows.filter(function (r) { return r.kind === 'own'; });
    own.slice(1).forEach(function (r) { r.kind = 'extra'; });
    return rows;
  }
  function mvNeeded() {
    if (!LIVE || !acIn() || !GGAccount.oneLive || !GGAccount.oneLive()) return false;
    if (/^\/(?:field-guide\/vault\/)?(willow|grove|heartwood|live)(\/|$)/.test(location.pathname)) return false;
    return mvList().some(function (r) { return /^(adult|teen|kid|loved|extra)$/.test(r.kind); });
  }

  /* ---------- the steps ---------- */
  function rawOf(id, pass) { var p = getP(id); if (!p) return Promise.reject(new Error('That tree is not on this device.')); return open[id] ? Promise.resolve(open[id].raw) : rawFromPass(p, pass); }
  function snap(v) { return JSON.parse(JSON.stringify(v)); }
  function stable(v) { return window.GGSync && GGSync._ ? GGSync._.stable(v) : JSON.stringify(v); }
  function eqv(a, b) { return stable(a) === stable(b); }
  // The tree's header for its new account: locked with that person's password and the new account key
  function lockFor(id, raw, password, ak, accountId, extra) {
    return wrapRaw(String(password).normalize('NFKC'), raw).then(function (w) {
      var q = Object.assign({}, getP(id), extra || {}); q.salt = w.salt; q.wrap = w.wrap; q.code = 'acct'; delete q.rw;
      return acctBase(ak).then(function (b) { return acctSeal(q, b, accountId, raw); });
    });
  }
  // Remove It: one tap, the name typed; set aside for 30 days, then gone from this device (and from the account it was in)
  function mvRemove(id, typed) {
    var p = getP(id); if (!p) return Promise.resolve(false);
    if (String(typed || '').trim().toLowerCase() !== String(p.name).trim().toLowerCase()) return Promise.reject(new Error('Type the tree\'s name to remove it.'));
    return setAside(id).then(function () { mvRow(id, { kind: 'remove', step: 'tidied' }); return removeProfile(id); }).then(function () { return true; });
  }
  // Bring Its Check-ins Into My Tree: from the other tree come its check-ins, Tending, Living Sober, and the rest of what it
  // saved, joined by date and id (the newest whole record where both hold the same one), never doubled; this tree's own
  // settings stay. Checked by merging again (it must change nothing), then the other tree is set aside and removed.
  var MERGE_SKIP = { keys: 1, email: 1, rootWords: 1, house: 1, hkey: 1, planner: 1, life: 1, v: 1, keepSafe: 1 };
  function mvMerge(intoId, fromId, fromPass) {
    if (!open[intoId]) return Promise.reject(new Error('Open your own tree first.'));
    var m3 = GGSync._.merge3;
    var other;
    return rawOf(fromId, fromPass).then(function (raw) { return readVault(fromId, raw); }).then(function (o) {
      other = o; return setAside(fromId).then(function () { return setAside(intoId); });
    }).then(function () {
      var mine = open[intoId].data, before = snap(mine);
      mvRow(fromId, { kind: 'merge', into: intoId, step: 'copied' });
      Object.keys(other).forEach(function (k) {
        if (MERGE_SKIP[k]) return;
        if (k === 'home') { var oh = other.home || {}; if (oh.checkins) { mine.home = mine.home || {}; mine.home.checkins = m3(undefined, mine.home.checkins, oh.checkins, 2, 1); } return; }
        var r = m3(undefined, mine[k], other[k], 2, 1); if (r !== undefined) mine[k] = r;
      });
      // the check: everything from the other tree is in this one now (merging it again changes nothing), and nothing of
      // this tree's own went missing (merging the copy from before changes nothing either)
      var ok = Object.keys(other).every(function (k) { return MERGE_SKIP[k] || k === 'home' || eqv(m3(undefined, mine[k], other[k], 2, 1), mine[k]); }) &&
        Object.keys(before).every(function (k) { return eqv(m3(undefined, mine[k], before[k], 2, 1), mine[k]); });
      if (!ok) { fillIn(mine, before); mvRow(fromId, { step: 'retry' }); throw new Error('This one needs another try. Everything is still here.'); }
      return writeVault(intoId, open[intoId].raw, mine).then(function () { mvRow(fromId, { step: 'checked' }); emit('data'); return removeProfile(fromId); }).then(function () { mvRow(fromId, { step: 'tidied' }); return true; });
    });
  }
  // Make Kayti's Account (a grown-up), or a teen's own account: made right here while the grown-up who runs the Household
  // is signed in; then this device signs in as that person, the tree becomes their account's own and goes up, and it is
  // read back from the server and checked piece by piece. This device stays signed in as that person; Switch Account
  // brings the grown-up back. o: {pass: the tree's passcode, email or name, password, band, agree}
  function mvAdopt(id, o) {
    o = o || {};
    var p = getP(id); if (!p) return Promise.reject(new Error('That tree is not on this device.'));
    var band = p.age === 'pine' ? 'teen' : 'adult', raw, orig, made;
    if (o.agree === false) return Promise.reject(new Error('Check the box to agree to the Terms of Use and the Privacy Policy.'));
    return rawOf(id, o.pass).then(function (r) { raw = r; return readVault(id, raw); }).then(function (v) {
      orig = snap(v); return setAside(id);
    }).then(function () {
      mvRow(id, { kind: band, step: 'plan' });
      return houseFirst();
    }).then(function () {
      return GGAccount.makeFor({ band: band, email: o.email, name: o.name, password: o.password });
    }).then(function (r) {
      made = r; mvRow(id, { step: 'made', to: r.accountId });
      return lockFor(id, raw, o.password, r.ak, r.accountId);
    }).then(function (q) {
      made.ak.fill(0);
      AC.making = true;
      return Promise.resolve(lock(true)).then(function () { return GGAccount.signOut({ erase: false }); }).then(function () {
        return GGAccount.signIn({ email: made.name ? made.name : made.email, password: o.password });
      }).then(function () {
        carryLoad(); putP(q);
        return openWithRaw(id, raw, Date.now() + 8 * 3600000);
      }).then(function () {
        if (AC.ids.indexOf(id) < 0) AC.ids.push(id); carrySave(); acctReg(); GGSync.changed('acct:profiles'); GGSync.changed('p:' + id);
        return GGAccount.keepWords(made.words);
      }).then(function () { return GGSync.sync(); }).then(function () { mvRow(id, { step: 'copied' }); return mvCheck(id, orig); }).then(function () {
        mvRow(id, { step: 'checked' }); return { accountId: made.accountId, words: made.words, email: made.email, name: made.name };
      }, function (e) { mvRow(id, { step: 'retry' }); throw e; });
    }).then(function (r) { AC.making = false; mvRow(id, { step: 'tidied' }); emit('change'); return r; }, function (e) { AC.making = false; throw e; });
  }
  // the account's copy of a tree, read back from the server and opened here, against the original
  function mvCheck(id, orig, gid) {
    var p0 = getP(id);
    // a teen's Pine travels whole as its sealed box (pine:<id>): the server's box must be this device's box, and it must
    // open here to the original
    if (p0 && p0.age === 'pine' && !gid) return Promise.all([GGSync.readBack('pine:' + id), GGSync.readBack('acct:profiles')]).then(function (r) {
      var box = null; try { box = JSON.parse(localStorage.getItem(BOX + id)); } catch (e) {}
      if (!r[1] || !r[1][id] || !r[0] || !box || r[0].iv !== box.iv || r[0].ct !== box.ct) throw new Error('This one needs another try. Everything is still here.');
      return readVault(id, open[id].raw).then(function (v) { if (Object.keys(orig).some(function (k) { return !eqv(v[k], orig[k]) && !eqv(v[k], open[id].data[k]); })) throw new Error('This one needs another try. Everything is still here.'); return true; });
    });
    return Promise.all([GGSync.readBack('p:' + id, gid), GGSync.readBack('acct:profiles', gid)]).then(function (r) {
      var v = r[0], L = r[1];
      if (!L || !L[id]) throw new Error('This one needs another try. Everything is still here.');
      // every part of the original is there, unchanged (parts added since, like a new day's marks, may join it)
      var miss = Object.keys(orig).filter(function (k) { return !v || !eqv(v[k], orig[k]) && !(open[id] && eqv(v[k], open[id].data[k])); });
      if (miss.length) throw new Error('This one needs another try. Everything is still here.');
      return true;
    });
  }
  // A Household for the grown-up who is moving their family (any confirmed account may start one)
  function houseFirst() {
    return GGAccount.household.get().then(function (h) {
      if (h && h.owner) return h;
      if (h) throw new Error('Only the grown-up who runs your Household can make family accounts. Ask them to open this on their phone.');
      var i = GGAccount.info(); if (!i || !i.confirmed) throw new Error('Confirm your email first, from the message we sent, then try again.');
      return GGAccount.household.create().then(function () { return GGAccount.household.get(); });
    });
  }
  // Give Riley a Kid Account: a sign in name and a password chosen together; the kid's account joins the Household, the
  // tree moves in with every check-in through the guardian key, and the grown-up keeps opening it here.
  function mvKid(id, o) {
    o = o || {};
    var p = getP(id); if (!p || !(p.age === 'maple' || p.age === 'aspen')) return Promise.reject(new Error('That tree is not on this device.'));
    if (!open[id]) return Promise.reject(new Error('Open your own tree first, so ' + p.name + '\'s tree opens with your key.'));
    var raw = open[id].raw, orig = snap(open[id].data), made;
    return setAside(id).then(function () { mvRow(id, { kind: 'kid', step: 'plan' }); return houseFirst(); }).then(function () {
      return GGAccount.makeFor({ band: 'kid', name: o.name, password: o.password });
    }).then(function (r) {
      made = r; mvRow(id, { step: 'made', to: r.accountId });
      return Promise.all([lockFor(id, raw, o.password, r.ak, r.accountId, { kidAcct: r.accountId }), GGAccount.ctxFor(r.accountId, r.ak)]);
    }).then(function (x) {
      made.ak.fill(0);
      GGSync.guard(x[1]); GUARD.ready[made.accountId] = 1; GUARD.words[made.accountId] = made.words.join(' ');
      putP(x[0]); regVault(id); guardReg(id);
      GGSync.changed('acct:profiles');
      return GGSync.sync();
    }).then(function () { mvRow(id, { step: 'copied' }); return mvCheck(id, orig, made.accountId); }).then(function () {
      delete GUARD.words[made.accountId]; mvRow(id, { step: 'checked' });
      mvRow(id, { step: 'tidied' }); emit('change');
      return { accountId: made.accountId, name: made.name, words: made.words };
    }, function (e) { mvRow(id, { step: 'retry' }); throw e; });
  }
  // A kid's new password, set by their grown-up on this phone
  function mvKidPassword(id, password, myPassword) {
    var p = getP(id); if (!guardedKid(p) || !open[id]) return Promise.reject(new Error('Open your own tree first.'));
    return GGAccount.household.get().then(function (h) {
      var m = ((h && h.people) || []).filter(function (x) { return x.account === p.kidAcct && x.guard; })[0];
      if (!m) throw new Error('Only the grown-up who holds ' + p.name + '\'s key can set a new password.');
      return GGAccount.guardOpen(m.guard, p.kidAcct);
    }).then(function (ak) {
      return GGAccount.kidPassword({ account: p.kidAcct, ak: ak, password: password, myPassword: myPassword }).then(function () { return lockFor(p.id, open[id].raw, password, ak, p.kidAcct, {}); }).then(function (q) { ak.fill(0); putP(q); GGSync.changed('g:' + p.kidAcct + '|acct:profiles'); GGSync.sync().catch(function () {}); return true; }, function (e) { ak.fill(0); throw e; });
    });
  }
  /* =====================================================================
     BLD 1047 ONE PASSWORD AND FACE ID
     ===================================================================== */
  // Making a grown-up's own profile asks for a Grounded Account, except where Grounded needs no account
  function acctNeed(opt) {
    opt = opt || {};
    // BLD 1075: in The Grounded Way every grown-up's tree starts with an account (the passcode way stays for the separate apps)
    if (!LIVE || opt.forOther || (opt.noAccount && !/^\/home\//.test(location.pathname)) || /^\/(?:field-guide\/vault\/)?(willow|grove|heartwood|live)(\/|$)/.test(location.pathname)) return false;
    return !!(AC.on && window.GGAccount && GGAccount.configured && GGAccount.configured());
  }
  // The account sheets (shared/gg-account-ui.js), loaded when needed
  var ACCT_UI_SRC = '/shared/gg-account-ui.js?v=c258', acctUiP = null;
  function acctSheet(view, o) {
    if (!acctUiP) acctUiP = new Promise(function (ok) {
      if (window.GGAccountUI) return ok(window.GGAccountUI);
      var s = document.createElement('script'); s.src = HOME + ACCT_UI_SRC;
      s.onload = function () { ok(window.GGAccountUI || null); }; s.onerror = function () { acctUiP = null; ok(null); };
      document.head.appendChild(s);
    });
    return acctUiP.then(function (U) { if (!U) { toast('Check the connection, then try again.'); return; } return U.open(view, o || {}); });
  }
  function acctEmailFor(p) { var i = window.GGAccount && GGAccount.info && GGAccount.info(); return i && p && p.acct && p.acct.a === i.accountId ? i.email : ''; }
  // The grown-up profiles that are this account's own, on this device
  function ownProfile(accountId) {
    // BLD 1073: a teen's or kid's own account opens their own tree the same way
    var m = readList().filter(function (p) { return isAcct(p) && p.acct && p.acct.a === accountId && acctCarried(p.id); })[0];
    if (m) return m;
    var l = readList().filter(function (p) { return p.age === 'adult' && acctCarried(p.id); });
    // BLD 1074 (Chris, November 27, 2026: "same account, same profile"): an account holding more than one grown-up tree (from
    // before this build) still opens one of them, the first made, and never makes another
    return l.filter(function (p) { return isAcct(p) && p.acct && p.acct.a === accountId; })[0] || (l.slice().sort(function (a, b) { return String(a.created || '').localeCompare(String(b.created || '')); })[0] || null);
  }
  // Open the account's own profile with the account key (a new device, a sign in, Root Words); a passcode profile waits
  function acctOpenOwn(p, held) {
    if (!p || !isAcct(p) || !p.acct || p.acct.a !== held.a) return Promise.resolve(p && p.id);
    return acctRaw(p, held.base).then(function (raw) { return openWithRaw(p.id, raw, Date.now() + 8 * 3600000); }).then(function () { return p.id; });
  }
  function acctCarry(id, quiet) {
    if (!acIn()) return;
    goneSet(id, false);   // BLD 1074
    if (AC.ids.indexOf(id) < 0) AC.ids.push(id);
    carrySave(); acctReg(); GGSync.changed('acct:profiles'); if (open[id]) GGSync.changed('p:' + id);
    if (!quiet) GGSync.sync().catch(function () {});
  }
  // A passcode profile becomes the account's own: one password, one set of Root Words (the account's)
  function toAcct(id, raw, password, base, accountId) {
    var p = getP(id); if (!p || p.age !== 'adult') return Promise.resolve(false);
    return wrapRaw(String(password).normalize('NFKC'), raw).then(function (w) {
      var q = getP(id); q.salt = w.salt; q.wrap = w.wrap; q.code = 'acct'; delete q.rw;
      return acctSeal(q, base, accountId, raw);
    }).then(function (q) {
      putP(q); acctCarry(id);
      var o = open[id]; if (o && o.data && o.data.rootWords) { delete o.data.rootWords; return writeVault(id, raw, o.data); }
    }).then(function () { emit('change'); return true; });
  }
  // A profile whose account lock went missing (an older page saved the list) gets it again from the password just typed
  function acctMend(id, raw, pass) {
    var p = getP(id);
    if (!p || (p.acct && p.acct.iv) || !acIn() || !GGAccount.withKey) return;
    GGAccount.withKey(pass, function (ak, x) { return acctBase(ak).then(function (b) { var q = getP(id); if (!q) return; return acctSeal(q, b, x.accountId, raw).then(function (q2) { putP(q2); }); }); }).catch(function () {});
  }
  function acctWordsShow(words) {
    return needRoot().then(function (R) {
      return R.show({ words: words, who: '', again: false, acct: true, title: 'Your Root Words', lead: 'If your password ever slips your mind, these 12 words and your email open your Grounded Account and your tree again, with everything in place. Write them down or print the card, and keep them somewhere private.' });
    });
  }
  // The account key, for a moment (GGAccount.onKeys): a new password reaches the own profile here; Root Words or a sign in
  // on a new device open it; a sign in with a passcode profile open offers One Password, once the sheet is done.
  function acctKeys(x) {
    if (!x || !x.ak || !x.accountId) return;
    return acctBase(x.ak).then(function (base) {
      var mine = readList().filter(function (p) { return isAcct(p) && p.acct && p.acct.a === x.accountId; });   // BLD 1073: any age
      if (x.why === 'password' || x.why === 'recover') {
        return mine.reduce(function (pr, p) {
          return pr.then(function () { return acctRaw(p, base).then(function (raw) { return wrapRaw(String(x.password).normalize('NFKC'), raw).then(function (w) { var q = getP(p.id); if (!q) return; q.salt = w.salt; q.wrap = w.wrap; putP(q); }); }).catch(function () {}); });
        }, Promise.resolve()).then(function () { if (x.why === 'recover' && !cur) return heldOpen({ base: base, a: x.accountId, pw: x.password }); });
      }
      if (AC.making) return;
      // BLD 1073: an account made on this device with no grown-up profile open: its key waits here, in memory only, for a
      // few minutes, so the profile setup right after needs no second password
      // BLD 1074: the same when a tree from before the account is open here; it stays this device's own, outside the account
      if (x.why === 'signup') { AC.made = { base: base, a: x.accountId, pw: x.password, until: Date.now() + 600000 }; return; }
      var c = cur && getP(cur.id);
      if (c && c.age === 'adult' && open[c.id] && !isAcct(c)) { AC.offer = { id: c.id, base: base, a: x.accountId, pw: x.password, until: Date.now() + 300000 }; offerSoon(); return; }
      if (x.why === 'signin' && !cur) return heldOpen({ base: base, a: x.accountId, pw: x.password });
    });
  }
  // Signed in on a new device: the own profile opens as soon as it comes down (for up to two minutes)
  function heldOpen(h) {
    AC.held = { base: h.base, a: h.a, pw: h.pw, until: Date.now() + 120000 };
    return heldTry();
  }
  function heldTry() {
    var h = AC.held; if (!h || Date.now() > h.until || cur) { if (h && (cur || Date.now() > h.until)) AC.held = null; return Promise.resolve(false); }
    var p = ownProfile(h.a);
    if (!p) return Promise.resolve(false);
    AC.held = null;
    if (!isAcct(p)) { AC.offer = { id: p.id, base: h.base, a: h.a, pw: h.pw, until: Date.now() + 300000 }; return Promise.resolve(false); }
    return acctOpenOwn(p, h).then(function () { toast('Welcome back, ' + p.name + '. Your tree is here.'); return true; }, function () { return false; });
  }
  function offerSoon() { var n = 0; (function wait() { if (++n > 200) return; if (document.querySelector('.ga-wrap,.ggp-back,.ggr-back')) return setTimeout(wait, 600); afterOpen(AC.offer && AC.offer.id, null); })(); }
  // After an unlock: One Password (a passcode profile while signed in), then Face ID next time, one at a time
  var LATER = 'gg-onepass-later', BIO_NO = 'gg-passkey-later';
  function laterGet(k, id) { try { var j = JSON.parse(localStorage.getItem(k)) || {}; return +j[id] || 0; } catch (e) { return 0; } }
  function laterSet(k, id) { try { var j = JSON.parse(localStorage.getItem(k)) || {}; j[id] = Date.now(); localStorage.setItem(k, JSON.stringify(j)); } catch (e) {} }
  function afterOpen(id, how) {
    var p = getP(id); if (!p || !cur || cur.id !== id || p.age !== 'adult' || dlgOpen || document.querySelector('.ga-wrap')) return;
    var off = AC.offer && AC.offer.id === id && Date.now() < AC.offer.until ? AC.offer : null;
    if (!isAcct(p) && acIn() && acctCarried(id) && (off || Date.now() - laterGet(LATER, id) > 7 * 86400000)) return onePass(p, off, how);
    if (how && how.bio) return;
    pkSupported().then(function (ok) { if (ok && !pkGet(id) && Date.now() - laterGet(BIO_NO, id) > 30 * 86400000 && cur && cur.id === id && !dlgOpen) bioOffer(p); });
  }
  function onePass(p, off, how) {
    dialog(function (d) {
      var em = esc(GGAccount.info().email);
      d.show('<h2 id="ggp-title">One Password</h2><p>From now on, your Grounded Account password opens ' + esc(p.name) + (/s$/i.test(p.name) ? '\'' : '\'s') + ' tree too: one password to remember, and your account\'s Root Words keep it safe. The passcode steps aside.</p>' +
        (off ? '' : '<form class="ggp-form" data-ggp-form novalidate action="#" method="post"><label class="ggp-l" for="ggp-aem">Email</label><input type="email" id="ggp-aem" name="username" autocomplete="username" value="' + em + '" readonly><label class="ggp-l" for="ggp-apw">Account password</label><input type="password" id="ggp-apw" name="password" autocomplete="current-password"><button type="submit" hidden tabindex="-1" aria-hidden="true"></button></form>') +
        '<div class="ggp-row"><button type="button" class="ggp-b" data-later>Not Now</button><button type="button" class="ggp-b ggp-go" data-go>Use One Password</button></div>');
      $(d, '[data-later]').onclick = function () { laterSet(LATER, p.id); AC.offer = null; d.close(false); };
      function go() {
        var o = open[p.id]; if (!o) return d.close(false);
        run(d, function () {
          if (off) return toAcct(p.id, o.raw, off.pw, off.base, off.a);
          var pw = $(d, '#ggp-apw').value; if (!pw) throw new Error('Type your account password.');
          return GGAccount.withKey(pw, function (ak, x) { return acctBase(ak).then(function (b) { return toAcct(p.id, o.raw, pw, b, x.accountId); }); })
            .catch(function (e) { if (e && e.why === 'nomatch') throw new Error('That password did not open your account. Try again.'); throw e; });
        }).then(function () { AC.offer = null; d.close(true); toast('One password now opens your tree.'); setTimeout(function () { afterOpen(p.id, null); }, 700); }).catch(function () {});
      }
      $(d, '[data-go]').onclick = go;
      var fm = $(d, '[data-ggp-form]'); formWire(fm, go);
    });
  }

  // A real form: Enter submits it (a submit the phone's saved passwords notice), and the dialog's own step runs
  function formWire(fm, fn) {
    if (!fm) return;
    fm.addEventListener('submit', function (e) { e.preventDefault(); fn(); });
    fm.querySelectorAll('input').forEach(function (i) { i.addEventListener('keydown', function (e) { if (e.key !== 'Enter' || e.isComposing) return; e.preventDefault(); fn(); }); });
  }
  /* ---------- Face ID or fingerprint: a passkey with the PRF extension, on this device only ---------- */
  var PKS = 'gg-passkeys', pkCan = null;
  function pkAll() { try { var j = JSON.parse(localStorage.getItem(PKS)); return j && typeof j === 'object' ? j : {}; } catch (e) { return {}; } }
  function pkGet(id) { var r = pkAll()[id]; return r && r.cred && r.salt && r.iv && r.ct ? r : null; }
  function pkSet(id, v) { var a = pkAll(); if (v) a[id] = v; else delete a[id]; try { if (Object.keys(a).length) localStorage.setItem(PKS, JSON.stringify(a)); else localStorage.removeItem(PKS); } catch (e) {} }
  function bioName() {
    var u = navigator.userAgent || '';
    if (/iPhone|iPad/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1)) return 'Face ID';
    if (/Macintosh|Mac OS X/.test(u)) return 'Touch ID';
    if (/Windows/.test(u)) return 'Windows Hello';
    return 'Fingerprint';
  }
  function pkSupported() {
    if (pkCan) return pkCan;
    var PKC = window.PublicKeyCredential;
    if (!PKC || !navigator.credentials || !window.isSecureContext || !subtle || /^[\d.]+$|:/.test(location.hostname)) return (pkCan = Promise.resolve(false));
    var uv = PKC.isUserVerifyingPlatformAuthenticatorAvailable ? PKC.isUserVerifyingPlatformAuthenticatorAvailable().catch(function () { return false; }) : Promise.resolve(false);
    var caps = PKC.getClientCapabilities ? PKC.getClientCapabilities().catch(function () { return null; }) : Promise.resolve(null);
    return (pkCan = Promise.all([uv, caps]).then(function (r) { return !!r[0] && !(r[1] && r[1]['extension:prf'] === false); }));
  }
  function pkKey(out, id) { return subtle.importKey('raw', out, 'HKDF', false, ['deriveKey']).then(function (b) { return subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(0), info: enc.encode('gg-passkey-v1|' + id) }, b, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); }); }
  function pkEval(credId, salt) {
    return navigator.credentials.get({ publicKey: { challenge: crypto.getRandomValues(new Uint8Array(32)), rpId: location.hostname, allowCredentials: [{ type: 'public-key', id: credId }], userVerification: 'required', timeout: 60000, extensions: { prf: { eval: { first: salt } } } } })
      .then(function (c) { var x = c && c.getClientExtensionResults && c.getClientExtensionResults(); var f = x && x.prf && x.prf.results && x.prf.results.first; if (!f) throw new Error('nprf'); return new Uint8Array(f); });
  }
  var PK_MISS = function (id) { return new Error(bioName() + ' did not open it this time. Your ' + codeName(getP(id)) + ' still works.'); };
  function pkMake(id) {
    var p = getP(id), o = open[id]; if (!p || !o) return Promise.reject(new Error('Open your profile first.'));
    var salt = crypto.getRandomValues(new Uint8Array(32)), uidb = crypto.getRandomValues(new Uint8Array(16)), em = acctEmailFor(p), credId = null;
    return navigator.credentials.create({ publicKey: {
      rp: { name: 'Grow With Grounded', id: location.hostname }, user: { id: uidb, name: em || (p.name + ', Grounded'), displayName: p.name },
      challenge: crypto.getRandomValues(new Uint8Array(32)), pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: 'platform', residentKey: 'preferred', userVerification: 'required' }, timeout: 60000, attestation: 'none',
      extensions: { prf: { eval: { first: salt } } } } }).then(function (c) {
      var x = c.getClientExtensionResults ? c.getClientExtensionResults() : {}, pr = x && x.prf;
      if (!pr || pr.enabled === false) { pkCan = Promise.resolve(false); throw new Error(bioName() + ' unlock is not ready in this browser yet. Your password works the same as always.'); }
      credId = new Uint8Array(c.rawId);
      // some phones answer the secret right away; the rest answer on a first unlock
      return pr.results && pr.results.first ? new Uint8Array(pr.results.first) : pkEval(credId, salt);
    }).then(function (out) { return pkKey(out, id); }).then(function (k) { return seal(k, o.raw); }).then(function (w) {
      pkSet(id, { cred: b64(credId), salt: b64(salt), iv: w.iv, ct: w.ct, at: todayStr() }); return true;
    });
  }
  function pkOpen(id) {
    var r = pkGet(id); if (!r) return Promise.reject(PK_MISS(id));
    return pkEval(unb64(r.cred), unb64(r.salt)).then(function (out) { return pkKey(out, id); }).then(function (k) { return unseal(k, r); }).catch(function () { throw PK_MISS(id); });
  }
  function bioOffer(p) {
    var nm = bioName();
    dialog(function (d) {
      d.show('<h2 id="ggp-title">Open With ' + esc(nm) + ' Next Time?</h2><p>' + esc(nm) + ' on this device opens your profile in a moment. Your password still works too, every time.</p><p class="ggp-small">The ' + esc(nm) + ' key stays on this device, and nothing about it goes to our server.</p>' +
        '<div class="ggp-row"><button type="button" class="ggp-b" data-later>Not Now</button><button type="button" class="ggp-b ggp-go" data-go>Use ' + esc(nm) + '</button></div>');
      $(d, '[data-later]').onclick = function () { laterSet(BIO_NO, p.id); d.close(false); };
      $(d, '[data-go]').onclick = function () { run(d, function () { return pkMake(p.id); }).then(function () { d.close(true); toast(nm + ' opens your profile on this device now.'); }).catch(function () {}); };
    });
  }
  // Manage My Profile: Face ID on this device, on or off
  function bioSet(box, id, again) {
    pkSupported().then(function (ok) {
      if (!ok || !box.isConnected) return;
      var nm = bioName(), on = !!pkGet(id);
      box.innerHTML = '<hr class="ggp-sep"><p style="margin:0 0 4px"><b>' + esc(nm) + ' on This Device</b></p><p class="ggp-small">' + (on ? esc(nm) + ' opens your profile on this device. Your password still works too.' : 'Open your profile with ' + esc(nm) + ' on this device. Your password still works too.') + '</p>' +
        '<div style="margin-top:8px"><button type="button" class="ggp-b" data-bioturn>' + (on ? 'Turn Off ' : 'Turn On ') + esc(nm) + '</button></div>';
      box.querySelector('[data-bioturn]').onclick = function () {
        if (on) { pkSet(id, null); toast(nm + ' is off on this device.'); again(); return; }
        pkMake(id).then(function () { toast(nm + ' opens your profile on this device now.'); again(); }, function (e) { toast((e && e.message) || 'Try again in a moment.'); });
      };
    });
  }
  // The Sign in with Apple and Google buttons (resting until their flags are on, shared/gg-account.js)
  function provBox() { return '<div class="ggp-prov" data-prov hidden></div>'; }
  function provWire(d) {
    var box = $(d, '[data-prov]'); if (!box || !window.GGAccount || !GGAccount.providers) return;
    GGAccount.providers().then(function (pv) {
      if (!box.isConnected || (!pv.apple && !pv.google)) return;
      box.innerHTML = (pv.apple ? '<button type="button" class="ggp-b ggp-provb" data-sign="apple">Sign In With Apple</button>' : '') + (pv.google ? '<button type="button" class="ggp-b ggp-provb" data-sign="google">Sign In With Google</button>' : '') + '<p class="ggp-small" style="margin:8px 0 0;text-align:center">or with your email</p>';
      box.hidden = false;
      box.querySelectorAll('[data-sign]').forEach(function (b) { b.onclick = function () { GGAccount.signinWith(b.dataset.sign).catch(function () { d.msg('Try again in a moment, or use your email.'); }); }; });
    });
  }
  function acctBoot() {
    if (!LIVE || !subtle) return Promise.resolve(false);
    var add = function (src, has) {
      return new Promise(function (ok) {
        if (has()) return ok(true);
        var s = document.createElement('script'); s.src = HOME + src;
        s.onload = function () { ok(true); }; s.onerror = function () { ok(false); };
        (document.head || document.documentElement).appendChild(s);
      });
    };
    return add(ACCT_SRC[0], function () { return !!window.GGAccount; }).then(function () { return add(ACCT_SRC[1], function () { return !!window.GGSync; }); }).then(function () {
      if (!window.GGAccount || !window.GGSync) return false;
      AC.on = true;
      GGAccount.on(acctEvent);
      if (GGAccount.onKeys) GGAccount.onKeys(acctKeys);   // BLD 1047
      return GGAccount.ready.then(asideLoad).then(function () { carryLoad(); AC.booted = true; try { mvSweep(); } catch (e) {} acctReg(); paintNav(); if (acIn()) GGSync.sync().catch(function () {}); return true; });
    }).catch(function () { return false; }).then(function (r) { if (!r) { AC.failed = true; paintNav(); } return r; });   // BLD 1126: the header settles on Sign In or the account button
  }
  AC.ready = acctBoot();

  var readyP = null;
  window.GGP = {
    TERMS_V: TERMS_V, PRIVACY_V: PRIVACY_V, AGES: AGES, ageName: ageName,
    // BLD 938: Accounts (hidden until ACCOUNTS_LIVE). ready: Promise of true once the account files run here.
    account: {
      live: LIVE, ready: AC.ready, carried: function (id) { return acctCarried(id); }, bring: acctBring,
      need: acctNeed, one: function (id) { return isAcct(getP(id)); },   // BLD 1047
      // BLD 1073: the profile that is this account's own here ({id, name, age, open} or null), and whether the key from a
      // sign up on this device still waits (so the setup needs no second password)
      own: function () { var i = acIn() && GGAccount.info(), p = i && ownProfile(i.accountId); return p ? { id: p.id, name: p.name, age: p.age, open: !!open[p.id] } : null; },
      held: function () { var i = acIn() && GGAccount.info(), h = AC.made; return !!(h && i && h.a === i.accountId && Date.now() < h.until); },
      profiles: function () { return readList().map(function (p) { return { id: p.id, name: p.name, age: p.age, carried: acctCarried(p.id), open: !!open[p.id] }; }); },
      // BLD 1075 Switch Account: each account's tree on this device (an account that signed in here keeps its tree locked
      // here for its owner), and the trees here that have no account yet (they move into their own accounts with the move)
      trees: function () { var k = knownGet(), i = acIn() && GGAccount.info(); return readList().filter(function (p) { return isAcct(p) && p.acct && p.acct.a && !guardedKid(p); }).map(function (p) { return { id: p.id, name: p.name, age: p.age, tree: treeOf(p), account: p.acct.a, email: (i && i.accountId === p.acct.a ? i.email : k[p.acct.a]) || '', mine: !!(i && i.accountId === p.acct.a), open: !!open[p.id] }; }); },
      local: function () { return readList().filter(function (p) { return !isAcct(p) || guardedKid(p); }).map(function (p) { return { id: p.id, name: p.name, age: p.age, tree: treeOf(p), grown: p.grown || [], open: !!open[p.id], kid: guardedKid(p) }; }); }
    },
    // BLD 1075: the move (One Account, One Tree) and kids in their own accounts (GGP.move stays Move to Another Device)
    trees: {
      // Add a Family Member, Kid: a new Maple or Aspen tree made here with this grown-up, moved at once into its own kid account
      newKid: function (o) { o = o || {}; if (!cur || !open[cur.id] || getP(cur.id).age !== 'adult') return Promise.reject(new Error('Open your own tree first.'));
        return createProfile({ name: o.first, age: o.age === 'aspen' ? 'aspen' : 'maple', pass: o.password, code: 'text', grownId: cur.id }).then(function (id) { return mvKid(id, { name: o.name, password: o.password }).then(function (r) { r.id = id; return r; }); }); },
      needed: mvNeeded, list: mvList, journal: mvGet, remove: mvRemove, merge: mvMerge, adopt: mvAdopt, kid: mvKid, kidPassword: mvKidPassword,
      undo: mvUndo, old: function () { var ids = oldIds(), at = ids.map(function (id) { return +((oldGet(id) || {}).at) || 0; }); return { count: ids.length, until: at.length ? Math.min.apply(null, at) + MV_DAYS : 0 }; },
      guarded: function (id) { return guardedKid(getP(id)); }
    },
    list: function () { return readList().map(function (p) { return { id: p.id, name: p.name, avatar: p.avatar, age: p.age, tree: treeOf(p), grown: p.grown || [], helpers: p.helpers || [], shared: p.shared || {} }; }); },
    get: function (id) { var p = getP(id); return p ? { id: p.id, name: p.name, avatar: p.avatar, age: p.age, tree: treeOf(p), grown: p.grown || [], helpers: p.helpers || [], shared: p.shared || {}, pub: p.pub || null, kidAcct: p.kidAcct || null } : null; },   // BLD 1072: kidAcct, so Gift Lists knows a kid's tree opened here is the kid's own
    // BLD 980: Household on One Device (shared/gg-house.js)
    house: {
      load: needHouse, here: houseHere,
      from: function (id, pass) { var p = getP(id); if (!p || p.age !== 'adult') return Promise.reject(new Error('Choose a grown-up in the household.')); if (open[id]) return Promise.resolve(JSON.parse(JSON.stringify(open[id].data.house || {}))); return rawFromPass(p, pass || '').then(function (raw) { return readVault(id, raw); }).then(function (d) { return JSON.parse(JSON.stringify(d.house || {})); }); },
      made: function (id) { var m = MADE[id] || null; delete MADE[id]; return m; }
    },
    onSave: function (fn) { saveHooks.push(fn); },
    tree: function (id) { return treeOf(getP(id)); },
    setTree: function (id, t) { var p = getP(id); if (!p || p.age !== 'adult' || !open[id]) return false; if (t === 'sequoia' || t === 'birch') p.tree = t; else delete p.tree; putP(p); emit('change'); return true; },
    helpers: function (id) { var p = getP(id); return p ? (p.helpers || []).slice() : []; },
    helping: helping, addHelper: addHelper, removeHelper: removeHelper, giveTo: giveTo,
    // BLD 1126: true for a signed out visitor with nothing on this device (the header pill then reads Get Started)
    fresh: function () { return signedOut() && !cur && !(readList().length + legacyOak().length); },
    active: function () { var p = cur && getP(cur.id); return p ? { id: p.id, name: p.name, avatar: p.avatar, age: p.age, until: cur.until } : null; },
    openIds: function () { return Object.keys(open); },
    isOpen: function (id) { return !!open[id]; },
    data: function (id, tool) { id = id || (cur && cur.id); if (!open[id]) return null; var d = open[id].data; if (!tool) return d; if (!d[tool] || typeof d[tool] !== 'object') d[tool] = {}; return d[tool]; },
    setData: function (id, tool, obj) { id = id || (cur && cur.id); if (!open[id]) return false; open[id].data[tool] = obj; return true; },
    save: save,
    shared: function (id) { var p = getP(id); if (!p) return {}; return p.shared || {}; },
    setAvatar: function (id, v) { var p = getP(id); if (!p || !open[id]) return false; p.avatar = v || ''; putP(p); paintAll(); return true; },
    setShared: function (id, obj) { var p = getP(id); if (!p || !open[id]) return false; p.shared = Object.assign(p.shared || {}, obj); putP(p); return true; },
    on: function (fn) { subs.push(fn); }, off: function (fn) { subs = subs.filter(function (x) { return x !== fn; }); },
    moveOn: MOVE,
    move: moveDialog, bringIn: bringIn,
    lock: lock, openDialog: openDialog, createDialog: createDialog, manage: manage, backup: backup, restore: restore, toast: toast,
    passkey: { can: pkSupported, has: function (id) { return !!pkGet(id); }, name: bioName },   // BLD 1047
    rootWords: rootWords, rootState: rootState, saveBackup: function () { backupGo('make'); },
    require: function (opt) {
      opt = opt || {};
      if (cur) return Promise.resolve(true);
      var has = readList().length + legacyOak().length;
      return (has ? openDialog(opt) : createDialog(opt)).then(function () { return !!cur; });
    },
    ready: null
  };
  readyP = (subtle ? resume() : Promise.resolve()).then(function () { emit('ready'); if (cur) { keepSafeCheck(); pubsSoon(); } });
  window.GGP.ready = readyP;

  function boot() { addCSS(); loadAvatars(); mountNav(); paintAll(); if (BRING) { BRING = false; readyP.then(function () { setTimeout(bringIn, 200); }); } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
