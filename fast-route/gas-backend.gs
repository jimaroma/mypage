const CACHE_TTL_POI = 43200; // 12h
const CACHE_TTL_CAR = 3600;  // 1h
const CACHE_TTL_TRANSIT = 21600; // 6h

function getAppKey_() {
  const key = PropertiesService.getScriptProperties().getProperty('TMAP_APP_KEY');
  if (!key) throw new Error('TMAP_APP_KEY is not configured in Script Properties.');
  return key;
}

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  try {
    const p = (e && e.parameter) ? e.parameter : {};
    return handleAction_(p);
  } catch (err) {
    return jsonOut_({ ok: false, error: err.message || String(err) });
  }
}

function doPost(e) {
  try {
    let p = {};
    if (e && e.postData && e.postData.contents) {
      p = JSON.parse(e.postData.contents);
    } else if (e && e.parameter) {
      p = e.parameter;
    }
    return handleAction_(p);
  } catch (err) {
    return jsonOut_({ ok: false, error: err.message || String(err) });
  }
}

function handleAction_(p) {
  const action = String(p.action || 'ping');
  if (action === 'ping') {
    return jsonOut_({ ok: true, service: 'JIMAROMA_빠른길찾기_API', ts: new Date().toISOString() });
  }
  if (action === 'poi') {
    return handlePoi_(p);
  }
  if (action === 'car_compare') {
    return handleCarCompare_(p);
  }
  if (action === 'transit') {
    return handleTransit_(p);
  }
  return jsonOut_({ ok: false, error: 'Unknown action: ' + action });
}

function handlePoi_(p) {
  const q = String(p.q || '').trim();
  if (!q) return jsonOut_({ ok: true, pois: [] });

  const cache = CacheService.getScriptCache();
  const cKey = 'poi_' + Utilities.base64EncodeWebSafe(q).slice(0, 80);
  const cached = cache.get(cKey);
  if (cached) return jsonOut_(JSON.parse(cached));

  const appKey = getAppKey_();
  const url = 'https://apis.openapi.sk.com/tmap/pois?version=1&count=8&resCoordType=WGS84GEO&searchKeyword=' + encodeURIComponent(q);
  const resp = UrlFetchApp.fetch(url, {
    method: 'get',
    headers: { appKey: appKey, Accept: 'application/json' },
    muteHttpExceptions: true
  });
  const code = resp.getResponseCode();
  const text = resp.getContentText();
  if (code !== 200) {
    return jsonOut_({ ok: false, status: code, error: 'TMAP POI API 오류 (' + code + ')', detail: text.slice(0, 300) });
  }
  const data = JSON.parse(text);
  const rawPois = (data.searchPoiInfo && data.searchPoiInfo.pois && data.searchPoiInfo.pois.poi) ? data.searchPoiInfo.pois.poi : [];
  const pois = rawPois.map(function (item) {
    const addrParts = [item.upperAddrName, item.middleAddrName, item.lowerAddrName, item.roadName].filter(Boolean);
    return {
      id: item.id || '',
      name: item.name || '',
      address: addrParts.join(' '),
      lat: item.noorLat || item.frontLat || '',
      lon: item.noorLon || item.frontLon || '',
      rpFlag: item.rpFlag || '',
      category: item.lowerBizName || item.middleBizName || ''
    };
  });
  const out = { ok: true, pois: pois };
  try { cache.put(cKey, JSON.stringify(out), CACHE_TTL_POI); } catch (e) {}
  return jsonOut_(out);
}

function handleCarCompare_(p) {
  const startName = String(p.startName || '출발지');
  const startLon = String(p.startLon || '');
  const startLat = String(p.startLat || '');
  const endName = String(p.endName || '도착지');
  const endLon = String(p.endLon || '');
  const endLat = String(p.endLat || '');
  const searchOption = String(p.searchOption || '00');
  // UI mode: 'departure' (사용자 출발시각 지정 -> TMAP predictionType='arrival')
  //          'arrival'   (사용자 도착희망시각 지정 -> TMAP predictionType='departure')
  const mode = String(p.mode || 'departure');
  const tmapPredictionType = (mode === 'arrival') ? 'departure' : 'arrival';

  let times = [];
  if (Array.isArray(p.times)) {
    times = p.times;
  } else if (typeof p.times === 'string' && p.times.trim()) {
    times = p.times.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
  }
  times = times.slice(0, 12);

  if (!startLon || !startLat || !endLon || !endLat || times.length === 0) {
    return jsonOut_({ ok: false, error: '출발지, 도착지 좌표 및 비교 시간대가 필요합니다.' });
  }

  const cache = CacheService.getScriptCache();
  const cKeyRaw = [startLon, startLat, endLon, endLat, mode, searchOption, times.join('|')].join('_');
  const cKey = 'car_' + Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, cKeyRaw).map(function (b) {
    return ('0' + ((b + 256) % 256).toString(16)).slice(-2);
  }).join('');
  const cached = cache.get(cKey);
  if (cached) {
    const parsed = JSON.parse(cached);
    parsed.cached = true;
    return jsonOut_(parsed);
  }

  const appKey = getAppKey_();
  const url = 'https://apis.openapi.sk.com/tmap/routes/prediction?version=1&resCoordType=WGS84GEO&reqCoordType=WGS84GEO&totalValue=2';

  const requests = times.map(function (tStr) {
    const body = {
      routesInfo: {
        departure: { name: startName, lon: startLon, lat: startLat },
        destination: { name: endName, lon: endLon, lat: endLat },
        predictionType: tmapPredictionType,
        predictionTime: tStr,
        searchOption: searchOption,
        tollgateCarType: 'car',
        trafficInfo: 'N'
      }
    };
    return {
      url: url,
      method: 'post',
      contentType: 'application/json',
      headers: { appKey: appKey, Accept: 'application/json' },
      payload: JSON.stringify(body),
      muteHttpExceptions: true
    };
  });

  const responses = UrlFetchApp.fetchAll(requests);
  const results = responses.map(function (resp, idx) {
    const code = resp.getResponseCode();
    const text = resp.getContentText();
    if (code !== 200) {
      return {
        requestTime: times[idx],
        ok: false,
        status: code,
        error: 'HTTP ' + code
      };
    }
    try {
      const data = JSON.parse(text);
      const props = (data.features && data.features[0] && data.features[0].properties) ? data.features[0].properties : null;
      if (!props) {
        return { requestTime: times[idx], ok: false, error: '경로 없음' };
      }
      return {
        requestTime: times[idx],
        ok: true,
        totalDistance: Number(props.totalDistance || 0),
        totalTime: Number(props.totalTime || 0),
        totalFare: Number(props.totalFare || 0),
        taxiFare: Number(props.taxiFare || 0),
        departureTime: props.departureTime || times[idx],
        arrivalTime: props.arrivalTime || ''
      };
    } catch (e) {
      return { requestTime: times[idx], ok: false, error: '파싱 오류' };
    }
  });

  const out = { ok: true, mode: mode, searchOption: searchOption, results: results, cached: false };
  try { cache.put(cKey, JSON.stringify(out), CACHE_TTL_CAR); } catch (e) {}
  return jsonOut_(out);
}

