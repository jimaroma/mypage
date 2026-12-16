/**
 * 사진 일정 추출 · EventSnap · Gemini 중계 서버 (Google Apps Script)
 * ---------------------------------------------------------------
 * 1) Apps Script 새 프로젝트를 만들고 이 파일 내용을 Code.gs 에 붙여 넣습니다.
 * 2) 프로젝트 설정 → 스크립트 속성 →  GEMINI_API_KEY  를 추가합니다.
 *    (키는 앱 화면이나 코드에 절대 적지 않습니다)
 * 3) 배포 → 새 배포 → 유형 '웹 앱'
 *    - 실행 계정: 나
 *    - 액세스 권한: 모든 사용자
 * 4) 배포 후 나온  .../exec  주소를 index.html 의 DEFAULT_GAS_URL 에 넣습니다.
 *    (index.html 하단 '⚙️ AI 연결 설정'에 붙여 넣어도 됩니다. ?gas=주소 도 가능)
 *
 * 응답 형식
 *   GET  : { ok, aiEnabled, service, model }
 *   POST : { ok, events:[{ title, startDate, endDate, startTime, endTime, allDay, location, description }], count }
 *          { ok:false, reason:'no_key' | 'empty_image' | 'bad_image' | 'api_error', error }
 */

const SERVICE = 'event-snap';
const MODEL = 'gemini-3.5-flash-lite';   // 사진을 읽는 멀티모달 lite 모델
const MAX_EVENTS = 20;
const MAX_IMAGE_CHARS = 6000000;         // base64 문자열 기준 (약 4.5MB 이미지)

function getApiKey() {
  return PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY') || '';
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/* ---------------- GET : 연결 확인 ---------------- */
function doGet(e) {
  return jsonOut({
    ok: true,
    aiEnabled: Boolean(getApiKey()),
    service: SERVICE,
    model: MODEL
  });
}

/* ---------------- POST : 사진 / 글에서 일정 추출 ---------------- */
function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (body.action === 'extract') return jsonOut(handleExtract(body));
    if (body.action === 'extractText') return jsonOut(handleExtractText(body));
    return jsonOut({ ok: false, reason: 'unknown_action' });
  } catch (err) {
    return jsonOut({ ok: false, reason: 'server_error', error: String(err) });
  }
}

function handleExtract(body) {
  const key = getApiKey();
  if (!key) return { ok: false, reason: 'no_key' };

  const data = String(body.data || '');
  const mimeType = String(body.mimeType || 'image/jpeg');
  if (!data) return { ok: false, reason: 'empty_image' };
  if (data.length > MAX_IMAGE_CHARS) return { ok: false, reason: 'bad_image', error: 'image_too_large' };
  const mimeTypeSafe = /^image\/(jpeg|jpg|png|webp|heic|heif)$/i.test(mimeType) ? mimeType : 'image/jpeg';

  return callGemini(key, [
    { text: buildPrompt() },
    { inlineData: { mimeType: mimeTypeSafe, data: data } }
  ]);
}

function handleExtractText(body) {
  const key = getApiKey();
  if (!key) return { ok: false, reason: 'no_key' };

  const text = String(body.text || '').slice(0, 6000).trim();
  if (!text) return { ok: false, reason: 'empty_image', error: 'empty_text' };

  return callGemini(key, [
    { text: buildPrompt() + '\n\n[붙여넣은 공지 글]\n' + text }
  ]);
}

function callGemini(key, parts) {
  let res;
  try {
    res = UrlFetchApp.fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/' + MODEL + ':generateContent?key=' + key,
      {
        method: 'post',
        contentType: 'application/json',
        muteHttpExceptions: true,
        payload: JSON.stringify({
          contents: [{ role: 'user', parts: parts }],
          generationConfig: {
            temperature: 0.15,
            topP: 0.9,
            maxOutputTokens: 2048,
            responseMimeType: 'application/json',
            responseSchema: {
              type: 'OBJECT',
              properties: {
                events: {
                  type: 'ARRAY',
                  items: {
                    type: 'OBJECT',
                    properties: {
                      title: { type: 'STRING' },
                      startDate: { type: 'STRING' },
                      endDate: { type: 'STRING', nullable: true },
                      startTime: { type: 'STRING', nullable: true },
                      endTime: { type: 'STRING', nullable: true },
                      allDay: { type: 'BOOLEAN' },
                      location: { type: 'STRING', nullable: true },
                      description: { type: 'STRING', nullable: true }
                    },
                    required: ['title', 'startDate', 'allDay']
                  }
                }
              },
              required: ['events']
            }
          }
        })
      }
    );
  } catch (err) {
    return { ok: false, reason: 'fetch_failed', error: String(err) };
  }

  const raw = res.getContentText();
  let data;
  try { data = JSON.parse(raw); } catch (err) { return { ok: false, reason: 'bad_response' }; }
  if (data.error) return { ok: false, reason: 'api_error', error: data.error.message || 'api_error' };

  let text = '';
  try {
    text = (data.candidates[0].content.parts || []).map(function (p) { return p.text || ''; }).join('');
  } catch (err) { text = ''; }
  if (!text) return { ok: false, reason: 'empty_answer' };

  const parsed = parseModelJson(text);
  if (!parsed || !Array.isArray(parsed.events)) return { ok: false, reason: 'bad_json' };

  const events = normalizeEvents(parsed.events);
  return { ok: true, events: events, count: events.length };
}

