/**
 * 후 스킨케어 예약관리 · Google Sheets 연동 서버 (Google Apps Script)
 * ---------------------------------------------------------------
 * 1) 후 스킨케어 예약 페이지의 [대표이사 관리 → 연동] 탭에서 이 코드를 복사해 붙여넣으세요.
 * 2) 이 스크립트는 구글 시트에 붙여서 쓰는 것을 권장합니다.
 *    (시트 → 확장 프로그램 → Apps Script)
 * 3) 배포 → 새 배포 → 유형: 웹 앱
 *    - 설명: 후 스킨케어 예약
 *    - 다음 사용자로 실행: 나
 *    - 액세스 권한: 모든 사용자
 * 4) 배포 후 나오는 웹 앱 주소(.../exec)를 앱의 연동 탭에 붙여넣고 [연결 테스트] → [저장].
 *
 * 시트 탭은 처음 저장할 때 자동으로 만들어집니다.
 *   members / bookings / notifications / settings
 *
 * 알림(피클 통보)
 *   - 새 예약·취소 신청이 들어오면 notifications 탭에 기록되고,
 *     아래 OWNER_EMAIL / WEBHOOK_URL 을 채워 두면 메일·웹훅으로도 바로 받습니다.
 *   - 앱의 알림 대상은 PICKLE_HANDLE(은희 님 피클)로 기록됩니다.
 */

/* ===== 설정 ===== */
var OWNER_EMAIL = '';                            // 예: 'limeunhui61@naver.com'  (비우면 메일 안 보냄)
var PICKLE_HANDLE = '@limeunhui61';              // 알림 대상 (은희 님 피클)
var WEBHOOK_URL = '';                            // 선택: 알림을 받을 웹훅 주소
var SHEET_ID = '';                               // 시트에 붙인 경우 비워 두세요.

var T_MEMBERS = 'members';
var T_BOOKINGS = 'bookings';
var T_NOTIF = 'notifications';
var T_SETTINGS = 'settings';

var HEADERS = {};
HEADERS[T_MEMBERS] = ['id', 'name', 'phone', 'note', 'createdAt'];
HEADERS[T_BOOKINGS] = ['id', 'memberId', 'memberName', 'careType', 'careName', 'date', 'time', 'note', 'status', 'createdAt', 'updatedAt', 'log'];
HEADERS[T_NOTIF] = ['id', 'type', 'bookingId', 'text', 'target', 'createdAt', 'read'];
HEADERS[T_SETTINGS] = ['key', 'value'];

/* ===== 웹 앱 진입점 ===== */
function doGet(e) {
  try {
    var action = (e && e.parameter && e.parameter.action) || 'ping';
    if (action === 'ping') {
      return json_({ ok: true, app: 'hu-skincare', time: new Date().toISOString() });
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
    if (action === 'alert') {
      var text = body.text || '새 알림이 있습니다.';
      sendAlert_(text);
      return json_({ ok: true, alerted: true });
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
    sh.getRange(1, 1, 1, HEADERS[name].length).setFontWeight('bold').setBackground('#F3E6CC');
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
    return { id: String(m.id), name: String(m.name), phone: String(m.phone), note: String(m.note || ''), createdAt: toIso_(m.createdAt) };
  });
  var bookings = rows_(T_BOOKINGS).map(function (b) {
    var log = [];
    try { log = b.log ? JSON.parse(b.log) : []; } catch (err) { log = []; }
    return {
      id: String(b.id), memberId: String(b.memberId), memberName: String(b.memberName),
      careType: String(b.careType), careName: String(b.careName),
      date: dateStr_(b.date), time: String(b.time), note: String(b.note || ''),
      status: String(b.status), createdAt: toIso_(b.createdAt), updatedAt: toIso_(b.updatedAt), log: log
    };
  });
  var notifications = rows_(T_NOTIF).map(function (n) {
    return {
      id: String(n.id), type: String(n.type), bookingId: String(n.bookingId || ''),
      text: String(n.text), target: String(n.target || PICKLE_HANDLE),
      createdAt: toIso_(n.createdAt), read: n.read === true || String(n.read).toUpperCase() === 'TRUE'
    };
  }).sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });

  var settings = {};
  rows_(T_SETTINGS).forEach(function (r) {
    var v = r.value;
    try { settings[r.key] = JSON.parse(v); } catch (err) { settings[r.key] = v; }
  });

  return { members: members, bookings: bookings, notifications: notifications, settings: settings };
}

/* ===== 쓰기 ===== */
function saveState_(s) {
  ensureSheets_();
  writeTable_(T_MEMBERS, (s.members || []).map(function (m) {
    return [m.id, m.name, m.phone, m.note || '', m.createdAt || new Date().toISOString()];
  }));
  writeTable_(T_BOOKINGS, (s.bookings || []).map(function (b) {
    return [b.id, b.memberId, b.memberName, b.careType, b.careName, b.date, b.time, b.note || '', b.status,
      b.createdAt || '', b.updatedAt || '', JSON.stringify(b.log || [])];
  }));
  writeTable_(T_NOTIF, (s.notifications || []).map(function (n) {
    return [n.id, n.type, n.bookingId || '', n.text, n.target || PICKLE_HANDLE, n.createdAt || '', n.read === true];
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
    // 날짜(6열)·시간(7열)이 날짜/시간값으로 자동 변환되지 않도록 텍스트 서식을 먼저 지정합니다.
    if (name === T_BOOKINGS) {
      sh.getRange(2, 6, dataRows.length, 2).setNumberFormat('@');
    }
    sh.getRange(2, 1, dataRows.length, HEADERS[name].length).setValues(dataRows);
  }
}

/* ===== 알림 ===== */
function sendAlert_(text) {
  var subject = '[후 스킨케어] 예약 알림';
  if (OWNER_EMAIL) {
    try {
      MailApp.sendEmail({ to: OWNER_EMAIL, subject: subject, body: text + '\n\n— 후 스킨케어 예약관리' });
    } catch (err) {
      Logger.log('mail failed: ' + err);
    }
  }
  if (WEBHOOK_URL) {
    try {
      UrlFetchApp.fetch(WEBHOOK_URL, {
        method: 'post',
        contentType: 'application/json',
        payload: JSON.stringify({ text: text, target: PICKLE_HANDLE }),
        muteHttpExceptions: true
      });
    } catch (err) {
      Logger.log('webhook failed: ' + err);
    }
  }
  Logger.log('ALERT(' + PICKLE_HANDLE + '): ' + text);
}

/* 시트 메뉴에서 바로 테스트 */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('후 스킨케어')
    .addItem('시트 준비', 'setup')
    .addItem('알림 테스트', 'testAlert')
    .addToUi();
}

function setup() {
  ensureSheets_();
  SpreadsheetApp.getActive().toast('시트 준비 완료 (members / bookings / notifications / settings)');
}

function testAlert() {
  sendAlert_('[후 스킨케어] 테스트 알림입니다. 예약·취소 알림이 이렇게 도착합니다.');
  SpreadsheetApp.getActive().toast('테스트 알림을 보냈습니다. 실행 로그를 확인해 보세요.');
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
  return String(v);
}
function pad2_(n) { return (n < 10 ? '0' : '') + n; }
