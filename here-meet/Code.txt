/************************************************************
 * 지금, 여기 (HereNow) — 실시간 서버 API
 * Google Apps Script · Google 시트(Spaces / Checkins / Greetings / Messages / SpaceRequests)
 *
 * 배포 방법
 *   1) 이 스크립트는 스프레드시트 [여기잠깐_실시간DB]에 붙어 있는
 *      컨테이너 바운드 스크립트입니다.
 *   2) [배포] → [새 배포] → 유형: 웹 앱
 *      · 설명: 여기잠깐 실시간 API
 *      · 다음 사용자로 실행: 나
 *      · 액세스 권한: 모든 사용자
 *   3) 나온 /exec 주소를 앱(index.html)의 DEFAULT_GAS_URL 에 넣습니다.
 *
 * 통신
 *   GET  ?action=getSpace&code=1024&clientId=...        (JSON / JSONP 지원)
 *   POST {action:'sendMessage', greetingId:'g1', ...}   Content-Type: text/plain
 *
 * 운영자 모드 (pin=0000 검증)
 *   GET  ?action=adminSpaces&pin=0000      공간 목록 + 개설 신청함
 *   GET  ?action=listRequests&pin=0000     개설 신청함만
 *   POST {action:'approveRequest', pin:'0000', id:'sr..', code:'1234', em:'✨', mode:'free|opp|same', demo:0}
 *   POST {action:'rejectRequest',  pin:'0000', id:'sr..'}
 *   POST {action:'deleteSpace',    pin:'0000', code:'1234'}   공간+대기·첫인사·대화 정리 삭제
 *   POST {action:'adminCreateSpace', pin:'0000', name:'..', place:'..', code:'', em:'✨', mode:'free|opp|same', demo:1}
 *   일반 공개: requestSpace {name, place, code(선택), note(선택), mode(선택)} → SpaceRequests 에 접수
 *
 * 공간 성격(mode) — 공간마다 정하는 선택 설정
 *   'free'(기본) : 자유 — 개인이 찾는 사람(이성·동성·프리)을 고른다 (예전과 똑같이 동작)
 *   'opp'        : 💞 이성 전용 — 그 공간의 모든 참여자를 '이성' 선호로 본다
 *   'same'       : 🤝 동성 전용 — 그 공간의 모든 참여자를 '동성' 선호로 본다
 *   비어 있는 옛 행·값은 모두 'free' 로 읽는다.
 ************************************************************/

var T_SPACES = 'Spaces';
var T_CHECK  = 'Checkins';
var T_GREET  = 'Greetings';
var T_MSG    = 'Messages';
var T_REQ    = 'SpaceRequests';

var ADMIN_PIN = '0000';   /* 운영자 모드 PIN — 서버에서 매번 검증한다 */

var H_SPACES = ['code','name','place','em','created','mode'];
var H_CHECK  = ['id','code','clientId','nick','gender','pref','age','emoji','hint','hi','tags','status','virtual','createdAt','updatedAt'];
var H_GREET  = ['id','code','fromClient','fromCheckin','toClient','toCheckin','text','status','createdAt','updatedAt'];
var H_MSG    = ['id','greetingId','code','fromClient','toClient','text','createdAt'];
var H_REQ    = ['id','name','place','code','note','applicant','phone','status','createdAt','updatedAt','mode'];

var WRITE_ACTIONS = ['requestSpace','adminCreateSpace','createSpace','approveRequest','rejectRequest','deleteSpace','dismissRequest',
                     'registerCheckin','leaveCheckin','sendGreeting','respondGreeting','sendMessage','clearThread'];

/* ---------- 샘플 공간 시드 (새 기기에서도 동일하게 보이도록) ---------- */
var SEED = [
  { code:'1024', name:'성수 북카페 「페이지 24」', place:'서울 성동구 성수동 · 2층 창가', em:'☕', people:[
    {nick:'필름한장', gender:'F', pref:'opp', age:'20대', emoji:'📷', hint:'창가 두 번째 테이블, 베이지 가디건', hi:'책 읽다가 고개를 들었어요. 그 책, 재미있나요?', tags:'필름카메라,소설,말차'},
    {nick:'원두봉투', gender:'M', pref:'any', age:'30대', emoji:'☕', hint:'바리스타 옆, 검은 앞치마에 원두 봉투', hi:'오늘 원두 향이 좋아서 들어왔어요. 커피 좋아하세요?', tags:'핸드드립,재즈,러닝'},
    {nick:'오후세시', gender:'F', pref:'same', age:'20대', emoji:'📖', hint:'계단 옆 혼자 노트북, 흰 니트', hi:'여기 조용해서 좋네요. 저는 세 시쯤 자주 와요.', tags:'글쓰기,인디음악,산책'},
    {nick:'모카포트', gender:'M', pref:'any', age:'20대', emoji:'🎞️', hint:'창가 쪽 카메라 가방, 회색 후드', hi:'사진 찍으러 왔다가 커피만 마시고 있어요 ㅎㅎ', tags:'사진,전시,등산'},
    {nick:'책갈피', gender:'F', pref:'any', age:'30대', emoji:'🌿', hint:'2층 난간 쪽, 남색 니트에 안경', hi:'이 카페 책장에 꽂힌 시집이 좋아요. 시 좋아하세요?', tags:'시집,클래식,베이킹'}
  ]},
  { code:'2026', name:'연말 싱글 파티 2026', place:'강남 라운지 · 12월 24일 저녁 8시', em:'🥂', people:[
    {nick:'샴페인한잔', gender:'F', pref:'opp', age:'30대', emoji:'🥂', hint:'바 옆, 반짝이는 블랙 원피스', hi:'여기 처음인데, 같이 어색함 나눠요 ㅎㅎ', tags:'와인,여행,뮤지컬'},
    {nick:'재즈바', gender:'M', pref:'any', age:'30대', emoji:'🎷', hint:'입구 쪽, 네이비 재킷', hi:'음악 좋네요. 이 곡 아세요?', tags:'재즈,위스키,자전거'},
    {nick:'겨울라떼', gender:'F', pref:'any', age:'20대', emoji:'❄️', hint:'창가 부스, 크림 니트에 머리핀', hi:'오늘 파티 기대했어요. 저는 첨이라 조금 떨려요.', tags:'카페투어,댄스,여행'},
    {nick:'등산화', gender:'M', pref:'same', age:'40대', emoji:'🥾', hint:'테이블 끝, 카키 셔츠', hi:'주말에 산 좋아하세요? 요즘 등산에 빠졌어요.', tags:'등산,캠핑,드라이브'},
    {nick:'필름처럼', gender:'F', pref:'same', age:'40대', emoji:'🎶', hint:'DJ 옆, 와인색 니트', hi:'노래가 좋아서 한참 서 있었어요. 한 곡 같이 들어요.', tags:'록,독립서점,요리'}
  ]},
  { code:'7777', name:'동호회 정모 · 등산 크루', place:'북한산 입구 카페 · 토요일 오전', em:'⛰️', people:[
    {nick:'킥보드', gender:'F', pref:'any', age:'30대', emoji:'🛴', hint:'입구 계단, 민트색 바람막이', hi:'오늘 처음 나왔어요. 같이 걸어요?', tags:'보드게임,자전거,커피'},
    {nick:'백패커', gender:'M', pref:'same', age:'30대', emoji:'🎒', hint:'테이블 가운데, 검은 백팩', hi:'정모는 처음인데 분위기 좋네요.', tags:'캠핑,사진,맥주'},
    {nick:'라켓걸', gender:'F', pref:'same', age:'20대', emoji:'🏸', hint:'창가, 흰 반팔에 라켓 가방', hi:'운동 좋아하세요? 저는 요즘 배드민턴에 빠졌어요.', tags:'배드민턴,필라테스,베이킹'},
    {nick:'주말농부', gender:'M', pref:'opp', age:'40대', emoji:'🌱', hint:'구석 자리, 베이지 모자', hi:'주말에 텃밭 하세요? 저는 상추 키우는 재미로 살아요.', tags:'텃밭,등산,바둑'},
    {nick:'책수다', gender:'F', pref:'opp', age:'30대', emoji:'📚', hint:'2층 소파, 연보라 셔츠', hi:'여기서 책 얘기할 사람 찾고 있었어요 ㅎㅎ', tags:'독서,영화,와인'}
  ]}
];

