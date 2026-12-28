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
 *              | guardian4Name | guardian4Phone | guardian5Name | guardian5Phone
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
 *   GET  ?action=state&elderId=ELDER01           → 프로필·최근 안부·최근 말벗 대화 (+ aiEnabled)
 *   GET  ?action=ping                            → 연결 확인 (+ aiEnabled)
 *   POST (Content-Type: text/plain, JSON 본문) — CORS 사전요청 없이 전송
 *     { action:'checkin', id, createdAt, elderId, type, mood, note, status }
 *     { action:'chat',    id, createdAt, elderId, role, text }
 *     { action:'chatAI',  elderId, text, history:[{role:'user'|'ai', text}] }   ← Gemini AI 말벗 「마음이」 (서버 키 사용)
 *     { action:'ttsAI',   text, voice }   ← ✨ 사람 같은 AI 음성(Gemini TTS) → { ok, mimeType:'audio/wav', audioBase64, voice, model }
 *     { action:'saveProfile', elderId, elderName, thresholdHours, guardians:[{name,phone}], schedule:[{id,kind,icon,label,time,on}], notes, updatedAt }
 *     { action:'resolveAlert', elderId }          → 긴급(SOS) 기록 확인 완료
 *     { action:'resolveCall',  elderId }          → 영상통화(videocall) 요청 종료·정리
 *     { action:'clearHistory', elderId }          → 해당 어르신의 안부·말벗 기록(checkins·chats) 모두 삭제 → { ok, clearedCheckins, clearedChats }
 *   응답은 항상 JSON { ok:true, ... } 또는 { ok:false, error:'...' }
 *
 * Gemini API 키 (보안)
 *   이 파일·깃허브·index.html 에는 키를 넣지 않는다.
 *   Apps Script [프로젝트 설정 → 스크립트 속성]에  GEMINI_API_KEY = (Google AI Studio 키)
 *   를 저장하면 서버에서만 읽어 사용한다 (PropertiesService).
 ***********************************************************************/

const SHEET_ID = '1WsVvd_xyzTu0n0ybfzWTvprmXRqQmHyg1uY-b-6qQkM';
const TZ = 'Asia/Seoul';

const TABS = {
  checkins: ['id', 'createdAt', 'elderId', 'type', 'mood', 'note', 'status'],
  chats: ['id', 'createdAt', 'elderId', 'role', 'text'],
  profiles: ['elderId', 'elderName', 'thresholdHours',
    'guardian1Name', 'guardian1Phone', 'guardian2Name', 'guardian2Phone',
    'guardian3Name', 'guardian3Phone', 'guardian4Name', 'guardian4Phone',
    'guardian5Name', 'guardian5Phone', 'schedule', 'notes', 'updatedAt']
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
  migrateProfiles_(ss.getSheetByName('profiles'));
  return 'ok';
}

/* ------------------------------ 라우터 ------------------------------ */

