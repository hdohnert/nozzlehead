/**
 * Nozzlehead order system (Google Apps Script web app)
 *
 * The shop's checkout POSTs each order here. This script:
 *   1. logs the order on the "Orders" tab of the Nozzlehead Google Sheet
 *   2. emails the buyer a receipt (Brevo) and emails the shop a new-order alert
 *   3. texts the buyer (Twilio) if they ticked a text box
 *   4. adds people who opted in to the marketing lists
 *
 * When the boys change an order's Status to "Ready" on the Orders tab, the
 * buyer automatically gets a "your order is ready" email (and text, if they asked).
 *
 * Settings live in Project Settings → Script properties (never in this file).
 * Payment details: VENMO_USER (no @), ZELLE_CONTACT, ZELLE_NAME.
 * Time clock PINs: PIN_ETHAN, PIN_JUSTIN, PIN_DAD (4–6 digits each).
 * Other settings:
 *   SHEET_ID           Google Sheet ID (the Nozzlehead print tracker)
 *   SENDER_EMAIL       hello@nozzleheadprints.com
 *   OWNER_EMAIL        where new-order alerts go
 *   BREVO_API_KEY      Brevo → SMTP & API → API keys
 *   BREVO_LIST_ID      Brevo list for email marketing (number)
 *   TWILIO_SID         Twilio Account SID (AC...)
 *   TWILIO_TOKEN       Twilio Auth Token
 *   TWILIO_FROM        Twilio number (+1...) or Messaging Service SID (MG...)
 */

var BRAND = 'Nozzlehead Prints';
var ORDERS_TAB = 'Orders';
var TEXT_LIST_TAB = 'Text list';
var ORDER_HEADERS = ['Date', 'Order', 'Status', 'Name', 'Email', 'Mobile', 'Items', 'Total', 'Pay by',
  'Pickup / drop-off', 'Notes', 'Order texts', 'Marketing emails', 'Marketing texts', 'Ready sent'];

function prop_(k) { return PropertiesService.getScriptProperties().getProperty(k) || ''; }

// ---------------------------------------------------------------- web app
function doPost(e) {
  var o;
  try { o = JSON.parse(e.postData.contents); } catch (err) { return out_({ ok: false }); }
  if (o.action === 'clock') return out_(clock_(o));          // time clock (clock.html)
  if (o.hp) return out_({ ok: true });                       // bot filled the hidden field
  if (!o.name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(o.email || '')) return out_({ ok: false });
  if (!rateOk_(String(o.email).toLowerCase())) return out_({ ok: false, error: 'slow down' });

  o.name = String(o.name).slice(0, 80);
  o.email = String(o.email).trim().slice(0, 120);
  o.phone = toE164_(o.phone);
  o.smsOrder = !!(o.smsOrder && o.phone);
  o.smsMkt = !!(o.smsMkt && o.phone);
  o.emailMkt = !!o.emailMkt;
  o.items = (o.items || []).slice(0, 30);
  o.total = Number(o.total) || 0;
  o.oid = String(o.oid || '').slice(0, 20);

  var itemsTxt = o.items.map(function (i) { return i.qty + ' x ' + i.name; }).join(', ');
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var sh = tab_(ORDERS_TAB, ORDER_HEADERS);
    sh.appendRow([new Date(), o.oid, 'New', o.name, o.email, o.phone, itemsTxt, o.total, o.pay,
      o.pickup, String(o.notes || '').slice(0, 500), o.smsOrder ? 'Yes' : 'No',
      o.emailMkt ? 'Yes' : 'No', o.smsMkt ? 'Yes' : 'No', '']);
    if (o.smsMkt) {
      tab_(TEXT_LIST_TAB, ['Date', 'Name', 'Mobile', 'Source', 'Status'])
        .appendRow([new Date(), o.name, o.phone, 'Checkout ' + o.oid, 'Subscribed']);
    }
  } finally { lock.releaseLock(); }

  safe_(function () { sendReceipt_(o); });
  safe_(function () { sendOwnerAlert_(o, itemsTxt); });
  safe_(function () { brevoContact_(o); });
  if (o.smsOrder) {
    safe_(function () {
      sms_(o.phone, BRAND + ': Thanks ' + first_(o.name) + '! Order ' + o.oid + ' (' + money_(o.total) +
        ') is in. Pay by ' + o.pay + ' and we\'ll text you when it\'s ready. Reply HELP for help, STOP to opt out.');
    });
  }
  if (o.smsMkt) {
    safe_(function () {
      sms_(o.phone, BRAND + ': You\'re signed up for news on new prints, sales & stand dates (up to 4 msgs/mo). ' +
        'Msg & data rates may apply. Reply HELP for help, STOP to cancel.');
    });
  }
  return out_({ ok: true });
}