/* 새 공간을 만들 때 채워 넣는 체험용 샘플 대기자 */
var DEMO_PEOPLE = [
  {nick:'창가자리', gender:'F', pref:'opp', age:'20대', emoji:'📷', hint:'창가 쪽, 베이지 가디건', hi:'여기 조용해서 좋네요. 같이 커피 한 잔 어때요?', tags:'카페,사진,산책'},
  {nick:'오후의책', gender:'M', pref:'any', age:'30대', emoji:'📖', hint:'안쪽 테이블, 남색 셔츠', hi:'책 읽다가 잠깐 쉬는 중이에요. 인사해요 :)', tags:'독서,재즈,러닝'},
  {nick:'커피한잔', gender:'F', pref:'same', age:'30대', emoji:'☕', hint:'입구 쪽, 흰 니트에 머리핀', hi:'오늘 처음 왔는데 분위기 좋아서 한참 있었어요.', tags:'카페투어,여행,베이킹'}
];

/* ============================ 입구 ============================ */
function doGet(e){
  var p = (e && e.parameter) ? e.parameter : {};
  var res;
  try { res = handle_(String(p.action || 'ping'), p); }
  catch (err) { res = { ok:false, error:String((err && err.message) || err) }; }
  var body = JSON.stringify(res);
  var cb = String(p.callback || p.cb || '');
  if (/^[A-Za-z_$][A-Za-z0-9_$.]{0,60}$/.test(cb)) {
    return ContentService.createTextOutput(cb + '(' + body + ')').setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(body).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e){
  var p = {};
  try { p = JSON.parse((e && e.postData && e.postData.contents) || '{}'); }
  catch (err) { p = {}; }
  var res;
  try { res = handle_(String(p.action || 'ping'), p); }
  catch (err) { res = { ok:false, error:String((err && err.message) || err) }; }
  return ContentService.createTextOutput(JSON.stringify(res)).setMimeType(ContentService.MimeType.JSON);
}

function doOptions(e){
  return ContentService.createTextOutput('');
}

function handle_(action, p){
  ensure_();
  var needLock = WRITE_ACTIONS.indexOf(action) >= 0;
  var lock = null;
  if (needLock) { lock = LockService.getScriptLock(); lock.waitLock(25000); }
  try {
    switch (action) {
      case 'ping':            return { ok:true, time:nowMs_(), version:'heremeet-7' };
      case 'listSpaces':      return { ok:true, spaces:listSpaces_() };
      case 'getSpace':        return getSpace_(p);
      case 'requestSpace':    return requestSpace_(p);
      case 'checkMyRequests': return checkMyRequests_(p);
      case 'dismissRequest':  return dismissRequest_(p);
      case 'adminSpaces':     return adminSpaces_(p);
      case 'listRequests':    return listRequests_(p);
      case 'approveRequest':  return approveRequest_(p);
      case 'rejectRequest':   return rejectRequest_(p);
      case 'deleteSpace':     return deleteSpace_(p);
      case 'adminCreateSpace':return adminCreateSpace_(p);
      case 'createSpace':     return adminCreateSpace_(p);   /* 공개 직접 개설은 막고 운영자 PIN 필수 */
      case 'registerCheckin': return registerCheckin_(p);
      case 'leaveCheckin':    return leaveCheckin_(p);
      case 'sendGreeting':    return sendGreeting_(p);
      case 'respondGreeting': return respondGreeting_(p);
      case 'sendMessage':     return sendMessage_(p);
      case 'clearThread':     return clearThread_(p);
      default:                return { ok:false, error:'unknown action: ' + action };
    }
  } finally {
    if (lock) { try { lock.releaseLock(); } catch (e) {} }
  }
}

/* ============================ 시트 기초 ============================ */
function ss_(){ return SpreadsheetApp.getActiveSpreadsheet(); }
function nowMs_(){ return new Date().getTime(); }
function uid_(prefix){ return (prefix || 'x') + nowMs_().toString(36) + Math.random().toString(36).slice(2, 6); }
function num_(v){ var n = Number(v); return isFinite(n) ? n : 0; }
function S_(v){ return (v === null || v === undefined) ? '' : String(v); }

function cell_(v){
  if (v === null || v === undefined) return '';
  if (typeof v === 'number' || typeof v === 'boolean') return v;
  var s = String(v);
  if (/^[=+\-@]/.test(s)) return "'" + s;   /* 시트가 수식으로 해석하지 않도록 */
  return s;
}

function ensure_(){
  var ss = ss_();
  var spec = [[T_SPACES, H_SPACES], [T_CHECK, H_CHECK], [T_GREET, H_GREET], [T_MSG, H_MSG], [T_REQ, H_REQ]];
  for (var i = 0; i < spec.length; i++) {
    var name = spec[i][0], head = spec[i][1];
    var sh = ss.getSheetByName(name);
    if (!sh) sh = ss.insertSheet(name);
    if (sh.getLastRow() === 0) {
      sh.getRange(1, 1, 1, head.length).setValues([head]);
      try { sh.setFrozenRows(1); } catch (e) {}
    } else {
      var added = ensureHead_(name, head);
      /* 2026-12-22: 선호(pref) 칸이 새로 생겼을 때 — 기존 샘플·대기 행에 기본 선호를 채운다 */
      if (added.indexOf('pref') >= 0) migratePref_();
    }
  }
  /* 처음 만들어질 때 생기는 빈 기본 시트 정리 */
  var junk = ['Sheet1', '시트1'];
  for (var j = 0; j < junk.length; j++) {
    var def = ss.getSheetByName(junk[j]);
    if (def && def.getLastRow() === 0 && ss.getSheets().length > 4) {
      try { ss.deleteSheet(def); } catch (e) {}
    }
  }
  seed_();
}

/* 기존 시트 머리글에 빠진 칸을 오른쪽 끝에 덧붙인다 (기존 열 순서·데이터는 그대로) */
function ensureHead_(name, head){
  var cur = head_(name);
  var missing = [];
  for (var i = 0; i < head.length; i++) { if (cur.indexOf(head[i]) < 0) missing.push(head[i]); }
  if (!missing.length) return [];
  var sh = ss_().getSheetByName(name);
  sh.getRange(1, cur.length + 1, 1, missing.length).setValues([missing]);
  return missing;
}

/* 선호 코드: opp(이성) · same(동성) · any(프리). 비어 있으면 any(예전처럼 모두에게 열림) */
function normPref_(v){ v = S_(v); return (v === 'opp' || v === 'same' || v === 'any') ? v : 'any'; }

/* 공간 성격(공간 모드): free(자유·기본) · opp(이성 전용) · same(동성 전용). 비어 있으면 free */
function normMode_(v){ v = S_(v); return (v === 'opp' || v === 'same') ? v : 'free'; }
/* 그 공간에서 실제로 적용되는 선호 — 이성·동성 전용 공간이면 모든 참여자를 그 성격으로 맞춰 본다 */
function effPref_(roomMode, storedPref){
  var m = normMode_(roomMode);
  return (m === 'opp' || m === 'same') ? m : normPref_(storedPref);
}

/* 내 선호가 상대 성별을 받아들이는가 */
function prefAccepts_(pref, targetGender, myGender){
  if (pref === 'opp')  return targetGender !== myGender;
  if (pref === 'same') return targetGender === myGender;
  return true;
}
function genderOf_(v){ return S_(v) === 'M' ? 'M' : 'F'; }

/* 첫 배포 때 pref 칸이 없던 시절의 샘플 대기자에게 어울리는 선호를 나눠 준다 */
var NICK_PREF = {
  '필름한장':'opp', '원두봉투':'any', '오후세시':'same', '모카포트':'any', '책갈피':'any',
  '샴페인한잔':'opp', '재즈바':'any', '겨울라떼':'any', '등산화':'same', '필름처럼':'same',
  '킥보드':'any', '백패커':'same', '라켓걸':'same', '주말농부':'opp', '책수다':'opp',
  '창가자리':'opp', '오후의책':'any', '커피한잔':'same'
};
function migratePref_(){
  var sh = ss_().getSheetByName(T_CHECK);
  if (!sh) return;
  var vals = sh.getDataRange().getValues();
  if (vals.length < 2) return;
  var head = vals[0].map(S_);
  var pi = head.indexOf('pref'), vi = head.indexOf('virtual'), ni = head.indexOf('nick'), ci = head.indexOf('code');
  if (pi < 0 || ni < 0) return;
  for (var r = 1; r < vals.length; r++) {
    if (!S_(vals[r][ci]) || !S_(vals[r][ni])) continue;
    if (S_(vals[r][pi]) !== '') continue;
    var isV = vi >= 0 && (S_(vals[r][vi]) === '1' || vals[r][vi] === true);
    var v = isV ? (NICK_PREF[S_(vals[r][ni])] || 'any') : 'any';
    sh.getRange(r + 1, pi + 1).setValue(v);
  }
}

function seed_(){
  if (rows_(T_SPACES).length) return;
  var t = nowMs_();
  for (var i = 0; i < SEED.length; i++) {
    var s = SEED[i];
    append_(T_SPACES, { code:s.code, name:s.name, place:s.place, em:s.em, mode:'free', created:t });
    for (var j = 0; j < s.people.length; j++) {
      var p = s.people[j];
      append_(T_CHECK, {
        id: s.code + '-v' + j, code: s.code, clientId: 'virtual',
        nick: p.nick, gender: p.gender, pref: p.pref, age: p.age, emoji: p.emoji,
        hint: p.hint, hi: p.hi, tags: p.tags,
        status: 'available', virtual: 1, createdAt: t, updatedAt: t
      });
    }
  }
}

function rows_(name){
  var sh = ss_().getSheetByName(name);
  if (!sh) return [];
  var vals = sh.getDataRange().getValues();
  if (vals.length < 2) return [];
  var head = vals[0].map(S_);
  var out = [];
  for (var i = 1; i < vals.length; i++) {
    var row = vals[i], empty = true;
    for (var c = 0; c < head.length; c++) { if (S_(row[c]) !== '') { empty = false; break; } }
    if (empty) continue;
    var o = { _row: i + 1 };
    for (var c2 = 0; c2 < head.length; c2++) o[head[c2]] = row[c2];
    out.push(o);
  }
  return out;
}

function head_(name){
  var sh = ss_().getSheetByName(name);
  var last = sh.getLastColumn();
  return last < 1 ? [] : sh.getRange(1, 1, 1, last).getValues()[0].map(S_);
}

function append_(name, obj){
  var sh = ss_().getSheetByName(name);
  var head = head_(name);
  var row = head.map(function(h){ return cell_(obj[h]); });
  sh.appendRow(row);
  return obj;
}

function save_(name, obj){
  var sh = ss_().getSheetByName(name);
  var head = head_(name);
  var row = head.map(function(h){ return cell_(obj[h]); });
  sh.getRange(obj._row, 1, 1, head.length).setValues([row]);
}

/* ============================ 공간 ============================ */
function listSpaces_(){
  var spaces = rows_(T_SPACES);
  var checks = rows_(T_CHECK);
  var count = {};
  for (var i = 0; i < checks.length; i++) {
    var c = checks[i];
    if (S_(c.status) === 'left') continue;
    var k = S_(c.code).toUpperCase();
    count[k] = (count[k] || 0) + 1;
  }
  return spaces.map(function(s){
    var code = S_(s.code).toUpperCase();
    return { code:code, name:S_(s.name), place:S_(s.place), em:S_(s.em || '📍'), mode:normMode_(s.mode), waiting: count[code] || 0 };
  }).sort(function(a, b){ return num_(a.created) - num_(b.created); });
}

function truthy_(v){ return v === true || v === 1 || v === '1' || v === 'true'; }
function isAdmin_(p){ return S_(p.pin) === ADMIN_PIN; }

/* 조건에 맞는 행을 시트에서 실제로 지운다 (아래에서 위로) */
function deleteRowsWhere_(name, fn){
  var sh = ss_().getSheetByName(name);
  if (!sh) return 0;
  var vals = sh.getDataRange().getValues();
  if (vals.length < 2) return 0;
  var head = vals[0].map(S_);
  var doomed = [];
  for (var r = 1; r < vals.length; r++) {
    var o = { _row: r + 1 };
    for (var c = 0; c < head.length; c++) o[head[c]] = vals[r][c];
    if (fn(o)) doomed.push(r + 1);
  }
  for (var i = doomed.length - 1; i >= 0; i--) sh.deleteRow(doomed[i]);
  return doomed.length;
}

function addDemoPeople_(code, t){
  for (var j = 0; j < DEMO_PEOPLE.length; j++) {
    var d = DEMO_PEOPLE[j];
    append_(T_CHECK, {
      id: code + '-d' + j, code: code, clientId: 'virtual',
      nick: d.nick, gender: d.gender, pref: d.pref, age: d.age, emoji: d.emoji,
      hint: d.hint, hi: d.hi, tags: d.tags,
      status: 'available', virtual: 1, createdAt: t, updatedAt: t
    });
  }
}

/* 쓰지 않는 4자리 숫자 코드를 하나 고른다 (공간·대기 신청에서 쓰는 코드는 피함) */
function freeCode_(){
  var used = {};
  var sp = rows_(T_SPACES), rq = rows_(T_REQ), i;
  for (i = 0; i < sp.length; i++) used[S_(sp[i].code).toUpperCase()] = 1;
  for (i = 0; i < rq.length; i++) { if (S_(rq[i].status) === 'pending' && S_(rq[i].code)) used[S_(rq[i].code).toUpperCase()] = 1; }
  for (i = 0; i < 400; i++) {
    var c = String(1000 + Math.floor(Math.random() * 9000));
    if (!used[c]) return c;
  }
  for (var n = 1000; n <= 9999; n++) { if (!used[String(n)]) return String(n); }
  return '';
}

/* ============================ 공간 개설 신청함 (일반 사용자 → 운영자 승인) ============================ */
function requestSpace_(p){
  var name = S_(p.name).trim().slice(0, 40);
  var place = S_(p.place).trim().slice(0, 60);
  var code = S_(p.code).trim().toUpperCase();
  var applicant = S_(p.applicant).trim().slice(0, 30);
  var phone = S_(p.phone).trim().slice(0, 30);
  var note = S_(p.note).trim().slice(0, 120);
  if (name.length < 2) return { ok:false, error:'name-too-short' };
  if (place.length < 2) return { ok:false, error:'place-too-short' };
  if (code && !/^[0-9A-Z]{4}$/.test(code)) return { ok:false, error:'bad-code' };
  if (code && findSpace_(code)) return { ok:false, error:'exists', code:code };

  var reqs = rows_(T_REQ);
  for (var i = 0; i < reqs.length; i++) {
    if (S_(reqs[i].status) !== 'pending') continue;
    if (S_(reqs[i].name) === name) return { ok:false, error:'dup-request' };
    if (code && S_(reqs[i].code).toUpperCase() === code) return { ok:false, error:'exists', code:code };
  }
  var mode = normMode_(p.mode);
  var t = nowMs_(), id = uid_('sr');
  append_(T_REQ, { id:id, name:name, place:place, code:code, applicant:applicant, phone:phone, note:note,
                   mode:mode, status:'pending', createdAt:t, updatedAt:t });
  return { ok:true, request:{ id:id, name:name, place:place, code:code, mode:mode } };
}

/* 신청한 기기(신청 id 를 아는 쪽)만 그 신청의 상태를 물어볼 수 있다 — 전체 신청 목록은 절대 내보내지 않음 */
function checkMyRequests_(p){
  var raw = S_(p.ids).split(',');
  var ids = [];
  for (var k = 0; k < raw.length && ids.length < 10; k++) {
    var v = raw[k].trim();
    if (/^[A-Za-z0-9_-]{4,40}$/.test(v)) ids.push(v);
  }
  if (!ids.length) return { ok:true, requests:[] };
  var rows = rows_(T_REQ), byId = {};
  for (var i = 0; i < rows.length; i++) byId[S_(rows[i].id)] = rows[i];
  var out = [];
  for (var j = 0; j < ids.length; j++) {
    var r = byId[ids[j]];
    if (!r) continue;
    out.push({ id:S_(r.id), status:S_(r.status) || 'pending', name:S_(r.name), place:S_(r.place),
               code:S_(r.code), mode:normMode_(r.mode), createdAt:num_(r.createdAt), updatedAt:num_(r.updatedAt) });
  }
  return { ok:true, requests:out };
}

/* 신청한 기기가 승인/거절 안내를 확인하고 닫을 때 — 그 신청 행을 지운다 (대기 중인 신청은 못 지움) */
function dismissRequest_(p){
  var id = S_(p.id);
  if (!id) return { ok:false, error:'no-request' };
  var rows = rows_(T_REQ), r = null;
  for (var i = 0; i < rows.length; i++) { if (S_(rows[i].id) === id) { r = rows[i]; break; } }
  if (!r) return { ok:true, removed:0 };
  if (S_(r.status) === 'pending') return { ok:false, error:'still-pending' };
  var n = deleteRowsWhere_(T_REQ, function(x){ return S_(x.id) === id; });
  return { ok:true, removed:n };
}

function pendingRequests_(){
  var reqs = rows_(T_REQ);
  var out = [];
  for (var i = 0; i < reqs.length; i++) {
    var r = reqs[i];
    if (S_(r.status) !== 'pending') continue;
    out.push({ id:S_(r.id), name:S_(r.name), place:S_(r.place), code:S_(r.code), note:S_(r.note),
               applicant:S_(r.applicant), phone:S_(r.phone), mode:normMode_(r.mode),
               status:'pending', createdAt:num_(r.createdAt) });
  }
  out.sort(function(a, b){ return b.createdAt - a.createdAt; });
  return out;
}

function listRequests_(p){
  if (!isAdmin_(p)) return { ok:false, error:'bad-pin' };
  return { ok:true, requests: pendingRequests_() };
}

function adminSpaces_(p){
  if (!isAdmin_(p)) return { ok:false, error:'bad-pin' };
  var spaces = rows_(T_SPACES), checks = rows_(T_CHECK), greets = rows_(T_GREET);
  var waiting = {}, total = {}, greet = {};
  for (var i = 0; i < checks.length; i++) {
    var c = checks[i], k = S_(c.code).toUpperCase();
    if (S_(c.status) === 'left') continue;
    total[k] = (total[k] || 0) + 1;
    if (S_(c.status) !== 'busy') waiting[k] = (waiting[k] || 0) + 1;
  }
  for (var g = 0; g < greets.length; g++) {
    var gk = S_(greets[g].code).toUpperCase();
    greet[gk] = (greet[gk] || 0) + 1;
  }
  var seedCodes = {};
  for (var s = 0; s < SEED.length; s++) seedCodes[SEED[s].code] = 1;
  var list = spaces.map(function(sp){
    var code = S_(sp.code).toUpperCase();
    return { code:code, name:S_(sp.name), place:S_(sp.place), em:S_(sp.em || '📍'), created:num_(sp.created),
             mode:normMode_(sp.mode),
             waiting: waiting[code] || 0, checkins: total[code] || 0, greetings: greet[code] || 0,
             sample: seedCodes[code] ? 1 : 0 };
  }).sort(function(a, b){ return a.created - b.created; });
  return { ok:true, spaces:list, requests:pendingRequests_() };
}

/* 바로 개설 (운영자 전용) — 일반 createSpace 도 이 함수로 들어와 PIN 을 검증한다 */
function adminCreateSpace_(p){
  if (!isAdmin_(p)) return { ok:false, error:'bad-pin' };
  var name = S_(p.name).trim().slice(0, 40);
  var place = S_(p.place).trim().slice(0, 60);
  var code = S_(p.code).trim().toUpperCase();
  var em = S_(p.em || '✨').slice(0, 4) || '✨';
  var mode = normMode_(p.mode);
  if (name.length < 2) return { ok:false, error:'name-too-short' };
  if (code && !/^[0-9A-Z]{4}$/.test(code)) return { ok:false, error:'bad-code' };
  if (code && findSpace_(code)) return { ok:false, error:'exists', code:code };
  if (!code) code = freeCode_();
  if (!code) return { ok:false, error:'no-code' };
  var t = nowMs_();
  append_(T_SPACES, { code:code, name:name, place:place || '장소 미지정', em:em, mode:mode, created:t });
  if (truthy_(p.demo)) addDemoPeople_(code, t);
  return { ok:true, space:{ code:code, name:name, place:place || '장소 미지정', em:em, mode:mode, waiting:0 } };
}

/* 개설 신청 승인 → 공간 생성(+QR은 앱에서) → 신청 행 삭제 */
function approveRequest_(p){
  if (!isAdmin_(p)) return { ok:false, error:'bad-pin' };
  var id = S_(p.id);
  var reqs = rows_(T_REQ), req = null;
  for (var i = 0; i < reqs.length; i++) {
    if (S_(reqs[i].id) === id && S_(reqs[i].status) === 'pending') { req = reqs[i]; break; }
  }
  if (!req) return { ok:false, error:'no-request' };
  var name = S_(p.name).trim().slice(0, 40) || S_(req.name).trim().slice(0, 40);
  var place = S_(p.place).trim().slice(0, 60) || S_(req.place).trim().slice(0, 60) || '장소 미지정';
  if (name.length < 2) return { ok:false, error:'name-too-short' };
  var code = S_(p.code).trim().toUpperCase() || S_(req.code).trim().toUpperCase();
  if (code) {
    if (!/^[0-9A-Z]{4}$/.test(code)) return { ok:false, error:'bad-code' };
    if (findSpace_(code)) return { ok:false, error:'exists', code:code };
  } else {
    code = freeCode_();
  }
  if (!code) return { ok:false, error:'no-code' };
  var em = S_(p.em || '✨').slice(0, 4) || '✨';
  /* 운영자가 승인하면서 공간 성격을 확인·변경할 수 있다. 안 보내면 신청에 적힌 성격을 그대로 쓴다 */
  var mode = (p.mode !== undefined && p.mode !== null && S_(p.mode) !== '') ? normMode_(p.mode) : normMode_(req.mode);
  var t = nowMs_();
  append_(T_SPACES, { code:code, name:name, place:place, em:em, mode:mode, created:t });
  if (truthy_(p.demo)) addDemoPeople_(code, t);
  /* 신청 행은 status=approved · 최종 코드로 남겨 두어, 신청한 기기가 승인 결과를 확인할 수 있게 한다 */
  req.name = name; req.place = place; req.code = code; req.mode = mode; req.status = 'approved'; req.updatedAt = t;
  save_(T_REQ, req);
  return { ok:true, space:{ code:code, name:name, place:place, em:em, mode:mode, waiting:0 }, approved:id };
}

/* 개설 신청 거절/삭제 — 신청 행을 시트에서 지운다 */
function rejectRequest_(p){
  if (!isAdmin_(p)) return { ok:false, error:'bad-pin' };
  var id = S_(p.id);
  var rows = rows_(T_REQ), r = null;
  for (var i = 0; i < rows.length; i++) { if (S_(rows[i].id) === id) { r = rows[i]; break; } }
  if (!r) return { ok:false, error:'no-request' };
  /* 거절도 status=rejected 로 남겨 두어 신청한 기기에 부드러운 안내가 뜨게 한다 (기기가 닫으면 삭제) */
  r.status = 'rejected'; r.updatedAt = nowMs_(); save_(T_REQ, r);
  return { ok:true, rejected:id };
}

/* 공간 삭제 — Spaces 행 + 그 공간의 대기·첫인사·대화·신청 행까지 정리 */
function deleteSpace_(p){
  if (!isAdmin_(p)) return { ok:false, error:'bad-pin' };
  var code = S_(p.code).trim().toUpperCase();
  if (!code) return { ok:false, error:'bad-code' };
  var sp = findSpace_(code);
  if (!sp) return { ok:false, error:'no-space' };
  var byCode = function(r){ return S_(r.code).toUpperCase() === code; };
  var rSpace = deleteRowsWhere_(T_SPACES, byCode);
  var rCheck = deleteRowsWhere_(T_CHECK, byCode);
  var rGreet = deleteRowsWhere_(T_GREET, byCode);
  var rMsg   = deleteRowsWhere_(T_MSG, byCode);
  var rReq   = deleteRowsWhere_(T_REQ, byCode);
  return { ok:true, code:code, deleted:{ spaces:rSpace, checkins:rCheck, greetings:rGreet, messages:rMsg, requests:rReq } };
}

function findSpace_(code){
  var spaces = rows_(T_SPACES);
  for (var i = 0; i < spaces.length; i++) {
    if (S_(spaces[i].code).toUpperCase() === code) return spaces[i];
  }
  return null;
}

function ckPub_(r, roomMode){
  return {
    id: S_(r.id), nick: S_(r.nick), gender: S_(r.gender) === 'M' ? 'M' : 'F',
    pref: effPref_(roomMode, r.pref),
    age: S_(r.age), emoji: S_(r.emoji || '🙂'), hint: S_(r.hint), hi: S_(r.hi),
    tags: S_(r.tags), status: S_(r.status) || 'available',
    virtual: S_(r.virtual) === '1' || r.virtual === true || r.virtual === 1
  };
}

function getSpace_(p){
  var code = S_(p.code).trim().toUpperCase();
  var cid = S_(p.clientId);
  var sp = findSpace_(code);
  if (!sp) return { ok:false, error:'no-space', code:code };
  var mode = normMode_(sp.mode);

  var checks = rows_(T_CHECK), greets = rows_(T_GREET), msgs = rows_(T_MSG);
  var live = [], byId = {}, mine = null, mineRaw = null;

  for (var i = 0; i < checks.length; i++) {
    var c = checks[i];
    if (S_(c.code).toUpperCase() !== code) continue;
    if (S_(c.status) === 'left') continue;
    var pub = ckPub_(c, mode);
    live.push(pub);
    byId[pub.id] = pub;
    if (cid && S_(c.clientId) === cid && S_(c.virtual) !== '1') { mine = pub; mineRaw = c; }
  }

  var outgoing = {}, incoming = [], history = [], msgsBy = {};

  for (var g = 0; g < greets.length; g++) {
    var gr = greets[g];
    if (S_(gr.code).toUpperCase() !== code) continue;
    var from = S_(gr.fromClient), to = S_(gr.toClient), st = S_(gr.status);
    if (from === cid && !outgoing[S_(gr.toCheckin)]) {
      outgoing[S_(gr.toCheckin)] = { greetingId:S_(gr.id), status:st, text:S_(gr.text), at:num_(gr.createdAt) };
    }
    if (to === cid) {
      var peer = byId[S_(gr.fromCheckin)] || null;
      if (st === 'pending') {
        incoming.push({ greetingId:S_(gr.id), text:S_(gr.text), at:num_(gr.createdAt), peer:peer });
      } else {
        history.push({ greetingId:S_(gr.id), status:st, text:S_(gr.text), at:num_(gr.createdAt), peer:peer });
      }
    }
  }

  for (var m = 0; m < msgs.length; m++) {
    var mm = msgs[m];
    if (S_(mm.code).toUpperCase() !== code) continue;
    var gid = S_(mm.greetingId);
    if (!msgsBy[gid]) msgsBy[gid] = [];
    msgsBy[gid].push(mm);
  }

  var threads = [];
  for (var g2 = 0; g2 < greets.length; g2++) {
    var gr2 = greets[g2];
    if (S_(gr2.code).toUpperCase() !== code) continue;
    if (S_(gr2.status) !== 'accepted') continue;
    var f2 = S_(gr2.fromClient), t2 = S_(gr2.toClient);
    if (f2 !== cid && t2 !== cid) continue;
    var otherId = (f2 === cid) ? S_(gr2.toCheckin) : S_(gr2.fromCheckin);
    var list = (msgsBy[S_(gr2.id)] || []).map(function(row){
      return {
        id: S_(row.id),
        who: S_(row.fromClient) === cid ? 'me' : 'them',
        text: S_(row.text),
        at: num_(row.createdAt)
      };
    }).sort(function(a, b){ return a.at - b.at; });
    threads.push({
      greetingId: S_(gr2.id),
      peer: byId[otherId] || null,
      openedAt: num_(gr2.updatedAt) || num_(gr2.createdAt),
      msgs: list
    });
  }

  return {
    ok: true,
    now: nowMs_(),
    space: { code:S_(sp.code), name:S_(sp.name), place:S_(sp.place), em:S_(sp.em || '📍'), mode:mode },
    checkins: live.filter(function(c2){ return c2.id !== (mine ? mine.id : ''); }),
    meId: mine ? mine.id : null,
    me: mine,
    outgoing: outgoing,
    incoming: incoming,
    history: history,
    threads: threads
  };
}

/* ============================ 대기 등록 / 취소 ============================ */
function registerCheckin_(p){
  var code = S_(p.code).trim().toUpperCase();
  var cid = S_(p.clientId);
  if (!cid) return { ok:false, error:'no-client' };
  var spc = findSpace_(code);
  if (!spc) return { ok:false, error:'no-space', code:code };
  var roomMode = normMode_(spc.mode);

  var rows = rows_(T_CHECK), mine = null;
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    if (S_(r.code).toUpperCase() === code && S_(r.clientId) === cid && S_(r.status) !== 'left') { mine = r; break; }
  }
  var t = nowMs_();
  var data = {
    nick: S_(p.nick).trim().slice(0, 20),
    gender: S_(p.gender) === 'M' ? 'M' : 'F',
    age: S_(p.age || '20대').slice(0, 10),
    emoji: S_(p.emoji || '🙋').slice(0, 4),
    hint: S_(p.hint).trim().slice(0, 60),
    hi: S_(p.hi).trim().slice(0, 80),
    tags: S_(p.tags).slice(0, 80),
    updatedAt: t
  };
  /* 선호는 보낸 경우에만 바꾼다 — 예전 화면(캐시)이 보내지 않아도 기존 선호를 덮지 않게.
     이성 전용·동성 전용 공간에서는 모든 참여자를 그 공간 성격으로 맞춘다 */
  if (roomMode !== 'free') data.pref = roomMode;
  else if (p.pref !== undefined && p.pref !== null && p.pref !== '') data.pref = normPref_(p.pref);
  if (mine) {
    for (var k in data) mine[k] = data[k];
    save_(T_CHECK, mine);
    return { ok:true, checkinId:S_(mine.id), updated:true, status:S_(mine.status), pref:effPref_(roomMode, mine.pref) };
  }
  var id = uid_('ck');
  if (!data.pref) data.pref = (roomMode !== 'free') ? roomMode : normPref_(p.pref);
  var obj = { id:id, code:code, clientId:cid, status:'available', virtual:0, createdAt:t };
  for (var k2 in data) obj[k2] = data[k2];
  append_(T_CHECK, obj);
  return { ok:true, checkinId:id, created:true, status:'available' };
}

function leaveCheckin_(p){
  var code = S_(p.code).trim().toUpperCase();
  var cid = S_(p.clientId);
  var t = nowMs_();
  var rows = rows_(T_CHECK), changed = 0;
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    if (S_(r.code).toUpperCase() === code && S_(r.clientId) === cid && S_(r.status) !== 'left') {
      r.status = 'left'; r.updatedAt = t; save_(T_CHECK, r); changed++;
    }
  }
  /* 내 카드가 내려가면 걸려 있던 신청은 조용히 닫는다 */
  var greets = rows_(T_GREET);
  for (var g = 0; g < greets.length; g++) {
    var gr = greets[g];
    if (S_(gr.code).toUpperCase() !== code) continue;
    if (S_(gr.status) !== 'pending') continue;
    if (S_(gr.fromClient) === cid || S_(gr.toClient) === cid) {
      gr.status = 'closed'; gr.updatedAt = t; save_(T_GREET, gr);
    }
  }
  return { ok:true, removed:changed };
}

/* ============================ 첫인사 ============================ */
function activeCheckin_(code, cid){
  var rows = rows_(T_CHECK);
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    if (S_(r.code).toUpperCase() === code && S_(r.clientId) === cid && S_(r.status) !== 'left') return r;
  }
  return null;
}

function sendGreeting_(p){
  var code = S_(p.code).trim().toUpperCase();
  var cid = S_(p.clientId);
  var toId = S_(p.toCheckinId);
  var text = S_(p.text).trim().slice(0, 120);
  if (!cid) return { ok:false, error:'no-client' };
  if (text.length < 2) return { ok:false, error:'text-too-short' };
  var sp = findSpace_(code);
  if (!sp) return { ok:false, error:'no-space' };
  var roomMode = normMode_(sp.mode);

  var mine = activeCheckin_(code, cid);
  if (!mine) return { ok:false, error:'need-checkin' };
  /* 이미 1:1 대화 중(대화 중)이면 새 첫인사를 보낼 수 없다 */
  if (S_(mine.status) === 'busy') return { ok:false, error:'sender-busy' };

  var target = null, rows = rows_(T_CHECK);
  for (var i = 0; i < rows.length; i++) {
    var r = rows[i];
    if (S_(r.code).toUpperCase() === code && S_(r.id) === toId && S_(r.status) !== 'left') { target = r; break; }
  }
  if (!target) return { ok:false, error:'no-target' };
  if (S_(target.clientId) === cid) return { ok:false, error:'self' };
  /* 다른 사람과 대화 중인 상대에게는 보낼 수 없다 (동시 요청 경쟁에서도 pending 이 생기지 않게) */
  if (S_(target.status) === 'busy') return { ok:false, error:'busy' };
  /* 서로의 선호가 맞을 때만 첫인사를 전할 수 있다 (이성·동성·프리) —
     공간 성격(이성 전용·동성 전용)이 정해진 공간은 참여자 모두를 그 성격으로 맞춰 본다 */
  var myG = genderOf_(mine.gender), tg = genderOf_(target.gender);
  if (!prefAccepts_(effPref_(roomMode, mine.pref), tg, myG) || !prefAccepts_(effPref_(roomMode, target.pref), myG, tg)) {
    return { ok:false, error:'pref-mismatch' };
  }

  var greets = rows_(T_GREET);
  for (var g = 0; g < greets.length; g++) {
    var gr = greets[g];
    if (S_(gr.code).toUpperCase() !== code) continue;
    /* closed(상대가 나감)만 다시 보낼 수 있고, matched_other(다른 분과 매칭으로 자동 마감)는 그대로 막는다 */
    if (S_(gr.fromClient) === cid && S_(gr.toCheckin) === toId && S_(gr.status) !== 'closed') {
      return { ok:false, error:'already', status:S_(gr.status) };
    }
  }

  var t = nowMs_();
  var id = uid_('g');
  append_(T_GREET, {
    id: id, code: code, fromClient: cid, fromCheckin: S_(mine.id),
    toClient: S_(target.clientId), toCheckin: toId,
    text: text, status: 'pending', createdAt: t, updatedAt: t
  });
  return { ok:true, greetingId:id, status:'pending' };
}

