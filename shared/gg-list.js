/* =====================================================================
   STAY IN TOUCH (shared/gg-list.js), GWG BLD 1183. (c) 2026 Grow With Grounded LLC.
   One email list (Chris, December 12, 2026, "1"): new books, stories, and Grounded news, now and then.
   nav.js loads this file on every page. It draws:
     1. a quiet Stay in Touch box in the site footer (skipped on a page that has its own larger section, in The Grounded
        Way app, and inside its frame);
     2. a larger section wherever a page holds <section data-gg-list="books|cookbook|home" hidden></section>;
     3. on stay-in-touch.html: the thank you, the leave note, and the join and leave forms.
   The one site setting: LIST_LIVE below. While it is false, nothing is drawn anywhere (every placeholder stays hidden),
   and the server answers 404 for every list route until its own LIST_LIVE is "1" (patches/bld1183/DEPLOY.md).
   Tests turn it on for one browser with window.GG_LIST_LIVE = true (and window.GG_ACCOUNT_API for the local Worker).
   What is sent: the email, a first name if given, and the page's path. Nothing is kept in this browser.
   Without JavaScript nothing is drawn, and every page reads just as before. No dashes in any words here.
   ===================================================================== */
(function () {
  'use strict';
  if (window.GGList) return;
  var LIST_LIVE = true;
  var live = LIST_LIVE || window.GG_LIST_LIVE === true;
  var site = /(^|\.)growwithgrounded\.com$/.test(location.hostname);
  var API = window.GG_ACCOUNT_API || (site ? 'https://api.growwithgrounded.com/v1' : '');
  var ME = '/stay-in-touch.html';
  var n = 0;

  var COPY = {
    foot: { tag: 'p', head: 'Stay in Touch', line: 'New books, stories, and Grounded news, now and then.' },
    home: { tag: 'h2', kick: 'Stay in Touch', head: 'Grow along with us.', line: 'New books, stories, and Grounded news, now and then, by email.' },
    books: { tag: 'h2', kick: 'Stay in Touch', head: 'Hear when each new book arrives.', line: 'Get an email when a new Grounded book arrives, plus new stories now and then.' },
    cookbook: { tag: 'h2', kick: 'Stay in Touch', head: 'More from the Grounded kitchen and shelf.', line: 'Get an email when a new Grounded book arrives, plus stories and Grounded news now and then.' },
    page: { tag: 'h2', head: 'Join Stay in Touch', line: 'New books, stories, and Grounded news, now and then.' }
  };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var CSS = '' +
    '.ggls-box{max-width:620px;margin:26px auto 6px;text-align:left;}' +
    '.ggls-foot{background:var(--bg-deep,#F2ECE0);border:1px solid var(--line,#E2D8C3);border-radius:16px;padding:18px 20px;}' +
    '.ggls-foot .ggls-head{font-family:"Cormorant Garamond",Georgia,serif;font-weight:700;font-size:24px;line-height:1.15;margin:0;color:var(--ink,#2C1810);}' +
    '.ggls-line{margin:4px 0 12px;font-size:16.5px;line-height:1.5;color:var(--ink-soft,#6B5A4D);}' +
    '.ggls-row{display:flex;flex-wrap:wrap;gap:10px 12px;align-items:flex-end;}' +
    '.ggls-row label{display:flex;flex-direction:column;gap:4px;flex:1 1 200px;min-width:0;font-size:15px;font-weight:600;color:var(--ink,#2C1810);}' +
    '.ggls-row label.ggls-first{flex:1 1 140px;}' +
    '.ggls-row input{font:inherit;font-size:17px;font-weight:400;padding:10px 12px;border-radius:10px;border:1px solid var(--line,#E2D8C3);background:var(--card,#fff);color:var(--ink,#2C1810);min-width:0;width:100%;box-sizing:border-box;}' +
    '.ggls-row input:focus-visible{outline:2px solid var(--gold,#8B5E1A);outline-offset:1px;}' +
    '.ggls-row .btn{flex:0 0 auto;margin:0;white-space:nowrap;}' +
    '.ggls-opt{font-weight:400;color:var(--ink-soft,#6B5A4D);}' +
    '.ggls-hp{position:absolute!important;left:-10000px!important;top:auto;width:1px;height:1px;overflow:hidden;}' +
    '.ggls-priv{margin:10px 0 0;font-size:14.5px;line-height:1.5;color:var(--ink-soft,#6B5A4D);}' +
    '.ggls-msg{margin:10px 0 0;font-size:16px;line-height:1.5;min-height:0;}' +
    '.ggls-msg:empty{display:none;}' +
    '.ggls-msg.ggls-ok{font-weight:600;color:var(--sage,#5F7D48);}' +
    '.ggls-msg.ggls-warn{font-weight:600;color:var(--gold,#8B5E1A);}' +
    '.ggls-done .ggls-row,.ggls-done .ggls-priv{display:none;}' +
    '.ggls-sect{padding:44px 0;border-top:1px solid var(--line,#E2D8C3);}' +
    '.ggls-sect .ggls-box{max-width:720px;margin:0 auto;text-align:center;}' +
    '.ggls-sect .ggls-row{justify-content:center;text-align:left;}' +
    '.ggls-kick{font-family:"Barlow Condensed",sans-serif;font-weight:700;font-size:14px;letter-spacing:2px;text-transform:uppercase;color:var(--gold,#8B5E1A);margin:0 0 4px;}' +
    '.ggls-sect h2{margin:0 0 6px;}' +
    '.ggls-sect .ggls-line{font-size:18px;}' +
    '.ggls-page .ggls-box{margin:0;max-width:640px;}' +
    '.ggls-state{max-width:640px;}' +
    '@media (max-width:520px){.ggls-row .btn{flex:1 1 100%;}.ggls-foot{padding:16px;}}';

  function style() {
    if (document.getElementById('ggls-css')) return;
    var s = document.createElement('style'); s.id = 'ggls-css'; s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  // One form. kind: foot, home, books, cookbook, page. leave: the leave form on stay-in-touch.html.
  function formHTML(kind, leave) {
    var k = COPY[kind] || COPY.foot, id = 'ggls' + (++n);
    var head = leave
      ? '<h2 id="' + id + '-h">Leave Stay in Touch</h2><p class="ggls-line">Type the email you joined with, and it leaves the list right away. You can join again anytime.</p>'
      : (k.kick ? '<p class="eyebrow ggls-kick">' + esc(k.kick) + '</p>' : '') + '<' + k.tag + ' class="ggls-head" id="' + id + '-h">' + esc(k.head) + '</' + k.tag + '><p class="ggls-line">' + esc(k.line) + '</p>';
    return '<form class="ggls-box' + (kind === 'foot' ? ' ggls-foot' : '') + '" data-ggls-form="' + (leave ? 'leave' : 'join') + '" aria-labelledby="' + id + '-h" novalidate>' + head +
      '<div class="ggls-row">' +
        '<label for="' + id + '-e"><span>Email</span><input id="' + id + '-e" name="email" type="email" autocomplete="email" inputmode="email" maxlength="254" required></label>' +
        (leave ? '' : '<label class="ggls-first" for="' + id + '-f"><span>First name <span class="ggls-opt">(optional)</span></span><input id="' + id + '-f" name="first" type="text" autocomplete="given-name" maxlength="40"></label>') +
        '<div class="ggls-hp" aria-hidden="true"><label for="' + id + '-w">Leave this box empty<input id="' + id + '-w" name="website" type="text" tabindex="-1" autocomplete="off"></label></div>' +
        '<button class="btn ' + (leave ? 'btn-secondary' : 'btn-primary') + '" type="submit">' + (leave ? 'Leave the List' : 'Stay in Touch') + '</button>' +
      '</div>' +
      (leave ? '' : '<p class="ggls-priv">One email to confirm, and you can leave anytime. <a class="text-link" href="/privacy.html#stay-in-touch">Privacy</a></p>') +
      '<p class="ggls-msg" role="status" aria-live="polite"></p></form>';
  }

  function say(f, text, cls) { var m = f.querySelector('.ggls-msg'); if (!m) return; m.className = 'ggls-msg' + (cls ? ' ' + cls : ''); m.textContent = text; }
  function okEmail(e) { return e.length >= 3 && e.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e); }

  function submit(f) {
    var leave = f.getAttribute('data-ggls-form') === 'leave';
    var email = String((f.elements.email || {}).value || '').trim();
    var first = leave ? '' : String((f.elements.first || {}).value || '').trim();
    var hp = String((f.elements.website || {}).value || '');
    if (!okEmail(email)) { say(f, 'Please check the email address.', 'ggls-warn'); try { f.elements.email.focus(); } catch (e) {} return; }
    if (!API) { say(f, 'Please try again in a moment.', 'ggls-warn'); return; }
    var btn = f.querySelector('button[type=submit]');
    if (btn) btn.disabled = true;
    say(f, leave ? 'Leaving the list...' : 'Sending...', '');
    var body = leave ? { email: email, website: hp } : { email: email, first: first, source: location.pathname, website: hp };
    fetch(API + (leave ? '/list/leave' : '/list/join'), { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-GG-Client': '1' }, body: JSON.stringify(body), credentials: 'omit', cache: 'no-store' })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { s: r.status, j: j || {} }; }); })
      .then(function (x) {
        if (x.s === 200 && x.j.ok) {
          f.classList.add('ggls-done');
          say(f, leave ? 'Done. That email has left Stay in Touch. Thank you for reading along with us.' : 'Check your email to confirm. Tap the button inside, and you are on the list.', 'ggls-ok');
          if (!leave) {
            var m = f.querySelector('.ggls-msg'), p = document.createElement('p');
            p.className = 'ggls-priv'; p.textContent = 'The email comes from Grow With Grounded. If it takes a while, look in your Promotions or Spam folder.';
            m.parentNode.insertBefore(p, m.nextSibling);
          }
          try { var mm = f.querySelector('.ggls-msg'); mm.setAttribute('tabindex', '-1'); mm.focus({ preventScroll: true }); } catch (e) {}
          return;
        }
        if (btn) btn.disabled = false;
        var why = x.j.why;
        say(f, why === 'email' ? 'Please check the email address.' : why === 'busy' ? 'Thank you for your patience. Please try again tomorrow.' : why === 'wait' ? 'Thank you. Please try again in a little while.' : 'Please try again in a moment.', 'ggls-warn');
      })
      .catch(function () { if (btn) btn.disabled = false; say(f, 'Please try again in a moment.', 'ggls-warn'); });
  }

  function wire(root) {
    var fs = (root || document).querySelectorAll('form[data-ggls-form]');
    for (var i = 0; i < fs.length; i++) {
      if (fs[i].__ggl) continue; fs[i].__ggl = 1;
      fs[i].addEventListener('submit', function (e) { e.preventDefault(); submit(e.currentTarget); });
    }
  }

  // stay-in-touch.html: where the email buttons land
  var STATES = {
    confirmed: ['You are on the list. Thank you.', 'Your email is confirmed for Stay in Touch. New books, stories, and Grounded news come your way now and then, and every email shows how to leave, anytime.'],
    left: ['You have left Stay in Touch.', 'That email is off the list now. Thank you for reading along with us. You are welcome back anytime.'],
    expired: ['This link has rested.', 'Confirm links work for 30 days. Join again below, and a fresh email arrives in a minute.'],
    leave: ['Leave Stay in Touch', 'Type the email you joined with below, and it leaves the list right away.']
  };
  function page() {
    var box = document.querySelector('[data-gg-list="page"]');
    if (!box) return;
    var st = document.getElementById('ggls-state'), h = (location.hash || '').replace('#', '');
    if (st) { st.hidden = true; st.innerHTML = ''; }
    if (st && STATES[h] && h !== 'leave') {
      st.innerHTML = '<h2>' + esc(STATES[h][0]) + '</h2><p>' + esc(STATES[h][1]) + '</p>';
      st.hidden = false;
      try { st.setAttribute('tabindex', '-1'); st.focus({ preventScroll: true }); } catch (e) {}
    }
    if (!live) {
      box.innerHTML = '<p class="ggls-line">Stay in Touch opens soon.</p>';
      box.hidden = false;
      return;
    }
    // confirmed: the thank you alone; left or expired: the join form to come back; otherwise both forms
    if (h === 'confirmed') { box.innerHTML = '<p class="ggls-line"><a class="text-link" href="/books.html">See the Grounded books</a></p>'; box.hidden = false; return; }
    box.innerHTML = formHTML('page') + (h === 'left' || h === 'expired' ? '' : '<div class="ggls-leave" id="leave" style="margin-top:36px">' + formHTML('page', true) + '</div>');
    box.hidden = false;
    wire(box);
    if (h === 'leave') { var lf = box.querySelector('#leave input[name=email]'); if (lf) { try { box.querySelector('#leave').scrollIntoView(); lf.focus({ preventScroll: true }); } catch (e) {} } }
  }

  function draw() {
    if (window.GGList.drawn) return;
    window.GGList.drawn = true;
    var path = location.pathname || '/';
    var onMe = path === ME || path === '/stay-in-touch';
    if (onMe) { style(); page(); window.addEventListener('hashchange', page); }
    if (!live) return;
    style();
    var secs = document.querySelectorAll('[data-gg-list]:not([data-gg-list="page"])');
    for (var i = 0; i < secs.length; i++) {
      var kind = secs[i].getAttribute('data-gg-list');
      secs[i].innerHTML = '<div class="wrap">' + formHTML(COPY[kind] ? kind : 'home') + '</div>';
      secs[i].classList.add('ggls-sect');
      secs[i].hidden = false;
    }
    wire(document);
    // The footer box: every public page with the site footer, except a page with its own section, this list's own page,
    // The Grounded Way app, and anything shown inside its frame.
    var inApp = /^\/(home|field-guide)\//.test(path) || document.documentElement.classList.contains('gg-inhome');
    var foot = document.querySelector('footer.site-footer .wrap');
    if (foot && !secs.length && !onMe && !inApp && !foot.querySelector('.ggls-foot')) {
      var wrap = document.createElement('div');
      wrap.innerHTML = formHTML('foot');
      var f = wrap.firstChild, tag = foot.querySelector('.foot-tag');
      if (tag && tag.nextSibling) foot.insertBefore(f, tag.nextSibling); else foot.appendChild(f);
      wire(foot);
    }
  }

  window.GGList = { live: live, draw: draw, drawn: false, api: API };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', draw); else draw();
})();