function doGet() { return out_({ ok: true, service: 'nozzlehead-orders' }); }

// ------------------------------------------------- "Ready" status trigger
// Run setup() once from the editor: it installs this trigger on the Sheet.
function onOrderEdit(e) {
  var sh = e.range.getSheet();
  if (sh.getName() !== ORDERS_TAB || e.range.getColumn() !== 3 || e.range.getRow() < 2) return;
  if (String(e.value).toLowerCase() !== 'ready') return;
  var row = e.range.getRow();
  var r = sh.getRange(row, 1, 1, ORDER_HEADERS.length).getValues()[0];
  if (r[14]) return;                                         // already told them
  var o = { oid: r[1], name: r[3], email: r[4], phone: r[5], pickup: r[9], smsOrder: r[11] === 'Yes' };
  safe_(function () {
    brevoEmail_(o.email, o.name, 'Your Nozzlehead order ' + o.oid + ' is ready! 🎉',
      wrap_('<h2>It\'s ready! 🎉</h2><p>Hi ' + esc_(first_(o.name)) + ', your order <b>' + esc_(o.oid) +
        '</b> is printed and ready.</p><p>' + (String(o.pickup).indexOf('drop') >= 0 ?
        'We\'ll reach out to set up the drop-off.' : 'Come grab it at the Nozzlehead stand!') +
        '</p><p>Thanks for supporting two young business owners. — Ethan &amp; Justin</p>'));
  });
  if (o.smsOrder && o.phone) {
    safe_(function () {
      sms_(o.phone, BRAND + ': Good news ' + first_(o.name) + '! Order ' + o.oid + ' is ready. Reply STOP to opt out.');
    });
  }
  sh.getRange(row, 15).setValue(new Date());
}

/** One-time setup: makes the tabs and installs the Ready trigger. */
function setup() {
  var ss = SpreadsheetApp.openById(prop_('SHEET_ID'));
  tab_(ORDERS_TAB, ORDER_HEADERS);
  tab_(TEXT_LIST_TAB, ['Date', 'Name', 'Mobile', 'Source', 'Status']);
  var sh = ss.getSheetByName(ORDERS_TAB);
  sh.getRange('C2:C1000').setDataValidation(SpreadsheetApp.newDataValidation()
    .requireValueInList(['New', 'Paid', 'Printing', 'Ready', 'Picked up', 'Cancelled'], true).build());
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'onOrderEdit') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('onOrderEdit').forSpreadsheet(ss).onEdit().create();
}

// ------------------------------------------------------ marketing texts
/**
 * Send one marketing text to everyone on the Text list who's still subscribed.
 * Example: textBlast('New! Glow-in-the-dark Flexi Rex at the stand this Saturday, 10-2.')
 * Keep it to about 4 a month (that's what the sign-up box promises).
 */
function textBlast(message) {
  if (!message) throw new Error('Pass the message text');
  var sh = tab_(TEXT_LIST_TAB, ['Date', 'Name', 'Mobile', 'Source', 'Status']);
  var rows = sh.getDataRange().getValues(), seen = {}, sent = 0;
  for (var i = 1; i < rows.length; i++) {
    var phone = rows[i][2], status = rows[i][4];
    if (!phone || status !== 'Subscribed' || seen[phone]) continue;
    seen[phone] = 1;
    var res = sms_(phone, BRAND + ': ' + message + ' Reply STOP to opt out.');
    if (res && res.code === 21610) sh.getRange(i + 1, 5).setValue('Unsubscribed (STOP)');
    else sent++;
    Utilities.sleep(300);
  }
  Logger.log('Sent to ' + sent + ' people');
  return sent;
}

// ------------------------------------------------------------- emails
function sendReceipt_(o) {
  var rows = o.items.map(function (i) {
    return '<tr><td>' + esc_(i.qty + ' x ' + i.name) + '</td><td align="right">' + money_(i.sub) + '</td></tr>';
  }).join('');
  var payLine = payBox_(o);
  brevoEmail_(o.email, o.name, 'Nozzlehead order ' + o.oid + ' 🚀',
    wrap_('<h2>Thanks, ' + esc_(first_(o.name)) + '! 🎉</h2><p>Order <b>' + esc_(o.oid) + '</b> is in.</p>' +
      '<table width="100%" cellpadding="6" style="border-collapse:collapse;border-top:2px solid #1F2A44">' + rows +
      '<tr><td><b>Total</b></td><td align="right"><b>' + money_(o.total) + '</b></td></tr></table>' +
      payLine + '<p>' + esc_(o.pickup || '') + '</p>' +
      '<p>We\'ll ' + (o.smsOrder ? 'text' : 'email') + ' you when it\'s ready. — Ethan &amp; Justin</p>'));
}