function respondGreeting_(p){
  var id = S_(p.greetingId);
  var cid = S_(p.clientId);
  var act = S_(p.decision || p.action) === 'accept' ? 'accept' : 'pass';
  var greets = rows_(T_GREET), gr = null;
  for (var i = 0; i < greets.length; i++) { if (S_(greets[i].id) === id) { gr = greets[i]; break; } }
  if (!gr) return { ok:false, error:'no-greeting' };
  if (S_(gr.toClient) !== cid) return { ok:false, error:'forbidden' };
  if (S_(gr.status) !== 'pending') return { ok:false, error:'already', status:S_(gr.status) };

  var t = nowMs_();
  gr.status = (act === 'accept') ? 'accepted' : 'passed';
  gr.updatedAt = t;
  save_(T_GREET, gr);

  var autoClosed = 0;
  if (act === 'accept') {
    var code = S_(gr.code).toUpperCase();
    var rows = rows_(T_CHECK);
    for (var j = 0; j < rows.length; j++) {
      var r = rows[j];
      if (S_(r.code).toUpperCase() !== code) continue;
      if (S_(r.status) === 'left') continue;
      if (S_(r.id) === S_(gr.fromCheckin) || S_(r.id) === S_(gr.toCheckin)) {
        r.status = 'busy'; r.updatedAt = t; save_(T_CHECK, r);
      }
    }
    /* 1:1 매칭이 성립하면 두 사람(수락한 사람·수락된 사람)을 기다리던 다른 pending 첫인사는
       모두 'matched_other'로 자동 마감한다. 보낸 사람들의 대기 카드(Checkins)는 건드리지 않는다 —
       그들은 여전히 available 이라 다른 사람에게 첫인사를 보낼 수 있다.
       ※ 'virtual'(샘플 대기자)은 여러 카드가 같은 clientId 를 쓰므로 자동 마감 대상에서 뺀다 */
    var pair = {}, a = S_(gr.fromClient), b = S_(gr.toClient);
    if (a && a !== 'virtual') pair['c:' + a] = 1;
    if (b && b !== 'virtual') pair['c:' + b] = 1;
    for (var g = 0; g < greets.length; g++) {
      var o = greets[g];
      if (S_(o.id) === id) continue;
      if (S_(o.code).toUpperCase() !== code) continue;
      if (S_(o.status) !== 'pending') continue;
      if (pair['c:' + S_(o.fromClient)] || pair['c:' + S_(o.toClient)]) {
        o.status = 'matched_other'; o.updatedAt = t; save_(T_GREET, o); autoClosed++;
      }
    }
  }
  return { ok:true, greetingId:id, status:gr.status, autoClosed:autoClosed };
}

