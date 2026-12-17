// 사주·관상·손금 Gemini Vision 중계 · 스크립트 속성 GEMINI_API_KEY
// POST {prompt, image(base64), mime, model} → {ok, text, model} / {ok:false, error}
// 배포: 웹 앱 · 실행: 나 · 액세스: 모든 사용자 · 기본 모델: gemini-flash-lite-latest
function doPost(e) {
  try {
    var b = JSON.parse((e.postData && e.postData.contents) || '{}');
    var img = (b.image || '').split('base64,').pop();
    var key = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
    if (!img || !key) return o({ ok: false, error: !img ? '이미지가 없습니다' : 'GEMINI_API_KEY 미설정' });
    var m = b.model || 'gemini-flash-lite-latest';
    var url = 'https://generativelanguage.googleapis.com/v1beta/models/' + m + ':generateContent';
    var body = JSON.stringify({
      contents: [{ role: 'user', parts: [
        { text: b.prompt || '이 사진을 한국어로 자세히 분석해 주세요.' },
        { inline_data: { mime_type: b.mime || 'image/jpeg', data: img } }
      ] }],
      generationConfig: { temperature: 0.4, maxOutputTokens: 2048 }
    });
    var r = UrlFetchApp.fetch(url, { method: 'post', contentType: 'application/json',
      headers: { 'x-goog-api-key': key }, payload: body, muteHttpExceptions: true });
    var code = r.getResponseCode(), txt = r.getContentText();
    if (code != 200) return o({ ok: false, error: 'Gemini ' + code + ': ' + txt.slice(0, 160) });
    var cand = (JSON.parse(txt).candidates || [])[0] || {};
    var ans = ((cand.content || {}).parts || []).map(function (x) { return x.text || ''; }).join('\n').trim();
    return o(ans ? { ok: true, text: ans, model: m } : { ok: false, error: '분석 결과가 비어 있습니다' });
  } catch (x) { return o({ ok: false, error: String(x) }); }
}

function doGet() {
  return o({ ok: true, service: 'saju-vision', model: 'gemini-flash-lite-latest',
    hasKey: !!PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY') });
}

function o(v) {
  return ContentService.createTextOutput(JSON.stringify(v)).setMimeType(ContentService.MimeType.JSON);
}