// Payment box in the receipt. Venmo name and Zelle number live in Script properties
// (VENMO_USER without the @, ZELLE_CONTACT, ZELLE_NAME), so changing them needs no redeploy.
function payBox_(o) {
  var amt = money_(o.total), oid = esc_(o.oid), venmo = prop_('VENMO_USER'), zelle = prop_('ZELLE_CONTACT');
  var cell = 'padding:6px 0;border-bottom:1px solid #eee';
  var row = function (k, v) { return '<tr><td style="' + cell + ';color:#7A8194">' + k + '</td><td align="right" style="' + cell + '"><b>' + v + '</b></td></tr>'; };
  if (o.pay === 'Venmo' && venmo) {
    var link = 'https://venmo.com/' + encodeURIComponent(venmo) + '?txn=pay&amount=' + Number(o.total).toFixed(2) +
      '&note=' + encodeURIComponent('Nozzlehead order ' + o.oid);
    return '<div style="border:2px solid #008CFF;border-radius:12px;padding:14px;margin:16px 0">' +
      '<div style="color:#008CFF;font-weight:bold;font-size:17px;margin-bottom:6px">Pay with Venmo</div>' +
      '<table width="100%" style="border-collapse:collapse">' + row('Send to', '@' + esc_(venmo)) + row('Amount', amt) + row('Note', oid) + '</table>' +
      '<p style="text-align:center;margin:14px 0 0"><a href="' + link + '" style="background:#008CFF;color:#fff;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:10px;display:inline-block">Pay ' + amt + ' in Venmo</a></p></div>';
  }
  if (o.pay === 'Zelle' && zelle) {
    var name = prop_('ZELLE_NAME');
    return '<div style="border:2px solid #6D1ED4;border-radius:12px;padding:14px;margin:16px 0">' +
      '<div style="color:#6D1ED4;font-weight:bold;font-size:17px;margin-bottom:6px">Pay with Zelle</div>' +
      '<table width="100%" style="border-collapse:collapse">' + row('Send to', esc_(zelle) + (name ? '<br><span style="font-weight:normal;color:#7A8194">' + esc_(name) + '</span>' : '')) +
      row('Amount', amt) + row('Memo', oid) + '</table>' +
      '<p style="font-size:13px;color:#7A8194;margin:10px 0 0">Open your bank\'s app, choose Zelle, and send to the number above.</p></div>';
  }
  return '<p>Pay with <b>' + esc_(o.pay) + '</b> and put <b>' + oid + '</b> in the note.</p>';
}

function sendOwnerAlert_(o, itemsTxt) {
  var to = prop_('OWNER_EMAIL'); if (!to) return;
  brevoEmail_(to, 'Nozzlehead', '🛒 New order ' + o.oid + ' — ' + money_(o.total),
    '<p><b>' + esc_(o.name) + '</b> · ' + esc_(o.email) + (o.phone ? ' · ' + esc_(o.phone) : '') + '</p>' +
    '<p>' + esc_(itemsTxt) + '</p><p>Total: <b>' + money_(o.total) + '</b> by ' + esc_(o.pay) + '</p>' +
    '<p>' + esc_(o.pickup || '') + '</p><p>Notes: ' + esc_(o.notes || '—') + '</p>');
}

function wrap_(inner) {
  return '<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;color:#1F2A44">' +
    '<div style="background:#F26A1B;color:#fff;padding:14px 18px;border-radius:12px 12px 0 0;font-size:22px;font-weight:bold">Nozzlehead</div>' +
    '<div style="border:2px solid #F26A1B;border-top:0;padding:18px;border-radius:0 0 12px 12px">' + inner +
    '</div><p style="font-size:11px;color:#7A8194">Nozzlehead Prints · Westchester County, NY · ' +
    '<a href="https://nozzleheadprints.com/privacy.html">Privacy</a></p></div>';
}