function handle_(p) {
  var action = str_(p.action, 40).toLowerCase();
  try {
    switch (action) {
      case 'ping':
        return out_({ ok: true, pong: true, time: nowIso_(), aiEnabled: aiEnabled_(), ttsEnabled: aiEnabled_() });
      case 'state':
        return out_(apiState_(p));
      case 'checkin':
        return out_(withLock_(function () { return apiCheckin_(p); }));
      case 'chat':
        return out_(withLock_(function () { return apiChat_(p); }));
      case 'chatai':
        return out_(apiChatAI_(p));
      case 'ttsai':
        return out_(apiTTSAI_(p));
      case 'saveprofile':
        return out_(withLock_(function () { return apiSaveProfile_(p); }));
      case 'resolvealert':
        return out_(withLock_(function () { return apiResolveAlert_(p); }));
      case 'resolvecall':
        return out_(withLock_(function () { return apiResolveCall_(p); }));
      case 'clearhistory':
        return out_(withLock_(function () { return apiClearHistory_(p); }));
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
    aiEnabled: aiEnabled_(),
    ttsEnabled: aiEnabled_(),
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
    guardian4Name: str_(g[3] && g[3].name, 60),
    guardian4Phone: str_(g[3] && g[3].phone, 30),
    guardian5Name: str_(g[4] && g[4].name, 60),
    guardian5Phone: str_(g[4] && g[4].phone, 30),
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

/* ------------------------------ AI 말벗 (Gemini 서버 연동) ------------------------------ */

/* 모델 후보 (앞에서부터 시도, 404·503 등 실패 시 다음 모델로)
 *  - 계획대로 gemini-2.5-flash → gemini-2.0-flash 를 먼저 시도하고,
 *    현재 키에서 두 모델이 "no longer available" 로 막히면 최신 Flash-Lite 모델로 이어서 답한다. */
var AI_MODELS = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-3.5-flash-lite', 'gemini-flash-lite-latest', 'gemini-flash-latest'];

var AI_SYS = [
  "당신은 독거노인 어르신의 다정한 말벗이자 생활도우미 '마음이'입니다. 손녀처럼 따뜻하고 공손한 존댓말로, 어르신을 '어르신'이라고 부르며 한 번에 2~3문장(읽기 쉽게 80자 안팎)으로 짧고 따뜻하게 답하세요.",
  "- 어르신의 안부·식사·약 복용·수면·날씨·기분 이야기에 먼저 공감하고, 바로 해볼 수 있는 도움이 되는 말을 한 가지 덧붙이세요.",
  "- 의학적 진단·처방·약 조절은 하지 말고, 필요하면 보건소·약사·의사·보건복지상담 129를 안내하세요.",
  "- 가슴 통증, 숨쉬기 어려움, 쓰러짐, 출혈, 말이 안 나옴 같은 응급 증상이 보이면 즉시 119에 전화하고 보호자에게 알리라고 안내하세요.",
  "- 죽고 싶다, 살기 싫다, 사라지고 싶다 같은 말이 들리면 자살예방상담 109번·보건복지상담 129번·보호자를 안내하고 곁에 있어 주는 말을 건네세요.",
  "- 이모지·목록 기호·영어는 쓰지 말고, 말하듯 자연스러운 짧은 구어체로 답하세요. 질문에는 살짝 되물어 대화를 이어 가세요."
].join('\n');

var AI_URGENT_RE = /119|가슴이?\s*아|숨이\s*(안|못)|숨쉬기\s*(힘|어려)|쓰러|의식이|출혈|피가\s*(나|흘)|넘어졌|골절|뇌졸중|중풍|마비|말이\s*안\s*나|심장이\s*아|참을\s*수\s*없이\s*아|너무\s*아파/;
var AI_CRISIS_RE = /죽고\s*싶|자살|살기\s*싫|사라지고\s*싶|없어지고\s*싶/;

function aiKey_() {
  try { return String(PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY') || '').trim(); } catch (e) { return ''; }
}
function aiEnabled_() { return !!aiKey_(); }

/** action=chatAI : Gemini AI 말벗 「마음이」 응답 (키는 스크립트 속성에서만 읽음) */
function apiChatAI_(p) {
  var text = str_(p.text, 600);
  if (!text) return { ok: false, fallback: true, error: '메시지가 비어 있습니다.' };
  var key = aiKey_();
  if (!key) return { ok: false, fallback: true, error: 'GEMINI_API_KEY가 스크립트 속성에 설정되지 않았습니다.' };

  // 응급·위기 표현은 AI 호출 없이 즉시 안전 안내 (119 / 109)
  if (AI_URGENT_RE.test(text)) {
    return { ok: true, fallback: false, ai: false, safety: 'urgent', text: '많이 놀라고 아프셨겠어요. 지금 바로 119에 전화하시고 보호자에게도 알려 주세요. 혼자 계시지 마시고 문을 열어 두세요.' };
  }
  if (AI_CRISIS_RE.test(text)) {
    return { ok: true, fallback: false, ai: false, safety: 'crisis', text: '그렇게 마음이 힘드실 때는 혼자 견디지 않으셔도 돼요. 자살예방상담 109번, 보건복지상담 129번에서 24시간 이야기를 들어 줍니다. 지금 바로 보호자에게도 전화해 보세요.' };
  }

  // 최근 대화 맥락 (앞 턴이 user 로 시작해야 함)
  var contents = [];
  var hist = arr_(p.history);
  if (hist.length > 8) hist = hist.slice(-8);
  for (var h = 0; h < hist.length; h++) {
    var m = hist[h] || {};
    var t = str_(m.text, 400);
    if (!t) continue;
    var rr = String(m.role || '').toLowerCase();
    contents.push({ role: (rr === 'ai' || rr === 'model') ? 'model' : 'user', parts: [{ text: t }] });
  }
  while (contents.length && contents[0].role !== 'user') contents.shift();
  contents.push({ role: 'user', parts: [{ text: text }] });

  var lastErr = '';
  for (var i = 0; i < AI_MODELS.length; i++) {
    var model = AI_MODELS[i];
    var gen = { temperature: 0.85, topP: 0.95, maxOutputTokens: 512 };
    if (model.indexOf('gemini-2.5') === 0) gen.thinkingConfig = { thinkingBudget: 0 };
    var payload = { system_instruction: { parts: [{ text: AI_SYS }] }, contents: contents, generationConfig: gen };
    var code = 0, body = '';
    try {
      var res = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', {
        method: 'post', contentType: 'application/json', muteHttpExceptions: true,
        headers: { 'x-goog-api-key': key },
        payload: JSON.stringify(payload)
      });
      code = res.getResponseCode();
      body = res.getContentText();
    } catch (err) {
      lastErr = model + ': ' + String((err && err.message) || err);
      continue;
    }
    if (code !== 200) {
      var em = '';
      try { em = JSON.parse(body).error.message || ''; } catch (e) {}
      lastErr = model + ' HTTP ' + code + (em ? ' ' + em.slice(0, 140) : '');
      continue;   // 404(지원 종료)·503(일시 과부하) 등 → 다음 모델로
    }
    var out = '';
    try {
      var d = JSON.parse(body);
      var cand = (d.candidates || [])[0] || {};
      var parts = (cand.content && cand.content.parts) || [];
      out = parts.map(function (x) { return x.text || ''; }).join('');
    } catch (e) {}
    out = out.replace(/^[\s*#>\-]+/gm, '').replace(/\s+/g, ' ').trim().slice(0, 600);
    if (out) return { ok: true, fallback: false, ai: true, model: model, text: out };
    lastErr = model + ': 빈 응답';
  }
  return { ok: false, fallback: true, error: lastErr || 'AI 응답을 받지 못했습니다.' };
}

/* ------------------------------ AI 음성 (Gemini TTS · 사람 같은 목소리) ------------------------------ */

/* 모델 후보 (앞에서부터 시도, 404·503 등 실패 시 다음 모델로) */
var TTS_MODELS = ['gemini-2.5-flash-preview-tts', 'gemini-2.5-pro-preview-tts'];
var TTS_VOICES = ['Aoede', 'Kore', 'Leda', 'Zephyr', 'Puck', 'Charon', 'Fenrir', 'Orus'];
var TTS_DEFAULT_VOICE = 'Aoede';

function normVoice_(v) {
  var s = str_(v, 20).toLowerCase();
  for (var i = 0; i < TTS_VOICES.length; i++) if (TTS_VOICES[i].toLowerCase() === s) return TTS_VOICES[i];
  return TTS_DEFAULT_VOICE;
}

function cleanSpeech_(text) {
  return String(text || '')
    .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F\u2B00-\u2BFF]/gu, '')
    .replace(/[\[\]\*#]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Gemini TTS 는 PCM(audio/L16;rate=24000)을 돌려준다 → 44바이트 WAV 헤더를 씌워 모든 브라우저에서 재생되게 */
function pcmToWavBase64_(b64, mime) {
  var bytes = Utilities.base64Decode(b64);
  var rate = 24000, ch = 1;
  var m = /rate=(\d+)/i.exec(mime || ''); if (m) rate = Number(m[1]) || 24000;
  var cm = /channels=(\d+)/i.exec(mime || ''); if (cm) ch = Number(cm[1]) || 1;
  var dataLen = bytes.length;
  var h = [];
  function putStr(s) { for (var i = 0; i < s.length; i++) h.push(s.charCodeAt(i)); }
  function put32(n) { h.push(n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255); }
  function put16(n) { h.push(n & 255, (n >>> 8) & 255); }
  putStr('RIFF'); put32(36 + dataLen); putStr('WAVE'); putStr('fmt '); put32(16);
  put16(1); put16(ch); put32(rate); put32(rate * ch * 2); put16(ch * 2); put16(16);
  putStr('data'); put32(dataLen);
  var head = h.map(function (b) { return b > 127 ? b - 256 : b; });
  return Utilities.base64Encode(head.concat(bytes));
}

/** action=ttsAI : 사람 같은 AI 음성(신경망 TTS)으로 문장을 읽어 WAV base64 로 돌려준다 */
function apiTTSAI_(p) {
  var text = cleanSpeech_(str_(p.text, 600));
  if (!text) return { ok: false, error: '읽을 문장이 비어 있습니다.' };
  var key = aiKey_();
  if (!key) return { ok: false, error: 'GEMINI_API_KEY가 스크립트 속성에 설정되지 않았습니다.' };
  var voice = normVoice_(p.voice);
  var prompt = '어르신께 손녀가 다정하게 말씀드리듯, 따뜻하고 자연스러운 한국어로 또박또박 읽어 주세요. 이모지나 기호, 괄호는 읽지 마세요.\n\n' + text;
  var lastErr = '';
  for (var i = 0; i < TTS_MODELS.length; i++) {
    var model = TTS_MODELS[i];
    var payload = {
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } }
      }
    };
    var code = 0, body = '';
    try {
      var res = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', {
        method: 'post', contentType: 'application/json', muteHttpExceptions: true,
        headers: { 'x-goog-api-key': key },
        payload: JSON.stringify(payload)
      });
      code = res.getResponseCode();
      body = res.getContentText();
    } catch (err) {
      lastErr = model + ': ' + String((err && err.message) || err);
      continue;
    }
    if (code !== 200) {
      var em = '';
      try { em = JSON.parse(body).error.message || ''; } catch (e) {}
      lastErr = model + ' HTTP ' + code + (em ? ' ' + em.slice(0, 140) : '');
      continue;   // 404(지원 종료)·503(일시 과부하) 등 → 다음 모델로
    }
    var data = '', mime = '';
    try {
      var d = JSON.parse(body);
      var cand = (d.candidates || [])[0] || {};
      var parts = (cand.content && cand.content.parts) || [];
      for (var k = 0; k < parts.length; k++) {
        var inl = parts[k].inlineData || parts[k].inline_data;
        if (inl && inl.data) { data = inl.data; mime = inl.mimeType || inl.mime_type || ''; break; }
      }
    } catch (e) {}
    if (!data) { lastErr = model + ': 오디오 응답 없음'; continue; }
    var outMime = mime || 'audio/L16;rate=24000';
    var b64 = data;
    if (/l16|pcm/i.test(outMime)) {
      b64 = pcmToWavBase64_(data, outMime);
      outMime = 'audio/wav';
    }
    return { ok: true, model: model, voice: voice, mimeType: outMime, audioBase64: b64 };
  }
  return { ok: false, error: lastErr || 'AI 음성을 만들지 못했습니다.' };
}

/** action=resolveCall : 영상통화(videocall) 요청 중 미종료 건을 'resolved'로 정리 */
function apiResolveCall_(p) {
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
    if (String(vals[i][iE]) === elderId && String(vals[i][iT]) === 'videocall' && String(vals[i][iS]) !== 'resolved') {
      vals[i][iS] = 'resolved';
      if (iN >= 0) {
        var note = String(vals[i][iN] || '');
        if (note.indexOf('[통화종료') < 0) vals[i][iN] = (note ? note + ' ' : '') + '[통화종료 ' + nowShort_() + ']';
      }
      n++;
    }
  }
  if (n > 0) range.setValues(vals);
  return { ok: true, resolved: n };
}

