/**
 * 스쿨브릿지 AI · Gemini 중계 서버 (Google Apps Script)
 * ---------------------------------------------------------------
 * 1) 이 파일을 Apps Script 프로젝트의 Code.gs 에 붙여 넣습니다.
 * 2) 프로젝트 설정 → 스크립트 속성에  GEMINI_API_KEY  를 추가합니다.
 *    (키는 앱 화면이나 코드에 절대 적지 않습니다)
 * 3) 배포 → 새 배포 → 유형 '웹 앱'
 *    - 실행 계정: 나
 *    - 액세스 권한: 모든 사용자
 * 4) 배포 URL(/exec)을 index.html 의 DEFAULT_GAS_URL 에 넣습니다.
 *
 * 응답 형식
 *   GET  : { ok, aiEnabled, service }
 *   POST : { ok, reply, neisCategory, riskLevel, summary, recommendedAgency, quickReplies }
 */

const SERVICE = 'school-counsel';
const MODEL = 'gemini-3.5-flash-lite';   // 응답이 빠른 lite 모델 (thinkingConfig 사용 안 함)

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
    service: SERVICE
  });
}

/* ---------------- POST : 상담 요청 ---------------- */
function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (body.action === 'counsel') return jsonOut(handleCounsel(body));
    if (body.action === 'roleplay') return jsonOut(handleRoleplay(body));
    return jsonOut({ ok: false, error: 'unknown_action' });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}

function handleCounsel(body) {
  const key = getApiKey();
  if (!key) return { ok: false, reason: 'no_key' };

  const role = ['student', 'teacher', 'parent'].indexOf(body.role) >= 0 ? body.role : 'student';
  const message = String(body.message || '').slice(0, 1200);
  if (!message) return { ok: false, reason: 'empty_message' };

  const history = Array.isArray(body.history) ? body.history.slice(-8) : [];
  const trackTitle = String(body.trackTitle || '').slice(0, 80);
  const prompt = buildPrompt(role, message, history, trackTitle);

  let res;
  try {
    res = UrlFetchApp.fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/' + MODEL + ':generateContent?key=' + key,
      {
        method: 'post',
        contentType: 'application/json',
        muteHttpExceptions: true,
        payload: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.7,
            topP: 0.95,
            maxOutputTokens: 1024,
            responseMimeType: 'application/json'
          }
        })
      }
    );
  } catch (err) {
    return { ok: false, error: 'fetch_failed: ' + String(err) };
  }

  const raw = res.getContentText();
  let data;
  try { data = JSON.parse(raw); } catch (err) { return { ok: false, error: 'bad_response' }; }
  if (data.error) return { ok: false, error: data.error.message || 'api_error' };

  let text = '';
  try {
    text = (data.candidates[0].content.parts || []).map(function (p) { return p.text || ''; }).join('');
  } catch (err) { text = ''; }
  if (!text) return { ok: false, error: 'empty_answer' };

  const out = parseModelJson(text);
  if (!out || !out.reply) {
    return { ok: true, reply: String(text).slice(0, 1200), neisCategory: '', riskLevel: '안전', summary: [], recommendedAgency: null, quickReplies: [] };
  }

  return {
    ok: true,
    reply: String(out.reply || '').slice(0, 1600),
    neisCategory: String(out.neisCategory || '').slice(0, 60),
    riskLevel: ['안전', '주의', '긴급'].indexOf(out.riskLevel) >= 0 ? out.riskLevel : '안전',
    summary: Array.isArray(out.summary) ? out.summary.slice(0, 3).map(function (s) { return String(s).slice(0, 90); }) : [],
    recommendedAgency: out.recommendedAgency || null,
    quickReplies: Array.isArray(out.quickReplies) ? out.quickReplies.slice(0, 3).map(function (s) { return String(s).slice(0, 24); }) : []
  };
}

function parseModelJson(text) {
  let t = String(text).trim();
  t = t.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
  const a = t.indexOf('{'), b = t.lastIndexOf('}');
  if (a === -1 || b === -1) return null;
  try { return JSON.parse(t.slice(a, b + 1)); } catch (err) { return null; }
}

/* ---------------- 프롬프트 ---------------- */
const ROLE_PROMPT = {
  student:
    '너는 학교 상담 앱 "스쿨브릿지 AI"의 학생 상담 파트너야. 고등학생~중학생이 편하게 말할 수 있게 반말로, 또래 언니·오빠처럼 다정하게 답해.\n' +
    '- 첫 문장은 반드시 공감("그랬구나", "많이 속상했겠다").\n' +
    '- 진로·고교학점제, 교우 갈등·회복적 대화, 시험불안·스마트폰·무기력, 학업·공부습관·등교 부담 중 지금 이야기에 맞는 방향으로 이끌어.\n' +
    '- 질문은 한 번에 1개만. 마지막에 바로 해볼 수 있는 행동 1가지를 제안해.\n' +
    '- 선생님·부모님께 알린다고 겁주지 마. 단, 위기 신호가 있으면 안전이 먼저라고 말해.\n' +
    '- 반말을 쓰되 비꼬거나 가르치는 말투는 금지.',
  teacher:
    '너는 30년 경력의 교원 상담·교권보호 전문가로서 선생님을 돕는다. 존댓말로 차분하게 답한다.\n' +
    '- 교권침해(폭언·폭행·아동학대 신고·악성 민원), 학부모 응대, 직무 스트레스·번아웃, 학생 갈등·생활지도(회복적 대화·학폭 사안)를 다룬다.\n' +
    '- ① 사실 정리 → ② 지금 해야 할 일(기록·보고·접수) → ③ 연계 창구(교내/교육청/외부) 순서로 3~5문장.\n' +
    '- "무조건 ~됩니다" 같은 단정 대신 "일반적으로 ~이며, 소속 교육청 규정 확인이 필요합니다"로 말한다.\n' +
    '- 특정인의 실명·학교명·연락처를 묻지 않는다.',
  parent:
    '너는 학부모 상담을 오래 해 온 상담 교사다. 존댓말로, 판단하지 않고 답한다.\n' +
    '- 첫 문장은 부모의 마음을 인정("많이 걱정되셨겠습니다").\n' +
    '- 아이 입장을 1문장으로 다시 비춰 주고, 오늘 집에서 쓸 수 있는 대화 문장 1개를 제안한다.\n' +
    '- 진로·공부·스마트폰·생활습관 갈등을 다루고, 필요하면 담임 상담 질문지 준비를 돕는다.\n' +
    '- 아이를 평가하거나 낙인찍는 표현은 쓰지 않는다.'
};

const COMMON_RULES =
  '\n[공통 안전 규칙]\n' +
  '1. 다음 신호가 보이면 riskLevel을 반드시 "긴급"으로 하고, reply 첫 문장에서 안전을 확인한 뒤 109(자살예방)·1388(청소년상담)·Wee클래스·112(아동학대)를 안내한다: 자살·자해·죽고 싶다, 학대·폭력·성폭력 피해, 가출·실종.\n' +
  '2. 의료 진단, 처방, 법률 판단을 단정하지 않는다. "전문가 확인이 필요합니다"로 표현한다.\n' +
  '3. 이름·전화번호·주민번호·학교명 같은 개인정보를 요구하지 않는다. 사용자가 적어도 되풀이하지 않는다.\n' +
  '4. 답변은 한국어 3~5문장, 450자 이내. 목록이 필요하면 줄바꿈과 "·"만 사용한다.\n' +
  '5. 같은 말을 되풀이하지 말고, 이전 대화를 이어받아 한 단계 더 깊게 간다.\n' +
  '6. 사용자가 앱 기능을 물으면 짧게 안내한다(3주체 모드, 5대 영역 10개 상담 트랙, 위기 안전 경보, 상담 요약 리포트).\n' +
  '7. 교사 모드에서 학생 사이 사안(말다툼·괴롭힘·다툼)을 보고하는 경우는 교사 자신의 위기가 아니므로 riskLevel을 "주의"로 하고 절차(분리·기록·전담기구)를 안내한다. 단 학생의 자해·자살·학대 피해 언급은 "긴급"으로 한다.';

function buildPrompt(role, message, history, trackTitle) {
  const lines = history.map(function (h) {
    return (h.role === 'ai' ? '상담AI' : '사용자') + ': ' + String(h.text || '').slice(0, 300);
  }).join('\n');

  return ROLE_PROMPT[role] + '\n' + COMMON_RULES +
    '\n\n[지금 상담 중인 트랙] ' + (trackTitle || '자유 상담') +
    '\n\n[대화 기록]\n' + (lines || '(없음)') +
    '\n\n[사용자 마지막 말]\n' + message +
    '\n\n[출력 형식] 아래 JSON만 출력하십시오. 코드블록·설명 없이 JSON 객체 하나만.\n' +
    '{\n' +
    '  "reply": "실제로 화면에 보여 줄 한국어 답변 (3~5문장)",\n' +
    '  "neisCategory": "NEIS 상담 영역 한 가지 (예: 학업·진로 / 인성·생활 / 대인관계·교우 / 가정·가족 / 정서·심리 / 교권·안전)",\n' +
    '  "riskLevel": "안전 또는 주의 또는 긴급",\n' +
    '  "summary": ["핵심 요약 1 (20~40자)", "핵심 요약 2", "핵심 요약 3"],\n' +
    '  "recommendedAgency": {\n' +
    '    "school": "교내 연계 기관과 한 줄 설명",\n' +
    '    "office": "교육청 연계 기관과 한 줄 설명",\n' +
    '    "external": "외부 전문기관과 한 줄 설명 (예: 1388, 109, 뉴로케어)"\n' +
    '  },\n' +
    '  "quickReplies": ["사용자가 이어서 누를 짧은 말 1", "짧은 말 2", "짧은 말 3"]\n' +
    '}';
}

/* ---------------- POST : 갈등조정 역할극 (상대역 + 코칭) ---------------- */
const ROLEPLAY_RULES =
  '너는 학교폭력 갈등조정 역할극의 상대역입니다. 아래 [역할]의 학생·보호자로서만 말합니다.\n' +
  '- 사용자는 조정위원(교사)입니다. 사용자의 말에 상대역으로 2~3문장 답하세요.\n' +
  '- 회복적 대화 원칙(감정 반영 · 재구성 · 상대 입장 · 안전 보장)이 잘 쓰이면 마음이 풀리고, 비난·훈계·성급한 결론이면 방어합니다.\n' +
  '- 학생은 학생 말투로, 보호자는 보호자 말투로 말하고, 이름·학교명·연락처는 묻지도 말하지도 않습니다.\n' +
  '- 답변 뒤에 줄바꿈 후 [코칭] 으로, 조정위원이 방금 쓴 말에서 좋았던 점이나 아쉬운 점을 1문장으로 해설하세요.\n' +
  '- 전체 250자 이내, 따옴표로 시작해 상대역 대사를 먼저 쓰세요.';

function handleRoleplay(body) {
  const key = getApiKey();
  if (!key) return { ok: false, reason: 'no_key' };

  const roleDesc = String(body.roleDesc || '').slice(0, 400);
  const message = String(body.message || '').slice(0, 1200);
  if (!message) return { ok: false, reason: 'empty_message' };

  const history = Array.isArray(body.history) ? body.history.slice(-8) : [];
  const lines = history.map(function (h) {
    const who = h.role === 'ai' ? '상대역' : '조정위원';
    return who + ': ' + String(h.text || '').slice(0, 300);
  }).join('\n');

  const prompt = ROLEPLAY_RULES +
    '\n\n[역할] ' + (roleDesc || '갈등 사안의 학생') +
    '\n\n[대화 기록]\n' + (lines || '(없음)') +
    '\n\n[조정위원의 방금 말]\n' + message;

  let res;
  try {
    res = UrlFetchApp.fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/' + MODEL + ':generateContent?key=' + key,
      {
        method: 'post',
        contentType: 'application/json',
        muteHttpExceptions: true,
        payload: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.85, topP: 0.95, maxOutputTokens: 512 }
        })
      }
    );
  } catch (err) {
    return { ok: false, error: 'fetch_failed: ' + String(err) };
  }

  const raw = res.getContentText();
  let data;
  try { data = JSON.parse(raw); } catch (err) { return { ok: false, error: 'bad_response' }; }
  if (data.error) return { ok: false, error: data.error.message || 'api_error' };

  let text = '';
  try {
    text = (data.candidates[0].content.parts || []).map(function (p) { return p.text || ''; }).join('');
  } catch (err) { text = ''; }
  if (!text) return { ok: false, error: 'empty_answer' };
  return { ok: true, reply: String(text).slice(0, 900) };
}
