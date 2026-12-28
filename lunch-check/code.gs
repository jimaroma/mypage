/**
 * 한국지엠기술연구소.청라 점심 예약 · Google Sheets 연동 서버 (Google Apps Script)
 * ---------------------------------------------------------------
 * 1) 새 구글 시트를 만들고 [확장 프로그램 → Apps Script]를 엽니다.
 * 2) 이 코드를 붙여넣고 저장합니다.
 * 3) [배포 → 새 배포 → 유형: 웹 앱]
 *    - 설명: 한국지엠기술연구소.청라 점심 예약
 *    - 다음 사용자로 실행: 나
 *    - 액세스 권한: 모든 사용자
 * 4) 배포 후 나오는 웹 앱 주소(.../exec)를 앱의 [연동] 탭에 붙여넣고
 *    [연결 테스트] → [저장]을 누릅니다.
 *
 * 시트 탭은 처음 저장할 때 자동으로 만들어집니다.
 *   members / lunch_orders / menus / settings
 */

/* ===== 설정 ===== */
var SHEET_ID = '';   // 시트에 붙인 경우 비워 두세요.

var T_MEMBERS = 'members';
var T_ORDERS = 'lunch_orders';
var T_MENUS = 'menus';
var T_SETTINGS = 'settings';

var HEADERS = {};
HEADERS[T_MEMBERS] = ['id', 'name', 'last4', 'dept', 'note', 'createdAt'];
HEADERS[T_ORDERS] = ['id', 'memberId', 'memberName', 'date', 'choice', 'note', 'createdAt', 'updatedAt'];
HEADERS[T_MENUS] = ['date', 'menu', 'updatedAt'];
HEADERS[T_SETTINGS] = ['key', 'value'];

/* ===== 웹 앱 진입점 ===== */
function doGet(e) {
  try {
    var action = (e && e.parameter && e.parameter.action) || 'ping';
    if (action === 'ping') {
      return json_({ ok: true, app: 'lunch-check', time: new Date().toISOString() });
    }
    if (action === 'load') {
      return json_({ ok: true, state: loadState_() });
    }
    return json_({ ok: false, error: 'unknown action' });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  try {
    var body = {};
    if (e && e.postData && e.postData.contents) {
      try { body = JSON.parse(e.postData.contents); } catch (err) { body = {}; }
    }
    var action = body.action || (e && e.parameter && e.parameter.action) || '';
    if (action === 'save') {
      saveState_(body.state || {});
      return json_({ ok: true, saved: true });
    }
    if (action === 'ping') return json_({ ok: true });
    return json_({ ok: false, error: 'unknown action' });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

/* ===== 시트 준비 ===== */
function book_() {
  if (SHEET_ID) return SpreadsheetApp.openById(SHEET_ID);
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('구글 시트에 붙인 스크립트로 만들어 주세요. (또는 SHEET_ID를 채워 주세요)');
  return ss;
}

function sheet_(name) {
  var ss = book_();
  var sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, HEADERS[name].length).setValues([HEADERS[name]]);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS[name].length).setFontWeight('bold').setBackground('#DCFCE7');
  }
  return sh;
}

function ensureSheets_() {
  for (var name in HEADERS) sheet_(name);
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

function loadState_() {
  ensureSheets_();
  var members = rows_(T_MEMBERS).map(function (m) {
    var last = String(m.last4 == null ? '' : m.last4).replace(/[^0-9]/g, '');
    if (last && last.length < 4) last = ('0000' + last).slice(-4);
    return {
      id: String(m.id), name: String(m.name), last4: last.slice(-4),
      dept: String(m.dept || ''), note: String(m.note || ''), createdAt: toIso_(m.createdAt)
    };
  });
  var orders = rows_(T_ORDERS).map(function (o) {
    return {
      id: String(o.id), memberId: String(o.memberId), memberName: String(o.memberName || ''),
      date: dateStr_(o.date), choice: String(o.choice) === 'skip' ? 'skip' : 'eat',
      note: String(o.note || ''), createdAt: toIso_(o.createdAt), updatedAt: toIso_(o.updatedAt)
    };
  });
  var menus = rows_(T_MENUS).map(function (m) {
    return { date: dateStr_(m.date), menu: String(m.menu || ''), updatedAt: toIso_(m.updatedAt) };
  });
  var settings = {};
  rows_(T_SETTINGS).forEach(function (r) {
    var v = r.value;
    try { settings[r.key] = JSON.parse(v); } catch (err) { settings[r.key] = v; }
  });
  return { members: members, orders: orders, menus: menus, settings: settings };
}

/* ===== 쓰기 ===== */
function saveState_(s) {
  ensureSheets_();
  writeTable_(T_MEMBERS, (s.members || []).map(function (m) {
    return [m.id, m.name, m.last4 || '', m.dept || '', m.note || '', m.createdAt || new Date().toISOString()];
  }));
  writeTable_(T_ORDERS, (s.orders || []).map(function (o) {
    return [o.id, o.memberId, o.memberName || '', o.date, o.choice === 'skip' ? 'skip' : 'eat',
      o.note || '', o.createdAt || '', o.updatedAt || ''];
  }));
  writeTable_(T_MENUS, (s.menus || []).map(function (m) {
    return [m.date, m.menu || '', m.updatedAt || ''];
  }));
  var st = s.settings || {};
  var srows = Object.keys(st).map(function (k) { return [k, JSON.stringify(st[k])]; });
  writeTable_(T_SETTINGS, srows);
  return true;
}

function writeTable_(name, dataRows) {
  var sh = sheet_(name);
  var last = sh.getLastRow();
  if (last > 1) sh.getRange(2, 1, last - 1, HEADERS[name].length).clearContent();
  if (dataRows.length) {
    // 날짜·뒷4자리가 날짜/숫자로 자동 변환되지 않도록 텍스트 서식을 먼저 지정합니다.
    if (name === T_MEMBERS) sh.getRange(2, 3, dataRows.length, 1).setNumberFormat('@');
    if (name === T_ORDERS) sh.getRange(2, 4, dataRows.length, 1).setNumberFormat('@');
    if (name === T_MENUS) sh.getRange(2, 1, dataRows.length, 1).setNumberFormat('@');
    sh.getRange(2, 1, dataRows.length, HEADERS[name].length).setValues(dataRows);
  }
}

/* 시트 메뉴에서 바로 테스트 */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('🍱 점심 예약')
    .addItem('시트 준비', 'setup')
    .addToUi();
}

function setup() {
  ensureSheets_();
  SpreadsheetApp.getActive().toast('시트 준비 완료 (members / lunch_orders / menus / settings)');
}

/* ===== 도우미 ===== */
function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
function toIso_(v) {
  if (!v) return '';
  if (v instanceof Date) return v.toISOString();
  var d = new Date(v);
  return isNaN(d.getTime()) ? String(v) : d.toISOString();
}
function dateStr_(v) {
  if (!v) return '';
  if (v instanceof Date) {
    return v.getFullYear() + '-' + pad2_(v.getMonth() + 1) + '-' + pad2_(v.getDate());
  }
  var s = String(v);
  var m = s.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return m[1] + '-' + pad2_(+m[2]) + '-' + pad2_(+m[3]);
  return s;
}
function pad2_(n) { return (n < 10 ? '0' : '') + n; }
