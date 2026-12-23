// Variant 2 of the server: Google Apps Script bound to the Google Sheet (works with GitHub Pages).
// Writes to its own tabs "Preorders", "Messages", "Partners"; existing tabs are not touched.
// Answers {saved:true,id} only after the row is really in the sheet.
// The same script serves Time Keeper (site=tk): tabs "TK Orders" and "TK Draw", see TK below.
/* RULES-START */
var MONEY = {
  usd: { sign: '$', full: 139, dep: 69, list: 229, step: 1 },
  rub: { sign: '₽', full: 12990, dep: 6450, list: 21490, step: 10 }
};
var LANGS = ['en', 'ru', 'de', 'es', 'fr', 'it', 'pt', 'zh', 'ja', 'ko', 'hi', 'ar'];
var OPTIONAL = { ref: 16, page: 120, utm_source: 120, utm_medium: 120, utm_campaign: 120, utm_content: 120, utm_term: 120 };

function isMail(x) { return typeof x === 'string' && x.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x); }
function isPhone(x) { return typeof x === 'string' && x.length <= 40 && /^\+?[\d\s()\-.]+$/.test(x) && /^\d{7,15}$/.test(x.replace(/\D/g, '')); }
function isText(x, max) { return typeof x === 'string' && x.trim().length > 0 && x.length <= max; }

/* The money is counted here, from the plan, the quantity, the way to pay and the language. Sums sent by a browser are never read. */
function price(plan, qty, pay, lang) {
  var m = lang === 'ru' ? MONEY.rub : MONEY.usd;
  var round = function (n) { return Math.round(n / m.step) * m.step; };
  var sum = function (unit) { return round(round(pay === 'crypto' ? unit * 0.92 : unit) * qty * [1, 0.9, 0.8][qty - 1]); };
  var now = sum(m[plan]), total = plan === 'dep' ? sum(m.list) : now;
  return { currency: m.sign, total: total, now: now, rest: total - now };
}

/* Returns a clean request, or null when anything in it is wrong. */
function clean(p) {
  if (!p || typeof p !== 'object' || Array.isArray(p) || p.website) return null;
  if (LANGS.indexOf(p.lang) < 0) return null;
  var o = { type: p.type, lang: p.lang }, k;
  for (k in OPTIONAL) {
    if (p[k] === undefined || p[k] === '') continue;
    if (typeof p[k] !== 'string' || p[k].length > OPTIONAL[k]) return null;
    o[k] = p[k];
  }
  if (p.type === 'reservation') {
    var qty = typeof p.qty === 'string' && /^[1-3]$/.test(p.qty) ? Number(p.qty) : p.qty;
    if (!(isMail(p.contact) || isPhone(p.contact)) || [1, 2, 3].indexOf(qty) < 0) return null;
    if (['full', 'dep'].indexOf(p.plan) < 0 || ['card', 'crypto'].indexOf(p.pay) < 0) return null;
    if (p.variant !== undefined && ['a', 'b'].indexOf(p.variant) < 0) return null;
    o.contact = p.contact.trim(); o.plan = p.plan; o.qty = qty; o.pay = p.pay; o.variant = p.variant || 'main';
    var m = price(p.plan, qty, p.pay, p.lang);
    o.currency = m.currency; o.total = m.total; o.now = m.now; o.rest = m.rest;
    return o;
  }
  if (p.type === 'contact') {
    if (!isMail(p.email) || !isText(p.message, 4000)) return null;
    if (p.whatsapp !== undefined && p.whatsapp !== '' && !isText(p.whatsapp, 60)) return null;
    o.email = p.email.trim(); o.whatsapp = (p.whatsapp || '').trim(); o.message = p.message.trim();
    return o;
  }
  if (p.type === 'partner') {
    if (!isMail(p.email) || typeof p.code !== 'string' || !/^[a-z0-9]{4,16}$/.test(p.code)) return null;
    o.email = p.email.trim(); o.code = p.code;
    return o;
  }
  return null; /* a cart ("order") does not exist on this site: one product, 1 to 3 pieces */
}
/* What makes two requests the same one, whatever number, page or letter case they came with. The servers keep one such request a day. */
function twin(o) {
  var who = function (x) { x = String(x).trim(); return x.indexOf('@') < 0 ? x.replace(/\D/g, '').replace(/^00/, '') : x.toLowerCase(); };
  if (o.type === 'reservation') return ['r', who(o.contact), o.plan, o.qty, o.pay, o.currency].join('|');
  if (o.type === 'contact') return ['c', who(o.email), String(o.message).trim().replace(/\s+/g, ' ')].join('|');
  return ['p', who(o.email), o.code].join('|');
}
/* RULES-END */