// ------------------------------------------------------------- Brevo
function brevoEmail_(to, name, subject, html) {
  var res = UrlFetchApp.fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { 'api-key': prop_('BREVO_API_KEY') },
    payload: JSON.stringify({
      sender: { name: 'Nozzlehead', email: prop_('SENDER_EMAIL') },
      to: [{ email: to, name: name }], subject: subject, htmlContent: html })
  });
  if (res.getResponseCode() >= 300) throw new Error('Brevo email ' + res.getResponseCode() + ' ' + res.getContentText());
}

function brevoContact_(o) {
  if (!o.emailMkt) return;                                   // only people who said yes
  var body = { email: o.email, updateEnabled: true, attributes: { FIRSTNAME: first_(o.name) } };
  var list = Number(prop_('BREVO_LIST_ID')); if (list) body.listIds = [list];
  UrlFetchApp.fetch('https://api.brevo.com/v3/contacts', {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { 'api-key': prop_('BREVO_API_KEY') }, payload: JSON.stringify(body)
  });
}

// ------------------------------------------------------------- Twilio
function sms_(to, body) {
  var sid = prop_('TWILIO_SID'), from = prop_('TWILIO_FROM');
  if (!sid || !from) return null;                            // texts not set up yet
  var payload = { To: to, Body: body };
  if (from.indexOf('MG') === 0) payload.MessagingServiceSid = from; else payload.From = from;
  var res = UrlFetchApp.fetch('https://api.twilio.com/2010-04-01/Accounts/' + sid + '/Messages.json', {
    method: 'post', payload: payload, muteHttpExceptions: true,
    headers: { Authorization: 'Basic ' + Utilities.base64Encode(sid + ':' + prop_('TWILIO_TOKEN')) }
  });
  var json = {}; try { json = JSON.parse(res.getContentText()); } catch (e) {}
  if (res.getResponseCode() >= 300) Logger.log('Twilio ' + res.getResponseCode() + ' ' + res.getContentText());
  return json;
}

// ------------------------------------------------------------- time clock
// clock.html posts {action:'clock', op, who, pin, job, notes, minutes}.
// Open shifts live on the "Time clock" tab; finished shifts go to "Boys' hours".
var CLOCK_TAB = 'Time clock', HOURS_TAB = "Boys' hours", HOURS_FIRST_ROW = 9;
var CLOCK_PEOPLE = ['Ethan', 'Justin', 'Dad'];
var CLOCK_JOBS = ['Set up a print', 'Take off & clean up', 'Pack & label', 'Sell (stand / fair)',
  'Photos & website', 'Plan & design', 'Other'];

