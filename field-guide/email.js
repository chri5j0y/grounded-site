// =====================================================================
// GROUNDED FIELD GUIDE (TM): Email (GWG BLD 1128).
// (c) 2026 Grow With Grounded LLC. Proprietary and confidential.
// A Founders tab for preparing emails. Chris sends them by hand from Gmail for now.
//   The List: the supporter list, by group, with Copy Addresses in batches of 25 for the Bcc line.
//   Templates: Welcome, Thank You, Receipt, Grounded Wednesday, A Little News, FLOP Invitation, and your own.
//   Prep: pick a template, fill the blanks, see it at phone width, and copy it for Gmail.
// Privacy: the list and the templates live only in the sealed Founder library (FDR.email, from a Founder
// library patch), so nothing private sits in this file. Drafts and your own templates live in DATA.email,
// encrypted with the rest of this device's records and carried in the locked backup (merged by GGEmail.merge;
// deletions recorded in DATA.deleted.email). Nothing leaves this device: copying puts words on the clipboard only.
// Stay in Touch (GWG BLD 1183): the site's email list (growwithgrounded.com, confirmed by each reader) shows in The List
// beside the supporter groups, read fresh from the Grounded server (GET /v1/founder/list, signed with this device's
// Founder key, the same key as the Founder tab's Members view). Copy Addresses in batches of 25, a count, and Export
// (CSV). The list is held in memory only while this tab is open; nothing of it is saved on this device.
// Later: a sending service (Postmark, already used for account emails in the Worker) can plug in through
// GGEmail.useSender(fn). compose() already builds {subject, preview, html, text} for it. No sending is built now.
// Email markup, one block per paragraph (a blank line between blocks):
//   ## Heading (a small section label)   ### Title (a larger title)   --- (a divider)
//   [Button Words](https://growwithgrounded.com/page) alone on a line: a button. Inside a sentence: a link.
//   > at the start of each line: a soft box (used for the practice).   **bold**   *italic*
//   [Any Name] is a blank to fill in Prep. Links point to growwithgrounded.com pages only.
// =====================================================================
(function(){
'use strict';

let C = {}; // GGEmail.init: data(), fdr(), tier(), save(), render(), go(), toast()
const S = {sec: 'list', grp: 'all', draft: null, own: null, copied: {}, stay: {data: null, busy: false, err: '', copied: {}}};
const STAY = '__stay';
const LEAVE = 'growwithgrounded.com/stay-in-touch.html#leave';
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const arr = x => Array.isArray(x) ? x : [];
const toast = m => C.toast ? C.toast(m) : null;
const D = () => (C.data && C.data()) || null;
const F = () => (C.fdr && C.fdr()) || null;
const isFounder = () => (C.tier && C.tier()) === 'founder';
const fk = k => ` data-fk="${esc(k)}"`;
const BATCH = 25;
const SITE = /^(https:\/\/(www\.)?growwithgrounded\.com(\/[^\s()<>"]*)?|mailto:[^\s()<>"]+)$/i;
const TIP = 'Send from Gmail with everyone in Bcc, in groups of about 25.';
const longDate = d => d.toLocaleDateString('en-US', {month: 'long', day: 'numeric', year: 'numeric'});

// ---------- the sealed list and templates (Founder library) ----------
function lib(){ const f = F(), e = f && f.email; return e && typeof e === 'object' ? e : null; }
const people = () => arr((lib() || {}).people);
function groups(){
  const L = lib(), seen = [];
  arr(L && L.groups).forEach(g => { if (g && !seen.includes(g)) seen.push(g); });
  people().forEach(p => { if (p.group && !seen.includes(p.group)) seen.push(p.group); });
  return seen;
}
const ready = p => !!(p && p.email && !p.off);
const libTemplates = () => arr((lib() || {}).templates).filter(t => t && t.id);

// ---------- this device's drafts and own templates ----------
function store(){
  const d = D(); if (!d) return null;
  const e = d.email = d.email && typeof d.email === 'object' ? d.email : {};
  e.drafts = arr(e.drafts); e.own = arr(e.own);
  e.keep = e.keep && typeof e.keep === 'object' ? e.keep : {};
  return e;
}
const E = () => store() || {drafts: [], own: [], keep: {}};
function save(){ C.save && C.save(); }
const FOOT = 'Grow With Grounded · [Mailing Address]\n[growwithgrounded.com](https://growwithgrounded.com)';
const allTemplates = () => libTemplates().map(t => Object.assign({own: false}, t)).concat(E().own.map(t => Object.assign({}, t, {own: true})));
const tplOf = id => allTemplates().find(t => t.id === id) || null;
function deleted(id){ const d = D(); d.deleted = d.deleted || {clients: {}, sessions: {}}; d.deleted.email = d.deleted.email || {}; d.deleted.email[id] = Date.now(); }

// ---------- blanks ----------
const BLANK = /\[([A-Z][^\[\]\n]{0,48})\](?!\()/g;
function blanksIn(t){ const out = []; String(t || '').replace(BLANK, (m, n) => { if (!out.includes(n)) out.push(n); return m; }); return out; }
function fieldsOf(dr){
  const t = { subject: dr.subject, preview: dr.preview, sub: dr.sub, body: dr.body, foot: dr.foot };
  const all = []; Object.values(t).forEach(x => blanksIn(x).forEach(n => { if (!all.includes(n)) all.push(n); }));
  // A blank alone on its own line takes paragraphs (a box to write in); the rest take one line.
  const long = new Set(); String(dr.body || '').split('\n').forEach(l => { const m = /^\s*(?:>\s*)?\[([A-Z][^\[\]\n]{0,48})\]\s*$/.exec(l); if (m) long.add(m[1]); });
  return all.map(n => ({n, long: long.has(n)}));
}
const fill = (s, v) => String(s || '').replace(BLANK, (m, n) => (v && String(v[n] || '').trim()) ? v[n] : m);
const unfilled = dr => fieldsOf(dr).map(f => f.n).filter(n => !String((dr.vals || {})[n] || '').trim());

// ---------- markup to email HTML and plain text ----------
const ST = {
  wrap: 'background:#efe8da;', box: 'width:100%;max-width:600px;background:#fbf8f2;border-radius:6px;overflow:hidden;font-family:Georgia,\'Times New Roman\',serif;color:#2b2a26;',
  mast: 'padding:26px 32px 18px;background:#1f2620;', brand: 'font-family:Georgia,serif;font-size:13px;letter-spacing:3px;color:#d9b86c;text-transform:uppercase;',
  head: 'font-family:Georgia,serif;font-size:34px;line-height:1.15;color:#f6efe2;margin-top:6px;', sub: 'font-family:Georgia,serif;font-size:14px;font-style:italic;color:#cfc4ad;margin-top:6px;',
  p: 'margin:0 0 14px;', kick: 'font-size:12px;letter-spacing:2.5px;text-transform:uppercase;color:#7a8a63;margin:8px 0 0;', title: 'font-size:24px;line-height:1.2;margin:6px 0 14px;',
  btnTd: 'background:#2f3b2f;border-radius:4px;', btn: 'display:inline-block;padding:12px 22px;font-family:Georgia,serif;font-size:16px;color:#fbf8f2;text-decoration:none;',
  link: 'color:#8a6a2a;', soft: 'background:#eef1e6;border-radius:6px;', rule: 'border-top:1px solid #e3d9c6;margin:8px 0 22px;',
  foot: 'border-top:1px solid #e3d9c6;padding-top:18px;font-size:13px;line-height:1.6;color:#7b7568;text-align:center;'
};
function inline(raw, vals, bad, html){
  // Fill the blanks, then links, bold, and italic. Blanks still open stay as [Name] (gold in the preview).
  let s = String(raw);
  const parts = []; let last = 0;
  s.replace(BLANK, (m, n, at) => { parts.push({t: s.slice(last, at)}); const v = vals && String(vals[n] || '').trim() ? String(vals[n]) : null; parts.push(v == null ? {open: m} : {t: v}); last = at + m.length; return m; });
  parts.push({t: s.slice(last)});
  if (!html) return parts.map(p => p.open || p.t).join('').replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, w, u) => SITE.test(u) ? w + ' (' + u.replace(/^mailto:/i, '') + ')' : (bad.push(u), w)).replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*([^*]+)\*/g, '$1');
  let h = parts.map(p => p.open ? '\u0001' + esc(p.open) + '\u0002' : esc(p.t)).join('');
  h = h.replace(/\[([^\]\u0001\u0002]+)\]\(([^)\s]+)\)/g, (m, w, u) => { const url = u.replace(/&amp;/g, '&'); return SITE.test(url) ? `<a href="${esc(url)}" style="${ST.link}">${w}</a>` : (bad.push(url), w); });
  h = h.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\*([^*]+)\*/g, '<i>$1</i>');
  return h.replace(/\u0001([^\u0002]*)\u0002/g, '<span class="em-open" style="background:#f3e3b8;color:#5a4410;border-radius:3px;padding:0 3px;">$1</span>');
}
function blocks(body){
  // Paragraph blocks, with each run of "> " lines kept together as one soft box.
  const out = []; let cur = null;
  String(body || '').replace(/\r/g, '').split('\n').forEach(line => {
    const q = /^\s*>\s?(.*)$/.exec(line);
    if (q){ if (!cur || !cur.box){ if (cur) out.push(cur); cur = {box: true, lines: []}; } cur.lines.push(q[1]); return; }
    if (cur && cur.box){ out.push(cur); cur = null; }
    if (!line.trim()){ if (cur){ out.push(cur); cur = null; } return; }
    if (!cur) cur = {box: false, lines: []}; cur.lines.push(line);
  });
  if (cur) out.push(cur);
  return out;
}
function paras(lines){ const out = []; let p = []; lines.forEach(l => { if (!l.trim()){ if (p.length) out.push(p); p = []; } else p.push(l); }); if (p.length) out.push(p); return out; }
function blockHTML(lines, vals, bad){
  const h = [];
  paras(lines).forEach(pl => {
    let rest = [];
    const flush = () => {
      if (!rest.length) return;
      // A filled blank can carry its own paragraphs.
      const txt = rest.join('\n'); rest = [];
      const fillTxt = txt.replace(BLANK, (m, n) => vals && String(vals[n] || '').trim() ? String(vals[n]).replace(/\r/g, '').replace(/\[/g, '\u0003') : m);
      fillTxt.split(/\n\s*\n/).forEach(t => { if (t.trim()) h.push(`<p style="${ST.p}">${inline(t, null, bad, true).replace(/\n/g, '<br>').replace(/\u0003/g, '[')}</p>`); });
    };
    pl.forEach(l => {
      const t = l.trim();
      let m;
      if (t === '---'){ flush(); h.push(`<div style="${ST.rule}"></div>`); return; }
      if ((m = /^###\s+(.*)$/.exec(t))){ flush(); h.push(`<div style="${ST.title}">${inline(m[1], vals, bad, true)}</div>`); return; }
      if ((m = /^##\s+(.*)$/.exec(t))){ flush(); h.push(`<div style="${ST.kick}">${inline(m[1], vals, bad, true)}</div>`); return; }
      if ((m = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(t))){
        flush();
        if (SITE.test(m[2])) h.push(`<table role="presentation" cellpadding="0" cellspacing="0" style="margin:4px 0 18px;"><tr><td style="${ST.btnTd}"><a href="${esc(m[2])}" style="${ST.btn}">${inline(m[1], vals, bad, true)}</a></td></tr></table>`);
        else { bad.push(m[2]); h.push(`<p style="${ST.p}">${inline(m[1], vals, bad, true)}</p>`); }
        return;
      }
      if ((m = /^!\[([^\]]*)\]\(([^)\s]+)\)$/.exec(t))){
        flush();
        if (/^https:\/\/(www\.)?growwithgrounded\.com\//i.test(m[2])) h.push(`<img src="${esc(m[2])}" alt="${esc(m[1])}" width="528" style="display:block;width:100%;height:auto;border:0;border-radius:4px;margin:0 0 16px;">`);
        else bad.push(m[2]);
        return;
      }
      rest.push(l);
    });
    flush();
  });
  return h.join('\n');
}
function blockText(lines, vals, bad){
  const out = [];
  paras(lines).forEach(pl => {
    const p = [];
    pl.forEach(l => {
      const t = l.trim(); let m;
      if (t === '---'){ p.push(''); return; }
      if ((m = /^#{2,3}\s+(.*)$/.exec(t))){ p.push(inline(m[1], vals, bad, false)); return; }
      if ((m = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(t))){ p.push(SITE.test(m[2]) ? inline(m[1], vals, bad, false) + ': ' + m[2].replace(/^mailto:/i, '') : (bad.push(m[2]), inline(m[1], vals, bad, false))); return; }
      if (/^!\[/.test(t)) return;
      p.push(inline(l, vals, bad, false));
    });
    out.push(p.join('\n').replace(/^\n+|\n+$/g, ''));
  });
  return out.filter(x => x !== '').join('\n\n');
}
function compose(dr){
  const v = dr.vals || {}, bad = [];
  const subject = inline(dr.subject || '', v, bad, false).trim();
  const preview = inline(dr.preview || '', v, bad, false).trim();
  const head = String(dr.head || '').trim(), sub = String(dr.sub || '').trim();
  const bl = blocks(dr.body);
  const bodyH = bl.map(b => b.box
    ? `<tr><td style="padding:14px 36px 8px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="${ST.soft}"><tr><td style="padding:20px 24px 6px;font-size:17px;line-height:1.6;">${blockHTML(b.lines, v, bad)}</td></tr></table></td></tr>`
    : `<tr><td style="padding:14px 36px 0;font-size:17px;line-height:1.65;">${blockHTML(b.lines, v, bad)}</td></tr>`).join('\n');
  const footLines = String(dr.foot || '').split('\n').filter(x => x.trim());
  const footH = footLines.map(l => inline(l, v, bad, true).replace(/<a href="([^"]*)" style="[^"]*">/g, '<a href="$1" style="color:#7b7568;">')).join('<br>');
  const html = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="${ST.wrap}"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="${ST.box}">
<tr><td align="center" style="${ST.mast}"><div style="${ST.brand}">Grow With Grounded</div>${head ? `<div style="${ST.head}">${inline(head, v, bad, true)}</div>` : ''}${sub ? `<div style="${ST.sub}">${inline(sub, v, bad, true)}</div>` : ''}</td></tr>
<tr><td style="padding:16px 0 0;"></td></tr>
${bodyH}
${footH ? `<tr><td style="padding:26px 36px 30px;"><div style="${ST.foot}">${footH}</div></td></tr>` : '<tr><td style="padding:0 0 24px;"></td></tr>'}
</table></td></tr></table>`;
  const textParts = [];
  if (head) textParts.push(inline(head, v, bad, false) + (sub ? '\n' + inline(sub, v, bad, false) : ''));
  textParts.push(bl.map(b => blockText(b.lines, v, bad)).filter(Boolean).join('\n\n'));
  if (footLines.length) textParts.push(footLines.map(l => inline(l, v, bad, false)).join('\n'));
  const text = textParts.join('\n\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
  return {subject, preview, html, text, bad: [...new Set(bad)], open: unfilled(dr)};
}
function docOf(c){
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(c.subject)}</title></head><body style="margin:0;padding:0;background:#efe8da;">${c.preview ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(c.preview)}</div>` : ''}${c.html}</body></html>`;
}

// ---------- the clipboard ----------
async function copyText(t){
  try { await navigator.clipboard.writeText(t); return true; } catch (e) {}
  try { const a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;left:-9999px;top:0'; document.body.appendChild(a); a.select(); const ok = document.execCommand('copy'); a.remove(); return ok; } catch (e) { return false; }
}
async function copyRich(html, text){
  try { if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write){ await navigator.clipboard.write([new ClipboardItem({'text/html': new Blob([html], {type: 'text/html'}), 'text/plain': new Blob([text], {type: 'text/plain'})})]); return true; } } catch (e) {}
  try {
    const box = document.createElement('div'); box.contentEditable = 'true'; box.style.cssText = 'position:fixed;left:-9999px;top:0;width:600px'; box.innerHTML = html; document.body.appendChild(box);
    const r = document.createRange(); r.selectNodeContents(box); const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
    const ok = document.execCommand('copy'); sel.removeAllRanges(); box.remove(); if (ok) return true;
  } catch (e) {}
  return copyText(text);
}

// ---------- Stay in Touch: the Founder view of the list (GWG BLD 1183) ----------
// Signed with this device's Founder key (made in the Founder tab, kept in IndexedDB gg-founder as a non extractable key),
// the same way field-guide/member-acct.js signs the Members view: "gg-founder|GET|<path>|<seconds>", good for 5 minutes.
const API_BASE = window.GG_ACCOUNT_API || (/(^|\.)growwithgrounded\.com$/.test(location.hostname) ? 'https://api.growwithgrounded.com/v1' : '');
const b64u = u8 => { let x = ''; u8 = new Uint8Array(u8); for (let i = 0; i < u8.length; i++) x += String.fromCharCode(u8[i]); return btoa(x).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
function founderKey(){
  return new Promise(ok => {
    try {
      const r = indexedDB.open('gg-founder', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('k');
      r.onerror = () => ok(null);
      r.onsuccess = () => { const d = r.result; try { const g = d.transaction('k', 'readonly').objectStore('k').get('sign'); g.onsuccess = () => { d.close(); ok(g.result || null); }; g.onerror = () => { d.close(); ok(null); }; } catch (e) { d.close(); ok(null); } };
    } catch (e) { ok(null); }
  });
}
async function signedGet(path){
  const k = await founderKey(); if (!k || !k.priv) throw new Error('nokey');
  const t = String(Math.floor(Date.now() / 1000));
  const sig = await crypto.subtle.sign({name: 'ECDSA', hash: 'SHA-256'}, k.priv, new TextEncoder().encode('gg-founder|GET|' + path + '|' + t));
  return fetch(API_BASE + path, {headers: {'X-GG-Client': '1', 'X-GG-Founder': t + '.' + b64u(sig)}, credentials: 'omit', cache: 'no-store'});
}
async function stayLoad(){
  const T = S.stay;
  if (!API_BASE){ T.err = 'The Grounded server address is missing on this page.'; rerender(true); return; }
  T.busy = true; T.err = ''; rerender(true);
  try {
    const r = await signedGet('/founder/list'); const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.ok) throw new Error(j.why || 'server');
    T.data = j; T.copied = {};
  } catch (e) {
    const w = e && e.message;
    T.err = w === 'nokey' ? 'Make this device\'s Founder key first, in the Founder tab under Members.' : w === 'founder' ? 'The server is ready for this device\'s Founder key. Send it to Claude from the Founder tab, and Claude adds it.' : 'The server is out of reach right now. Try again in a little while.';
  }
  T.busy = false; rerender(true);
}
const stayPeople = () => arr(S.stay.data && S.stay.data.people);
function stayBatches(){ const L = stayPeople(), out = []; for (let i = 0; i < L.length; i += BATCH) out.push(L.slice(i, i + BATCH)); return out; }
const isoDay = ms => { const d = new Date(ms || 0); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
// CSV cells: quoted, and a cell that starts like a formula gets a leading apostrophe so a spreadsheet shows it as words.
const csvCell = v => { let t = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(t)) t = "'" + t; return '"' + t.replace(/"/g, '""') + '"'; };
function stayCSV(){ return ['Email,First Name,Joined From,Confirmed'].concat(stayPeople().map(p => [p.email, p.first, p.source, isoDay(p.at)].map(csvCell).join(','))).join('\r\n') + '\r\n'; }
function stayBlock(){
  const T = S.stay, D0 = T.data, n = D0 ? D0.counts || {} : null;
  let h = `<div class="row em-btns"><button type="button" class="btn ${D0 ? 'btn-line' : 'btn-gold'} btn-sm" data-ema="stay-load"${T.busy ? ' disabled' : ''}${fk('stay-load')}>${T.busy ? 'Reading the List' : D0 ? 'Refresh' : 'See the Stay in Touch List'}</button></div>`;
  if (T.err) h += `<p class="em-note">${esc(T.err)}</p>`;
  if (D0){
    const B = stayBatches(), mine = new Set(people().filter(ready).map(p => String(p.email).toLowerCase()));
    const both = stayPeople().filter(p => mine.has(String(p.email).toLowerCase()));
    h += `<p class="em-count"><b>${n.confirmed || 0}</b> confirmed${n.pending ? `, and ${n.pending} waiting to confirm` : ''}.${D0.live === false ? ' Stay in Touch rests on the site until it goes live.' : ''}</p>`;
    h += B.length ? `<div class="em-copy"><b>Stay in Touch</b><span class="em-n">${stayPeople().length} ready</span><div class="em-btns">${B.map((b, i) => { const done = T.copied[i];
      return `<button type="button" class="btn ${done ? 'btn-line' : 'btn-gold'} btn-sm" data-ema="stay-addr" data-emv="${i}"${fk('stay-addr|' + i)}>${B.length > 1 ? `Copy Addresses, Batch ${i + 1} (${b.length})` : `Copy Addresses (${b.length})`}${done ? ': Copied' : ''}</button>`; }).join('')}</div></div>` : '<p class="em-sub">Confirmed readers show here.</p>';
    if (both.length) h += `<p class="em-note">Also in your supporter groups: ${esc(both.map(p => p.email).join(', '))}. Copy one group or the other for an email that goes to both, so each person gets one copy.</p>`;
    h += `<div class="row em-btns"><button type="button" class="btn btn-line btn-sm" data-ema="stay-csv"${stayPeople().length ? '' : ' disabled'}>Export (CSV)</button><button type="button" class="btn btn-line btn-sm" data-ema="stay-leave">Copy the Leave Line</button></div>`;
    h += `<p class="em-tip">Every email to this list shows how to leave: tap Copy the Leave Line and paste it into the footer. The Export holds email, first name, the page they joined from, and the date they confirmed, for Founders only: keep it private, and delete it once used.</p>`;
    h += `<details class="em-more"><summary>Everyone on Stay in Touch (${stayPeople().length})</summary><ul class="em-list">${stayPeople().map(p => `<li class="em-p"><div class="em-pn"><b>${p.first ? esc(p.first) : '<span class="em-soft">No first name given</span>'}</b></div><div class="em-pm"><span class="em-addr">${esc(p.email)}</span> <span class="em-soft">from ${esc(p.source || 'the site')}, confirmed ${esc(longDate(new Date(p.at)))}</span></div></li>`).join('') || '<li class="em-p em-soft">Confirmed readers show here.</li>'}</ul></details>`;
    const L = arr(D0.left);
    if (L.length) h += `<details class="em-more"><summary>Left in the Last 30 Days (${L.length})</summary><p class="em-sub">The server has already taken these off. Take them off any copy you keep, like a Gmail contact group.</p><ul class="em-ul">${L.map(x => `<li>${esc(x.email)} <span class="em-soft">${esc(longDate(new Date(x.at)))}</span></li>`).join('')}</ul></details>`;
  }
  return blk('Stay in Touch', h, 'Readers who joined on growwithgrounded.com and confirmed their email, read fresh from the Grounded server. Nothing of this list is saved on this device.', 'em-stay');
}

// ---------- views ----------
const blk = (title, inner, sub, id) => `<section class="em-blk"${id ? ` id="${id}"` : ''}>${title ? `<h3>${esc(title)}</h3>` : ''}${sub ? `<p class="em-sub">${esc(sub)}</p>` : ''}${inner}</section>`;
const SECS = [['list', 'The List'], ['templates', 'Templates'], ['prep', 'Prep']];
const waiting = () => `<p class="em-wait">Your list arrives with the next Founder library update.</p>`;
function batchesOf(g){ const L = people().filter(p => p.group === g && ready(p)); const out = []; for (let i = 0; i < L.length; i += BATCH) out.push(L.slice(i, i + BATCH)); return out; }
function copyRow(g){
  const B = batchesOf(g), n = B.reduce((a, b) => a + b.length, 0);
  if (!n) return `<div class="em-copy"><b>${esc(g)}</b><span class="em-n">${people().filter(p => p.group === g).every(p => p.off) ? 'Left off mailings.' : 'Each one here waits on a personal address.'}</span></div>`;
  return `<div class="em-copy"><b>${esc(g)}</b><span class="em-n">${n} ready</span><div class="em-btns">${B.map((b, i) => { const k = g + '|' + i, done = S.copied[k];
    return `<button type="button" class="btn ${done ? 'btn-line' : 'btn-gold'} btn-sm" data-ema="addr" data-emv="${esc(k)}"${fk('addr|' + k)}>${B.length > 1 ? `Copy Addresses, Batch ${i + 1} (${b.length})` : `Copy Addresses (${b.length})`}${done ? ': Copied' : ''}</button>`; }).join('')}</div></div>`;
}
function vList(){
  const stayN = S.stay.data ? stayPeople().length : null;
  const stayChip = `<button type="button" class="chip" data-ema="grp" data-emv="${STAY}" aria-pressed="${S.grp === STAY}"${fk('grp|' + STAY)}>Stay in Touch${stayN == null ? '' : ` (${stayN})`}</button>`;
  if (!lib()) return `<div class="em-chips" role="group" aria-label="Groups">${stayChip}</div>` + stayBlock() + blk('The List', waiting(), 'Your supporters by group, ready for the Bcc line.');
  if (S.grp === STAY) return `<div class="em-chips" role="group" aria-label="Groups"><button type="button" class="chip" data-ema="grp" data-emv="all" aria-pressed="false"${fk('grp|all')}>All (${people().length})</button>${groups().map(x => `<button type="button" class="chip" data-ema="grp" data-emv="${esc(x)}" aria-pressed="false"${fk('grp|' + x)}>${esc(x)} (${people().filter(p => p.group === x).length})</button>`).join('')}${stayChip}</div>` + stayBlock();
  const G = groups(), P = people(), g = S.grp === 'all' || G.includes(S.grp) ? S.grp : 'all';
  const shown = g === 'all' ? P : P.filter(p => p.group === g);
  const chips = `<div class="em-chips" role="group" aria-label="Groups"><button type="button" class="chip" data-ema="grp" data-emv="all" aria-pressed="${g === 'all'}"${fk('grp|all')}>All (${P.length})</button>${G.map(x => `<button type="button" class="chip" data-ema="grp" data-emv="${esc(x)}" aria-pressed="${g === x}"${fk('grp|' + x)}>${esc(x)} (${P.filter(p => p.group === x).length})</button>`).join('')}${stayChip}</div>`;
  const copy = blk('Copy Addresses', (g === 'all' ? G : [g]).map(copyRow).join(''), TIP + ' Each copy holds up to 25 addresses, ready to paste into Bcc.');
  const needs = shown.filter(p => !p.off && p.need);
  const notes = needs.length ? blk('Notes for Sending', `<ul class="em-ul">${[...new Set(needs.map(p => p.need))].map(n => `<li><b>${esc(n)}:</b> ${esc(needs.filter(p => p.need === n).map(p => p.name || p.email || 'Name to add').join(', '))}</li>`).join('')}</ul>`) : '';
  const rows = shown.map(p => `<li class="em-p${p.off ? ' off' : ''}"><div class="em-pn"><b>${p.name ? esc(p.name) : '<span class="em-soft">Name to add</span>'}</b>${p.role ? ` <span class="em-soft">${esc(p.role)}</span>` : ''}</div>
    <div class="em-pm"><span class="pill">${esc(p.group)}</span>${p.email ? ` <span class="em-addr">${esc(p.email)}</span>` : ''}</div>
    ${p.off ? `<div class="em-note">Left off mailings.</div>` : p.need ? `<div class="em-note">${esc(p.need)}.</div>` : ''}${p.notes ? `<div class="em-pnotes">${esc(p.notes)}</div>` : ''}</li>`).join('');
  return chips + copy + (g === 'all' ? stayBlock() : '') + notes + blk(g === 'all' ? 'Everyone' : g, `<ul class="em-list">${rows}</ul>`);
}
function tplCard(t){
  return `<li class="em-t"><div class="em-tn"><b>${esc(t.name)}</b>${t.own ? ' <span class="pill">Your Own</span>' : ''}</div>
   <div class="em-soft">Subject: ${esc(t.subject || '')}</div>${t.note ? `<p class="em-sub" style="margin:6px 0 0">${esc(t.note)}</p>` : ''}
   <div class="row em-btns"><button type="button" class="btn btn-gold btn-sm" data-ema="use" data-emv="${esc(t.id)}"${fk('use|' + t.id)}>Use This</button>${t.own
     ? `<button type="button" class="btn btn-line btn-sm" data-ema="own-edit" data-emv="${esc(t.id)}">Edit</button><button type="button" class="btn btn-line btn-sm" data-ema="own-del" data-emv="${esc(t.id)}">Delete</button>`
     : `<button type="button" class="btn btn-line btn-sm" data-ema="own-copy" data-emv="${esc(t.id)}">Make My Own Copy</button>`}</div></li>`;
}
const HELP = 'A blank in brackets, like [First Name], becomes a box to fill in Prep. ## starts a small heading, ### a title, --- a divider, and > at the start of a line puts it in a soft box. [Button Words](https://growwithgrounded.com/page) alone on a line is a button. **Bold** and *italic* work too. Links point to growwithgrounded.com pages.';
function ownForm(){
  const o = S.own;
  return blk(o.id ? 'Edit Your Template' : 'Add Your Own Template', `<div id="em-form">
    <label class="em-lab">Name<input type="text" data-emo="name" value="${esc(o.name)}"${fk('o-name')} maxlength="80"></label>
    <label class="em-lab">Subject<input type="text" data-emo="subject" value="${esc(o.subject)}"${fk('o-subject')} maxlength="200"></label>
    <label class="em-lab">Title at the Top <span class="em-soft">(optional, like Grounded Wednesday)</span><input type="text" data-emo="head" value="${esc(o.head)}"${fk('o-head')} maxlength="80"></label>
    <label class="em-lab">Line under the Title <span class="em-soft">(optional)</span><input type="text" data-emo="sub" value="${esc(o.sub)}"${fk('o-sub')} maxlength="160"></label>
    <label class="em-lab">Email<textarea rows="14" data-emo="body"${fk('o-body')}>${esc(o.body)}</textarea></label>
    <label class="em-lab">Footer<textarea rows="4" data-emo="foot"${fk('o-foot')}>${esc(o.foot)}</textarea></label>
    <p class="em-sub">${esc(HELP)}</p>
    <div class="row em-btns"><button type="button" class="btn btn-gold btn-sm" data-ema="own-save">Save Template</button><button type="button" class="btn btn-line btn-sm" data-ema="own-cancel">Cancel</button></div></div>`);
}
function vTemplates(){
  const L = libTemplates().map(t => Object.assign({own: false}, t)), O = E().own.map(t => Object.assign({}, t, {own: true}));
  return (S.own ? ownForm() : '') +
    blk('Templates', L.length ? `<ul class="em-tl">${L.map(tplCard).join('')}</ul>` : `<p class="em-wait">The Grounded templates arrive with the next Founder library update.</p>`, 'Each one opens in Prep with its blanks ready to fill.') +
    blk('Your Own Templates', (O.length ? `<ul class="em-tl">${O.map(tplCard).join('')}</ul>` : '<p class="em-sub">Write one from scratch, or make your own copy of any template above.</p>') +
      (S.own ? '' : `<div class="row em-btns"><button type="button" class="btn btn-line btn-sm" data-ema="own-new">Add Your Own Template</button></div>`));
}
function draftName(dr){ const c = compose(dr); return c.subject && !/\[/.test(c.subject) ? c.subject : (dr.name || 'Email'); }
function vDrafts(){
  const L = E().drafts.slice().sort((a, b) => (b.u || 0) - (a.u || 0));
  if (!L.length) return '';
  return blk('Saved Drafts', `<ul class="em-dl">${L.map(dr => `<li${S.draft === dr.id ? ' class="on"' : ''}><div class="em-dn"><b>${esc(draftName(dr))}</b><span class="em-soft">${esc(dr.name || '')}, saved ${esc(longDate(new Date(dr.u || Date.now())))}</span></div>
    <div class="row em-btns">${S.draft === dr.id ? '<span class="em-soft">Open below</span>' : `<button type="button" class="btn btn-line btn-sm" data-ema="open" data-emv="${esc(dr.id)}">Open</button>`}<button type="button" class="btn btn-line btn-sm" data-ema="draft-del" data-emv="${esc(dr.id)}">Delete</button></div></li>`).join('')}</ul>`, 'Saved on this device, encrypted with the rest of your Founder records.');
}
const curDraft = () => E().drafts.find(d => d.id === S.draft) || null;
function vPrep(){
  const T = allTemplates();
  const pick = blk('Start an Email', T.length ? `<div class="em-chips">${T.map(t => `<button type="button" class="chip" data-ema="use" data-emv="${esc(t.id)}"${fk('use|' + t.id)}>${esc(t.name)}</button>`).join('')}</div>` : waiting(), 'Pick a template. Its blanks open below, and everything you type saves on this device as a draft.');
  const dr = curDraft();
  if (!dr) return pick + vDrafts();
  const v = dr.vals || {}, fs = fieldsOf(dr), c = compose(dr);
  S.fkeys = fs.map(f => f.n + (f.long ? '+' : '')).join('|');
  const field = f => { const id = 'em-f-' + f.n.replace(/[^A-Za-z0-9]+/g, '-');
    return `<label class="em-lab" for="${id}">${esc(f.n)}${f.long ? `<textarea id="${id}" rows="5" data-emf="${esc(f.n)}"${fk('f|' + f.n)}>${esc(v[f.n] || '')}</textarea>` : `<input id="${id}" type="text" data-emf="${esc(f.n)}" value="${esc(v[f.n] || '')}"${fk('f|' + f.n)}>`}</label>`; };
  const form = blk(dr.name || 'Your Email', `<label class="em-lab">Subject<input type="text" data-emd="subject" value="${esc(dr.subject || '')}" placeholder="Write this week's subject"${fk('d-subject')}></label>
    ${fs.length ? `<div class="em-g2">${fs.map(field).join('')}</div>` : '<p class="em-sub">This one has no blanks to fill.</p>'}
    <details class="em-more"><summary>Change the Words</summary><label class="em-lab">Email<textarea rows="14" data-emd="body"${fk('d-body')}>${esc(dr.body || '')}</textarea></label><label class="em-lab">Footer<textarea rows="4" data-emd="foot"${fk('d-foot')}>${esc(dr.foot || '')}</textarea></label><p class="em-sub">${esc(HELP)}</p></details>`);
  const status = `<div id="em-status">${statusHTML(c)}</div>`;
  const copy = blk('Copy for Gmail', `${status}
    <div class="row em-btns"><button type="button" class="btn btn-line btn-sm" data-ema="copy-subject">Copy Subject</button><button type="button" class="btn btn-gold btn-sm" data-ema="copy">Copy</button><button type="button" class="btn btn-line btn-sm" data-ema="close">Done for Now</button></div>
    <p class="em-tip">${esc(TIP)} Copy Addresses lives in The List.</p>`, 'Copy Subject puts the subject on the clipboard for Gmail\'s Subject line. Copy puts the whole email there, ready to paste into the message.');
  const prev = blk('Phone Preview', `<div class="em-phone"><div class="em-subj" id="em-subj">${esc(c.subject || 'Subject')}</div><iframe id="em-frame" title="Email preview at phone width" sandbox="allow-same-origin"></iframe></div>`);
  return pick + vDrafts() + form + `<div class="em-g2 em-side">${prev}${copy}</div>`;
}
function statusHTML(c){
  const out = [];
  if (c.open.length) out.push(`<p class="em-note">Still to fill: ${esc(c.open.join(', '))}.</p>`);
  else out.push('<p class="em-ok">Every blank is filled. Ready to copy.</p>');
  if (c.bad.length) out.push(`<p class="em-note">Links point to growwithgrounded.com pages, so these show as words only: ${esc(c.bad.join(', '))}.</p>`);
  return out.join('');
}
function paintPreview(){
  const dr = curDraft(), f = document.getElementById('em-frame'); if (!dr || !f) return;
  const c = compose(dr);
  f.srcdoc = docOf(c).replace('<body style="margin:0;padding:0;', '<body style="margin:0;padding:0;-webkit-text-size-adjust:100%;');
  const s = document.getElementById('em-subj'); if (s) s.textContent = c.subject || 'Subject';
  const st = document.getElementById('em-status'); if (st) st.innerHTML = statusHTML(c);
  f.onload = () => { try { const h = f.contentDocument.documentElement.scrollHeight; f.style.height = Math.max(300, Math.min(h + 4, 4000)) + 'px'; } catch (e) {} };
}
function inner(){ return S.sec === 'templates' ? vTemplates() : S.sec === 'prep' ? vPrep() : vList(); }
function view(){
  if (!isFounder() || !D()) return '';
  store();
  setTimeout(paintPreview, 0);
  return `<div id="em-root"><div class="page-head" style="margin-bottom:12px"><div class="eyebrow">Grow With Grounded</div><h1>Email</h1><p>Prepare each email here, then send it from Gmail. Everything stays on this device.</p></div>
  <div class="em-secs" role="group" aria-label="Sections">${SECS.map(([k, l]) => `<button type="button" class="chip" data-ema="sec" data-emv="${k}" aria-pressed="${S.sec === k}"${fk('sec|' + k)}>${esc(l)}</button>`).join('')}</div>
  <div id="em-in">${inner()}</div></div>`;
}
function rerender(keepScroll){
  const r = document.getElementById('em-root'); if (!r){ if (C.render) C.render(); return; }
  const ae = document.activeElement, k = ae && ae.getAttribute && ae.getAttribute('data-fk'), y = window.scrollY;
  r.outerHTML = view(); if (keepScroll) window.scrollTo(0, y); else window.scrollTo(0, 0);
  if (k){ const el = document.querySelector('#em-root [data-fk="' + (window.CSS && CSS.escape ? CSS.escape(k) : k) + '"]'); if (el) try { el.focus({preventScroll: true}); } catch (e) {} }
}

// ---------- actions ----------
function startFrom(id){
  const t = tplOf(id); if (!t) return;
  const e = store(), vals = {};
  const dr = {id: uid(), tpl: t.id, name: t.name, subject: t.subject || '', preview: t.preview || '', head: t.head || '', sub: t.sub || '', body: t.body || '', foot: t.foot != null ? t.foot : FOOT, vals, u: Date.now()};
  fieldsOf(dr).forEach(f => { if (e.keep[f.n]) vals[f.n] = e.keep[f.n]; else if (f.n === 'Date') vals[f.n] = longDate(new Date()); });
  e.drafts.push(dr); save(); S.draft = dr.id; S.sec = 'prep';
  if (C.go && !document.getElementById('em-root')) C.go('email'); else rerender(false);
}
const KEEP = ['Mailing Address'];
let paintT = null;
function touch(dr){ dr.u = Date.now(); save(); clearTimeout(paintT); paintT = setTimeout(paintPreview, 250); }
async function act(a, v){
  const d = D(); if (!d || !isFounder()) return;
  const e = store();
  switch (a){
    case 'sec': S.sec = v; S.own = null; rerender(false); return;
    case 'grp': S.grp = v; rerender(true); return;
    case 'addr': {
      const i = v.lastIndexOf('|'), g = v.slice(0, i), b = batchesOf(g)[+v.slice(i + 1)]; if (!b) return;
      const ok = await copyText(b.map(p => p.email).join(', '));
      if (ok){ S.copied[v] = 1; toast('Copied ' + b.length + ' address' + (b.length === 1 ? '' : 'es') + '. Paste them into Bcc.'); rerender(true); }
      else toast('Copying needs a tap on this page. Try once more.');
      return; }
    case 'stay-load': stayLoad(); return;
    case 'stay-addr': {
      const b = stayBatches()[+v]; if (!b) return;
      const ok = await copyText(b.map(p => p.email).join(', '));
      if (ok){ S.stay.copied[v] = 1; toast('Copied ' + b.length + ' address' + (b.length === 1 ? '' : 'es') + '. Paste them into Bcc.'); rerender(true); }
      else toast('Copying needs a tap on this page. Try once more.');
      return; }
    case 'stay-csv': {
      if (!stayPeople().length) return;
      const blob = new Blob([stayCSV()], {type: 'text/csv;charset=utf-8'}), u = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = u; a.download = 'stay-in-touch-' + isoDay(Date.now()) + '.csv'; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(u), 4000); API.lastCSV = stayCSV(); toast('Exported ' + stayPeople().length + ' readers. Keep the file private.'); return; }
    case 'stay-leave': toast(await copyText('[Leave Stay in Touch](https://' + LEAVE + ')') ? 'Leave Line copied. Paste it into the footer.' : 'Copying needs a tap on this page. Try once more.'); return;
    case 'use': startFrom(v); return;
    case 'open': S.draft = v; rerender(false); return;
    case 'close': S.draft = null; rerender(false); return;
    case 'draft-del': if (!confirm('Delete this draft from this device?')) return; e.drafts = e.drafts.filter(x => x.id !== v); deleted(v); if (S.draft === v) S.draft = null; save(); toast('Draft deleted.'); rerender(true); return;
    case 'copy-subject': { const dr = curDraft(); if (!dr) return; const c = compose(dr); toast(await copyText(c.subject) ? 'Subject copied.' : 'Copying needs a tap on this page. Try once more.'); return; }
    case 'copy': {
      const dr = curDraft(); if (!dr) return; const c = compose(dr);
      if (c.open.length && !confirm('Still to fill: ' + c.open.join(', ') + '. Copy it as it stands?')) return;
      const html = (c.preview ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(c.preview)}</div>` : '') + c.html;
      const ok = await copyRich(html, c.text);
      API.last = c; toast(ok ? 'Copied. Paste it into a new Gmail message.' : 'Copying needs a tap on this page. Try once more.'); return; }
    case 'own-new': S.own = {id: '', name: '', subject: '', head: '', sub: '', body: 'Dear [First Name],\n\n\n\nWith gratitude,\nChris and Kayti\nGrow With Grounded', foot: FOOT}; rerender(false); return;
    case 'own-copy': { const t = tplOf(v); if (!t) return; S.own = {id: '', name: t.name + ', My Copy', subject: t.subject || '', head: t.head || '', sub: t.sub || '', body: t.body || '', foot: t.foot != null ? t.foot : FOOT, preview: t.preview || ''}; rerender(false); return; }
    case 'own-edit': { const t = e.own.find(x => x.id === v); if (!t) return; S.own = Object.assign({}, t); rerender(false); return; }
    case 'own-cancel': S.own = null; rerender(true); return;
    case 'own-save': {
      const o = S.own; if (!o) return;
      if (!String(o.name || '').trim()){ toast('Add a name for this template.'); return; }
      if (!String(o.body || '').trim()){ toast('Add the words of the email.'); return; }
      const rec = {id: o.id || 'own-' + uid(), name: String(o.name).trim(), subject: String(o.subject || '').trim(), preview: o.preview || '', head: String(o.head || '').trim(), sub: String(o.sub || '').trim(), body: o.body, foot: o.foot || '', u: Date.now()};
      const j = e.own.findIndex(x => x.id === rec.id); if (j < 0) e.own.push(rec); else e.own[j] = rec;
      save(); S.own = null; toast('Template saved.'); rerender(false); return; }
    case 'own-del': if (!confirm('Delete this template from this device?')) return; e.own = e.own.filter(x => x.id !== v); deleted(v); save(); toast('Template deleted.'); rerender(true); return;
  }
}

// ---------- events ----------
document.addEventListener('click', e => {
  const t = e.target.closest && e.target.closest('[data-ema]'); if (!t || !D()) return;
  if (t.disabled) return;
  e.preventDefault(); act(t.dataset.ema, t.dataset.emv || '');
});
// Typing saves as it goes, with no redraw, so the next tap always lands; the preview follows a moment later.
document.addEventListener('input', e => {
  const t = e.target; if (!t.closest || !t.closest('#em-root') || !D()) return;
  if (t.dataset.emo && S.own){ S.own[t.dataset.emo] = t.value; return; }
  const dr = curDraft(); if (!dr) return;
  if (t.dataset.emf){ dr.vals = dr.vals || {}; dr.vals[t.dataset.emf] = t.value; if (KEEP.includes(t.dataset.emf)){ store().keep[t.dataset.emf] = t.value; } touch(dr); return; }
  if (t.dataset.emd){ dr[t.dataset.emd] = t.value; touch(dr); return; }
});
// Changing the words can add or drop a blank: redraw once the box is left.
document.addEventListener('change', e => {
  const t = e.target; if (!t.closest || !t.closest('#em-root') || !D()) return;
  const dr = curDraft(); if (!dr || !t.dataset.emd) return;
  if (fieldsOf(dr).map(f => f.n + (f.long ? '+' : '')).join('|') !== S.fkeys) rerender(true);
});

// ---------- styles ----------
const CSS = `
#em-root{min-width:0;}
.em-secs{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 16px;}.em-secs .chip{min-height:46px;}
.em-blk{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px 18px;margin:0 0 14px;min-width:0;}.em-blk h3{margin:0 0 8px;overflow-wrap:anywhere;}
.em-sub{color:var(--ink-soft);font-size:15px;margin:6px 0 10px;}
.em-soft{color:var(--ink-soft);font-size:14.5px;font-weight:400;}
.em-wait{margin:4px 0;font-size:16px;}
.em-chips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px;}.em-chips .chip{min-height:44px;}
.em-blk .em-chips{margin:0;}
.em-copy{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;border-top:1px solid var(--line);padding:10px 0;}.em-copy:first-of-type{border-top:0;}
.em-copy .em-n{color:var(--ink-soft);font-size:14.5px;}
.em-count{margin:10px 0 4px;font-size:16px;}.em-copy .em-btns{flex:1 1 100%;}
.em-btns{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;}
.em-ul{margin:0;padding-left:20px;}.em-ul li{margin:4px 0;overflow-wrap:anywhere;}
.em-list,.em-tl,.em-dl{list-style:none;margin:0;padding:0;}
.em-p,.em-t,.em-dl li{border-top:1px solid var(--line);padding:10px 0;min-width:0;overflow-wrap:anywhere;}.em-p:first-child,.em-t:first-child,.em-dl li:first-child{border-top:0;}
.em-p.off{opacity:.72;}
.em-pm{margin-top:3px;font-size:14.5px;}.em-addr{color:var(--ink-soft);}
.em-note{margin:4px 0 0;font-size:14.5px;color:var(--gold);font-weight:600;}
.em-ok{margin:4px 0 0;font-size:14.5px;color:var(--sage);font-weight:600;}
.em-pnotes{margin-top:3px;font-size:14.5px;color:var(--ink-soft);}
.em-dn{display:flex;flex-direction:column;gap:2px;}.em-dl li.on{background:var(--bg-deep);border-radius:12px;padding:10px 12px;}
.em-lab{display:block;font-weight:600;margin:0 0 12px;min-width:0;}.em-lab input,.em-lab textarea{display:block;width:100%;margin-top:6px;font-weight:400;box-sizing:border-box;}
.em-lab textarea{font-family:inherit;line-height:1.5;}
.em-g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 14px;align-items:start;}@media(max-width:860px){.em-g2{grid-template-columns:minmax(0,1fr);}}
.em-more summary{cursor:pointer;font-weight:600;margin:4px 0 10px;}
.em-tip{margin:12px 0 0;font-size:14.5px;color:var(--ink-soft);}
.em-phone{max-width:390px;margin:0 auto;border:1px solid var(--line);border-radius:22px;overflow:hidden;background:#efe8da;}
.em-subj{padding:10px 14px;background:var(--bg-deep);color:var(--ink);font-weight:600;font-size:15px;overflow-wrap:anywhere;}
#em-frame{display:block;width:100%;height:520px;border:0;background:#efe8da;}
`;
(function(){ const s = document.createElement('style'); s.id = 'em-css'; s.textContent = CSS; document.head.appendChild(s); })();

// ---------- the API ----------
const API = window.GGEmail = {
  init(ctx){ C = ctx || {}; },
  view,
  // Backups: drafts and your own templates combine; the newest copy of each wins and deleted ones stay deleted.
  merge(out, inc){
    out.deleted = out.deleted || {clients: {}, sessions: {}}; out.deleted.email = out.deleted.email || {};
    Object.entries((inc.deleted || {}).email || {}).forEach(([id, ts]) => { out.deleted.email[id] = Math.max(out.deleted.email[id] || 0, ts); });
    const o = out.email = out.email && typeof out.email === 'object' ? out.email : {}, i = inc.email || {}; let added = 0, updated = 0;
    ['drafts', 'own'].forEach(k => {
      o[k] = arr(o[k]);
      arr(i[k]).forEach(x => { if (!x || !x.id) return; const j = o[k].findIndex(y => y.id === x.id); if (j < 0){ o[k].push(x); added++; } else if ((x.u || 0) > (o[k][j].u || 0)){ o[k][j] = x; updated++; } });
      o[k] = o[k].filter(x => !(out.deleted.email[x.id] && out.deleted.email[x.id] >= (x.u || 0)));
    });
    o.keep = Object.assign({}, i.keep || {}, o.keep || {});
    return {added, updated};
  },
  open(sec){ S.sec = sec || 'list'; if (C.go) C.go('email'); },
  // A sending service can plug in here later (for example Postmark through the Worker). Nothing sends today.
  useSender(fn){ API.sender = typeof fn === 'function' ? fn : null; },
  sender: null,
  // For tests.
  state: S, compose, docOf, blanksIn, fieldsOf, batchesOf, groups, people, last: null, stayCSV, stayBatches, lastCSV: null
};
})();