/* Time Keeper: the catalog and the checks are the same as in functions/api of the timekeeper-site repo (a test there compares them) */
/* TK-START */
var TK_CATALOG = {
  Keychain: { price: 96, versions: { '': '' } },
  Pendant: { price: 133, versions: { '': '' } },
  Watch: { price: 345, versions: { watch: 'Calculator', watch2: 'Analog', watch3: 'Transparent' } },
  Painting: { price: 477, versions: { '': '' } }
};
function tkStr(x, max, need) {
  if (x === undefined || x === null || x === '') return need ? null : '';
  if (typeof x !== 'string') return null;
  var t = x.trim().replace(/\s+/g, ' ');
  return (need && !t) || t.length > max ? null : t;
}
function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
/* Returns a flat row, or null when anything is wrong. Prices come from the catalog, never from the browser. */
function tkClean(p) {
  if (!p || typeof p !== 'object' || Array.isArray(p) || p.website) return null;
  var email = tkStr(p.email, 254, true), lang = tkStr(p.lang, 8, false);
  if (!email || !isMail(email) || lang === null) return null;
  email = email.toLowerCase();
  if (p.type === 'reservation') {
    var format = tkStr(p.format, 200, false), start = p.start === undefined || p.start === null ? '' : p.start;
    if (format === null || (start !== '' && !(Number.isSafeInteger(start) && start > 946684800000 && start < 4102444800000))) return null;
    return { type: 'tk_draw', email: email, format: format, start: start === '' ? '' : new Date(start).toISOString(), lang: lang };
  }
  var o = p.order, seen = {}, lines = [], units = 0, total = 0, begin = p.start === undefined || p.start === null ? '' : p.start;
  if (begin !== '' && !(Number.isSafeInteger(begin) && begin > 946684800000 && begin < 4102444800000)) return null;
  if (p.type !== 'order' || !o || typeof o !== 'object' || Array.isArray(o)) return null;
  var name = tkStr(o.name, 120, true), comment = tkStr(o.comment, 500, false), country = tkStr(o.country, 500, false), chat = tkStr(o.chat, 500, false);
  if (!name || comment === null || country === null || chat === null) return null;
  if (o.gift !== undefined && o.gift !== null && typeof o.gift !== 'boolean') return null;
  if (!Array.isArray(o.items) || !o.items.length || o.items.length > 6) return null;
  for (var i = 0; i < o.items.length; i++) {
    var l = o.items[i];
    if (!l || typeof l !== 'object' || typeof l.product !== 'string' || !own(TK_CATALOG, l.product)) return null;
    var item = TK_CATALOG[l.product], v = l.version === undefined || l.version === null ? '' : l.version;
    if (typeof v !== 'string' || !own(item.versions, v) || !Number.isSafeInteger(l.qty) || l.qty < 1 || l.qty > 10) return null;
    if (own(seen, l.product + '|' + v)) return null;
    seen[l.product + '|' + v] = 1; units += l.qty; total += item.price * l.qty;
    lines.push(l.product + (item.versions[v] ? ' ' + item.versions[v] : '') + ' × ' + l.qty);
  }
  if (units > 60) return null;
  return { type: 'tk_order', email: email, name: name, items: lines.join(', '), units: units, currency: '$', total: total, gift: o.gift ? 'yes' : 'no', country: country, chat: chat, comment: comment, lang: lang, start: begin === '' ? '' : new Date(begin).toISOString() };
}
/* TK-END */

