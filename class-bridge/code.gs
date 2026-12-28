/**
 * 클래스 브릿지 (Class Bridge AI) · 다문화 학급 소통 공유 서버 (Google Apps Script)
 * ---------------------------------------------------------------------------
 * 구글 시트: 클래스브릿지_다문화소통DB
 *   tabs: messages / notices / settings
 *
 * [배포 방법]
 * 1) 구글 시트 → 확장 프로그램 → Apps Script
 * 2) 이 코드를 Code.gs에 붙여넣고 저장
 * 3) [배포 → 새 배포 → 유형: 웹 앱]
 *    - 다음 사용자로 실행: 나
 *    - 액세스 권한: 모든 사용자
 * 4) 발급된 .../exec 주소를 앱 기본 APPS_SCRIPT_URL로 사용합니다.
 *
 * [지원 API]
 *  GET  ?action=ping
 *  GET  ?action=init&roomCode=CLASS1
 *  GET  ?action=list&roomCode=CLASS1
 *  POST { action: 'addMessage',  roomCode, speaker, srcLang, dstLang, srcText, dstText, id?, createdAt? }
 *  POST { action: 'addNotice',   roomCode, title, koText, targetLang, translatedText, id?, createdAt?,
 *                                category?, summary?, supplies?, dueDate? }
 *          - category : 분류 키 (info / supply / event / health / counsel / etc)
 *          - summary  : 3초 요약 (문자열 또는 문자열 배열, 최대 3줄)
 *          - supplies : 준비물 (쉼표 구분 문자열 또는 문자열 배열)
 *          - dueDate  : 마감일·행사일 'YYYY-MM-DD' (선택)
 *  POST { action: 'deleteNotice', roomCode, id }
 *  POST { action: 'deleteMessage', roomCode, id }
 *  POST { action: 'setSetting', roomCode, key, value }
 *  POST { action: 'init', roomCode }
 */

/* ===== 설정 ===== */
var SHEET_ID = '1BNYbdoJ6OGKjqWYdsvmVkbsnF5h6RKYnCSLKpTglw5g';

var T_MESSAGES = 'messages';
var T_NOTICES = 'notices';
var T_SETTINGS = 'settings';

var HEADERS = {};
HEADERS[T_MESSAGES] = ['id', 'createdAt', 'roomCode', 'speaker', 'srcLang', 'dstLang', 'srcText', 'dstText'];
HEADERS[T_NOTICES] = ['id', 'createdAt', 'roomCode', 'title', 'koText', 'targetLang', 'translatedText', 'category', 'summary', 'supplies', 'dueDate'];
HEADERS[T_SETTINGS] = ['key', 'value', 'updatedAt'];

var DEFAULT_ROOM = 'CLASS1';
var MAX_TEXT = 8000;
var MAX_MESSAGES = 300;
var MAX_NOTICES = 200;

var DEFAULT_SETTINGS = {
  className: '우리 학급',
  schoolName: '',
  defaultLang: 'ru'
};

