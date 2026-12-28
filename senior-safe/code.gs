/***********************************************************************
 * 마음안부 AI — 독거노인 안심 케어 · Google Apps Script 백엔드
 * ---------------------------------------------------------------------
 * 구글 시트: 마음안부_독거노인케어DB
 *   https://docs.google.com/spreadsheets/d/1WsVvd_xyzTu0n0ybfzWTvprmXRqQmHyg1uY-b-6qQkM/edit
 * 탭 구성
 *   checkins : id | createdAt | elderId | type | mood | note | status
 *   chats    : id | createdAt | elderId | role | text
 *   profiles : elderId | elderName | thresholdHours | guardian1Name | guardian1Phone
 *              | guardian2Name | guardian2Phone | guardian3Name | guardian3Phone
 *              | schedule | notes | updatedAt
 *
 * 웹앱 배포 방법 (배포 담당자용)
 *   1) script.google.com → 새 프로젝트 → 이 파일 전체 붙여넣기 → 저장
 *   2) (최초 1회) 편집기에서 setup 함수 실행 → 시트의 탭·헤더를 자동 점검
 *   3) 배포 → 새 배포 → 유형: 웹 앱
 *        - 실행 계정: 나   - 액세스 권한: 모든 사용자
 *   4) 배포 URL(/exec)을 복사 → 마음안부 AI 보호자 화면 [⚙️ 설정]의
 *      '구글 시트 연동 주소'에 붙여넣기 (또는 index.html의 DEFAULT_SCRIPT_URL)
 *
 * 요청 규약 (프론트엔드와 약속)
 *   GET  ?action=state&elderId=ELDER01           → 프로필·최근 안부·최근 말벗 대화
 *   GET  ?action=ping                            → 연결 확인
 *   POST (Content-Type: text/plain, JSON 본문) — CORS 사전요청 없이 전송
 *     { action:'checkin', id, createdAt, elderId, type, mood, note, status }
 *     { action:'chat',    id, createdAt, elderId, role, text }
 *     { action:'saveProfile', elderId, elderName, thresholdHours, guardians:[{name,phone}], schedule:[{id,kind,icon,label,time,on}], notes, updatedAt }
 *     { action:'resolveAlert', elderId }
 *   응답은 항상 JSON { ok:true, ... } 또는 { ok:false, error:'...' }
 ***********************************************************************/

const SHEET_ID = '1WsVvd_xyzTu0n0ybfzWTvprmXRqQmHyg1uY-b-6qQkM';
const TZ = 'Asia/Seoul';

const TABS = {
  checkins: ['id', 'createdAt', 'elderId', 'type', 'mood', 'note', 'status'],
  chats: ['id', 'createdAt', 'elderId', 'role', 'text'],
  profiles: ['elderId', 'elderName', 'thresholdHours',
    'guardian1Name', 'guardian1Phone', 'guardian2Name', 'guardian2Phone',
    'guardian3Name', 'guardian3Phone', 'schedule', 'notes', 'updatedAt']
};

/* ------------------------------ 진입점 ------------------------------ */

function doGet(e) {
  return handle_((e && e.parameter) || {});
}

function doPost(e) {
  var p = {};
  try {
    var raw = e && e.postData && e.postData.contents;
    if (raw) {
      var s = String(raw).trim();
      if (s.charAt(0) === '{') {
        p = JSON.parse(s);
        if (e.parameter) for (var k in e.parameter) if (!(k in p)) p[k] = e.parameter[k];
      } else {
        p = e.parameter || {};
      }
    } else {
      p = (e && e.parameter) || {};
    }
  } catch (err) {
    p = (e && e.parameter) || {};
  }
  return handle_(p);
}

/**
 * 시트 점검용 (편집기에서 한 번 실행): 탭이 없으면 만들고 헤더를 채운다.
 */
function setup() {
  var ss = SpreadsheetApp.openById(SHEET_ID);
  Object.keys(TABS).forEach(function (name) {
    var sh = ss.getSheetByName(name);
    if (!sh) sh = ss.insertSheet(name);
    if (sh.getLastRow() === 0) sh.appendRow(TABS[name]);
  });
  return 'ok';
}

/* ------------------------------ 라우터 ------------------------------ */

function handle_(p) {
  var action = str_(p.action, 40).toLowerCase();
  try {
    switch (action) {
      case 'ping':
        return out_({ ok: true, pong: true, time: nowIso_() });
      case 'state':
        return out_(apiState_(p));
      case 'checkin':
        return out_(withLock_(function () { return apiCheckin_(p); }));
      case 'chat':
        return out_(withLock_(function () { return apiChat_(p); }));
      case 'saveprofile':
        return out_(withLock_(function () { return apiSaveProfile_(p); }));
      case 'resolvealert':
        return out_(withLock_(function () { return apiResolveAlert_(p); }));
      default:
        return out_({ ok: false, error: 'unknown action: ' + action });
    }
  } catch (err) {
    return out_({ ok: false, error: String((err && err.message) || err) });
  }
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function withLock_(fn) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) throw new Error('서버가 잠시 바쁩니다. 잠시 후 다시 시도해 주세요.');
  try {
    return fn();
  } finally {
    try { lock.releaseLock(); } catch (e) {}
  }
}