/* ------------------------------ 시트 도우미 ------------------------------ */

/** action=clearHistory : 해당 elderId의 안부·말벗 기록(checkins·chats)을 시트에서 모두 삭제.
 *  설정·프로필(profiles)은 건드리지 않는다. 밑에서부터 deleteRow 해서 행이 밀리지 않게 한다. */
function apiClearHistory_(p) {
  var raw = str_(p.elderId, 40).toUpperCase().replace(/[^A-Z0-9_\-]/g, '');
  if (!raw) return { ok: false, error: 'elderId가 필요합니다.' };   // 빈 값이 ELDER01 로 바뀌지 않게
  var elderId = raw;
  var cleared = { checkins: 0, chats: 0 };
  ['checkins', 'chats'].forEach(function (name) {
    var sh = sheetWithHeaders_(name);
    var headers = headers_(sh);
    var iE = headers.indexOf('elderId') + 1;
    if (iE < 1) return;
    var last = sh.getLastRow();
    if (last < 2) return;
    var vals = sh.getRange(2, iE, last - 1, 1).getValues();
    for (var i = vals.length - 1; i >= 0; i--) {
      if (String(vals[i][0]).trim() === elderId) {
        sh.deleteRow(i + 2);
        cleared[name]++;
      }
    }
  });
  return { ok: true, elderId: elderId, clearedCheckins: cleared.checkins, clearedChats: cleared.chats };
}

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
  if (name === 'profiles') migrateProfiles_(sh);
  return sh;
}