function clock_(o) {
  var tz = 'America/New_York';
  var sh = tab_(CLOCK_TAB, ['Who', 'Clocked in', 'Job']);
  if (o.op === 'status') return { ok: true, people: CLOCK_PEOPLE, jobs: CLOCK_JOBS, open: openShifts_(sh), stats: clockStats_(tz) };

  var who = CLOCK_PEOPLE.indexOf(o.who) >= 0 ? o.who : null;
  if (!who) return { ok: false, error: 'Pick a name.' };
  var cache = CacheService.getScriptCache(), key = 'pin_' + who;
  var tries = Number(cache.get(key) || 0);
  if (tries >= 5) return { ok: false, error: 'Too many wrong PINs. Wait 10 minutes.' };
  var pin = prop_('PIN_' + who.toUpperCase());
  if (!pin) return { ok: false, error: 'No PIN set for ' + who + ' yet. Ask Dad.' };
  if (String(o.pin || '') !== String(pin)) { cache.put(key, String(tries + 1), 600); return { ok: false, error: 'Wrong PIN.' }; }
  cache.remove(key);
  if (o.op === 'check') return { ok: true, open: openShifts_(sh) };

  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var rows = sh.getDataRange().getValues(), row = -1;
    for (var i = 1; i < rows.length; i++) if (rows[i][0] === who) { row = i + 1; break; }

    if (o.op === 'in') {
      if (row > 0) return { ok: false, error: who + ' is already clocked in.' };
      var job = CLOCK_JOBS.indexOf(o.job) >= 0 ? o.job : 'Other';
      sh.appendRow([who, new Date(), job]);
      return { ok: true, open: openShifts_(sh) };
    }
    if (row < 0) return { ok: false, error: who + ' is not clocked in.' };
    if (o.op === 'cancel') { sh.deleteRow(row); return { ok: true, open: openShifts_(sh) }; }
    if (o.op === 'out') {
      var start = new Date(rows[row - 1][1]), end = new Date();
      var mins = Math.max(1, Math.round((end - start) / 60000));
      if (o.minutes) mins = Math.max(1, Math.min(720, Math.round(Number(o.minutes) || mins)));  // fixed a forgotten clock-out
      var note = 'Clock ' + Utilities.formatDate(start, tz, 'h:mm a') + '–' + Utilities.formatDate(end, tz, 'h:mm a') +
        (o.notes ? ' · ' + String(o.notes).slice(0, 200) : '');
      var hs = SpreadsheetApp.openById(prop_('SHEET_ID')).getSheetByName(HOURS_TAB);
      var colA = hs.getRange(HOURS_FIRST_ROW, 1, hs.getMaxRows() - HOURS_FIRST_ROW + 1, 1).getValues(), r = -1;
      for (var j = 0; j < colA.length; j++) if (colA[j][0] === '') { r = HOURS_FIRST_ROW + j; break; }
      if (r < 0) { hs.insertRowAfter(hs.getMaxRows()); r = hs.getMaxRows(); }
      var day = new Date(Utilities.formatDate(start, tz, 'yyyy/MM/dd'));
      hs.getRange(r, 1, 1, 4).setValues([[day, who, rows[row - 1][2], mins]]);
      hs.getRange(r, 7).setValue(note);
      sh.deleteRow(row);
      SpreadsheetApp.flush();
      return { ok: true, minutes: mins, open: openShifts_(sh), stats: clockStats_(tz) };
    }
    return { ok: false, error: 'Unknown action.' };
  } finally { lock.releaseLock(); }
}
// Minutes worked today and this week (Mon–Sun) per person, plus the hourly rate (Boys' hours B5).
function clockStats_(tz) {
  var hs = SpreadsheetApp.openById(prop_('SHEET_ID')).getSheetByName(HOURS_TAB);
  var rate = Number(hs.getRange('B5').getValue()) || 0;
  var n = hs.getLastRow() - HOURS_FIRST_ROW + 1, out = { rate: rate, today: {}, week: {} };
  CLOCK_PEOPLE.forEach(function (p) { out.today[p] = 0; out.week[p] = 0; });
  if (n < 1) return out;
  var now = new Date(), today = Utilities.formatDate(now, tz, 'yyyy-MM-dd');
  var dow = Number(Utilities.formatDate(now, tz, 'u'));                     // 1 = Monday
  var monday = new Date(Utilities.formatDate(now, tz, 'yyyy/MM/dd')); monday.setDate(monday.getDate() - (dow - 1));
  hs.getRange(HOURS_FIRST_ROW, 1, n, 4).getValues().forEach(function (r) {
    if (!(r[0] instanceof Date) || !r[3]) return;
    var d = Utilities.formatDate(r[0], tz, 'yyyy-MM-dd'), mins = Number(r[3]) || 0;
    CLOCK_PEOPLE.forEach(function (p) {
      if (String(r[1]).indexOf(p) < 0) return;                              // "Justin and Ethan" counts for both
      if (d === today) out.today[p] += mins;
      if (new Date(Utilities.formatDate(r[0], tz, 'yyyy/MM/dd')) >= monday) out.week[p] += mins;
    });
  });
  return out;
}
function openShifts_(sh) {
  return sh.getDataRange().getValues().slice(1).filter(function (r) { return r[0]; })
    .map(function (r) { return { who: r[0], since: new Date(r[1]).toISOString(), job: r[2] }; });
}

// ------------------------------------------------------------- helpers
function tab_(name, headers) {
  var ss = SpreadsheetApp.openById(prop_('SHEET_ID'));
  var sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, headers.length).setValues([headers])
      .setFontWeight('bold').setBackground('#1F2A44').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  }
  return sh;
}
function rateOk_(key) {
  var c = CacheService.getScriptCache(), k = 'r_' + Utilities.base64EncodeWebSafe(key).slice(0, 200);
  var n = Number(c.get(k) || 0); if (n >= 3) return false;
  c.put(k, String(n + 1), 600); return true;                 // 3 orders / 10 min per email
}
function toE164_(p) {
  var d = String(p || '').replace(/\D/g, '');
  if (d.length === 10) return '+1' + d;
  if (d.length === 11 && d[0] === '1') return '+' + d;
  return '';
}
function first_(n) { return String(n || '').trim().split(/\s+/)[0] || 'friend'; }
function money_(n) { return '$' + (Number(n) || 0).toFixed(2); }
function esc_(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function safe_(fn) { try { fn(); } catch (e) { Logger.log(e && e.stack || e); } }
function out_(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }
