/**
 * 사주 · 관상 · 손금 만세력 — Gemini Vision 중계 (Google Apps Script)
 * ---------------------------------------------------------------
 * 쓰는 법
 * 1) script.google.com → 새 프로젝트 → 이 코드 전체를 붙여 넣기
 * 2) 프로젝트 설정 → 스크립트 속성 → GEMINI_API_KEY 에 Google AI Studio 키 저장
 *    (키를 코드에 직접 쓰지 마세요. 속성에만 보관합니다)
 * 3) 배포 → 새 배포 → 웹 앱 → 실행: 나 / 액세스: 모든 사용자 → 배포
 * 4) 나온 .../exec 주소를 앱의 'Apps Script 주소'에 저장
 *
 * 요청 (POST, text/plain 로 JSON)
 *   { action: 'face' | 'palmistry', image: '<base64>', mime: 'image/jpeg',
 *     basic: { sel: {...}, ratio: {...} }  또는  { hand: 'left', sel: {...} } }
 * 응답
 *   { ok: true, text: '...' }  /  { ok: false, error: '...' }
 *
 * 사진은 Gemini에 전달한 뒤 저장하지 않습니다. 로그에도 남기지 않습니다.
 */

var MODEL = 'gemini-2.5-flash';
var API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/' + MODEL + ':generateContent';

var PROMPT_FACE = [
  '당신은 《마의상법(麻衣相法)》 계통의 관상학 전문가입니다.',
  '첨부한 정면 얼굴 사진을 보고 다음 항목을 한국어로 분석하세요.',
  '1) 삼정(상정·중정·하정) 비율을 눈으로 추정해 %로 제시하고, 초년(15~30세)·중년(31~50세)·말년(51세~) 운을 설명',
  '2) 얼굴형(계란형·둥근형·긴형·각진형·역삼각형·마름모형) 판정과 의미',
  '3) 오관 — 눈썹(형제궁)·눈(정신)·코(재백궁·재물)·입(출납)·귀(조업) 각각의 특징과 해석',
  '4) 종합 기질·강점·주의점, 그리고 실천 조언 2가지',
  '사진에서 확실하지 않은 부분은 추정이라고 밝히세요. 의료·신체 진단은 하지 않습니다.',
  '각 항목을 소제목으로 나누어 600~900자로 정리하세요.'
].join('\n');

var PROMPT_PALM = [
  '당신은 수상학(手相學) 전문가입니다.',
  '첨부한 손바닥 사진을 보고 다음을 한국어로 분석하세요.',
  '1) 손형(화형·토형·금형·수형·목형) 판정과 근거',
  '2) 생명선·지능선·감정선·운명선·재물선 각각의 길이·깊이·형태(갈래/끊김/사슬형) 판독과 해석',
  '3) 손금이 잘 보이지 않는 부분은 "판독 불가"라고 명시',
  '4) 종합 성향과 실천 조언 2가지',
  '각 항목을 소제목으로 나누어 600~900자로 정리하세요.'
].join('\n');

function doGet(e) {
  return json({ ok: true, service: 'saju-vision', model: MODEL, hasKey: !!getKey() });
}

function doPost(e) {
  try {
    var body = parseBody_(e);
    var action = body.action || 'face';
    var data = body.image || '';
    var mime = body.mime || 'image/jpeg';
    if (!data) return json({ ok: false, error: '이미지가 없습니다' });
    if (data.indexOf('base64,') > -1) data = data.split('base64,')[1];

    var key = getKey();
    if (!key) return json({ ok: false, error: 'GEMINI_API_KEY가 설정되지 않았습니다' });

    var prompt = action === 'palmistry' ? PROMPT_PALM : PROMPT_FACE;
    var hint = hintText_(action, body.basic);
    if (hint) prompt += '\n\n[사용자가 화면에서 고른 특징]\n' + hint;

    var payload = {
      contents: [{
        role: 'user',
        parts: [
          { text: prompt },
          { inline_data: { mime_type: mime, data: data } }
        ]
      }],
      generationConfig: { temperature: 0.4, maxOutputTokens: 1600 }
    };

    var res = UrlFetchApp.fetch(API_URL + '?key=' + encodeURIComponent(key), {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify(payload),
      muteHttpExceptions: true
    });
    var code = res.getResponseCode();
    var text = res.getContentText();
    if (code !== 200) {
      return json({ ok: false, error: 'Gemini 오류 ' + code + ': ' + text.slice(0, 300) });
    }
    var out = JSON.parse(text);
    var parts = (out.candidates && out.candidates[0] && out.candidates[0].content && out.candidates[0].content.parts) || [];
    var answer = parts.map(function (p) { return p.text || ''; }).join('\n').trim();
    if (!answer) return json({ ok: false, error: '분석 결과가 비어 있습니다' });
    return json({ ok: true, text: answer, model: MODEL });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

function getKey() {
  return PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY') || '';
}

function parseBody_(e) {
  if (!e || !e.postData) return {};
  var raw = e.postData.contents || '';
  try { return JSON.parse(raw); } catch (err) { return {}; }
}

function hintText_(action, basic) {
  if (!basic) return '';
  var labels = {
    shape: '얼굴형', forehead: '이마', brow: '눈썹', eyes: '눈', nose: '코', mouth: '입', ears: '귀', chin: '턱',
    '생명선': '생명선', '지능선': '지능선', '감정선': '감정선', '운명선': '운명선', '재물선': '재물선'
  };
  var lines = [];
  if (basic.sel) {
    Object.keys(basic.sel).forEach(function (k) {
      var name = labels[k] || labels[k.split('.')[0]] || k;
      lines.push('- ' + name + ': ' + basic.sel[k]);
    });
  }
  if (basic.ratio) lines.push('- 삼정 비율(사용자 조정): 상정 ' + basic.ratio.sang + '%, 중정 경계 ' + basic.ratio.jung + '%');
  if (basic.hand) lines.push('- 손: ' + (basic.hand === 'left' ? '왼손(선천)' : '오른손(후천)'));
  return lines.join('\n');
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
