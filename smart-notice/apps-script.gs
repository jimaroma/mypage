/************************************************************
 * 스마트 알림장 · 구글 시트 DB  (JIMAROMA)
 *  - GET  : {ok, className, version, updatedAt, notices:[...]}
 *  - POST : {action:'save', notices:[...], className:'...'}  전체 저장
 *           {action:'className', className:'...'}            학급 이름만 변경
 *  - '알림' 시트 : A=id B=분류 C=작성일 D=마감일 E=제목 F=JSON
 *  - '설정' 시트 : A=key B=value (className, updatedAt, version)
 ************************************************************/
var TAB_NOTICES = '알림';
var TAB_META = '설정';

function ss_() { return SpreadsheetApp.getActiveSpreadsheet(); }

function sheet_(name) {
  var sh = ss_().getSheetByName(name);
  if (!sh) sh = ss_().insertSheet(name);
  return sh;
}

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

function readNotices_() {
  var sh = sheet_(TAB_NOTICES);
  var values = sh.getDataRange().getValues();
  var list = [];
  for (var i = 1; i < values.length; i++) {
    var raw = values[i][5];
    if (!raw) continue;
    try { list.push(JSON.parse(String(raw))); } catch (err) {}
  }
  return list;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  var m = meta_();
  return json_({
    ok: true,
    className: String(m.className || ''),
    version: Number(m.version || 0),
    updatedAt: String(m.updatedAt || ''),
    notices: readNotices_()
  });
}

function doPost(e) {
  try {
    var body = JSON.parse(e.postData.contents);
    var action = String(body.action || 'save');

    if (action === 'save' || action === 'append') {
      if (Array.isArray(body.notices)) {
        var list = body.notices;
        if (action === 'append') list = readNotices_().concat(body.notices);
        var before = readNotices_().length;
        // 안전장치: 빈 배열로 전부 지우는 요청은 거부 (실수로 학부모 화면이 비는 일 방지)
        if (!list.length && before > 0) {
          return json_({ ok: false, error: 'empty_notices_rejected' });
        }
        var sh = sheet_(TAB_NOTICES);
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
      if (typeof body.className === 'string') setMeta_('className', body.className);
      setMeta_('updatedAt', Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss'));
      var v = Number(meta_().version || 0) + 1;
      setMeta_('version', v);
      return json_({ ok: true, count: readNotices_().length, version: v });
    }

    if (action === 'className') {
      setMeta_('className', String(body.className || ''));
      setMeta_('updatedAt', Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss'));
      return json_({ ok: true });
    }

    return json_({ ok: false, error: 'unknown_action' });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

/** 시트 메뉴에서 쓰는 초기화 (필요할 때만 실행) */
function resetSheet() {
  var sh = sheet_(TAB_NOTICES);
  sh.getRange(1, 1, sh.getMaxRows(), 6).clearContent();
  sh.getRange(1, 1, 1, 6).setValues([['id', '분류', '작성일', '마감일', '제목', 'JSON']]);
  setMeta_('className', '');
  setMeta_('version', 0);
  setMeta_('updatedAt', Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm:ss'));
}
