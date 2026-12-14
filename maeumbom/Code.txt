const SS_ID = '1CiGVKj0XleROtG9M8AMqHjHHF3zffKLBRajXEa30pwc';

function getApiKey() {
  return PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY') || '';
}

function doGet(e) {
  const ss = SpreadsheetApp.openById(SS_ID);
  return ContentService.createTextOutput(JSON.stringify({
    ok: true,
    aiEnabled: !!getApiKey(),
    members: readSheet(ss, '회원명부'),
    applications: readSheet(ss, '갈등조정신청'),
    schedules: readSheet(ss, '일정출장')
  })).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const body = JSON.parse(e.postData.contents);
  if (body.action === 'chat') {
    return ContentService.createTextOutput(JSON.stringify(handleAiChat(body)))
      .setMimeType(ContentService.MimeType.JSON);
  }
  const ss = SpreadsheetApp.openById(SS_ID);
  if (body.members) writeSheet(ss, '회원명부', ['id','name','org','phone','role','spec','active'], body.members);
  if (body.applications) writeSheet(ss, '갈등조정신청', ['id','school','district','applicant','type','date','consent','memo','status','expert','subExpert'], body.applications);
  if (body.schedules) writeSheet(ss, '일정출장', ['id','type','date','time','expert','place','note','status'], body.schedules);
  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
}

function handleAiChat(body) {
  const key = getApiKey();
  if (!key) return { ok: false, reason: 'no_key' };
  const prompt = '당신은 학교폭력 갈등조정 역할극의 상대역입니다. 역할: ' + body.roleDesc +
    '\n사용자(갈등조정 전문가)의 말에 역할에 맞게 자연스럽게 2~3문장으로 답하고, 줄바꿈 후 [코칭] 으로 1문장 피드백을 덧붙이세요.\n대화 기록:\n' +
    (body.history || []).map(m => m.who + ': ' + m.text).join('\n') + '\n전문가: ' + body.userText;
  const res = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=' + key, {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    payload: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { thinkingConfig: { thinkingBudget: 0 }, maxOutputTokens: 350 }
    })
  });
  const json = JSON.parse(res.getContentText());
  if (json.error) {
    return { ok: false, error: json.error.message || JSON.stringify(json.error) };
  }
  const reply = json.candidates?.[0]?.content?.parts?.[0]?.text || '음... 잠깐만요.';
  return { ok: true, reply: reply };
}

function readSheet(ss, name) {
  const sh = ss.getSheetByName(name);
  if (!sh) return [];
  const rows = sh.getDataRange().getValues();
  if (rows.length < 2) return [];
  const headers = rows[0];
  return rows.slice(1).filter(r => r[0]).map(r => {
    const obj = {};
    headers.forEach((h, i) => {
      let v = r[i];
      if (v instanceof Date) v = Utilities.formatDate(v, 'Asia/Seoul', h === 'time' ? 'HH:mm' : 'yyyy-MM-dd');
      obj[h] = v;
    });
    if ('active' in obj) obj.active = obj.active === true || obj.active === 'TRUE' || obj.active === 'true';
    return obj;
  });
}

function writeSheet(ss, name, headers, items) {
  const sh = ss.getSheetByName(name);
  if (!sh) return;
  const rows = [headers, ...items.map(it => headers.map(h => it[h] ?? ''))];
  sh.clearContents();
  sh.getRange(1, 1, rows.length, headers.length).setValues(rows);
}