/* Payment for Time Keeper orders. Off until the studio fills in the script properties (Project settings → Script properties):
   STRIPE_KEY  a restricted key with one right: Checkout Sessions, write. It lives only there, never in this file.
   SHIP_USD    delivery in dollars, 0 = free.  SHIP_TO  countries, for example US,DE,FR.
   PAY_PART    how many percent to pay now, 100 when empty (a deposit is 1 to 99, the delivery is then paid with the rest).
   Then run setupPay() once. The order is saved first; if a link cannot be made, the visitor sees the usual "we will write to you". */
var TK_SALE = ['Keychain', 'Painting'];
function payForm(o, order, id, P) {
  var ship = P.SHIP_USD, to = String(P.SHIP_TO || '').toUpperCase().split(/[\s,]+/).filter(function (c) { return /^[A-Z]{2}$/.test(c); });
  var part = P.PAY_PART === undefined || P.PAY_PART === null || P.PAY_PART === '' ? 100 : Number(P.PAY_PART);
  if (!P.STRIPE_KEY || !/^\d+(\.\d{1,2})?$/.test(String(ship)) || !to.length || !(part >= 1 && part <= 100)) return null;
  var f = { mode: 'payment', client_reference_id: id, 'metadata[order]': id, customer_email: o.email, success_url: 'https://time.whytfnot.studio/paid.html', cancel_url: 'https://time.whytfnot.studio/#device' }, cents = 0;
  for (var i = 0; i < order.items.length; i++) {
    var l = order.items[i], unit = Math.round(TK_CATALOG[l.product].price * part);
    if (TK_SALE.indexOf(l.product) < 0) return null;
    f['line_items[' + i + '][quantity]'] = String(l.qty);
    f['line_items[' + i + '][price_data][currency]'] = 'usd';
    f['line_items[' + i + '][price_data][unit_amount]'] = String(unit);
    f['line_items[' + i + '][price_data][product_data][name]'] = 'Time Keeper ' + l.product.toLowerCase() + (part < 100 ? ' · deposit ' + part + '%' : '');
    cents += unit * l.qty;
  }
  to.forEach(function (c, k) { f['shipping_address_collection[allowed_countries][' + k + ']'] = c; });
  f['phone_number_collection[enabled]'] = 'true';
  if (part === 100) {
    var s = Math.round(Number(ship) * 100), k = 'shipping_options[0][shipping_rate_data]';
    f[k + '[type]'] = 'fixed_amount'; f[k + '[display_name]'] = 'Delivery'; f[k + '[fixed_amount][amount]'] = String(s); f[k + '[fixed_amount][currency]'] = 'usd'; cents += s;
  }
  return { form: f, cents: cents };
}
function payLink(o, order, id) {
  try {
    var P = PropertiesService.getScriptProperties().getProperties(), q = payForm(o, order, id, P);
    if (!q) return '';
    /* the same order asks Stripe with the same key, so a repeat gives the same payment, not a second one */
    var r = UrlFetchApp.fetch('https://api.stripe.com/v1/checkout/sessions', { method: 'post', payload: q.form, headers: { Authorization: 'Bearer ' + P.STRIPE_KEY, 'Idempotency-Key': 'tk-' + id }, muteHttpExceptions: true });
    if (r.getResponseCode() !== 200) return '';
    var x = JSON.parse(r.getContentText());
    if (!/^https:\/\/checkout\.stripe\.com\//.test(x.url || '')) return '';
    var t = payTab(), found = t.getRange('B:B').createTextFinder(id).matchEntireCell(true).findNext();
    if (!found) t.appendRow([new Date(), id, x.id, q.cents / 100, 'waiting', '']);
    return x.url;
  } catch (e) { return ''; }
}
function payTab() {
  var b = SpreadsheetApp.getActiveSpreadsheet(), t = b.getSheetByName('TK Payments');
  if (!t) { t = b.insertSheet('TK Payments'); t.appendRow(['time', 'id', 'payment', 'sum', 'status', 'paid at']); }
  return t;
}
/* asks Stripe about every waiting payment; "paid" is written only from Stripe's answer, never from the browser */
function checkPayments() {
  var key = PropertiesService.getScriptProperties().getProperty('STRIPE_KEY'), t = payTab(), n = t.getLastRow();
  if (!key || n < 2) return;
  var rows = t.getRange(2, 1, n - 1, 6).getValues();
  for (var i = 0; i < rows.length; i++) {
    if (rows[i][4] !== 'waiting') continue;
    var r = UrlFetchApp.fetch('https://api.stripe.com/v1/checkout/sessions/' + encodeURIComponent(rows[i][2]), { headers: { Authorization: 'Bearer ' + key }, muteHttpExceptions: true });
    if (r.getResponseCode() !== 200) continue;
    var x = JSON.parse(r.getContentText());
    if (x.payment_status === 'paid') {
      t.getRange(i + 2, 5, 1, 2).setValues([['paid', new Date()]]);
      try { MailApp.sendEmail(NOTIFY, 'Time Keeper: оплачен заказ', 'id: ' + rows[i][1] + '\nсумма: $' + rows[i][3]); } catch (e) {}
    } else if (x.status === 'expired') t.getRange(i + 2, 5).setValue('expired');
  }
}
function setupPay() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'checkPayments') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('checkPayments').timeBased().everyMinutes(10).create(); payTab();
}

