/* =====================================================================
   사주 · 관상 · 손금 — 만세력 계산 엔진 (순수 JavaScript, 의존성 없음)
   - 태양 겉보기 황경: VSOP87D(지구) 절단 급수 + FK5 보정 + 장동 + 광행차
   - 24절기 시각: 뉴턴 반복법으로 황경 = 15°k 가 되는 순간(JDE) 계산
   - ΔT: Espenak & Meeus 다항식
   - 음양력: 한국천문연구원(KARI) 기준 음력 데이터(1900~2050) 비트 테이블
   - 사주: 입춘 기준 년주, 12절입 기준 월주, 60갑자 일진, 시주
   - 대운: 절입까지 일수 ÷ 3 (3일=1년)
   ===================================================================== */
const SajuEngine = (function () {
  'use strict';

  /* ---------- 기본 상수 ---------- */
  const STEMS = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
  const STEMS_H = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  const BRANCHES = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
  const BRANCHES_H = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  const STEM_ELEM = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];       // 0목 1화 2토 3금 4수
  const BRANCH_ELEM = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
  const ELEM_NAMES = ['목', '화', '토', '금', '수'];
  const ELEM_HANJA = ['木', '火', '土', '金', '水'];
  const ELEM_COLORS = ['#15803d', '#c2410c', '#a16207', '#1d4ed8', '#0f766e'];
  const ELEM_COLORS_SOFT = ['#dcfce7', '#ffedd5', '#fef3c7', '#dbeafe', '#ccfbf1'];

  // 지장간 (여기, 중기, 본기) — 한국 만세력 관용값
  const JIJANGGAN = [
    [['임', 0.3], ['계', 0.7]],                                  // 자
    [['계', 0.2], ['신', 0.3], ['기', 0.5]],                     // 축
    [['무', 0.2], ['병', 0.3], ['갑', 0.5]],                     // 인
    [['갑', 0.3], ['을', 0.7]],                                  // 묘
    [['을', 0.2], ['계', 0.3], ['무', 0.5]],                     // 진
    [['무', 0.2], ['경', 0.3], ['병', 0.5]],                     // 사
    [['병', 0.3], ['기', 0.2], ['정', 0.5]],                     // 오   (병·기·정)
    [['정', 0.2], ['을', 0.3], ['기', 0.5]],                     // 미
    [['무', 0.2], ['임', 0.3], ['경', 0.5]],                     // 신
    [['경', 0.3], ['신', 0.7]],                                  // 유
    [['신', 0.2], ['정', 0.3], ['무', 0.5]],                     // 술
    [['무', 0.2], ['갑', 0.3], ['임', 0.5]]                      // 해
  ];

  const TEN_GODS = ['비견', '겁재', '식신', '상관', '편재', '정재', '편관', '정관', '편인', '정인'];

  // 12운성: 일간별 장생 지지
  const UNSEONG_START = { '갑': 11, '을': 6, '병': 2, '정': 9, '무': 2, '기': 9, '경': 5, '신': 0, '임': 8, '계': 3 };
  const UNSEONG_NAMES = ['장생', '목욕', '관대', '건록', '제왕', '쇠', '병', '사', '묘', '절', '태', '양'];

  // 12신살 — 삼합국 기준 시작지
  const SINSAL_NAMES = ['겁살', '재살', '천살', '지살', '년살', '월살', '망신살', '장성살', '반안살', '역마살', '육해살', '화개살'];
  const SINSAL_START = { 0: 5, 1: 2, 2: 11, 3: 8 }; // 자(신자진)=사, 인(인오술)=해, 묘(해묘미)=신, 유(사유축)=인

  /* ---------- 수학 유틸 ---------- */
  const RAD = Math.PI / 180;
  const norm360 = (x) => { x = x % 360; return x < 0 ? x + 360 : x; };

  /* ---------- VSOP87D 지구 (황경 L, 거리 R) ---------- */
  const VSOP_EARTH = { L0: [], L1: [], L2: [], L3: [], L4: [], L5: [], R0: [], R1: [], R2: [], R3: [], R4: [], R5: [] };

  function vsop(bucket, t) {
    let tPower = 1, total = 0;
    for (let p = 0; p <= 5; p++) {
      const rows = bucket[p];
      if (rows && rows.length) {
        let s = 0;
        for (let i = 0; i < rows.length; i++) s += rows[i][0] * Math.cos(rows[i][1] + rows[i][2] * t);
        total += s * tPower;
      }
      tPower *= t;
    }
    return total;
  }

  /** 태양 겉보기 황경(도). jde = 역기점력일(TT) */
  function sunApparentLongitude(jde) {
    const t = (jde - 2451545.0) / 365250.0;       // 율리우스 천년(TT)
    const L = vsop({ 0: VSOP_EARTH.L0, 1: VSOP_EARTH.L1, 2: VSOP_EARTH.L2, 3: VSOP_EARTH.L3, 4: VSOP_EARTH.L4, 5: VSOP_EARTH.L5 }, t);
    const R = vsop({ 0: VSOP_EARTH.R0, 1: VSOP_EARTH.R1, 2: VSOP_EARTH.R2, 3: VSOP_EARTH.R3, 4: VSOP_EARTH.R4, 5: VSOP_EARTH.R5 }, t);
    const theta = norm360(L / RAD + 180);         // 지구 황경 + 180° = 태양 지심 황경
    const T = (jde - 2451545.0) / 36525.0;
    // 장동(Δψ) 간이식 (Meeus 22.2)
    const Om = (125.04452 - 1934.136261 * T + 0.0020708 * T * T + T * T * T / 450000) * RAD;
    const Ls = (280.4665 + 36000.7698 * T) * RAD;
    const Lm = (218.3165 + 481267.8813 * T) * RAD;
    const dpsi = (-17.20 * Math.sin(Om) - 1.32 * Math.sin(2 * Ls) - 0.23 * Math.sin(2 * Lm) + 0.21 * Math.sin(2 * Om)) / 3600;
    const aberration = -20.4898 / 3600 / R;       // 광행차
    const fk5 = -0.09033 / 3600;                  // VSOP87 → FK5
    return norm360(theta + dpsi + aberration + fk5);
  }

  /** ΔT = TT - UT (초), Espenak & Meeus (2006) */
  function deltaT(year) {
    let y = year, t, dt;
    if (y < 1900) {
      t = (y - 1860) / 1;
      dt = 7.62 + 0.5737 * t - 0.251754 * t * t + 0.01680668 * t * t * t - 0.0004473624 * Math.pow(t, 4) + Math.pow(t, 5) / 233174;
    } else if (y < 1920) {
      t = y - 1900;
      dt = -2.79 + 1.494119 * t - 0.0598939 * t * t + 0.0061966 * t * t * t - 0.000197 * Math.pow(t, 4);
    } else if (y < 1941) {
      t = y - 1920;
      dt = 21.20 + 0.84493 * t - 0.076100 * t * t + 0.0020936 * t * t * t;
    } else if (y < 1961) {
      t = y - 1950;
      dt = 29.07 + 0.407 * t - t * t / 233 + t * t * t / 2547;
    } else if (y < 1986) {
      t = y - 1975;
      dt = 45.45 + 1.067 * t - t * t / 260 - t * t * t / 718;
    } else if (y < 2005) {
      t = y - 2000;
      dt = 63.86 + 0.3345 * t - 0.060374 * t * t + 0.0017275 * t * t * t + 0.000651814 * Math.pow(t, 4) + 0.00002373599 * Math.pow(t, 5);
    } else if (y < 2050) {
      t = y - 2000;
      dt = 62.92 + 0.32217 * t + 0.005589 * t * t;
    } else {
      const u = (y - 1820) / 100;
      dt = -20 + 32 * u * u - 0.5628 * (2150 - y);
    }
    return dt;
  }

  /* ---------- 율리우스일 <-> 달력 ---------- */
  function jdnFromYMD(y, m, d) {
    const a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
    return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
  }
  function ymdFromJDN(jdn) {
    const a = jdn + 32044, b = Math.floor((4 * a + 3) / 146097), c = a - Math.floor(146097 * b / 4);
    const d = Math.floor((4 * c + 3) / 1461), e = c - Math.floor(1461 * d / 4), m = Math.floor((5 * e + 2) / 153);
    return { year: 100 * b + d - 4800 + Math.floor(m / 10), month: m + 3 - 12 * Math.floor(m / 10), day: e - Math.floor((153 * m + 2) / 5) + 1 };
  }
  /** KST(UTC+9) 달력 → JDE(TT). 시각 없으면 0시 */
  function jdeFromKST(y, m, d, hh, mm, ss) {
    const jdUT = jdnFromYMD(y, m, d) - 0.5 + ((hh || 0) + (mm || 0) / 60 + (ss || 0) / 3600 - 9) / 24;
    const yearFrac = y + (m - 0.5) / 12;
    return jdUT + deltaT(yearFrac) / 86400;
  }
  /** JDE(TT) → KST 달력({year,month,day,hour,minute,second}) */
  function kstFromJDE(jde) {
    const yGuess = 2000 + (jde - 2451545) / 365.25;
    const jdUT = jde - deltaT(yGuess) / 86400;
    const jdKST = jdUT + 9 / 24;
    let jdn = Math.floor(jdKST + 0.5);
    let frac = jdKST + 0.5 - jdn;             // 0~1
    const ymd = ymdFromJDN(jdn);
    let secs = Math.round(frac * 86400);
    if (secs >= 86400) { secs -= 86400; jdn += 1; const ny = ymdFromJDN(jdn); ymd.year = ny.year; ymd.month = ny.month; ymd.day = ny.day; }
    return {
      year: ymd.year, month: ymd.month, day: ymd.day,
      hour: Math.floor(secs / 3600), minute: Math.floor((secs % 3600) / 60), second: secs % 60
    };
  }

  /* ---------- 24절기 ---------- */
  // 이름, 황경, 평균 일적(day of year 근사)
  const TERMS = [
    { name: '소한', hanja: '小寒', lon: 285, doy: 5 },
    { name: '대한', hanja: '大寒', lon: 300, doy: 20 },
    { name: '입춘', hanja: '立春', lon: 315, doy: 35 },
    { name: '우수', hanja: '雨水', lon: 330, doy: 50 },
    { name: '경칩', hanja: '驚蟄', lon: 345, doy: 65 },
    { name: '춘분', hanja: '春分', lon: 0, doy: 79 },
    { name: '청명', hanja: '淸明', lon: 15, doy: 95 },
    { name: '곡우', hanja: '穀雨', lon: 30, doy: 110 },
    { name: '입하', hanja: '立夏', lon: 45, doy: 125 },
    { name: '소만', hanja: '小滿', lon: 60, doy: 141 },
    { name: '망종', hanja: '芒種', lon: 75, doy: 157 },
    { name: '하지', hanja: '夏至', lon: 90, doy: 172 },
    { name: '소서', hanja: '小暑', lon: 105, doy: 188 },
    { name: '대서', hanja: '大暑', lon: 120, doy: 204 },
    { name: '입추', hanja: '立秋', lon: 135, doy: 219 },
    { name: '처서', hanja: '處暑', lon: 150, doy: 235 },
    { name: '백로', hanja: '白露', lon: 165, doy: 251 },
    { name: '추분', hanja: '秋分', lon: 180, doy: 266 },
    { name: '한로', hanja: '寒露', lon: 195, doy: 281 },
    { name: '상강', hanja: '霜降', lon: 210, doy: 296 },
    { name: '입동', hanja: '立冬', lon: 225, doy: 311 },
    { name: '소설', hanja: '小雪', lon: 240, doy: 326 },
    { name: '대설', hanja: '大雪', lon: 255, doy: 341 },
    { name: '동지', hanja: '冬至', lon: 270, doy: 356 }
  ];
  const JEOL_INDEX = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22]; // 12절(節)

  const _termCache = new Map();

  /** 특정 연도의 24절기 (KST) 배열 */
  function solarTerms(year) {
    if (_termCache.has(year)) return _termCache.get(year);
    const list = [];
    for (let i = 0; i < TERMS.length; i++) {
      const t = TERMS[i];
      // 초기 추정: 해당 연도 1월 1일 + (doy-1)
      let jde = jdeFromKST(year, 1, 1, 12, 0, 0) + (t.doy - 1);
      for (let k = 0; k < 6; k++) {
        const lon = sunApparentLongitude(jde);
        let diff = t.lon - lon;
        while (diff > 180) diff -= 360;
        while (diff < -180) diff += 360;
        if (Math.abs(diff) < 1e-7) break;
        jde += diff / 0.9856473;
      }
      const kst = kstFromJDE(jde);
      list.push({
        name: t.name, hanja: t.hanja, lon: t.lon, index: i,
        jde: jde, kst: kst,
        jdn: jdnFromYMD(kst.year, kst.month, kst.day),
        time: kst.year + '-' + String(kst.month).padStart(2, '0') + '-' + String(kst.day).padStart(2, '0') + ' ' +
          String(kst.hour).padStart(2, '0') + ':' + String(kst.minute).padStart(2, '0')
      });
    }
    _termCache.set(year, list);
    return list;
  }

  /** 주어진 KST 시각(JD, KST 기준)의 직전 12절 */
  function prevJeol(jdKST) {
    const ymd = ymdFromJDN(Math.floor(jdKST + 0.5));
    const cands = [];
    for (let y = ymd.year - 1; y <= ymd.year + 1; y++) {
      const terms = solarTerms(y);
      JEOL_INDEX.forEach((idx) => {
        const t = terms[idx];
        cands.push({ term: t, jd: t.jdn - 0.5 + (t.kst.hour + t.kst.minute / 60 + t.kst.second / 3600) / 24 });
      });
    }
    cands.sort((a, b) => a.jd - b.jd);
    let prev = null, next = null;
    for (let i = 0; i < cands.length; i++) {
      if (cands[i].jd <= jdKST + 1e-9) prev = cands[i]; else { next = cands[i]; break; }
    }
    return { prev: prev, next: next };
  }

  /** 입춘 시각(JD KST) */
  function ipchunJD(year) {
    const t = solarTerms(year)[2];
    return t.jdn - 0.5 + (t.kst.hour + t.kst.minute / 60 + t.kst.second / 3600) / 24;
  }

  /* ---------- 음력 <-> 양력 (KARI 기준, 1900~2050) ---------- */
  // 32bit 한 단어에 1년치 음력 정보:
  //   bit 0~11 : 1~12월의 크기(1=30일)
  //   bit 12~15: 윤달 번호(0=없음)
  //   bit 16   : 윤달의 크기(1=30일)
  //   bit 17~25: 그 해 음력 총일수(353/354/355/383/384/385)
  //   bit 30   : 양력 윤년 여부
  const LUNAR_BASE_YEAR = 1900;
  const LUNAR_DATA = SAJU_LUNAR_DATA;

  function lunarData(year) { return LUNAR_DATA[year - LUNAR_BASE_YEAR]; }
  function leapMonthOf(year) { const d = lunarData(year); return d === undefined ? 0 : (d >> 12) & 0xF; }
  function monthDaysOf(year, month, isLeap) {
    const d = lunarData(year);
    if (isLeap && leapMonthOf(year) === month) return ((d >> 16) & 1) ? 30 : 29;
    return ((d >> (12 - month)) & 1) ? 30 : 29;
  }
  function lunarYearDays(year) { return (lunarData(year) >> 17) & 0x1FF; }

  // 음력 1900-01-01 의 양력 날짜(JDN) — KARI 데이터 기준
  const LUNAR_EPOCH_JDN = jdnFromYMD(1900, 1, 31);

  function lunarToJDN(y, m, d, isLeap) {
    let days = 0;
    for (let yy = LUNAR_BASE_YEAR; yy < y; yy++) days += lunarYearDays(yy);
    for (let mm = 1; mm < m; mm++) {
      days += monthDaysOf(y, mm, false);
      if (leapMonthOf(y) === mm) days += monthDaysOf(y, mm, true);
    }
    if (isLeap) {
      if (leapMonthOf(y) !== m) return null;
      days += monthDaysOf(y, m, false);
    }
    days += d - 1;
    return LUNAR_EPOCH_JDN + days;
  }

  function solarToLunar(jdn) {
    let days = jdn - LUNAR_EPOCH_JDN;
    if (days < 0) return null;
    let y = LUNAR_BASE_YEAR;
    while (y <= 2050 && days >= lunarYearDays(y)) { days -= lunarYearDays(y); y++; }
    if (y > 2050) return null;
    let m = 1, isLeap = false;
    while (m <= 12) {
      const nm = monthDaysOf(y, m, false);
      if (days < nm) { isLeap = false; break; }
      days -= nm;
      if (leapMonthOf(y) === m) {
        const nl = monthDaysOf(y, m, true);
        if (days < nl) { isLeap = true; break; }
        days -= nl;
      }
      m++;
    }
    if (m > 12) return null;
    return { year: y, month: m, day: days + 1, isLeap: isLeap };
  }

  /* ---------- 사주 계산 ---------- */
  function stemIndex(s) { return STEMS.indexOf(s); }
  function branchIndex(b) { return BRANCHES.indexOf(b); }
  function isYangStem(i) { return i % 2 === 0; }

  /** 십신: 일간 대비 다른 천간의 관계 */
  function tenGod(dayStemIdx, otherStemIdx) {
    const de = STEM_ELEM[dayStemIdx], oe = STEM_ELEM[otherStemIdx];
    const same = (dayStemIdx % 2) === (otherStemIdx % 2); // 음양 같음
    if (de === oe) return same ? '비견' : '겁재';
    if ((de + 1) % 5 === oe) return same ? '식신' : '상관';   // 일간이 생함
    if ((de + 2) % 5 === oe) return same ? '편재' : '정재';   // 일간이 극함
    if ((de + 3) % 5 === oe) return same ? '편관' : '정관';   // 일간을 극함
    return same ? '편인' : '정인';                              // 일간을 생함
  }
  function tenGodOfBranch(dayStemIdx, bIdx) {
    // 지지 본기 기준
    const jj = JIJANGGAN[bIdx];
    const main = jj[jj.length - 1][0];
    return tenGod(dayStemIdx, stemIndex(main));
  }

  /** 12운성 */
  function unseong(dayStemIdx, bIdx) {
    const start = UNSEONG_START[STEMS[dayStemIdx]];
    const yang = isYangStem(dayStemIdx);
    if (yang) return UNSEONG_NAMES[((bIdx - start) % 12 + 12) % 12];
    return UNSEONG_NAMES[((start - bIdx) % 12 + 12) % 12];
  }

  /** 12신살 (년지 기준) */
  function twelveSinsal(yearBranchIdx, bIdx) {
    const group = yearBranchIdx % 3; // 0:신자진, 1:사유축, 2:인오술, 3:해묘미 → %3 로 정리
    let startIdx;
    if ([8, 0, 4].includes(yearBranchIdx)) startIdx = 5;       // 신자진 → 사
    else if ([5, 9, 1].includes(yearBranchIdx)) startIdx = 2;   // 사유축 → 인
    else if ([2, 6, 10].includes(yearBranchIdx)) startIdx = 11; // 인오술 → 해
    else startIdx = 8;                                          // 해묘미 → 신
    return SINSAL_NAMES[((bIdx - startIdx) % 12 + 12) % 12];
  }

  /** 공망 (일주 기준) */
  function gongmang(dayCycleIdx) {
    const start = Math.floor(dayCycleIdx / 10) * 10;
    return [BRANCHES[(start + 10) % 12], BRANCHES[(start + 11) % 12]];
  }

  function pillar(stemIdx, branchIdx) {
    return {
      stem: STEMS[stemIdx], stemHanja: STEMS_H[stemIdx], stemElem: ELEM_NAMES[STEM_ELEM[stemIdx]],
      branch: BRANCHES[branchIdx], branchHanja: BRANCHES_H[branchIdx], branchElem: ELEM_NAMES[BRANCH_ELEM[branchIdx]],
      stemIdx: stemIdx, branchIdx: branchIdx,
      text: STEMS[stemIdx] + BRANCHES[branchIdx],
      hanja: STEMS_H[stemIdx] + BRANCHES_H[branchIdx]
    };
  }

  function elementScores(pillars) {
    // pillars: [{stemIdx, branchIdx}] × 4 (년,월,일,시)
    const posWeight = [1.0, 1.25, 1.0, 0.9];   // 천간 위치 가중
    const brWeight = [1.0, 2.4, 1.4, 1.0];     // 지지 위치 가중 (월지 최중)
    const score = [0, 0, 0, 0, 0];
    const detail = { stems: [], branches: [] };
    pillars.forEach((p, i) => {
      if (p.stemIdx !== null) {
        const e = STEM_ELEM[p.stemIdx];
        const v = posWeight[i];
        score[e] += v;
        detail.stems.push({ pos: i, elem: ELEM_NAMES[e], value: v });
      }
      if (p.branchIdx !== null) {
        const jj = JIJANGGAN[p.branchIdx];
        jj.forEach(([s, w]) => {
          const e = STEM_ELEM[stemIndex(s)];
          const v = w * brWeight[i];
          score[e] += v;
          detail.branches.push({ pos: i, elem: ELEM_NAMES[e], value: v, stem: s });
        });
      }
    });
    const total = score.reduce((a, b) => a + b, 0);
    return {
      score: score, total: total,
      percent: score.map((v) => (total ? v / total * 100 : 0)),
      detail: detail
    };
  }

  const PRODUCES = [1, 2, 3, 4, 0];  // 목→화→토→금→수→목
  const CONTROLS = [2, 3, 4, 0, 1];  // 목→토→금→수→화→목

  function strengthAnalysis(dayStemIdx, sc) {
    const de = STEM_ELEM[dayStemIdx];
    const mother = (de + 4) % 5;            // 일간을 생하는 오행(인성)
    const child = PRODUCES[de];             // 식상
    const wealth = CONTROLS[de];            // 재성
    const officer = [0, 1, 2, 3, 4].find((e) => CONTROLS[e] === de); // 관성
    const help = sc.score[de] + sc.score[mother];
    const drain = sc.score[child] + sc.score[wealth] + sc.score[officer];
    const ratio = help / (help + drain || 1);
    let level, label;
    if (ratio >= 0.62) { level = 'very-strong'; label = '태강(太强)'; }
    else if (ratio >= 0.52) { level = 'strong'; label = '신강(身强)'; }
    else if (ratio >= 0.45) { level = 'balanced'; label = '중화(中和)'; }
    else if (ratio >= 0.35) { level = 'weak'; label = '신약(身弱)'; }
    else { level = 'very-weak'; label = '태약(太弱)'; }
    return {
      help: help, drain: drain, ratio: ratio, level: level, label: label,
      groups: { 비겁: sc.score[de], 인성: sc.score[mother], 식상: sc.score[child], 재성: sc.score[wealth], 관성: sc.score[officer] },
      elements: { self: de, mother: mother, child: child, wealth: wealth, officer: officer }
    };
  }

  function yongsinAnalysis(dayStemIdx, sc, st, monthBranchIdx) {
    // 1) 억부(抑扶)
    let primary, secondary, reason;
    const g = st.groups;
    if (st.level === 'very-strong' || st.level === 'strong') {
      // 제압 → 관성, 소모 → 식상/재성
      if (g.관성 >= g.식상 && g.관성 >= g.재성) { primary = st.elements.officer; reason = '신강한 일간을 관성으로 제압'; }
      else if (g.재성 >= g.식상) { primary = st.elements.wealth; reason = '강한 일간의 기운을 재성으로 소모'; }
      else { primary = st.elements.child; reason = '강한 일간의 기운을 식상으로 설기'; }
      secondary = st.elements.wealth;
    } else if (st.level === 'very-weak' || st.level === 'weak') {
      if (g.인성 >= g.비겁) { primary = st.elements.mother; reason = '약한 일간을 인성으로 생조'; }
      else { primary = st.elements.self; reason = '약한 일간을 비겁으로 보강'; }
      secondary = st.elements.self === primary ? st.elements.mother : st.elements.self;
    } else {
      // 중화 — 부족한 오행 보충
      let min = 0;
      for (let i = 1; i < 5; i++) if (sc.score[i] < sc.score[min]) min = i;
      primary = min; secondary = (min + 4) % 5;
      reason = '오행이 고르므로 가장 부족한 기운을 보충';
    }
    // 2) 조후(調候) — 계절 보정
    const seasonal = { 11: '한겨울', 0: '한겨울', 1: '늦겨울', 2: '초봄', 3: '봄', 4: '늦봄', 5: '초여름', 6: '한여름', 7: '늦여름', 8: '초가을', 9: '가을', 10: '늦가을' };
    let johu = null;
    if ([11, 0, 1].includes(monthBranchIdx)) johu = { elem: 1, text: '겨울(수·한기)에 태어나 화(火) 기운으로 온기를 보충하는 것이 좋습니다.' };
    else if ([5, 6, 7].includes(monthBranchIdx)) johu = { elem: 4, text: '여름(화·열기)에 태어나 수(水) 기운으로 열을 식히는 것이 좋습니다.' };
    else if ([2, 3, 4].includes(monthBranchIdx)) johu = { elem: 3, text: '봄(목·습)에 태어나 금(金) 기운으로 결실을 맺는 것이 좋습니다.' };
    else johu = { elem: 0, text: '가을(금·건조)에 태어나 목(木) 기운으로 유연함을 더하는 것이 좋습니다.' };
    return {
      primary: primary, secondary: secondary, reason: reason,
      johu: johu, season: seasonal[monthBranchIdx] || '',
      gisin: (primary + 2) % 5,
      primaryName: ELEM_NAMES[primary], secondaryName: ELEM_NAMES[secondary], gisinName: ELEM_NAMES[(primary + 2) % 5]
    };
  }

  /** 출생 당시 표준시·서머타임 보정 (시계 시각 → 한국표준시 KST) */
  function historicalOffset(y, m, d) {
    // 1987·1988년 하계 서머타임 (UTC+10) → KST로 −60분
    if (y === 1987 && ((m > 5) || (m === 5 && d >= 10)) && ((m < 10) || (m === 10 && d <= 10))) {
      return { minutes: -60, label: '1987년 하계 서머타임' };
    }
    if (y === 1988 && ((m > 5) || (m === 5 && d >= 8)) && ((m < 10) || (m === 10 && d <= 9))) {
      return { minutes: -60, label: '1988년 하계 서머타임' };
    }
    // 1954-03-21 ~ 1961-08-09 : 동경 127.5° 표준시(UTC+8:30) → KST로 +30분
    const after1954 = (y > 1954) || (y === 1954 && ((m > 3) || (m === 3 && d >= 21)));
    const before1961 = (y < 1961) || (y === 1961 && ((m < 8) || (m === 8 && d <= 9)));
    if (after1954 && before1961) return { minutes: 30, label: '당시 표준시(동경 127.5°, UTC+8:30)' };
    return { minutes: 0, label: '' };
  }

  /**
   * 사주 계산 메인
   * input: { year, month, day, hour(0-23|null), minute, calendar:'solar'|'lunar', isLeap,
   *          gender:'male'|'female', solarTime:0|-30|-32, eot:boolean, jasi:'jo'|'ya' }
   */
  function calculate(input) {
    const cal = input.calendar || 'solar';
    let solarY = input.year, solarM = input.month, solarD = input.day;
    let lunarInfo = null;

    if (cal === 'lunar') {
      const jdn = lunarToJDN(input.year, input.month, input.day, !!input.isLeap);
      if (jdn === null) throw new Error('음력 날짜가 올바르지 않습니다. (윤달 여부를 확인해 주세요)');
      const ymd = ymdFromJDN(jdn);
      solarY = ymd.year; solarM = ymd.month; solarD = ymd.day;
      lunarInfo = { year: input.year, month: input.month, day: input.day, isLeap: !!input.isLeap };
    } else {
      const check = new Date(Date.UTC(solarY, solarM - 1, solarD));
      if (check.getUTCFullYear() !== solarY || check.getUTCMonth() !== solarM - 1 || check.getUTCDate() !== solarD) {
        throw new Error('존재하지 않는 날짜입니다.');
      }
      lunarInfo = solarToLunar(jdnFromYMD(solarY, solarM, solarD));
    }

    const timeKnown = input.hour !== null && input.hour !== undefined && input.hour !== '';
    let hour = timeKnown ? Number(input.hour) : 0;
    const minute = timeKnown ? Number(input.minute || 0) : 0;

    /* --- 시각 보정 (당시 표준시 → 진태양시) --- */
    let corrMinutes = 0;
    let eotMinutes = 0;
    let histMinutes = 0;
    let histLabel = '';
    if (timeKnown) {
      if (input.standardTime) {
        const hist = historicalOffset(solarY, solarM, solarD);
        histMinutes = hist.minutes; histLabel = hist.label;
      }
      const solarOffset = Number(input.solarTime || 0);
      corrMinutes = solarOffset + histMinutes;
      if (input.eot) {
        // 균시차 (Equation of Time) 근사 — 분 단위
        const jde = jdeFromKST(solarY, solarM, solarD, hour, minute, 0);
        const t = (jde - 2451545.0) / 365250.0;
        const L0 = norm360(280.4664567 + 360007.6982779 * t + 0.03032028 * t * t);
        const T = (jde - 2451545.0) / 36525.0;
        const Om = (125.04452 - 1934.136261 * T) * RAD;
        const Ls = (280.4665 + 36000.7698 * T) * RAD;
        const Lm = (218.3165 + 481267.8813 * T) * RAD;
        const dpsi = (-17.20 * Math.sin(Om) - 1.32 * Math.sin(2 * Ls) - 0.23 * Math.sin(2 * Lm) + 0.21 * Math.sin(2 * Om)) / 3600;
        const R = vsop({ 0: VSOP_EARTH.R0, 1: VSOP_EARTH.R1, 2: VSOP_EARTH.R2, 3: VSOP_EARTH.R3, 4: VSOP_EARTH.R4, 5: VSOP_EARTH.R5 }, t);
        const eps = (23.439291 - 0.0130042 * T) * RAD;
        const alpha = Math.atan2(Math.cos(eps) * Math.sin((L0 + dpsi) * RAD), Math.cos((L0 + dpsi) * RAD)) / RAD;
        let e = L0 - 0.0057183 - alpha + dpsi * Math.cos(eps);
        while (e > 180) e -= 360; while (e < -180) e += 360;
        eotMinutes = e * 4; // 도 → 분
      }
    }

    // 보정된 KST 시각
    let adjY = solarY, adjM = solarM, adjD = solarD, adjH = hour, adjMin = minute + corrMinutes + (input.eot ? eotMinutes : 0);
    let adjJDN = jdnFromYMD(adjY, adjM, adjD);
    if (timeKnown) {
      let totalMin = Math.round(adjH * 60 + adjMin);
      let dayShift = Math.floor(totalMin / 1440);
      totalMin = ((totalMin % 1440) + 1440) % 1440;
      adjJDN += dayShift;
      const ymd = ymdFromJDN(adjJDN);
      adjY = ymd.year; adjM = ymd.month; adjD = ymd.day;
      adjH = Math.floor(totalMin / 60); adjMin = totalMin % 60;
    }
    const jdKST = adjJDN - 0.5 + (timeKnown ? (adjH + adjMin / 60) / 24 : 12 / 24);

    /* --- 년주 (입춘 기준) --- */
    let sajuYear = adjY;
    const ip = ipchunJD(adjY);
    if (jdKST < ip) sajuYear = adjY - 1;
    const yearStemIdx = ((sajuYear - 4) % 10 + 10) % 10;
    const yearBranchIdx = ((sajuYear - 4) % 12 + 12) % 12;

    /* --- 월주 (12절입 기준) --- */
    const around = prevJeol(jdKST);
    const jeol = around.prev.term;
    // 절기 → 월지 매핑
    const jeolToBranch = { '소한': 1, '입춘': 2, '경칩': 3, '청명': 4, '입하': 5, '망종': 6, '소서': 7, '입추': 8, '백로': 9, '한로': 10, '입동': 11, '대설': 0 };
    const monthBranchIdx = jeolToBranch[jeol.name];
    const monthOrdinal = ((monthBranchIdx - 2 + 12) % 12) + 1; // 인월=1 ... 축월=12
    const monthStemIdx = (((yearStemIdx % 5) * 2 + 2) + (monthOrdinal - 1)) % 10;

    /* --- 일주 --- */
    let dayJDN = adjJDN;
    if (timeKnown && input.jasi === 'ya' && adjH >= 23) dayJDN += 1;
    if (!timeKnown) dayJDN = jdnFromYMD(adjY, adjM, adjD);
    const dayCycle = ((dayJDN + 49) % 60 + 60) % 60;
    const dayStemIdx = dayCycle % 10;
    const dayBranchIdx = dayCycle % 12;

    /* --- 시주 --- */
    let hourStemIdx = null, hourBranchIdx = null, hourName = null;
    if (timeKnown) {
      const hb = Math.floor(((adjH + 1) % 24) / 2);   // 23:00~00:59 → 자(0), 01:00~02:59 → 축(1)
      hourBranchIdx = hb;
      hourStemIdx = (dayStemIdx * 2 + hb) % 10;
      hourName = BRANCHES[hb] + '시';
    }

    const pillars = [
      { stemIdx: yearStemIdx, branchIdx: yearBranchIdx, label: '년주', labelHanja: '年柱' },
      { stemIdx: monthStemIdx, branchIdx: monthBranchIdx, label: '월주', labelHanja: '月柱' },
      { stemIdx: dayStemIdx, branchIdx: dayBranchIdx, label: '일주', labelHanja: '日柱' },
      { stemIdx: hourStemIdx, branchIdx: hourBranchIdx, label: '시주', labelHanja: '時柱' }
    ];

    const sc = elementScores(pillars.filter((p) => p.stemIdx !== null));
    const st = strengthAnalysis(dayStemIdx, sc);
    const ys = yongsinAnalysis(dayStemIdx, sc, st, monthBranchIdx);

    /* --- 12절기 정보 --- */
    const termsThisYear = solarTerms(solarY);
    const jeolNext = around.next;

    /* --- 대운 --- */
    const male = input.gender !== 'female';
    const yangYear = isYangStem(yearStemIdx);
    const forward = (male && yangYear) || (!male && !yangYear);
    let daysDiff = 0;
    if (forward) {
      daysDiff = (jeolNext ? jeolNext.jd : jdKST) - jdKST;
    } else {
      const prevJeolJD = around.prev.jd;
      daysDiff = jdKST - prevJeolJD;
    }
    const daewoonSuRaw = daysDiff / 3;
    const daewoonSu = Math.round(daewoonSuRaw * 10) / 10;

    // 대운 간지: 월주에서 순행/역행
    const monthCycle = (() => {
      for (let i = 0; i < 60; i++) if (i % 10 === monthStemIdx && i % 12 === monthBranchIdx) return i;
      return 0;
    })();
    const daewoonList = [];
    let startAge = Math.round(daewoonSuRaw);
    if (startAge < 1) startAge = 1;
    for (let i = 1; i <= 10; i++) {
      const cycleIdx = ((monthCycle + (forward ? i : -i)) % 60 + 60) % 60;
      const sIdx = cycleIdx % 10, bIdx = cycleIdx % 12;
      const age = startAge + (i - 1) * 10;
      daewoonList.push({
        order: i, age: age, year: solarY + age,
        stem: STEMS[sIdx], stemHanja: STEMS_H[sIdx], branch: BRANCHES[bIdx], branchHanja: BRANCHES_H[bIdx],
        stemElem: ELEM_NAMES[STEM_ELEM[sIdx]], branchElem: ELEM_NAMES[BRANCH_ELEM[bIdx]],
        stemGod: tenGod(dayStemIdx, sIdx), branchGod: tenGodOfBranch(dayStemIdx, bIdx),
        unseong: unseong(dayStemIdx, bIdx),
        cycleIdx: cycleIdx
      });
    }

    /* --- 세운 2026/2027 --- */
    const sewun = [2026, 2027].map((y) => {
      const s = ((y - 4) % 10 + 10) % 10, b = ((y - 4) % 12 + 12) % 12;
      const cycle = ((y - 4) % 60 + 60) % 60;
      return {
        year: y, stem: STEMS[s], stemHanja: STEMS_H[s], branch: BRANCHES[b], branchHanja: BRANCHES_H[b],
        stemElem: ELEM_NAMES[STEM_ELEM[s]], branchElem: ELEM_NAMES[BRANCH_ELEM[b]],
        stemGod: tenGod(dayStemIdx, s), branchGod: tenGodOfBranch(dayStemIdx, b),
        unseong: unseong(dayStemIdx, b),
        cycleIdx: cycle
      };
    });

    /* --- 원국 표시용 상세 --- */
    const gm = gongmang(dayCycle);
    const detailPillars = pillars.map((p, i) => {
      if (p.stemIdx === null) return { stem: null, branch: null, stemIdx: null, branchIdx: null, empty: true, label: p.label, labelHanja: p.labelHanja };
      const base = pillar(p.stemIdx, p.branchIdx);
      const jj = JIJANGGAN[p.branchIdx].map(([s, w]) => ({ stem: s, hanja: STEMS_H[stemIndex(s)], elem: ELEM_NAMES[STEM_ELEM[stemIndex(s)]], weight: w }));
      return {
        ...base,
        label: p.label, labelHanja: p.labelHanja,
        stemGod: i === 2 ? '일간' : tenGod(dayStemIdx, p.stemIdx),
        branchGod: tenGodOfBranch(dayStemIdx, p.branchIdx),
        jijanggan: jj,
        unseong: unseong(dayStemIdx, p.branchIdx),
        sinsal: twelveSinsal(yearBranchIdx, p.branchIdx),
        gongmang: gm.includes(BRANCHES[p.branchIdx]),
        stemElem: ELEM_NAMES[STEM_ELEM[p.stemIdx]],
        branchElem: ELEM_NAMES[BRANCH_ELEM[p.branchIdx]]
      };
    });

    return {
      input: input,
      solar: { year: solarY, month: solarM, day: solarD, hour: timeKnown ? hour : null, minute: timeKnown ? minute : 0 },
      lunar: lunarInfo,
      adjusted: { year: adjY, month: adjM, day: adjD, hour: timeKnown ? adjH : null, minute: timeKnown ? adjMin : 0, corrMinutes: corrMinutes, eotMinutes: eotMinutes, histMinutes: histMinutes, histLabel: histLabel },
      pillars: detailPillars,
      pillarsRaw: pillars,
      dayStemIdx: dayStemIdx,
      dayBranchIdx: dayBranchIdx,
      dayCycle: dayCycle,
      yearStemIdx: yearStemIdx,
      yearBranchIdx: yearBranchIdx,
      monthBranchIdx: monthBranchIdx,
      sajuYear: sajuYear,
      jeol: { name: jeol.name, hanja: jeol.hanja, time: jeol.time, next: jeolNext ? { name: jeolNext.term.name, time: jeolNext.term.time, jd: jeolNext.jd } : null },
      terms: termsThisYear,
      elements: sc,
      strength: st,
      yongsin: ys,
      daewoon: { forward: forward, daysDiff: daysDiff, number: daewoonSu, startAge: startAge, list: daewoonList },
      sewun: sewun,
      gongmang: gm
    };
  }

  /* ---------- 엔진 초기화 (VSOP87 데이터 주입) ---------- */
  function init(data) {
    data = data || (typeof SAJU_VSOP !== 'undefined' ? SAJU_VSOP : {});
    const map = { L0: 'L0', L1: 'L1', L2: 'L2', L3: 'L3', L4: 'L4', L5: 'L5', R0: 'R0', R1: 'R1', R2: 'R2', R3: 'R3', R4: 'R4', R5: 'R5' };
    Object.keys(map).forEach((k) => { if (data[k]) VSOP_EARTH[k] = data[k]; });
  }

  return {
    init: init,
    constants: { STEMS, STEMS_H, BRANCHES, BRANCHES_H, ELEM_NAMES, ELEM_HANJA, ELEM_COLORS, ELEM_COLORS_SOFT, TEN_GODS, JIJANGGAN, TERMS },
    calc: calculate,
    solarTerms: solarTerms,
    sunApparentLongitude: sunApparentLongitude,
    lunarToJDN: lunarToJDN,
    solarToLunar: solarToLunar,
    jdnFromYMD: jdnFromYMD,
    ymdFromJDN: ymdFromJDN,
    leapMonthOf: leapMonthOf,
    tenGod: tenGod,
    unseong: unseong,
    _jdeFromKST: jdeFromKST,
    _kstFromJDE: kstFromJDE
  };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = SajuEngine;
