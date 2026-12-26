/************************************************************
 * JIMAROMA 장비 판매 (중고마켓) — 실시간 API (Google Apps Script)
 * 스프레드시트: [JIMAROMA 장비 판매 (중고마켓)]  ·  탭: items
 *
 * 시트 헤더(1행):
 *   id | category | status | title | subtitle | price | condition |
 *   tradeMethod | region | description | components | photos | sortOrder | updatedAt
 *
 * [배포 방법]  시트 → 확장 프로그램 → Apps Script → [배포] → [새 배포]
 *   · 유형: 웹 앱
 *   · 다음 사용자로 실행: 나
 *   · 액세스 권한: 모든 사용자
 *   → 나온 /exec 주소를 market/index.html 의 SHEET_GAS_URL 에 넣습니다.
 *
 * [GET]
 *   (기본 또는 ?action=list) → { ok:true, items:[...], count, serverTime, version }
 *   ?action=ping             → { ok:true, version, serverTime }
 *   ?callback=fn             → JSONP 지원
 *
 * [POST]  Content-Type: text/plain;charset=utf-8 , JSON 본문
 *   { action:'verifyPin', pin:'1977' }
 *   { action:'updateStatus', pin:'1977', id:'mc105', status:'예약중' }
 *   { action:'updateStatus', pin:'1977', id:'mc105', price:850000, subtitle:'...', description:'...' }
 *   { action:'addItem', pin:'1977', item:{ title, category, status, price, condition,
 *        subtitle, description, components:[...], photos:[...], tradeMethod, sortOrder } }
 *   { action:'deleteItem', pin:'1977', id:'...' }
 *
 * 관리자 비밀번호: ADMIN_PIN (기본 1977 · 향후 변경 가능)
 ************************************************************/

var SHEET_NAME     = 'items';
var ADMIN_PIN      = '1977';
var VERSION        = 'market-1';
var DEFAULT_REGION = '인천 연수구 선학동';
var DEFAULT_SHIP   = '선학동 직거래 · 우체국 택배 가능';

var HEADERS = ['id', 'category', 'status', 'title', 'subtitle', 'price', 'condition',
               'tradeMethod', 'region', 'description', 'components', 'photos', 'sortOrder', 'updatedAt'];

var STATUS_MAP = {
  'selling': '판매중', '판매중': '판매중',
  'reserved': '예약중', '예약중': '예약중',
  'sold': '판매완료', '판매완료': '판매완료', '거래완료': '판매완료'
};

var EDITABLE = ['category', 'status', 'title', 'subtitle', 'price', 'condition',
                'tradeMethod', 'region', 'description', 'components', 'photos', 'sortOrder'];

var WRITE_ACTIONS = ['updateStatus', 'updateItem', 'addItem', 'deleteItem'];