var NOTIFY = 'whytfnotinc@gmail.com';
var TITLES = { reservation: 'Inner Ear: новый предзаказ', contact: 'Inner Ear: новое сообщение с сайта', partner: 'Inner Ear: новый партнёр', tk_order: 'Time Keeper: новый заказ', tk_draw: 'Time Keeper: запись на розыгрыш' };
/* a letter to the studio; the row is already saved, so a letter that fails changes nothing for the visitor */
function notify(o, id) {
  try {
    var body = Object.keys(o).filter(function (k) { return k !== 'type' && o[k] !== ''; }).map(function (k) { return k + ': ' + o[k]; }).join('\n') + '\nid: ' + id;
    var mail = isMail(o.email) ? o.email : isMail(o.contact) ? o.contact : '';
    MailApp.sendEmail(NOTIFY, TITLES[o.type], body, mail ? { replyTo: mail } : {});
  } catch (x) {}
}

var TABS = {
  reservation: ['Preorders', ['time', 'id', 'contact', 'qty', 'plan', 'pay', 'currency', 'total', 'now', 'rest', 'lang', 'variant', 'ref', 'page', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']],
  contact: ['Messages', ['time', 'id', 'email', 'whatsapp', 'message', 'lang', 'ref', 'page', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']],
  tk_order: ['TK Orders', ['time', 'id', 'email', 'name', 'items', 'units', 'currency', 'total', 'gift', 'country', 'chat', 'comment', 'lang', 'start']],
  tk_draw: ['TK Draw', ['time', 'id', 'email', 'format', 'start', 'lang']],
  partner: ['Partners', ['time', 'id', 'email', 'code', 'lang', 'page', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']]
};
var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function answer(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
/* a text starting with = + - @ would become a formula in the sheet; a phone number would lose its zero; the apostrophe keeps both a text */
function cell(v) { return typeof v === 'string' && /^[=+\-@\t\r\d]/.test(v) ? "'" + v : v; }

function receipt(o, id) { return o.type === 'tk_order' ? { saved: true, id: id, total: o.total } : { saved: true, id: id }; }

function withPay(r, o, p, id) { if (o.type === 'tk_order') { var u = payLink(o, JSON.parse(p.body).order, id); if (u) r.pay = u; } return r; }

/* Letters of the blockchain server ("your time has started", "the record is made") go out from the studio's Gmail.
   Off until the script property MAIL_SECRET is set; the same value is the secret MAIL_SECRET of the server. A Gmail account sends about 100 letters a day. */
function sendLetter(raw) {
  var secret = PropertiesService.getScriptProperties().getProperty('MAIL_SECRET'), m = null;
  try { m = JSON.parse(raw); } catch (e) { return false; }
  if (!secret || secret.length < 24 || !m || m.secret !== secret || !isMail(m.to) || !isText(m.subject, 200) || !isText(m.text, 5000)) return false;
  if (MailApp.getRemainingDailyQuota() < 1) return false;
  MailApp.sendEmail(m.to, m.subject, m.text, { name: 'Time Keeper' });
  return true;
}

function doPost(e) {
  var lock = null, news = null;
  try {
    var p = {}, q = (e && e.parameter) || {}, k;
    if (q.site === 'mail') return answer({ sent: sendLetter(q.body) });
    for (k in q) p[k] = q[k];
    var id = p.id || ''; delete p.id;
    if (!UUID.test(id)) return answer({ saved: false, error: 400 });
    if (((e.postData && e.postData.contents) || '').length > 32768) return answer({ saved: false, error: 413 });
    var tk = p.site === 'tk', o = null;
    if (tk) { try { o = tkClean(JSON.parse(p.body)); } catch (bad) { o = null; } } else o = clean(p);
    if (!o) return answer({ saved: false, error: 422 });
    lock = LockService.getScriptLock(); lock.waitLock(15000);
    /* a flood of requests: no more than 60 a minute for the whole site; a real visitor just sees "try again" */
    var cache = CacheService.getScriptCache(), slot = 'm' + Math.floor(Date.now() / 60000), hits = Number(cache.get(slot) || 0) + 1;
    cache.put(slot, String(hits), 120);
    if (hits > 60) return answer({ saved: false, error: 429 });
    var tab = TABS[o.type], book = SpreadsheetApp.getActiveSpreadsheet(), sheet = book.getSheetByName(tab[0]);
    if (!sheet) { sheet = book.insertSheet(tab[0]); sheet.appendRow(tab[1]); }
    var row = tab[1].map(function (n) { return n === 'time' ? new Date() : n === 'id' ? id : cell(o[n] === undefined ? '' : o[n]); });
    var found = sheet.getRange('B:B').createTextFinder(id).matchEntireCell(true).findNext();
    if (found) {
      /* the same request again: one row stays; another text under the same number is refused */
      var old = sheet.getRange(found.getRow(), 3, 1, row.length - 2).getValues()[0], bare = function (v) { return String(v).replace(/^'/, ''); };
      var same = row.slice(2).every(function (v, i) { return bare(v) === bare(old[i]); });
      return answer(same ? withPay(receipt(o, id), o, p, id) : { saved: false, error: 409 });
    }
    /* another number, but the same request is already in the sheet today: no second row */
    var last = sheet.getLastRow(), from = Math.max(2, last - 1999), key = twin(o), day = Date.now() - 864e5;
    var rows = last < 2 ? [] : sheet.getRange(from, 1, last - from + 1, row.length).getValues();
    /* a Time Keeper cart may be ordered twice on purpose, there only the number counts */
    for (var i = tk ? -1 : rows.length - 1; i >= 0; i--) {
      if (new Date(rows[i][0]).getTime() < day) continue;
      var was = { type: o.type };
      tab[1].forEach(function (n, j) { was[n] = typeof rows[i][j] === 'string' ? rows[i][j].replace(/^'/, '') : rows[i][j]; });
      if (twin(was) === key) return answer({ saved: true, id: id, repeat: true });
    }
    sheet.appendRow(row); SpreadsheetApp.flush(); news = o;
    return answer(withPay(receipt(o, id), o, p, id));
  } catch (err) {
    return answer({ saved: false, error: 503 });
  } finally { if (lock) try { lock.releaseLock(); } catch (x) {} if (news) notify(news, id); }
}