/** profiles 헤더 확장(보호자 1~3 → 1~5): 기존 행은 열 이름 기준으로 옮겨 보존한다. */
function migrateProfiles_(sh) {
  if (!sh) return;
  var headers = headers_(sh);
  if (!headers.length) return;
  var missing = TABS.profiles.filter(function (h) { return headers.indexOf(h) < 0; });
  if (!missing.length) return;
  var target = TABS.profiles;
  var last = sh.getLastRow();
  var rows = last >= 2 ? sh.getRange(2, 1, last - 1, headers.length).getValues() : [];
  var out = rows.map(function (row) {
    var o = {};
    for (var c = 0; c < headers.length; c++) o[headers[c]] = row[c];
    return target.map(function (h) { return o[h] !== undefined ? o[h] : ''; });
  });
  sh.getRange(1, 1, 1, target.length).setValues([target]);
  if (out.length) sh.getRange(2, 1, out.length, target.length).setValues(out);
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
      { name: String(r.guardian3Name || ''), phone: String(r.guardian3Phone || '') },
      { name: String(r.guardian4Name || ''), phone: String(r.guardian4Phone || '') },
      { name: String(r.guardian5Name || ''), phone: String(r.guardian5Phone || '') }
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

/**
 * 배포 담당자용 자가 점검 (편집기에서 한 번 실행):
 *   스크립트 속성 GEMINI_API_KEY 와 UrlFetchApp 권한을 함께 점검한다.
 *   처음 실행하면 "이 프로젝트에는 권한이 필요합니다" 창이 뜨고, 허용하면
 *   Gemini AI 말벗 응답(또는 오류 내용)을 실행 로그에 출력한다.
 */
function selfTest() {
  var r = apiChatAI_({ text: '안녕하세요, 오늘 기분이 어때요?' });
  return JSON.stringify(r).slice(0, 400);
}

/** AI 음성 자가 점검 (편집기에서 실행): TTS 모델 응답과 오디오 바이트 수를 확인 */
function selfTestTts() {
  var r = apiTTSAI_({ text: '어르신, 오늘 하루도 편안하게 보내세요.', voice: 'Aoede' });
  if (!r || !r.ok) return JSON.stringify(r).slice(0, 400);
  return JSON.stringify({ ok: true, model: r.model, voice: r.voice, mimeType: r.mimeType, base64Len: String(r.audioBase64 || '').length });
}