/* ============================ 입구 ============================ */
function doGet(e) {
  var p = (e && e.parameter) ? e.parameter : {};
  var action = String(p.action || 'list');
  var res;
  try {
    if (action === 'ping') {
      res = { ok: true, version: VERSION, serverTime: nowIso_() };
    } else if (action === 'list' || action === '') {
      var items = listItems_();
      res = { ok: true, version: VERSION, serverTime: nowIso_(), count: items.length, items: items };
    } else {
      res = { ok: false, error: 'unknown_action', action: action };
    }
  } catch (err) {
    res = { ok: false, error: String((err && err.message) || err) };
  }
  var body = JSON.stringify(res);
  var cb = String(p.callback || p.cb || '');
  if (/^[A-Za-z_$][A-Za-z0-9_$.]{0,60}$/.test(cb)) {
    return ContentService.createTextOutput(cb + '(' + body + ')').setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(body).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var p = {};
  try { p = JSON.parse((e && e.postData && e.postData.contents) || '{}'); }
  catch (err) { p = {}; }
  var action = String(p.action || '');
  var res;
  try {
    if (action === 'verifyPin') {
      res = pinOk_(p) ? { ok: true, version: VERSION } : { ok: false, error: 'bad_pin' };
    } else if (WRITE_ACTIONS.indexOf(action) >= 0) {
      if (!pinOk_(p)) {
        res = { ok: false, error: 'bad_pin' };
      } else {
        var lock = LockService.getScriptLock();
        lock.waitLock(20000);
        try {
          if (action === 'updateStatus' || action === 'updateItem') res = updateItem_(p);
          else if (action === 'addItem') res = addItem_(p);
          else if (action === 'deleteItem') res = deleteItem_(p);
        } finally {
          lock.releaseLock();
        }
      }
    } else {
      res = { ok: false, error: 'unknown_action', action: action };
    }
  } catch (err) {
    res = { ok: false, error: String((err && err.message) || err) };
  }
  res.version = VERSION;
  res.serverTime = nowIso_();
  return ContentService.createTextOutput(JSON.stringify(res)).setMimeType(ContentService.MimeType.JSON);
}

function doOptions(e) {
  return ContentService.createTextOutput('');
}

function pinOk_(p) {
  var given = String((p && (p.pin !== undefined ? p.pin : (p.pw !== undefined ? p.pw : p.password))) || '').trim();
  return given === ADMIN_PIN;
}

/* ============================ 시트 ============================ */
function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('시트에 붙인 스크립트로 배포해 주세요.');
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  return sh;
}

function headerMap_(sh) {
  var lastCol = Math.max(sh.getLastColumn(), 1);
  var head = sh.getRange(1, 1, 1, lastCol).getValues()[0];
  var map = {};
  for (var i = 0; i < head.length; i++) {
    var h = String(head[i] || '').trim();
    if (h) map[h] = i;
  }
  var needsMore = false;
  for (var j = 0; j < HEADERS.length; j++) {
    if (map[HEADERS[j]] === undefined) { needsMore = true; break; }
  }
  if (needsMore) {
    var width = sh.getLastColumn();
    for (var k = 0; k < HEADERS.length; k++) {
      if (map[HEADERS[k]] === undefined) {
        width++;
        sh.getRange(1, width).setValue(HEADERS[k]);
        map[HEADERS[k]] = width - 1;
      }
    }
  }
  return map;
}

function listItems_() {
  var sh = sheet_();
  var map = headerMap_(sh);
  var lastRow = sh.getLastRow();
  if (lastRow < 2) return [];
  var values = sh.getRange(2, 1, lastRow - 1, sh.getLastColumn()).getValues();
  var out = [];
  for (var r = 0; r < values.length; r++) {
    var row = values[r];
    var id = str_(cell_(row, map, 'id'));
    if (!id) continue;
    out.push(itemFromRow_(row, map));
  }
  out.sort(function (a, b) { return (a.sortOrder - b.sortOrder) || String(a.id).localeCompare(String(b.id)); });
  return out;
}

function findRow_(sh, map, id) {
  var lastRow = sh.getLastRow();
  if (lastRow < 2) return -1;
  var col = map['id'];
  if (col === undefined) return -1;
  var vals = sh.getRange(2, col + 1, lastRow - 1, 1).getValues();
  var want = String(id);
  for (var r = 0; r < vals.length; r++) {
    if (String(vals[r][0]).trim() === want) return r + 2;   /* 실제 시트 행 번호(1-based) */
  }
  return -1;
}