/* ---------------- 정리 ---------------- */
function pad2(n) { return (n < 10 ? '0' : '') + n; }

function parseModelJson(text) {
  let t = String(text).trim();
  t = t.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
  const a = t.indexOf('{'), b = t.lastIndexOf('}');
  if (a === -1 || b === -1) return null;
  try { return JSON.parse(t.slice(a, b + 1)); } catch (err) { return null; }
}

function cleanDate(v) {
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(v || '').trim());
  if (!m) return '';
  const y = +m[1], mo = +m[2], d = +m[3];
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return '';
  const t = new Date(Date.UTC(y, mo - 1, d));
  if (t.getUTCMonth() + 1 !== mo || t.getUTCDate() !== d) return '';
  return y + '-' + pad2(mo) + '-' + pad2(d);
}

function cleanTime(v) {
  const m = /^(\d{1,2}):(\d{2})/.exec(String(v || '').trim());
  if (!m) return '';
  const h = +m[1], mi = +m[2];
  if (h > 23 || mi > 59) return '';
  return pad2(h) + ':' + pad2(mi);
}

function normalizeEvents(list) {
  const out = [];
  list.slice(0, MAX_EVENTS).forEach(function (raw) {
    if (!raw) return;
    const startDate = cleanDate(raw.startDate);
    if (!startDate) return;                       // 날짜를 못 읽은 항목은 버린다 (지어내지 않음)
    const startTime = cleanTime(raw.startTime);
    const endTime = cleanTime(raw.endTime);
    const allDay = (raw.allDay === true) || !startTime;
    let endDate = cleanDate(raw.endDate);
    if (endDate && endDate < startDate) endDate = '';
    out.push({
      title: String(raw.title || '일정').slice(0, 80),
      startDate: startDate,
      endDate: endDate,
      startTime: allDay ? '' : startTime,
      endTime: allDay ? '' : (endTime || ''),
      allDay: allDay,
      location: String(raw.location || '').slice(0, 120),
      description: String(raw.description || '').slice(0, 600)
    });
  });
  return out;
}

/* ---------------- 프롬프트 ---------------- */
function buildPrompt() {
  const now = new Date();
  const today = Utilities.formatDate(now, 'Asia/Seoul', 'yyyy-MM-dd');
  const weekday = ['일', '월', '화', '수', '목', '금', '토'][Number(Utilities.formatDate(now, 'Asia/Seoul', 'u')) % 7];

  return '너는 안내문·가정통신문·포스터·카톡 공지를 보고 "일정"만 정확히 뽑아내는 도우미다.\n' +
    '[오늘] ' + today + ' (' + weekday + '), 시간대는 한국(Asia/Seoul).\n\n' +
    '[규칙]\n' +
    '1. 사진이나 글에 있는 일정을 빠짐없이, 중복 없이 모두 뽑아라. (한 개에서 최대 ' + MAX_EVENTS + '개)\n' +
    '2. 날짜는 반드시 YYYY-MM-DD 형식. 연도가 없으면 오늘을 기준으로 가장 가까운 미래 연도를 쓴다.\n' +
    '3. 기간 일정(예: 12.21.~12.24.)은 startDate와 endDate에 나눠 적고, endDate는 마지막 날 그대로 적는다.\n' +
    '4. 시간이 적혀 있지 않으면 allDay=true 로 하고 startTime·endTime은 빈 문자열로 둔다.\n' +
    '5. 시간은 24시간제 HH:MM. "오후 2시"→14:00, "오전 9시 30분"→09:30, "오후 4시 30분"→16:30.\n' +
    '6. 끝 시간이 없으면 시작 시간 +1시간으로 채운다.\n' +
    '7. 제목은 안내문에 적힌 말을 살려 25자 이내로. (예: "학부모 상담 주간", "진로·진학 설명회")\n' +
    '8. 장소가 있으면 location, 없으면 빈 문자열.\n' +
    '9. description에는 대상·준비물·신청 기한처럼 챙길 내용을 2줄 이내로. 원문에 없는 내용은 절대 만들지 않는다.\n' +
    '10. 날짜를 지어내지 않는다. 사진에서 날짜를 읽을 수 없으면 그 항목은 넣지 않는다. 일정이 전혀 없으면 events는 빈 배열.\n' +
    '11. 시험 범위·준비물 목록처럼 날짜가 없는 내용은 일정으로 만들지 않는다.\n\n' +
    '[출력] 아래 JSON만. 설명·코드블록 없이.\n' +
    '{"events":[{"title":"","startDate":"YYYY-MM-DD","endDate":"","startTime":"","endTime":"","allDay":false,"location":"","description":""}]}';
}
