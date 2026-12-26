// JIMAROMA 악보 이조 스튜디오 백엔드 · GEMINI_API_KEY (ScriptProperties)
function doGet() {
  return jsonOut({
    ok: true,
    service: 'jimaroma-transpose-api',
    hasKey: !!PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY')
  });
}

function doPost(e) {
  try {
    var b = JSON.parse((e.postData && e.postData.contents) || '{}');
    var key = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
    if (!key) return jsonOut({ ok: false, error: 'GEMINI_API_KEY 미설정' });

    var url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent';
    var payload;
    if (b.action === 'ocr') {
      var img = (b.image || '').split('base64,').pop();
      if (!img) return jsonOut({ ok: false, error: '이미지가 없습니다' });
      payload = {
        contents: [{
          parts: [
            { text: b.prompt },
            { inline_data: { mime_type: b.mime || 'image/jpeg', data: img } }
          ]
        }]
      };
    } else {
      if (!b.query) return jsonOut({ ok: false, error: '곡 제목이 없습니다' });
      payload = {
        contents: [{ parts: [{ text: b.prompt }] }],
        tools: [{ google_search: {} }]
      };
    }

    var r = UrlFetchApp.fetch(url, {
      method: 'post',
      contentType: 'application/json',
      headers: { 'x-goog-api-key': key },
      payload: JSON.stringify(payload),
      muteHttpExceptions: true
    });
    var code = r.getResponseCode(), txt = r.getContentText();
    if (code !== 200) return jsonOut({ ok: false, error: 'Gemini ' + code + ': ' + txt.slice(0, 180) });

    var data = JSON.parse(txt), cand = (data.candidates || [])[0] || {};
    var rawText = ((cand.content || {}).parts || []).map(function (p) { return p.text || ''; }).join('\n');
    var gm = cand.groundingMetadata || {};
    var usedWeb = Array.isArray(gm.webSearchQueries) && gm.webSearchQueries.length > 0;
    return jsonOut({ ok: true, text: rawText, usedWeb: usedWeb });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