function handleTransit_(p) {
  const startLon = String(p.startLon || '');
  const startLat = String(p.startLat || '');
  const endLon = String(p.endLon || '');
  const endLat = String(p.endLat || '');
  const searchDttm = String(p.searchDttm || '').replace(/[^0-9]/g, '').slice(0, 12);

  if (!startLon || !startLat || !endLon || !endLat) {
    return jsonOut_({ ok: false, error: '출발지, 도착지 좌표가 필요합니다.' });
  }

  const cache = CacheService.getScriptCache();
  const round4 = function (v) { return Number(v).toFixed(4); };
  const cKeyRaw = [round4(startLon), round4(startLat), round4(endLon), round4(endLat), searchDttm || 'now'].join('_');
  const cKey = 'tr_' + Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, cKeyRaw).map(function (b) {
    return ('0' + ((b + 256) % 256).toString(16)).slice(-2);
  }).join('');
  const cached = cache.get(cKey);
  if (cached) {
    const parsed = JSON.parse(cached);
    parsed.cached = true;
    return jsonOut_(parsed);
  }

  const appKey = getAppKey_();
  const payload = {
    startX: startLon,
    startY: startLat,
    endX: endLon,
    endY: endLat,
    format: 'json',
    count: 5
  };
  if (searchDttm.length === 12) {
    payload.searchDttm = searchDttm;
  }

  const resp = UrlFetchApp.fetch('https://apis.openapi.sk.com/transit/routes/sub', {
    method: 'post',
    contentType: 'application/json',
    headers: { appKey: appKey, Accept: 'application/json' },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  });

  const code = resp.getResponseCode();
  const text = resp.getContentText();
  if (code === 429 || code === 403) {
    return jsonOut_({
      ok: false,
      quotaExceeded: true,
      status: code,
      error: '오늘의 무료 대중교통 조회 한도(일 10건)를 초과했습니다. 자가용 시간대 비교는 계속 이용 가능합니다.'
    });
  }
  if (code !== 200) {
    return jsonOut_({ ok: false, status: code, error: 'TMAP 대중교통 API 오류 (' + code + ')', detail: text.slice(0, 300) });
  }

  const data = JSON.parse(text);
  if (data.result && data.result.status) {
    return jsonOut_({
      ok: true,
      noRoute: true,
      message: data.result.message || '탐색된 대중교통 경로가 없습니다.',
      itineraries: []
    });
  }

  const rawList = (data.metaData && data.metaData.plan && data.metaData.plan.itineraries) ? data.metaData.plan.itineraries : [];
  const pathNames = { 1: '지하철', 2: '버스', 3: '버스+지하철', 4: '고속/시외버스', 5: '기차', 6: '항공', 7: '해운' };
  const itineraries = rawList.map(function (it) {
    return {
      pathType: it.pathType,
      pathLabel: pathNames[it.pathType] || '대중교통',
      totalTime: Number(it.totalTime || 0),
      totalWalkTime: Number(it.totalWalkTime || 0),
      transferCount: Number(it.transferCount || 0),
      totalDistance: Number(it.totalDistance || 0),
      totalWalkDistance: Number(it.totalWalkDistance || 0),
      totalFare: (it.fare && it.fare.regular && it.fare.regular.totalFare) ? Number(it.fare.regular.totalFare) : 0
    };
  });

  const out = { ok: true, noRoute: itineraries.length === 0, itineraries: itineraries, cached: false };
  try { cache.put(cKey, JSON.stringify(out), CACHE_TTL_TRANSIT); } catch (e) {}
  return jsonOut_(out);
}