/* ===== 웹 앱 진입점 ===== */
function doGet(e) {
  try {
    var p = (e && e.parameter) || {};
    var action = p.action || 'ping';
    if (action === 'ping') {
      return json_({ ok: true, app: 'class-bridge', time: new Date().toISOString() });
    }
    var roomCode = normRoom_(p.roomCode || DEFAULT_ROOM);
    if (action === 'init') {
      ensureSheets_();
      var st0 = seedSettings_(roomCode);
      return json_({ ok: true, roomCode: roomCode, settings: st0, serverTime: new Date().toISOString() });
    }
    if (action === 'list' || action === 'load') {
      ensureSheets_();
      var st = seedSettings_(roomCode);
      var messages = listMessages_(roomCode);
      var notices = listNotices_(roomCode);
      return json_({
        ok: true,
        roomCode: roomCode,
        settings: st,
        messages: messages,
        notices: notices,
        serverTime: new Date().toISOString()
      });
    }
    if (action === 'settings') {
      ensureSheets_();
      return json_({ ok: true, roomCode: roomCode, settings: seedSettings_(roomCode) });
    }
    return json_({ ok: false, error: 'unknown action: ' + action });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var body = {};
    if (e && e.postData && e.postData.contents) {
      try { body = JSON.parse(e.postData.contents); } catch (err) { body = {}; }
    }
    var p = (e && e.parameter) || {};
    var action = body.action || p.action || '';
    var roomCode = normRoom_(body.roomCode || p.roomCode || DEFAULT_ROOM);

    if (action === 'ping') return json_({ ok: true, app: 'class-bridge', time: new Date().toISOString() });

    lock.waitLock(8000);
    ensureSheets_();

    if (action === 'init') {
      var s0 = seedSettings_(roomCode);
      return json_({ ok: true, roomCode: roomCode, settings: s0 });
    }
    if (action === 'addMessage') {
      seedSettings_(roomCode);
      var item = {
        id: clean_(body.id, 60) || newId_('M'),
        createdAt: clean_(body.createdAt, 40) || new Date().toISOString(),
        roomCode: roomCode,
        speaker: clean_(body.speaker, 20) || 'teacher',
        srcLang: clean_(body.srcLang, 12) || 'ko',
        dstLang: clean_(body.dstLang, 12) || 'ru',
        srcText: clean_(body.srcText, MAX_TEXT),
        dstText: clean_(body.dstText, MAX_TEXT)
      };
      if (!item.srcText && !item.dstText) return json_({ ok: false, error: 'empty message' });
      var shM = sheet_(T_MESSAGES);
      var dupM = findByCol_(shM, 8, 0, item.id);
      if (dupM > 0) return json_({ ok: true, duplicate: true, item: item });
      shM.appendRow([item.id, item.createdAt, item.roomCode, item.speaker, item.srcLang, item.dstLang, item.srcText, item.dstText]);
      return json_({ ok: true, item: item });
    }
    if (action === 'addNotice') {
      seedSettings_(roomCode);
      var n = {
        id: clean_(body.id, 60) || newId_('N'),
        createdAt: clean_(body.createdAt, 40) || new Date().toISOString(),
        roomCode: roomCode,
        title: clean_(body.title, 120) || '가정통신문',
        koText: clean_(body.koText, MAX_TEXT),
        targetLang: clean_(body.targetLang, 12) || 'ru',
        translatedText: clean_(body.translatedText, MAX_TEXT),
        category: normCategory_(body.category),
        summary: linesText_(body.summary, 3, 240),
        supplies: commaText_(body.supplies, 30, 60),
        dueDate: normDue_(body.dueDate)
      };
      if (!n.koText && !n.translatedText) return json_({ ok: false, error: 'empty notice' });
      var shN = sheet_(T_NOTICES);
      var nWidth = HEADERS[T_NOTICES].length;
      var dupN = findByCol_(shN, nWidth, 0, n.id);
      if (dupN > 0) return json_({ ok: true, duplicate: true, item: noticeOut_(n) });
      shN.appendRow([n.id, n.createdAt, n.roomCode, n.title, n.koText, n.targetLang, n.translatedText, n.category, n.summary, n.supplies, n.dueDate]);
      return json_({ ok: true, item: noticeOut_(n) });
    }
    if (action === 'deleteNotice') {
      var idN = clean_(body.id, 60);
      if (!idN) return json_({ ok: false, error: 'missing id' });
      var shD = sheet_(T_NOTICES);
      var rN = findByCol_(shD, HEADERS[T_NOTICES].length, 0, idN, roomCode);
      if (rN < 0) return json_({ ok: false, error: 'not found' });
      shD.deleteRow(rN + 1);
      return json_({ ok: true, deleted: true, id: idN });
    }
    if (action === 'deleteMessage') {
      var idM = clean_(body.id, 60);
      if (!idM) return json_({ ok: false, error: 'missing id' });
      var shDM = sheet_(T_MESSAGES);
      var rM = findByCol_(shDM, 8, 0, idM, roomCode);
      if (rM < 0) return json_({ ok: false, error: 'not found' });
      shDM.deleteRow(rM + 1);
      return json_({ ok: true, deleted: true, id: idM });
    }
    if (action === 'clearRoom') {
      if (body.confirm !== 'YES') return json_({ ok: false, error: 'confirm required' });
      var delM = deleteRoomRows_(T_MESSAGES, roomCode);
      var delN = deleteRoomRows_(T_NOTICES, roomCode);
      return json_({ ok: true, deletedMessages: delM, deletedNotices: delN });
    }
    if (action === 'setSetting') {
      var key = clean_(body.key, 40);
      if (!key) return json_({ ok: false, error: 'missing key' });
      setSetting_(roomCode, key, body.value == null ? '' : String(body.value));
      return json_({ ok: true, roomCode: roomCode, settings: seedSettings_(roomCode) });
    }
    return json_({ ok: false, error: 'unknown action: ' + action });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (e2) {}
  }
}