/* ============================ 쓰기 동작 ============================ */
function updateItem_(p) {
  var id = str_(p.id);
  if (!id) return { ok: false, error: 'missing_id' };
  var sh = sheet_();
  var map = headerMap_(sh);
  var rowIdx = findRow_(sh, map, id);
  if (rowIdx < 1) return { ok: false, error: 'not_found', id: id };

  var fields = (p.fields && typeof p.fields === 'object') ? p.fields : p;
  var changed = [];
  for (var key in fields) {
    if (!Object.prototype.hasOwnProperty.call(fields, key)) continue;
    if (EDITABLE.indexOf(key) < 0) continue;
    if (fields[key] === undefined || fields[key] === null) continue;
    var col = map[key];
    if (col === undefined) continue;
    var v = fields[key];
    if (key === 'status') v = normStatus_(v);
    else if (key === 'price' || key === 'sortOrder') v = num_(v);
    else if (key === 'photos' || key === 'components') v = JSON.stringify(list_(v));
    else v = str_(v);
    setVal_(sh, rowIdx, col + 1, v);
    changed.push(key);
  }
  if (!changed.length) return { ok: false, error: 'no_fields', id: id };

  if (map['updatedAt'] !== undefined) setVal_(sh, rowIdx, map['updatedAt'] + 1, nowIso_());
  SpreadsheetApp.flush();

  var row = sh.getRange(rowIdx, 1, 1, sh.getLastColumn()).getValues()[0];
  return { ok: true, id: id, changed: changed, item: itemFromRow_(row, map) };
}

function addItem_(p) {
  var it = (p.item && typeof p.item === 'object') ? p.item : p;
  var title = str_(it.title).trim();
  if (!title) return { ok: false, error: 'missing_title' };

  var sh = sheet_();
  var map = headerMap_(sh);
  var lastRow = sh.getLastRow();

  var id = str_(it.id).trim();
  if (id) {
    if (findRow_(sh, map, id) > 0) return { ok: false, error: 'duplicate_id', id: id };
  } else {
    id = newId_(sh, map);
  }

  var sortOrder = num_(it.sortOrder);
  if (!sortOrder) sortOrder = maxSortOrder_(sh, map) + 1;

  var rec = {
    id: id,
    category: str_(it.category) || 'prop',
    status: normStatus_(it.status),
    title: title,
    subtitle: str_(it.subtitle),
    price: num_(it.price),
    condition: str_(it.condition),
    tradeMethod: str_(it.tradeMethod) || DEFAULT_SHIP,
    region: str_(it.region) || DEFAULT_REGION,
    description: str_(it.description),
    components: JSON.stringify(list_(it.components)),
    photos: JSON.stringify(list_(it.photos)),
    sortOrder: sortOrder,
    updatedAt: nowIso_()
  };

  var width = Math.max(sh.getLastColumn(), HEADERS.length);
  var rowArr = [];
  for (var i = 0; i < width; i++) rowArr.push('');
  for (var k in rec) {
    if (Object.prototype.hasOwnProperty.call(rec, k) && map[k] !== undefined) rowArr[map[k]] = rec[k];
  }
  for (var c = 0; c < rowArr.length; c++) {
    if (typeof rowArr[c] === 'string' && rowArr[c].charAt(0) === '=') rowArr[c] = "'" + rowArr[c];
  }
  sh.getRange(lastRow + 1, 1, 1, rowArr.length).setValues([rowArr]);
  SpreadsheetApp.flush();

  return { ok: true, id: id, item: itemFromRow_(rowArr, map) };
}

function deleteItem_(p) {
  var id = str_(p.id);
  if (!id) return { ok: false, error: 'missing_id' };
  var sh = sheet_();
  var map = headerMap_(sh);
  var rowIdx = findRow_(sh, map, id);
  if (rowIdx < 1) return { ok: false, error: 'not_found', id: id };
  sh.deleteRow(rowIdx);
  SpreadsheetApp.flush();
  return { ok: true, deleted: id };
}

function newId_(sh, map) {
  var base = 'it-' + Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyMMdd-HHmmss');
  var id = base;
  var n = 1;
  while (findRow_(sh, map, id) > 0) { n++; id = base + '-' + n; }
  return id;
}

