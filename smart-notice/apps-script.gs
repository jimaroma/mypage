/************************************************************
 * 스마트 알림장 · 구글 시트 DB  (JIMAROMA)   v2 — 학급별 전용 링크(?c=)
 *
 *  GET  : ?classId=<classId>               → {ok, classId, className, version, updatedAt, notices:[...]}
 *         ?action=exists&classId=<classId>  → {ok, classId, exists}
 *         * 주소에는 classId= 를 쓴다. script.google.com 은 c= 를 파일 경로로 해석해 404를 낸다.
 *  POST : {action:'save',      classId, pin, notices:[...], className?}
 *         {action:'append',    classId, pin, notices:[...]}
 *         {action:'className', classId, pin, className}
 *         {action:'auth',      classId, pin}                → {ok:true|false}
 *         {action:'createClass', classId, className, pin, notices?}  → 새 학급 (이미 있으면 거절)
 *
 *  시트 구성
 *   - '알림'          : 기본 학급(classId='default')의 알림 — 예전 그대로 (A=id B=분류 C=작성일 D=마감일 E=제목 F=JSON)
 *   - '알림_<classId>': 새로 만든 학급의 알림 (같은 6열 구조)
 *   - '설정'          : 기본 학급의 className · updatedAt · version (예전 그대로)
 *   - '학급'          : 새로 만든 학급 목록 (classId, className, pin, createdAt, updatedAt, version)
 *
 *  * 기본 학급의 데이터는 손대지 않는다. 다른 학급은 자기 시트에만 저장돼 서로 섞이지 않는다.
 *  * 새 학급은 교사 비밀번호(pin)가 맞아야 저장·이름변경이 된다. 기본 학급은 예전 화면(캐시)도
 *    계속 저장할 수 있도록 pin 없이 오는 저장은 그대로 받아 준다.
 ************************************************************/
var TAB_NOTICES = '알림';
var TAB_META    = '설정';
var TAB_CLASSES = '학급';
var DEFAULT_PIN = '1234';          /* 기본(체험) 학급의 교사 PIN */
var CLASS_ID_RE = /^[a-z0-9][a-z0-9_-]{1,29}$/;
var NOTICE_HEADER = ['id', '분류', '작성일', '마감일', '제목', 'JSON'];

function ss_() { return SpreadsheetApp.getActiveSpreadsheet(); }

function sheet_(name) {
  var sh = ss_().getSheetByName(name);
  if (!sh) sh = ss_().insertSheet(name);
  return sh;
}