/* ===== 시트 준비 ===== */
function book_() {
  if (SHEET_ID) return SpreadsheetApp.openById(SHEET_ID);
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('SHEET_ID를 지정해 주세요.');
  return ss;
}

function sheet_(name) {
  var ss = book_();
  var sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, HEADERS[name].length).setValues([HEADERS[name]]);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS[name].length).setFontWeight('bold').setBackground('#DBEAFE');
  } else if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, HEADERS[name].length).setValues([HEADERS[name]]);
    sh.setFrozenRows(1);
  }
  return sh;
}

/* 기존 시트의 머리글을 최신 열 구성으로 안전하게 확장 (기존 행은 그대로 둔다) */
function ensureHeaders_(name) {
  var sh = sheet_(name);
  var want = HEADERS[name];
  var cur = sh.getRange(1, 1, 1, want.length).getValues()[0];
  var same = true;
  for (var i = 0; i < want.length; i++) {
    if (String(cur[i] == null ? '' : cur[i]).trim() !== want[i]) { same = false; break; }
  }
  if (!same) {
    sh.getRange(1, 1, 1, want.length).setValues([want]);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, want.length).setFontWeight('bold').setBackground('#DBEAFE');
  }
}

function ensureSheets_() {
  for (var name in HEADERS) ensureHeaders_(name);
}

/* ===== settings ===== */
function seedSettings_(roomCode) {
  var sh = sheet_(T_SETTINGS);
  var rows = rows_(T_SETTINGS);
  var map = {};
  rows.forEach(function (r) {
    map[String(r.key)] = r.value == null ? '' : String(r.value);
  });
  var changed = false;
  if (!('defaultRoom' in map)) {
    sh.appendRow(['defaultRoom', DEFAULT_ROOM, new Date().toISOString()]);
    map.defaultRoom = DEFAULT_ROOM;
    changed = true;
  }
  var out = { roomCode: roomCode, className: '', schoolName: '', defaultLang: 'ru' };
  Object.keys(DEFAULT_SETTINGS).forEach(function (field) {
    var k = roomCode + '.' + field;
    if (!(k in map)) {
      sh.appendRow([k, DEFAULT_SETTINGS[field], new Date().toISOString()]);
      map[k] = DEFAULT_SETTINGS[field];
      changed = true;
    }
    out[field] = map[k];
  });
  return out;
}

function setSetting_(roomCode, key, value) {
  var sh = sheet_(T_SETTINGS);
  var rows = rows_(T_SETTINGS);
  var fullKey = roomCode + '.' + key;
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].key) === fullKey) {
      sh.getRange(i + 2, 2, 1, 2).setValues([[value, new Date().toISOString()]]);
      return;
    }
  }
  sh.appendRow([fullKey, value, new Date().toISOString()]);
}