/* ============================ 대화 ============================ */
function sendMessage_(p){
  var id = S_(p.greetingId);
  var cid = S_(p.clientId);
  var text = S_(p.text).trim().slice(0, 300);
  if (text.length < 1) return { ok:false, error:'empty' };
  if (text.length > 300) text = text.slice(0, 300);

  var greets = rows_(T_GREET), gr = null;
  for (var i = 0; i < greets.length; i++) { if (S_(greets[i].id) === id) { gr = greets[i]; break; } }
  if (!gr) return { ok:false, error:'no-greeting' };
  if (S_(gr.fromClient) !== cid && S_(gr.toClient) !== cid) return { ok:false, error:'forbidden' };
  if (S_(gr.status) !== 'accepted') return { ok:false, error:'not-open', status:S_(gr.status) };

  var t = nowMs_();
  var mid = uid_('m');
  append_(T_MSG, {
    id: mid, greetingId: id, code: S_(gr.code),
    fromClient: cid, toClient: (S_(gr.fromClient) === cid ? S_(gr.toClient) : S_(gr.fromClient)),
    text: text, createdAt: t
  });
  gr.updatedAt = t; save_(T_GREET, gr);
  return { ok:true, messageId:mid, at:t };
}

function clearThread_(p){
  var id = S_(p.greetingId);
  var cid = S_(p.clientId);
  var greets = rows_(T_GREET), gr = null;
  for (var i = 0; i < greets.length; i++) { if (S_(greets[i].id) === id) { gr = greets[i]; break; } }
  if (!gr) return { ok:false, error:'no-greeting' };
  if (S_(gr.fromClient) !== cid && S_(gr.toClient) !== cid) return { ok:false, error:'forbidden' };

  var t = nowMs_();
  /* 대화 메시지 행을 실제로 지운다 */
  var sh = ss_().getSheetByName(T_MSG);
  var vals = sh.getDataRange().getValues();
  var head = vals[0].map(S_);
  var gi = head.indexOf('greetingId');
  var doomed = [];
  for (var r = 1; r < vals.length; r++) {
    if (S_(vals[r][gi]) === id) doomed.push(r + 1);
  }
  for (var d = doomed.length - 1; d >= 0; d--) sh.deleteRow(doomed[d]);

  gr.status = 'cleared'; gr.updatedAt = t; save_(T_GREET, gr);

  var rows = rows_(T_CHECK);
  for (var j = 0; j < rows.length; j++) {
    var c = rows[j];
    if (S_(c.code).toUpperCase() !== S_(gr.code).toUpperCase()) continue;
    if (S_(c.id) === S_(gr.fromCheckin) || S_(c.id) === S_(gr.toCheckin)) {
      c.status = 'available'; c.updatedAt = t; save_(T_CHECK, c);
    }
  }
  return { ok:true, greetingId:id, status:'cleared', removedMsgs:doomed.length };
}

/* 수동 점검용 */
function testPing(){
  return handle_('ping', {});
}