function now_() {
  return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss');
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/* ---------- 학급 이름표 정리 ---------- */
function normClassId_(v) {
  var s = String(v == null ? '' : v).trim().toLowerCase();
  if (!s || s === 'default') return 'default';
  s = s.replace(/[^a-z0-9\-_]/g, '').slice(0, 30);
  return s || 'default';
}

function noticesSheet_(classId) {
  var name = classId === 'default' ? TAB_NOTICES : (TAB_NOTICES + '_' + classId);
  var sh = ss_().getSheetByName(name);
  if (!sh) {
    sh = ss_().insertSheet(name);
    sh.getRange(1, 1, 1, 6).setValues([NOTICE_HEADER]);
  }
  return sh;
}

/* ---------- 기본 학급 설정(예전 '설정' 시트) ---------- */
function meta_() {
  var sh = sheet_(TAB_META);
  var values = sh.getDataRange().getValues();
  var out = {};
  for (var i = 1; i < values.length; i++) {
    var k = String(values[i][0] || '').trim();
    if (!k) continue;
    out[k] = values[i][1];
  }
  return out;
}

function setMeta_(key, value) {
  var sh = sheet_(TAB_META);
  var values = sh.getDataRange().getValues();
  for (var i = 1; i < values.length; i++) {
    if (String(values[i][0] || '').trim() === key) {
      sh.getRange(i + 1, 2).setValue(value);
      return;
    }
  }
  sh.appendRow([key, value, '']);
}

/* ---------- 새 학급 목록('학급' 시트) ---------- */
function classesSheet_() {
  var sh = ss_().getSheetByName(TAB_CLASSES);
  if (!sh) {
    sh = ss_().insertSheet(TAB_CLASSES);
    sh.getRange(1, 1, 1, 6).setValues([['classId', 'className', 'pin', 'createdAt', 'updatedAt', 'version']]);
  }
  return sh;
}

/* {row:(1부터), classId, className, pin, createdAt, updatedAt, version} 또는 null */
function classRow_(classId) {
  if (!classId || classId === 'default') return null;
  var sh = ss_().getSheetByName(TAB_CLASSES);
  if (!sh) return null;
  var values = sh.getDataRange().getValues();
  for (var i = 1; i < values.length; i++) {
    if (String(values[i][0] || '').trim() === classId) {
      return {
        row: i + 1,
        classId: classId,
        className: String(values[i][1] || ''),
        pin: String(values[i][2] || ''),
        createdAt: String(values[i][3] || ''),
        updatedAt: String(values[i][4] || ''),
        version: Number(values[i][5] || 0)
      };
    }
  }
  return null;
}

function classExists_(classId) {
  if (classId === 'default') return true;
  return !!classRow_(classId);
}

function pinOf_(classId) {
  var c = classRow_(classId);
  if (c) return c.pin;
  return classId === 'default' ? DEFAULT_PIN : '';
}

function checkPin_(classId, pin) {
  var want = pinOf_(classId);
  if (!want) return false;
  return String(pin) === String(want);
}

function infoOf_(classId) {
  if (classId === 'default') {
    var m = meta_();
    return { className: String(m.className || ''), version: Number(m.version || 0), updatedAt: String(m.updatedAt || '') };
  }
  var c = classRow_(classId);
  return c ? { className: c.className, version: c.version, updatedAt: c.updatedAt } : null;
}

function setClassName_(classId, name) {
  name = String(name == null ? '' : name).slice(0, 40);
  if (classId === 'default') { setMeta_('className', name); return; }
  var c = classRow_(classId);
  if (!c) return;
  classesSheet_().getRange(c.row, 2).setValue(name);
}

/* 저장할 때마다 version을 하나 올리고 updatedAt을 적는다 */
function touch_(classId) {
  if (classId === 'default') {
    setMeta_('updatedAt', now_());
    setMeta_('version', Number(meta_().version || 0) + 1);
    return;
  }
  var c = classRow_(classId);
  if (!c) return;
  var sh = classesSheet_();
  sh.getRange(c.row, 5).setValue(now_());
  sh.getRange(c.row, 6).setValue(c.version + 1);
}

function versionOf_(classId) {
  var i = infoOf_(classId);
  return i ? i.version : 0;
}

/* ---------- 알림 읽기 / 쓰기 ---------- */
/** 화면에 보이는 날짜 문자열 (상대 날짜(offset) 알림도 오늘 기준 날짜로 계산해 둔다) */
function dateStr_(n, kind) {
  var tz = Session.getScriptTimeZone();
  var fmt = function(d) { return Utilities.formatDate(d, tz, 'yyyy-MM-dd'); };
  var add = function(base, days) { var d = new Date(base.getTime()); d.setDate(d.getDate() + days); return d; };
  if (kind === 'due') {
    if (n.dueMode === 'date' && n.due) return String(n.due);
    if (n.dueMode === 'offset') return fmt(add(new Date(), Number(n.offset) || 0));
    return '';
  }
  if (n.postedMode === 'date' && n.posted) return String(n.posted);
  if (n.postedMode === 'offset') return fmt(add(new Date(), Number(n.postedOffset) || 0));
  return n.posted ? String(n.posted) : '';
}

function readNotices_(classId) {
  var sh = noticesSheet_(classId);
  var values = sh.getDataRange().getValues();
  var list = [];
  for (var i = 1; i < values.length; i++) {
    var raw = values[i][5];
    if (!raw) continue;
    try { list.push(JSON.parse(String(raw))); } catch (err) {}
  }
  return list;
}

function writeNotices_(classId, list) {
  var sh = noticesSheet_(classId);
  var rows = [];
  for (var i = 0; i < list.length; i++) {
    var n = list[i] || {};
    var ko = (n.i18n && n.i18n.ko) || {};
    rows.push([
      String(n.id || ''),
      String(n.cat || ''),
      dateStr_(n, 'posted'),
      dateStr_(n, 'due'),
      String(ko.title || ''),
      JSON.stringify(n)
    ]);
  }
  var lastRow = Math.max(sh.getMaxRows() - 1, 1);
  sh.getRange(2, 1, lastRow, 6).clearContent();
  if (rows.length) sh.getRange(2, 1, rows.length, 6).setValues(rows);
}

/* 새 학급을 만들 때 넣어 두는 첫 알림 */
function starterNotices_(className) {
  return [{
    id: 'c' + String(Date.now()),
    cat: 'etc',
    dueMode: 'none', due: '',
    postedMode: 'offset', postedOffset: 0,
    builtin: false,
    i18n: { ko: {
      title: '🏫 ' + className + ' 알림장이 열렸어요',
      summary: ['학부모님, 이 링크를 즐겨찾기나 홈 화면에 저장해 주세요.', '새 알림은 이 화면에 바로 나타납니다.'],
      body: '이 링크는 ' + className + ' 전용 알림장입니다. 설치나 가입 없이 열리고, 알림마다 [✓ 확인 완료]를 누르면 미확인 목록에서 사라집니다. 화면 위 🌐 버튼으로 러시아어·베트남어·중국어·영어 번역과 음성 읽기를 쓸 수 있습니다. 선생님은 [선생님] 버튼에서 비밀번호를 넣고 알림을 쓰시면 됩니다.',
      supplies: ['휴대폰 즐겨찾기 추가']
    } },
    tr: {}
  }];
}

/* ---------- 웹앱 ---------- */
function doGet(e) {
  var p = (e && e.parameter) || {};
  var classId = normClassId_(p.c || p.classId);
  var action = String(p.action || '');

  if (action === 'exists') {
    return json_({ ok: true, classId: classId, exists: classExists_(classId) });
  }

  if (classId !== 'default' && !classRow_(classId)) {
    return json_({ ok: false, error: 'no_such_class', classId: classId });
  }
  var info = infoOf_(classId) || {};
  return json_({
    ok: true,
    classId: classId,
    className: String(info.className || ''),
    version: Number(info.version || 0),
    updatedAt: String(info.updatedAt || ''),
    notices: readNotices_(classId)
  });
}

function doPost(e) {
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var action = String(body.action || 'save');

    if (action === 'createClass') return createClass_(body);

    var classId = normClassId_(body.classId || body.c);
    var pin = String(body.pin == null ? '' : body.pin);

    if (action === 'auth') {
      return json_({ ok: checkPin_(classId, pin), classId: classId });
    }

    if (classId !== 'default' && !classRow_(classId)) {
      return json_({ ok: false, error: 'no_such_class', classId: classId });
    }
    /* 새 학급은 비밀번호 필수. 기본 학급은 예전 화면도 저장할 수 있게 pin이 없으면 받아 준다. */
    if (classId !== 'default' && !checkPin_(classId, pin)) {
      return json_({ ok: false, error: 'bad_pin', classId: classId });
    }
    if (classId === 'default' && pin && !checkPin_(classId, pin)) {
      return json_({ ok: false, error: 'bad_pin', classId: classId });
    }

    if (action === 'save' || action === 'append') {
      if (Array.isArray(body.notices)) {
        var list = body.notices;
        if (action === 'append') list = readNotices_(classId).concat(body.notices);
        var before = readNotices_(classId).length;
        /* 안전장치: 빈 배열로 전부 지우는 요청은 거부 (실수로 학부모 화면이 비는 일 방지) */
        if (!list.length && before > 0) {
          return json_({ ok: false, error: 'empty_notices_rejected', classId: classId });
        }
        writeNotices_(classId, list);
      }
      if (typeof body.className === 'string') setClassName_(classId, body.className);
      touch_(classId);
      return json_({ ok: true, classId: classId, count: readNotices_(classId).length, version: versionOf_(classId) });
    }

    if (action === 'className') {
      setClassName_(classId, String(body.className || ''));
      if (classId === 'default') setMeta_('updatedAt', now_());
      else {
        var c = classRow_(classId);
        if (c) classesSheet_().getRange(c.row, 5).setValue(now_());
      }
      return json_({ ok: true, classId: classId });
    }

    return json_({ ok: false, error: 'unknown_action' });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

/* 새 학급 만들기 — 같은 classId가 이미 있으면 절대 덮어쓰지 않고 거절한다 */
function createClass_(body) {
  var classId = String(body.classId || '').trim().toLowerCase();
  var className = String(body.className || '').trim().slice(0, 40);
  var pin = String(body.pin == null ? '' : body.pin).trim();

  if (!CLASS_ID_RE.test(classId)) return json_({ ok: false, error: 'bad_class_id' });
  if (classId === 'default') return json_({ ok: false, error: 'class_exists', classId: classId });
  if (!className) return json_({ ok: false, error: 'bad_class_name' });
  if (pin.length < 4 || pin.length > 20) return json_({ ok: false, error: 'bad_pin_length' });

  var lock = LockService.getScriptLock();
  try { lock.waitLock(20000); } catch (err) { return json_({ ok: false, error: 'busy' }); }
  try {
    if (classRow_(classId) || ss_().getSheetByName(TAB_NOTICES + '_' + classId)) {
      return json_({ ok: false, error: 'class_exists', classId: classId });
    }
    classesSheet_().appendRow([classId, className, pin, now_(), now_(), 1]);
    var list = Array.isArray(body.notices) ? body.notices : starterNotices_(className);
    writeNotices_(classId, list);
    return json_({ ok: true, classId: classId, className: className, count: list.length, version: 1 });
  } finally {
    try { lock.releaseLock(); } catch (e2) {}
  }
}

/* ---------- 시트 메뉴에서 쓰는 초기화 (필요할 때만 실행) ----------
   resetSheet()      : 기본 학급 알림만 비운다 (다른 학급은 그대로)
   resetClassSheets(): 새로 만든 학급 시트까지 모두 지운다 (정말 필요할 때만)
*/
function resetSheet() {
  var sh = noticesSheet_('default');
  sh.getRange(1, 1, sh.getMaxRows(), 6).clearContent();
  sh.getRange(1, 1, 1, 6).setValues([NOTICE_HEADER]);
  setMeta_('className', '');
  setMeta_('version', 0);
  setMeta_('updatedAt', now_());
}

function resetClassSheets() {
  var sh = ss_().getSheetByName(TAB_CLASSES);
  if (sh) ss_().deleteSheet(sh);
  var sheets = ss_().getSheets();
  for (var i = sheets.length - 1; i >= 0; i--) {
    var name = sheets[i].getName();
    if (name.indexOf(TAB_NOTICES + '_') === 0) ss_().deleteSheet(sheets[i]);
  }
}