/* ===== 읽기 ===== */
function rows_(name) {
  var sh = sheet_(name);
  var values = sh.getDataRange().getValues();
  if (values.length < 2) return [];
  var head = values[0];
  var out = [];
  for (var r = 1; r < values.length; r++) {
    var o = {};
    var empty = true;
    for (var c = 0; c < head.length; c++) {
      var v = values[r][c];
      if (v !== '' && v !== null) empty = false;
      o[head[c]] = v;
    }
    if (!empty) out.push(o);
  }
  return out;
}

function listMessages_(roomCode) {
  var rows = rows_(T_MESSAGES);
  var out = [];
  rows.forEach(function (r) {
    if (normRoom_(r.roomCode) !== roomCode) return;
    out.push({
      id: String(r.id),
      createdAt: toIso_(r.createdAt),
      roomCode: String(r.roomCode),
      speaker: String(r.speaker || 'teacher'),
      srcLang: String(r.srcLang || 'ko'),
      dstLang: String(r.dstLang || 'ru'),
      srcText: String(r.srcText == null ? '' : r.srcText),
      dstText: String(r.dstText == null ? '' : r.dstText)
    });
  });
  out.sort(function (a, b) { return String(a.createdAt).localeCompare(String(b.createdAt)); });
  if (out.length > MAX_MESSAGES) out = out.slice(out.length - MAX_MESSAGES);
  return out;
}

function listNotices_(roomCode) {
  var rows = rows_(T_NOTICES);
  var out = [];
  rows.forEach(function (r) {
    if (normRoom_(r.roomCode) !== roomCode) return;
    out.push(noticeOut_({
      id: r.id,
      createdAt: toIso_(r.createdAt),
      roomCode: r.roomCode,
      title: r.title,
      koText: r.koText,
      targetLang: r.targetLang,
      translatedText: r.translatedText,
      category: r.category,
      summary: r.summary,
      supplies: r.supplies,
      dueDate: r.dueDate
    }));
  });
  out.sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
  if (out.length > MAX_NOTICES) out = out.slice(0, MAX_NOTICES);
  return out;
}

/* 시트 행 → API 응답 모양 (기존 행에 없는 새 열은 기본값으로 채운다) */
function noticeOut_(r) {
  var summary = String(r.summary == null ? '' : r.summary).split(/\r?\n/).map(function (s) { return String(s).trim(); }).filter(Boolean).slice(0, 3);
  var supplies = String(r.supplies == null ? '' : r.supplies).split(',').map(function (s) { return String(s).trim(); }).filter(Boolean).slice(0, 30);
  return {
    id: String(r.id),
    createdAt: r.createdAt || '',
    roomCode: normRoom_(r.roomCode),
    title: String(r.title || '가정통신문'),
    koText: String(r.koText == null ? '' : r.koText),
    targetLang: String(r.targetLang || 'ru'),
    translatedText: String(r.translatedText == null ? '' : r.translatedText),
    category: normCategory_(r.category),
    summary: summary,
    supplies: supplies,
    dueDate: normDue_(r.dueDate)
  };
}

/* 분류 키 정리: info / supply / event / health / counsel / etc */
function normCategory_(v) {
  var s = String(v == null ? '' : v).trim().toLowerCase();
  if (!s) return 'info';
  if (s === '준비물' || s === 'supply' || s === 'supplies') return 'supply';
  if (s === '행사' || s === 'event' || s === 'trip') return 'event';
  if (s === '보건' || s === 'health') return 'health';
  if (s === '상담' || s === 'counsel') return 'counsel';
  if (s === '기타' || s === 'etc') return 'etc';
  if (s === '안내' || s === 'info' || s === 'notice') return 'info';
  return 'info';
}