function maxSortOrder_(sh, map) {
  var col = map['sortOrder'];
  if (col === undefined) return 0;
  var lastRow = sh.getLastRow();
  if (lastRow < 2) return 0;
  var vals = sh.getRange(2, col + 1, lastRow - 1, 1).getValues();
  var max = 0;
  for (var r = 0; r < vals.length; r++) {
    var n = num_(vals[r][0]);
    if (n > max) max = n;
  }
  return max;
}

/* ============================ 도우미 ============================ */
function itemFromRow_(row, map) {
  return {
    id: str_(cell_(row, map, 'id')),
    category: str_(cell_(row, map, 'category')) || 'prop',
    status: normStatus_(cell_(row, map, 'status')),
    title: str_(cell_(row, map, 'title')),
    subtitle: str_(cell_(row, map, 'subtitle')),
    price: num_(cell_(row, map, 'price')),
    condition: str_(cell_(row, map, 'condition')),
    tradeMethod: str_(cell_(row, map, 'tradeMethod')),
    region: str_(cell_(row, map, 'region')) || DEFAULT_REGION,
    description: str_(cell_(row, map, 'description')),
    components: list_(cell_(row, map, 'components')),
    photos: list_(cell_(row, map, 'photos')),
    sortOrder: num_(cell_(row, map, 'sortOrder')),
    updatedAt: iso_(cell_(row, map, 'updatedAt'))
  };
}

function cell_(row, map, key) {
  var c = map[key];
  if (c === undefined) return '';
  var v = row[c];
  return (v === undefined || v === null) ? '' : v;
}

function setVal_(sh, row, col, v) {
  if (typeof v === 'string' && v.charAt(0) === '=') v = "'" + v;   /* 수식 해석 방지 */
  sh.getRange(row, col).setValue(v);
}

function str_(v) {
  if (v === undefined || v === null) return '';
  if (v instanceof Date) return iso_(v);
  return String(v);
}

function num_(v) {
  if (typeof v === 'number' && isFinite(v)) return Math.round(v);
  var s = String(v === undefined || v === null ? '' : v).replace(/[^0-9.\-]/g, '');
  var n = Number(s);
  return (isFinite(n) && n > 0) ? Math.round(n) : 0;
}

function list_(v) {
  var arr = [];
  if (Object.prototype.toString.call(v) === '[object Array]') arr = v;
  else {
    var s = String(v === undefined || v === null ? '' : v).trim();
    if (!s) return [];
    if (s.charAt(0) === '[') {
      try {
        var parsed = JSON.parse(s);
        if (Object.prototype.toString.call(parsed) === '[object Array]') arr = parsed;
      } catch (err) { arr = s.replace(/^\[|\]$/g, '').split(/\n|,/); }
    } else {
      arr = s.split(/\n|,/);
    }
  }
  var out = [];
  for (var i = 0; i < arr.length; i++) {
    var t = String(arr[i] === undefined || arr[i] === null ? '' : arr[i]).trim();
    if (t) out.push(t);
  }
  return out;
}

function normStatus_(v) {
  var s = str_(v).trim();
  if (STATUS_MAP[s]) return STATUS_MAP[s];
  var low = s.toLowerCase();
  if (STATUS_MAP[low]) return STATUS_MAP[low];
  return '판매중';
}

function iso_(v) {
  if (v === undefined || v === null || v === '') return '';
  if (v instanceof Date) return Utilities.formatDate(v, 'Asia/Seoul', "yyyy-MM-dd'T'HH:mm:ss'+09:00'");
  if (typeof v === 'number') {
    var d = new Date(Math.round((v - 25569) * 86400 * 1000));
    if (!isNaN(d.getTime())) return Utilities.formatDate(d, 'Asia/Seoul', "yyyy-MM-dd'T'HH:mm:ss'+09:00'");
  }
  return String(v);
}

function nowIso_() {
  return Utilities.formatDate(new Date(), 'Asia/Seoul', "yyyy-MM-dd'T'HH:mm:ss'+09:00'");
}