/* ------------------------------ API ------------------------------ */

/** action=state : 프로필 + 최근 안부/대화 (최신순) */
function apiState_(p) {
  var elderId = normElder_(p.elderId);
  var limit = Number(p.limit);
  if (!limit || limit < 1) limit = 150;
  if (limit > 500) limit = 500;

  var checkins = objs_('checkins').filter(function (r) { return r.elderId === elderId; });
  var chats = objs_('chats').filter(function (r) { return r.elderId === elderId; });
  var profile = objs_('profiles').filter(function (r) { return r.elderId === elderId; })[0] || null;

  return {
    ok: true,
    elderId: elderId,
    serverTime: nowIso_(),
    profile: profile ? profileOut_(profile) : null,
    checkins: checkins.slice(-limit).reverse(),
    chats: chats.slice(-limit).reverse()
  };
}

/** action=checkin : 안부·복약·생활·긴급 호출 기록 1건 추가 (id 기준 중복 방지) */
function apiCheckin_(p) {
  var elderId = normElder_(p.elderId);
  var type = str_(p.type, 20) || 'good';
  var id = str_(p.id, 80) || uid_('srv');
  var sh = sheetWithHeaders_('checkins');
  var headers = headers_(sh);
  var last = sh.getLastRow();
  if (last >= 2) {
    var ids = sh.getRange(2, headers.indexOf('id') + 1, last - 1, 1).getValues();
    for (var i = 0; i < ids.length; i++) {
      if (String(ids[i][0]) === id) return { ok: true, id: id, duplicate: true };
    }
  }
  var row = {
    id: id,
    createdAt: isoKst_(p.createdAt),
    elderId: elderId,
    type: type,
    mood: str_(p.mood, 30),
    note: str_(p.note, 500),
    status: str_(p.status, 20) || 'ok'
  };
  sh.appendRow(headers.map(function (h) { return row[h] !== undefined ? row[h] : ''; }));
  return { ok: true, id: id, createdAt: row.createdAt };
}

/** action=chat : 말벗 대화 1줄 기록 (role: user | ai) */
function apiChat_(p) {
  var elderId = normElder_(p.elderId);
  var role = str_(p.role, 10).toLowerCase() === 'ai' ? 'ai' : 'user';
  var text = str_(p.text, 2000);
  var id = str_(p.id, 80) || uid_('srv');
  var sh = sheetWithHeaders_('chats');
  var headers = headers_(sh);
  var last = sh.getLastRow();
  if (last >= 2) {
    var ids = sh.getRange(2, headers.indexOf('id') + 1, last - 1, 1).getValues();
    for (var i = 0; i < ids.length; i++) {
      if (String(ids[i][0]) === id) return { ok: true, id: id, duplicate: true };
    }
  }
  var row = { id: id, createdAt: isoKst_(p.createdAt), elderId: elderId, role: role, text: text };
  sh.appendRow(headers.map(function (h) { return row[h] !== undefined ? row[h] : ''; }));
  return { ok: true, id: id, createdAt: row.createdAt };
}

/** action=saveProfile : 어르신 성함·경보 기준·보호자 연락처·알람 스케줄·메모 저장(있으면 갱신) */
function apiSaveProfile_(p) {
  var elderId = normElder_(p.elderId);
  var sh = sheetWithHeaders_('profiles');
  var headers = headers_(sh);
  var data = sh.getDataRange().getValues();
  var col = headers.indexOf('elderId');
  var rowIdx = -1;
  for (var r = 1; r < data.length; r++) {
    if (String(data[r][col]) === elderId) { rowIdx = r + 1; break; }
  }
  var g = arr_(p.guardians);
  var schedule = arr_(p.schedule);
  var rec = {
    elderId: elderId,
    elderName: str_(p.elderName, 60),
    thresholdHours: clampNum_(p.thresholdHours, 1, 168, 12),
    guardian1Name: str_(g[0] && g[0].name, 60),
    guardian1Phone: str_(g[0] && g[0].phone, 30),
    guardian2Name: str_(g[1] && g[1].name, 60),
    guardian2Phone: str_(g[1] && g[1].phone, 30),
    guardian3Name: str_(g[2] && g[2].name, 60),
    guardian3Phone: str_(g[2] && g[2].phone, 30),
    schedule: JSON.stringify(schedule),
    notes: str_(p.notes, 1000),
    updatedAt: isoKst_(p.updatedAt)
  };
  var line = headers.map(function (h) { return rec[h] !== undefined ? rec[h] : ''; });
  if (rowIdx > 0) sh.getRange(rowIdx, 1, 1, headers.length).setValues([line]);
  else sh.appendRow(line);
  return { ok: true, elderId: elderId, updatedAt: rec.updatedAt, created: rowIdx < 0 };
}

