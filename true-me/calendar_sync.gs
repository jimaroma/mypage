/**
 * 🧭 더 나다운 나 — 구글 캘린더 연동 스크립트 (Google Apps Script)
 * ────────────────────────────────────────────────────────────────
 * 쓰는 법
 *  1. https://script.google.com → 새 프로젝트
 *  2. 이 파일 전체를 붙여넣고 저장 (프로젝트 이름 예: 더 나다운 나)
 *  3. 오른쪽 위 [배포] → [새 배포] → 유형 '웹 앱'
 *     · 실행 계정: 나
 *     · 액세스 권한: 모든 사용자   ← 꼭 이렇게!
 *  4. 배포 후 나오는 웹 앱 URL(https://script.google.com/macros/s/.../exec)을 복사
 *  5. 앱(https://jimaroma.github.io/mypage/true-me/) → ⚙️ 설정 → 'Apps Script 웹앱 URL'에 붙여넣고 저장
 *
 * 하는 일
 *  · GET  ?action=ping                                  : 연동 확인
 *  · GET  ?action=today[&date=YYYY-MM-DD][&callback=fn]  : 그날 일정 목록 (JSON / JSONP)
 *  · POST {action:'log', date, time, duration, ...}      : 오늘의 나다움 기록을 일정으로 저장
 *
 * 개인정보: 이 스크립트는 내 구글 계정의 기본 캘린더만 읽고 씁니다. 어디로도 보내지 않습니다.
 */

var LOG_MARK  = '[true-me]';        // 앱이 남긴 기록 표식
var LOG_TITLE = '🧭 오늘의 나다움';  // 기록 일정 제목
var LOG_MIN   = 15;                 // 기록 일정 기본 길이(분)

/* ── 조회 ───────────────────────────────────────────── */
function doGet(e) {
  var p = (e && e.parameter) || {};
  var cb = p.callback || '';
  var out;
  try {
    var action = p.action || 'today';
    if (action === 'today') {
      out = { ok: true, date: p.date || ymd_(new Date()), tz: tz_(), events: todayEvents_(p.date) };
    } else if (action === 'ping') {
      out = { ok: true, pong: true, date: ymd_(new Date()), tz: tz_(), calendar: cal_().getName() };
    } else {
      out = { ok: false, error: 'unknown action: ' + action };
    }
  } catch (err) {
    out = { ok: false, error: String(err && err.message ? err.message : err) };
  }
  var json = JSON.stringify(out);
  if (cb) {
    return ContentService.createTextOutput(cb + '(' + json + ')')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

/* ── 기록 저장 ──────────────────────────────────────── */
function doPost(e) {
  var d = {};
  try {
    if (e && e.postData && e.postData.contents) d = JSON.parse(e.postData.contents);
  } catch (err) {
    d = (e && e.parameter) || {};
  }
  if (!d || typeof d !== 'object') d = {};
  if (e && e.parameter) {
    for (var k in e.parameter) {
      if (!d.hasOwnProperty(k)) d[k] = e.parameter[k];
    }
  }
  var out;
  try {
    if ((d.action || 'log') !== 'log') throw new Error('unknown action: ' + d.action);
    out = writeLog_(d);
  } catch (err2) {
    out = { ok: false, error: String(err2 && err2.message ? err2.message : err2) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function writeLog_(d) {
  var dateStr = d.date || ymd_(new Date());
  var base = parseYmd_(dateStr);
  var dayStart = new Date(base.getFullYear(), base.getMonth(), base.getDate(), 0, 0, 0, 0);
  var dayEnd = new Date(dayStart.getTime() + 86400000 - 1000);

  var hm = String(d.time || '21:00').split(':');
  var hh = parseInt(hm[0], 10); if (isNaN(hh)) hh = 21;
  var mm = parseInt(hm[1], 10); if (isNaN(mm)) mm = 0;
  var start = new Date(base.getFullYear(), base.getMonth(), base.getDate(), hh, mm, 0, 0);
  var mins = parseInt(d.duration, 10) || LOG_MIN;
  var end = new Date(start.getTime() + mins * 60000);

  var lines = [];
  lines.push(LOG_MARK + ' 🧭 더 나다운 나 오늘 기록');
  if (d.values && d.values.length) lines.push('핵심 가치 · ' + d.values.join(' / '));
  if (d.battery !== null && d.battery !== undefined && d.battery !== '') lines.push('나다움 배터리 · ' + d.battery + '%');
  if (d.moment) lines.push('나답게 산 순간 · ' + d.moment);
  if (d.wobble) lines.push('흔들린 순간과 다짐 · ' + d.wobble);
  if (d.tasks) lines.push('꼭 지킬 약속 · ' + d.tasks);
  if (d.stops) lines.push('오늘 안 한 것 · ' + d.stops);
  lines.push('앱 · https://jimaroma.github.io/mypage/true-me/');

  var cal = cal_();
  // 같은 날 이전에 남긴 기록은 지우고 하나만 유지
  var old = cal.getEvents(dayStart, dayEnd) || [];
  for (var i = 0; i < old.length; i++) {
    if (((old[i].getDescription() || '').indexOf(LOG_MARK)) >= 0) {
      try { old[i].deleteEvent(); } catch (x) {}
    }
  }
  var ev = cal.createEvent(LOG_TITLE, start, end, { description: lines.join('\n') });
  return {
    ok: true,
    date: dateStr,
    start: fmtDT_(start),
    end: fmtDT_(end),
    eventId: ev.getId(),
    calendar: cal.getName()
  };
}

/* ── 도우미 ─────────────────────────────────────────── */
function todayEvents_(dateStr) {
  var base = parseYmd_(dateStr);
  var start = new Date(base.getFullYear(), base.getMonth(), base.getDate(), 0, 0, 0, 0);
  var end = new Date(start.getTime() + 86400000 - 1000);
  var cal = cal_();
  var evs = cal.getEvents(start, end) || [];
  var list = [];
  for (var i = 0; i < evs.length; i++) {
    var ev = evs[i];
    var desc = ev.getDescription() || '';
    list.push({
      title: ev.getTitle() || '(제목 없음)',
      allDay: ev.isAllDayEvent(),
      startISO: ev.getStartTime().toISOString(),
      endISO: ev.getEndTime().toISOString(),
      startText: hhmm_(ev.getStartTime()),
      endText: hhmm_(ev.getEndTime()),
      location: ev.getLocation() || '',
      log: desc.indexOf(LOG_MARK) >= 0
    });
  }
  list.sort(function (a, b) { return new Date(a.startISO) - new Date(b.startISO); });
  return list;
}

function cal_() { return CalendarApp.getDefaultCalendar(); }
function tz_() { return Session.getScriptTimeZone(); }
function ymd_(d) { return Utilities.formatDate(d, tz_(), 'yyyy-MM-dd'); }
function hhmm_(d) { return Utilities.formatDate(d, tz_(), 'HH:mm'); }
function fmtDT_(d) { return Utilities.formatDate(d, tz_(), 'yyyy-MM-dd HH:mm'); }
function parseYmd_(s) {
  if (s && /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(String(s))) {
    var a = String(s).split('-');
    return new Date(parseInt(a[0], 10), parseInt(a[1], 10) - 1, parseInt(a[2], 10), 0, 0, 0, 0);
  }
  var n = new Date();
  return new Date(n.getFullYear(), n.getMonth(), n.getDate(), 0, 0, 0, 0);
}
