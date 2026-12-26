// JIMAROMA 악보 이조 스튜디오 백엔드 (100% 무료: 공개 악보 DB + Gemini 3.5 Flash Lite)
function doGet() {
  return jsonOut({
    ok: true,
    service: 'jimaroma-transpose-api',
    mode: 'free-public-abc-db',
    hasKey: !!PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY')
  });
}

function doPost(e) {
  try {
    var b = JSON.parse((e.postData && e.postData.contents) || '{}');
    var key = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
    if (!key) return jsonOut({ ok: false, error: 'GEMINI_API_KEY 미설정' });

    if (b.action === 'ocr') {
      var img = (b.image || '').split('base64,').pop();
      if (!img) return jsonOut({ ok: false, error: '이미지가 없습니다' });
      var ocrPayload = {
        contents: [{
          parts: [
            { text: b.prompt },
            { inline_data: { mime_type: b.mime || 'image/jpeg', data: img } }
          ]
        }]
      };
      var ocrRes = callGeminiFree(key, ocrPayload);
      return jsonOut(ocrRes);
    }

    // 무료 공개 악보 DB 검색 (abcnotation.com + thesession.org)
    var query = String(b.query || '').trim();
    if (!query) return jsonOut({ ok: false, error: '곡 제목이 없습니다' });

    var searchTerms = [query];
    if (/[가-힣]/.test(query)) {
      var transRes = callGeminiFree(key, {
        contents: [{
          parts: [{
            text: 'For the Korean song title "' + query + '", return ONLY a JSON array of 1 to 2 standard English or international song titles to search in public sheet music databases (e.g. "작은 별" -> ["Twinkle Twinkle Little Star"], "고향의 봄" -> ["Gohyangui Bom", "Spring in My Hometown"], "징글벨" -> ["Jingle Bells"]). No explanation.'
          }]
        }]
      });
      if (transRes.ok && transRes.text) {
        var m = transRes.text.match(/\[[\s\S]*\]/);
        if (m) {
          try {
            var arr = JSON.parse(m[0]);
            if (Array.isArray(arr)) {
              arr.forEach(function (t) {
                if (t && searchTerms.indexOf(t) < 0) searchTerms.push(String(t));
              });
            }
          } catch (ignore) {}
        }
      }
    }

    var foundAbcList = [];
    for (var i = 0; i < searchTerms.length && foundAbcList.length < 2; i++) {
      var term = searchTerms[i];
      var fromAbc = fetchFromAbcNotation(term);
      if (fromAbc) foundAbcList.push(fromAbc);
      if (foundAbcList.length < 2) {
        var fromSession = fetchFromTheSession(term);
        if (fromSession) foundAbcList.push(fromSession);
      }
    }

    if (!foundAbcList.length) {
      return jsonOut({
        ok: true,
        usedWeb: true,
        text: JSON.stringify({ notFound: true })
      });
    }

    // 실제 공개 DB에서 찾은 ABC 원문을 Gemini 3.5 Flash Lite로 깔끔히 정제
    var refinePrompt = [
      'You are an expert ABC music notation formatter.',
      'The user searched for: "' + query + '".',
      'Below are real ABC notation score(s) fetched from public sheet music databases:',
      foundAbcList.map(function (x, idx) {
        return '--- SOURCE ' + (idx + 1) + ' (' + x.source + ': ' + x.title + ') ---\n' + x.abc.slice(0, 1800);
      }).join('\n\n'),
      'Pick the single best matching melody (keep ONLY the main melody voice if multi-voice, convert to L:1/8 if needed while keeping exact pitches and rhythm).',
      'If none of the sources actually match "' + query + '", return ONLY {"notFound": true}.',
      'Otherwise return ONLY a raw JSON object (no markdown fences):',
      '{"title":"' + query + '","key":"C|F|G|Bb|Eb|D|A|Am|Dm|Em","meter":"4/4|3/4|2/4|6/8","abc":"ABC body notes only (without X:/T:/M:/L:/K: headers), using | for barlines and |] at the end"}.'
    ].join('\n');

    var refined = callGeminiFree(key, {
      contents: [{ parts: [{ text: refinePrompt }] }]
    });
    if (!refined.ok) return jsonOut(refined);
    return jsonOut({ ok: true, text: refined.text, usedWeb: true });
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}

function callGeminiFree(key, payload) {
  var url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent';
  var r = UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    headers: { 'x-goog-api-key': key },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  });
  var code = r.getResponseCode(), txt = r.getContentText();
  if (code !== 200) return { ok: false, error: 'Gemini ' + code + ': ' + txt.slice(0, 180) };
  var data = JSON.parse(txt), cand = (data.candidates || [])[0] || {};
  var rawText = ((cand.content || {}).parts || []).map(function (p) { return p.text || ''; }).join('\n');
  return { ok: true, text: rawText };
}

function fetchFromAbcNotation(term) {
  try {
    var searchUrl = 'https://abcnotation.com/search?q=' + encodeURIComponent(term);
    var html = UrlFetchApp.fetch(searchUrl, { muteHttpExceptions: true, headers: { 'User-Agent': 'Mozilla/5.0' } }).getContentText();
    var m = html.match(/\/tunePage\?a=[^"'\s<>]+/);
    if (!m) return null;
    var pageUrl = 'https://abcnotation.com' + m[0].replace(/&amp;/g, '&');
    var pageHtml = UrlFetchApp.fetch(pageUrl, { muteHttpExceptions: true, headers: { 'User-Agent': 'Mozilla/5.0' } }).getContentText();
    var pre = pageHtml.match(/<pre[^>]*>([\s\S]*?)<\/pre>/i);
    if (!pre) return null;
    var abc = pre[1].replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').trim();
    if (!abc || abc.length < 15) return null;
    var titleM = abc.match(/T:\s*([^\n]+)/);
    return { source: 'abcnotation.com', title: titleM ? titleM[1].trim() : term, abc: abc };
  } catch (e) {
    return null;
  }
}

function fetchFromTheSession(term) {
  try {
    var searchUrl = 'https://thesession.org/tunes/search?q=' + encodeURIComponent(term) + '&format=json';
    var res = UrlFetchApp.fetch(searchUrl, { muteHttpExceptions: true, headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (res.getResponseCode() !== 200) return null;
    var json = JSON.parse(res.getContentText());
    if (!json.tunes || !json.tunes.length) return null;
    var first = json.tunes[0];
    var tuneRes = UrlFetchApp.fetch('https://thesession.org/tunes/' + first.id + '?format=json', { muteHttpExceptions: true, headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (tuneRes.getResponseCode() !== 200) return null;
    var tune = JSON.parse(tuneRes.getContentText());
    var setting = (tune.settings || [])[0];
    if (!setting || !setting.abc) return null;
    var header = 'T: ' + (tune.name || term) + '\nM: ' + (setting.meter || '4/4') + '\nK: ' + (setting.key || 'C') + '\n';
    return { source: 'thesession.org', title: tune.name || term, abc: header + setting.abc };
  } catch (e) {
    return null;
  }
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