/** action=resolveAlert : 긴급(SOS) 기록 중 미확인 건을 '확인 완료(resolved)'로 표시 */
function apiResolveAlert_(p) {
  var elderId = normElder_(p.elderId);
  var sh = sheetWithHeaders_('checkins');
  var headers = headers_(sh);
  var last = sh.getLastRow();
  if (last < 2) return { ok: true, resolved: 0 };

  var range = sh.getRange(2, 1, last - 1, headers.length);
  var vals = range.getValues();
  var iE = headers.indexOf('elderId');
  var iT = headers.indexOf('type');
  var iS = headers.indexOf('status');
  var iN = headers.indexOf('note');
  var n = 0;
  for (var i = 0; i < vals.length; i++) {
    if (String(vals[i][iE]) === elderId && String(vals[i][iT]) === 'sos' && String(vals[i][iS]) !== 'resolved') {
      vals[i][iS] = 'resolved';
      if (iN >= 0) {
        var note = String(vals[i][iN] || '');
        if (note.indexOf('[확인완료') < 0) vals[i][iN] = (note ? note + ' ' : '') + '[확인완료 ' + nowShort_() + ']';
      }
      n++;
    }
  }
  if (n > 0) range.setValues(vals);
  return { ok: true, resolved: n };
}

/* ------------------------------ 시트 도우미 ------------------------------ */

function sh_(name) {
  var ss = SpreadsheetApp.openById(SHEET_ID);
  var sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(TABS[name]);
  }
  return sh;
}

function sheetWithHeaders_(name) {
  var sh = sh_(name);
  if (sh.getLastRow() === 0 || !String(sh.getRange(1, 1).getValue())) {
    if (sh.getLastRow() === 0) sh.appendRow(TABS[name]);
  }
  return sh;
}

function headers_(sh) {
  var lastCol = Math.max(sh.getLastColumn(), 1);
  var h = sh.getRange(1, 1, 1, lastCol).getValues()[0].map(function (x) { return String(x); });
  while (h.length && h[h.length - 1] === '') h.pop();
  return h;
}

function objs_(name) {
  var sh = sheetWithHeaders_(name);
  var last = sh.getLastRow();
  if (last < 2) return [];
  var headers = headers_(sh);
  var vals = sh.getRange(2, 1, last - 1, headers.length).getValues();
  var out = [];
  for (var i = 0; i < vals.length; i++) {
    var o = {};
    var empty = true;
    for (var c = 0; c < headers.length; c++) {
      var v = vals[i][c];
      if (v instanceof Date) v = isoKst_(v);
      o[headers[c]] = v;
      if (v !== '' && v !== null && v !== undefined) empty = false;
    }
    if (!empty) out.push(o);
  }
  return out;
}

function profileOut_(r) {
  var schedule = [];
  try { schedule = JSON.parse(String(r.schedule || '[]')); } catch (e) { schedule = []; }
  if (!Array.isArray(schedule)) schedule = [];
  return {
    elderId: String(r.elderId || ''),
    elderName: String(r.elderName || ''),
    thresholdHours: Number(r.thresholdHours) || 12,
    guardians: [
      { name: String(r.guardian1Name || ''), phone: String(r.guardian1Phone || '') },
      { name: String(r.guardian2Name || ''), phone: String(r.guardian2Phone || '') },
      { name: String(r.guardian3Name || ''), phone: String(r.guardian3Phone || '') }
    ],
    schedule: schedule,
    notes: String(r.notes || ''),
    updatedAt: String(r.updatedAt || '')
  };
}

/* ------------------------------ 공통 도우미 ------------------------------ */

function str_(v, max) {
  if (v === null || v === undefined) return '';
  var s = String(v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim();
  if (max && s.length > max) s = s.slice(0, max);
  return s;
}

function clampNum_(v, min, max, dflt) {
  var n = Number(v);
  if (!isFinite(n)) n = dflt;
  if (n < min) n = min;
  if (n > max) n = max;
  return n;
}

function arr_(v) {
  if (Array.isArray(v)) return v;
  if (typeof v === 'string' && v.trim()) {
    try { var a = JSON.parse(v); return Array.isArray(a) ? a : []; } catch (e) { return []; }
  }
  return [];
}

function normElder_(v) {
  var s = str_(v, 40).toUpperCase().replace(/[^A-Z0-9_\-]/g, '');
  return s || 'ELDER01';
}

function uid_(prefix) {
  return prefix + '_' + Date.now() + '_' + Math.floor(Math.random() * 1e6);
}

function tz_() {
  return TZ; // 시트에 기록되는 시각은 항상 한국 시간(Asia/Seoul)
}

function isoKst_(v) {
  var d = null;
  if (v instanceof Date) d = v;
  else if (v !== undefined && v !== null && String(v).trim()) {
    d = new Date(v);
    if (isNaN(d.getTime())) d = null;
  }
  if (!d) d = new Date();
  return Utilities.formatDate(d, tz_(), "yyyy-MM-dd'T'HH:mm:ss.SSSXXX");
}

function nowIso_() {
  return Utilities.formatDate(new Date(), tz_(), "yyyy-MM-dd'T'HH:mm:ss.SSSXXX");
}

function nowShort_() {
  return Utilities.formatDate(new Date(), tz_(), 'MM-dd HH:mm');
}