/* 3초 요약: 배열 또는 문자열 → 줄바꿈으로 이은 문자열 */
function linesText_(v, maxLines, maxLen) {
  var arr = [];
  if (Array.isArray(v)) arr = v;
  else if (v != null) arr = String(v).split(/\r?\n/);
  arr = arr.map(function (s) { return clean_(s, maxLen || 240); }).filter(Boolean).slice(0, maxLines || 3);
  return arr.join('\n');
}

/* 준비물: 배열 또는 문자열 → 쉼표로 이은 문자열 */
function commaText_(v, maxItems, maxLen) {
  var arr = [];
  if (Array.isArray(v)) arr = v;
  else if (v != null) arr = String(v).split(/[,\n]/);
  arr = arr.map(function (s) { return clean_(s, maxLen || 60); }).filter(Boolean).slice(0, maxItems || 30);
  return arr.join(', ');
}

function normDue_(v) {
  /* 구글 시트가 날짜로 자동 변환한 셀은 Date 객체로 읽힌다 */
  if (v instanceof Date) {
    if (isNaN(v.getTime())) return '';
    try { return Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd'); } catch (e) {}
    return v.toISOString().slice(0, 10);
  }
  var s = String(v == null ? '' : v).trim();
  if (!s) return '';
  var m = s.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})/);
  if (!m) return '';
  var y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  var dt = new Date(y, mo - 1, d);
  if (isNaN(dt.getTime())) return '';
  return y + '-' + ('0' + mo).slice(-2) + '-' + ('0' + d).slice(-2);
}

function findByCol_(sh, width, colIdx, id, roomCode) {
  var last = sh.getLastRow();
  if (last < 2) return -1;
  var vals = sh.getRange(2, 1, last - 1, width).getValues();
  for (var i = 0; i < vals.length; i++) {
    if (String(vals[i][colIdx]) !== String(id)) continue;
    if (roomCode != null && normRoom_(vals[i][2]) !== roomCode) continue;
    return i + 1; // 0-based data row index (+ header at 1 → sheet row = i + 2)
  }
  return -1;
}

function deleteRoomRows_(name, roomCode) {
  var sh = sheet_(name);
  var last = sh.getLastRow();
  if (last < 2) return 0;
  var vals = sh.getRange(2, 1, last - 1, 4).getValues();
  var count = 0;
  for (var i = vals.length - 1; i >= 0; i--) {
    if (normRoom_(vals[i][2]) === roomCode) {
      sh.deleteRow(i + 2);
      count++;
    }
  }
  return count;
}

/* 시트 메뉴에서 바로 테스트 */
function onOpen() {
  try {
    SpreadsheetApp.getUi()
      .createMenu('🌐 클래스 브릿지')
      .addItem('시트 준비 (messages/notices/settings)', 'setup')
      .addToUi();
  } catch (e) {}
}

function setup() {
  ensureSheets_();
  seedSettings_(DEFAULT_ROOM);
  try { SpreadsheetApp.getActive().toast('클래스 브릿지 시트 준비 완료'); } catch (e) {}
}

/* ===== 도우미 ===== */
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
function normRoom_(v) {
  var s = String(v == null ? '' : v).trim().toUpperCase().replace(/\s+/g, '');
  if (!s) s = DEFAULT_ROOM;
  return s.slice(0, 24);
}
function clean_(v, max) {
  var s = String(v == null ? '' : v).replace(/\r\n/g, '\n').trim();
  if (max && s.length > max) s = s.slice(0, max);
  return s;
}
function newId_(prefix) {
  return prefix + '-' + Date.now().toString(36).toUpperCase() + '-' + Math.floor(Math.random() * 46656).toString(36).toUpperCase();
}
function toIso_(v) {
  if (!v) return '';
  if (v instanceof Date) return v.toISOString();
  var d = new Date(v);
  return isNaN(d.getTime()) ? String(v) : d.toISOString();
}
