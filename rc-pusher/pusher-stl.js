/* ============================================================================
   가변 푸셔 RC (Pod & Boom, 주익 1.0m~1.5m) — 사양(SPEC) + 순수 JS Binary STL 생성기
   - 의존: window.THREE (ShapeUtils.triangulateShape 만 사용, three.min.js 로드 후)
   - 모든 파츠는 Bambu Lab P1S 베드(256×256×256mm) 이내로 설계
   - 주익 길이(spanMm 1000~1500, 50mm 단위)에 따라 주익·스파·에일러론·리브(4/5/6개)·
     붐 길이·꼬리날개 면적·권장 파워팩·BOM·리브 STL이 즉시 다시 계산된다.
   좌표계(기체): x = 날개 스팬(오른쪽 +), y = 위(+), z = 꼬리 방향(+), 기수 = -z. 단위 mm
   ========================================================================== */
(function (global) {
  'use strict';

  var D2R = Math.PI / 180;

  /* ------------------------------------------------------------ 0. 사양 (주익 1.0m~1.5m 가변) */
  var SPAN_MIN = 1000, SPAN_MAX = 1500, SPAN_STEP = 50, SPAN_DEFAULT = 1200;
  var SPAN_BASE = 1200;            // 기준 설계 스팬(mm)
  var BOOM_Z0 = -250;              // 포드 기수 끝 = 붐 시작 z
  var PROP_CLEARANCE = 14.8;       // 프롭 최하단과 붐 상단(4mm) 사이 간격(mm)

  // 1200mm 기준 꼬리날개 원본 형상. 스팬이 바뀌면 매번 이 값에서 공학적으로 다시 스케일한다.
  var TAIL_BASE = {
    cross: {
      key: 'cross', name: '일반 십자형', short: '십자형', cg: 54, cgNote: '기준 54mm (34.5% MAC)',
      hstab: { span: 380, rootChord: 95, tipChord: 60, rootLE: 435, tipLE: 435, y: 0 },
      fin: { height: 150, rootChord: 100, tipChord: 55, rootLE: 430, tipLE: 470, y0: 4 },
      note: '기본형 · 붐 끝단에서 수직미익과 수평미익이 십자(+ 모양)로 교차'
    },
    t: {
      key: 't', name: 'T-테일', short: 'T-테일', cg: 55, cgNote: '55mm (35.2% MAC) · 고익 테일 보정',
      hstab: { span: 380, rootChord: 85, tipChord: 55, rootLE: 445, tipLE: 445, y: 158 },
      fin: { height: 150, rootChord: 105, tipChord: 60, rootLE: 425, tipLE: 465, y0: 4 },
      note: '수평미익을 수직미익 상단(T자)에 배치 · 착륙 충격 주의'
    },
    v: {
      key: 'v', name: 'V-테일', short: 'V-테일', cg: 52, cgNote: '52mm (33.3% MAC) · 러더베이터 믹스',
      includeDeg: 110, panelDeg: 35,
      vfin: { length: 195, rootChord: 105, tipChord: 65, rootLE: 425, tipLE: 465, rootX: 5, rootY: 4 },
      note: '포함각 110°(패널 35°) V자형 미익 · 피치·요를 러더베이터 믹스로'
    }
  };

  var SPEC = {
    span: 1200, halfSpan: 600, scale: 1, tailScale: 1, ribCount: 5,
    rootChord: 180, tipChord: 130,
    dihedralDeg: 3.5,
    wingLEz: -10, wingCenterY: 30,
    aileron: { x0: 350, x1: 590, hingeS: 0.78, span: 240 },
    sparMain: { w: 8, h: 6, s: 0.30 },
    sparSub: { d: 3, s: 0.62 },
    pod: { len: 220, w: 45, h: 50, z0: -250, z1: -30, wall: 2.2,
      capLen: 44, capT: 0.20, lipLen: 8, lipWall: 1.6, lipGap: 0.5 },   // 분리형 프론트 노즈 캡: 앞 44mm(t 0~0.20) · 결합 립 8mm
    boom: { w: 10, h: 8, len: 780, z0: -250, z1: 530 },
    motor: { z: 195, y: 95, len: 30, r: 14, propZ: 216, propD: 152.4, kv: 2300, model: '2205 2300KV',
      propLabel: '6×4"', battery: '3S 1300mAh', batterySpec: '약 72×35×20mm · 포드 220mm 내 수납',
      batteryWeight: 108, motorWeight: 28, propWeight: 11, big: false,
      powerPack: '2205 2300KV + 6×4" + 3S 1300mAh' },
    propClearance: PROP_CLEARANCE,
    cgFromLE: 54,
    spar: 'carbon',                 // 주익 뼈대: 'carbon'(카본 파이프 8×6 + Ø3 로드) | 'balsa'(발사목 5×5mm 쫄대 6줄 + 트러스 리브)
    cover: 'carbon',                // 스킨 재질: 'carbon'(카본 시트지 ~180g/㎡) | 'film'(열수축 필름 ~45g/㎡)
    tail: null
  };

  /* 발사목 5×5mm 쫄대 6줄 배치 — 리브 홈(5.2×5.2)과 3D 쫄대가 같은 좌표를 쓴다.
     s = 코드 비율(앞전 0 → 뒷전 1). 뒷전 스파는 에일러론 힌지(78% 코드) 앞 72%에 둔다. */
  var BALSA = { stick: 5.0, slot: 5.2, gap: 0.4, sLE: 0.08, sMain: 0.30, sSub: 0.52, sTE: 0.72, cutWall: 1.8, cutClear: 1.8 };
  var BALSA_SLOTS = [
    { key: 'le', name: '앞전', s: BALSA.sLE, mode: 'camber' },
    { key: 'mainTop', name: '메인 스파 상', s: BALSA.sMain, mode: 'upper' },
    { key: 'mainBot', name: '메인 스파 하', s: BALSA.sMain, mode: 'lower' },
    { key: 'subTop', name: '보조 스파 상', s: BALSA.sSub, mode: 'upper' },
    { key: 'subBot', name: '보조 스파 하', s: BALSA.sSub, mode: 'lower' },
    { key: 'te', name: '뒷전 스파', s: BALSA.sTE, mode: 'lower' }
  ];

  function round1(v) { return Math.round(v * 10) / 10; }
  function round2(v) { return Math.round(v * 100) / 100; }
  function round3(v) { return Math.round(v * 1000) / 1000; }
  function fmt(v) { return String(Math.round(v * 10) / 10); }
  function macOf(cr, ct) { var l = ct / cr; return (2 / 3) * cr * (1 + l + l * l) / (1 + l); }

  var MAC0 = macOf(180, 130);                     // 156.3mm — 익현 180→130 고정
  var WING_AC_Z = SPEC.wingLEz + 0.25 * MAC0;     // 주익 1/4 MAC z = 29.1mm
  // 1200mm 기준 십자형 수평미익 모멘트암(425.6mm) — 스팬 k배로 보정할 기준값
  var ARM0_CROSS = (TAIL_BASE.cross.hstab.rootLE + 0.25 * macOf(95, 60)) - WING_AC_Z;
  var OFF0_CROSS = TAIL_BASE.cross.hstab.rootChord - 0.25 * macOf(95, 60);

  function clampSpan(spanMm) {
    var v = Number(spanMm);
    if (!isFinite(v)) v = SPAN_DEFAULT;
    v = Math.round(v / SPAN_STEP) * SPAN_STEP;
    return Math.max(SPAN_MIN, Math.min(SPAN_MAX, v));
  }
  function ribCountFor(spanMm) { return spanMm <= 1150 ? 4 : spanMm <= 1350 ? 5 : 6; }
  function spanTrait(spanMm) {
    if (spanMm <= 1100) return { key: 'sport', label: '1.0~1.1m 기동·휴대형' };
    if (spanMm === 1150) return { key: 'sport', label: '1.0~1.1m 기동·휴대형 → 올라운드 전환' };
    if (spanMm <= 1300) return { key: 'allround', label: '1.2~1.3m 올라운드 균형' };
    if (spanMm === 1350) return { key: 'glide', label: '올라운드 균형 → 1.4~1.5m 장거리 활공형' };
    return { key: 'glide', label: '1.4~1.5m 장거리 활공형' };
  }

  /* 꼬리날개 스케일 — 붐 모멘트암이 스팬 비례(k)로 길어지면
     Vh = Sh·l/(Sw·MAC) ∝ Sh·k/k 이므로 수평미익 면적은 그대로 두고,
     Vv = Sv·l/(Sw·b) ∝ Sv·k/k² 이므로 수직미익은 선형 √k배(면적 k배)로 키워
     1200mm 기준 Vh·Vv를 유지한다. (V-테일은 피치 기준 Vh를 우선 유지) */
  function scaleTailConfigs(boomEnd, k) {
    var sV = Math.sqrt(k);           // 수직미익 선형 배율
    var out = {};
    ['cross', 't', 'v'].forEach(function (type) {
      var b = TAIL_BASE[type];
      var o = { key: b.key, name: b.name, short: b.short, cg: b.cg, cgNote: b.cgNote, note: b.note };
      if (b.includeDeg !== undefined) o.includeDeg = b.includeDeg;
      if (b.panelDeg !== undefined) o.panelDeg = b.panelDeg;
      if (b.hstab) {
        // 수평미익: 1200mm 치수 그대로 (뒷전만 붐 끝단에 맞춤)
        var le = round1(boomEnd - b.hstab.rootChord);
        var ty = b.hstab.y;
        if (type === 't') ty = round1(b.fin.y0 + b.fin.height * sV + 4);   // 수직미익 상단 + 4mm
        o.hstab = {
          span: b.hstab.span, rootChord: b.hstab.rootChord, tipChord: b.hstab.tipChord, rootLE: le,
          tipLE: round1(le + (b.hstab.tipLE - b.hstab.rootLE)), y: ty
        };
      }
      if (b.fin) {
        var frc = round1(b.fin.rootChord * sV), ftc = round1(b.fin.tipChord * sV);
        var fle = round1(boomEnd - frc);
        o.fin = {
          height: round1(b.fin.height * sV), rootChord: frc, tipChord: ftc, rootLE: fle,
          tipLE: round1(fle + (b.fin.tipLE - b.fin.rootLE) * sV), y0: b.fin.y0
        };
      }
      if (b.vfin) {
        var vle = round1(boomEnd - b.vfin.rootChord);
        o.vfin = {
          length: b.vfin.length, rootChord: b.vfin.rootChord, tipChord: b.vfin.tipChord, rootLE: vle,
          tipLE: round1(vle + (b.vfin.tipLE - b.vfin.rootLE)), rootX: b.vfin.rootX, rootY: b.vfin.rootY
        };
      }
      out[type] = o;
    });
    return out;
  }

  /* 권장 파워팩: 1.0~1.25m 2205 2300KV + 6×4" + 3S 1300 / 1.3~1.5m 2212 1400KV + 7×4" + 3S 1800 */
  function motorForSpan(spanMm) {
    var big = spanMm >= 1300;
    var propD = big ? 177.8 : 152.4;                          // 7×4" / 6×4"
    var y = round1(4 + PROP_CLEARANCE + propD / 2);           // 프롭 팁 간격 14.8mm 유지 (95 / 107.7)
    return big
      ? { z: 195, y: y, len: 30, r: 14, propZ: 216, propD: propD, kv: 1400, model: '2212 1400KV',
          propLabel: '7×4"', battery: '3S 1800mAh', batterySpec: '약 105×35×25mm · 포드 220mm 내 수납',
          batteryWeight: 150, motorWeight: 42, propWeight: 14, big: true,
          powerPack: '2212 1400KV + 7×4" + 3S 1800mAh' }
      : { z: 195, y: y, len: 30, r: 14, propZ: 216, propD: propD, kv: 2300, model: '2205 2300KV',
          propLabel: '6×4"', battery: '3S 1300mAh', batterySpec: '약 72×35×20mm · 포드 220mm 내 수납',
          batteryWeight: 108, motorWeight: 28, propWeight: 11, big: false,
          powerPack: '2205 2300KV + 6×4" + 3S 1300mAh' };
  }

  /* 스팬 적용 — SPEC·리브·꼬리·파워팩·BOM·가이드 문구를 한 번에 다시 계산 */
  function applySpan(spanMm) {
    spanMm = clampSpan(spanMm);
    var k = spanMm / SPAN_BASE, half = spanMm / 2;
    SPEC.span = spanMm; SPEC.halfSpan = half; SPEC.scale = k; SPEC.tailScale = Math.sqrt(k);
    SPEC.rootChord = 180; SPEC.tipChord = 130;

    // 에일러론: 반폭 비례 (내측 58.3% 지점 → 끝단 10mm 여유) — 1200mm에서 350~590mm(240mm)
    var ax0 = Math.round(half * 350 / 600), ax1 = Math.round(half - 10);
    SPEC.aileron = { x0: ax0, x1: ax1, hingeS: 0.78, span: ax1 - ax0 };

    // 리브: 1000~1150 4개 / 1200~1350 5개 / 1400~1500 6개, 코드 180→130 선형 보간
    var n = ribCountFor(spanMm);
    SPEC.ribCount = n;
    RIB_X.length = 0; RIB_CHORDS.length = 0;
    for (var i = 0; i < n; i++) {
      RIB_X.push(round1(25 + (half - 25) * i / (n - 1)));
      RIB_CHORDS.push(round1(180 - 50 * i / (n - 1)));
    }

    // 붐: 꼬리 모멘트암이 스팬 비례(k)가 되도록 길이 보정 (수평미익은 그대로)
    // 꼬리: 수평미익 유지 · 수직미익 선형 √k(면적 k배) → Vh·Vv 유지
    var boomEnd = WING_AC_Z + ARM0_CROSS * k + OFF0_CROSS;
    var boomLen = Math.round(boomEnd - BOOM_Z0);
    boomEnd = BOOM_Z0 + boomLen;
    SPEC.boom = { w: 10, h: 8, len: boomLen, z0: BOOM_Z0, z1: boomEnd };
    SPEC.tail = scaleTailConfigs(boomEnd, k);
    SPEC.motor = motorForSpan(spanMm);
    SPEC.cgFromLE = SPEC.tail.cross.cg;

    // BOM·가이드 문구도 새 스팬·구성으로 다시 계산
    refreshDerived();
    return getSpanInfo();
  }

  /* 스팬·꼬리·구성 변경 시 BOM·가이드 문구를 한 번에 다시 계산 */
  function refreshDerived() {
    var bom = computeBOM();
    BOM.length = 0; Array.prototype.push.apply(BOM, bom);
    var ptips = computePRINTS(), stips = computeSKIN_TIPS(), sutips = computeSETUP_TIPS();
    PRINTS.length = 0; Array.prototype.push.apply(PRINTS, ptips);
    SKIN_TIPS.length = 0; Array.prototype.push.apply(SKIN_TIPS, stips);
    SETUP_TIPS.length = 0; Array.prototype.push.apply(SETUP_TIPS, sutips);
    return bom;
  }
  function applyStructure(spar, cover) {
    if (spar === 'balsa' || spar === 'carbon') SPEC.spar = spar;
    if (cover === 'film' || cover === 'carbon') SPEC.cover = cover;
    refreshDerived();
    return getStructureInfo();
  }
  function structureDelta() {
    var k = SPEC.scale, ribN = SPEC.ribCount;
    var sparD = (Math.round(10 * k) + Math.round(2 * k)) - (Math.round(26 * k) + Math.round(10 * k));
    var ribD = SPEC.spar === 'balsa' ? -Math.round(8 * ribN / 5) : 0;
    var coverD = SPEC.cover === 'film' ? -Math.floor(63 * k + 1e-9) : 0;
    return { spar: sparD, rib: ribD, cover: coverD, total: sparD + ribD + coverD };
  }
  function getStructureInfo() {
    var info = getSpanInfo();
    return {
      spar: SPEC.spar, cover: SPEC.cover, sparLabel: sparLabel(SPEC.spar), coverLabel: coverLabel(SPEC.cover),
      delta: structureDelta(), weight: info.weight, loading: info.loading, areaDm2: info.wing.areaDm2,
      ribCount: info.ribCount, span: info.span
    };
  }

  function getSpanInfo() {
    var sw = (SPEC.rootChord + SPEC.tipChord) / 2 * SPEC.span;       // mm²
    var swDm = sw / 10000;
    var a = SPEC.aileron;
    var ailEach = a.span * ((chordAt(a.x0) + chordAt(a.x1)) / 2) * (1 - a.hingeS) / 10000;   // dm² (편측)
    var wt = { total: 0, air: 0, elec: 0, batt: 0, etc: 0 };
    BOM.forEach(function (b) {
      wt.total += b.w;
      if (b.group === 'batt') wt.batt += b.w;
      else if (b.group === 'air') wt.air += b.w;
      else if (b.group === 'elec') wt.elec += b.w;
      else wt.etc += b.w;
    });
    return {
      span: SPEC.span, halfSpan: SPEC.halfSpan, scale: SPEC.scale, tailScale: SPEC.tailScale,
      ribCount: SPEC.ribCount, ribChords: RIB_CHORDS.slice(), ribX: RIB_X.slice(),
      aileron: { x0: a.x0, x1: a.x1, span: a.span, eachDm2: round2(ailEach), bothDm2: round2(ailEach * 2) },
      boomLen: SPEC.boom.len, length: SPEC.boom.len, boomEnd: SPEC.boom.z1,
      wing: { areaDm2: round2(swDm), mac: round1(MAC0), ar: round2(SPEC.span * SPEC.span / sw), ailEachDm2: round2(ailEach), ailBothDm2: round2(ailEach * 2) },
      loading: round1(wt.total / swDm),
      weight: wt,
      motor: SPEC.motor,
      powerPack: SPEC.motor.powerPack,
      trait: spanTrait(SPEC.span),
      stlCount: 8 + SPEC.ribCount
    };
  }

  /* --------------------------------------------------- 1. Clark-Y 익형 */
  function clarkY(s) {
    s = Math.max(0, Math.min(1, s));
    var yt = 5 * 0.117 * (0.2969 * Math.sqrt(s) - 0.1260 * s - 0.3516 * s * s + 0.2843 * s * s * s - 0.1036 * s * s * s * s);
    var m = 0.035, p = 0.40;
    var yc = s < p ? (m / (p * p)) * (2 * p * s - s * s)
                   : (m / ((1 - p) * (1 - p))) * ((1 - 2 * p) + 2 * p * s - s * s);
    return { yc: yc, yt: yt, upper: yc + yt, lower: yc - yt };
  }
  function upperNorm(s) { return clarkY(s).upper; }
  function lowerNorm(s) { return clarkY(s).lower; }
  function chordAt(x) {
    return SPEC.rootChord - (SPEC.rootChord - SPEC.tipChord) * (Math.min(Math.abs(x), SPEC.halfSpan) / SPEC.halfSpan);
  }
  function dihedralOffset(x) { return Math.tan(SPEC.dihedralDeg * D2R) * x; }

  /* ------------------------------------------------- 1-b. 발사목 쫄대 홈 · 트러스 컷아웃 (리브 로컬 x=코드, y=높이 mm) */
  function balsaSlotCenter(c, slot) {
    var half = BALSA.slot / 2, cx = slot.s * c, i, x, s, y;
    if (slot.mode === 'camber') return [cx, clarkY(slot.s).yc * c];
    var x0 = cx - half, x1 = cx + half, N = 16;
    if (slot.mode === 'upper') {
      var mn = Infinity;
      for (i = 0; i <= N; i++) {
        x = x0 + (x1 - x0) * i / N; s = Math.max(0.01, Math.min(0.99, x / c));
        y = clarkY(s).upper * c; if (y < mn) mn = y;
      }
      return [cx, mn - BALSA.gap - half];
    }
    var mx = -Infinity;
    for (i = 0; i <= N; i++) {
      x = x0 + (x1 - x0) * i / N; s = Math.max(0.01, Math.min(0.99, x / c));
      y = clarkY(s).lower * c; if (y > mx) mx = y;
    }
    return [cx, mx + BALSA.gap + half];
  }
  /* 리브 하나(익현 c)의 발사목 형상: 사각 쫄대 홈 6개 + 트러스 경량화 컷아웃 3개 */
  function ribBalsaFeatures(c) {
    var slots = BALSA_SLOTS.map(function (sl) {
      var p = balsaSlotCenter(c, sl);
      return { key: sl.key, name: sl.name, cx: p[0], cy: p[1], w: BALSA.slot, h: BALSA.slot };
    });
    var wall = BALSA.cutWall, clear = BALSA.slot / 2 + BALSA.cutClear;
    function inner(x, upper) {
      var s = Math.max(0.02, Math.min(0.98, x / c));
      var y = clarkY(s)[upper ? 'upper' : 'lower'] * c;
      return upper ? y - wall : y + wall;
    }
    var bays = [[BALSA.sLE, BALSA.sMain], [BALSA.sMain, BALSA.sSub], [BALSA.sSub, BALSA.sTE]];
    var cutouts = [];
    bays.forEach(function (b) {
      var xL = b[0] * c + clear, xR = b[1] * c - clear;
      if (xR - xL < 5) return;
      var yApex = Math.round((inner(xL, true) + inner(xL, false)) / 2 * 100) / 100;
      var yHi = Math.round(inner(xR, true) * 100) / 100, yLo = Math.round(inner(xR, false) * 100) / 100;
      if (yHi - yLo < 1.5) return;
      cutouts.push([[xL, yApex], [xR, yHi], [xR, yLo]]);
    });
    return { slots: slots, cutouts: cutouts };
  }
  function sparLabel(s) { return s === 'balsa' ? '발사목 5×5mm 쫄대 6줄' : '카본 파이프 8×6mm'; }
  function coverLabel(c) { return c === 'film' ? '열수축 필름' : '카본 시트지'; }

  /* ------------------------------------------------- 2. 파생 제원 계산 */
  function tailStats(key) {
    var sw = (SPEC.rootChord + SPEC.tipChord) / 2 * SPEC.span;      // mm²
    var mac = macOf(SPEC.rootChord, SPEC.tipChord);
    var wingACz = SPEC.wingLEz + 0.25 * mac;
    var t = SPEC.tail[key || 'cross'];
    var out = { key: t.key, name: t.name, cg: t.cg, cgPct: round1(t.cg / mac * 100), note: t.note };

    function trap2(chords, spanOrHeight) { return (chords[0] + chords[1]) / 2 * spanOrHeight; }

    if (key === 'v') {
      var vf = t.vfin;
      var panel = trap2([vf.rootChord, vf.tipChord], vf.length);
      var total = panel * 2;
      var cosA = Math.cos(t.panelDeg * D2R), sinA = Math.sin(t.panelDeg * D2R);
      var hEq = total * cosA, vEq = total * sinA;
      var macV = macOf(vf.rootChord, vf.tipChord);
      var acZ = vf.rootLE + 0.25 * macV;
      var arm = acZ - wingACz;
      out.arm = Math.round(arm);
      out.hArea = hEq; out.vArea = vEq; out.totalTailArea = total;
      out.hAreaDm = round2(hEq / 10000);
      out.vAreaDm = round2(total / 10000);
      out.vEqDm = round2(vEq / 10000);
      out.vh = round2(hEq * arm / (sw * mac));
      out.vv = round3(vEq * arm / (sw * SPEC.span));
      out.lines = [
        ['V 미익 면적', round2(total / 10000) + ' dm² (2패널 · 패널 ' + fmt(vf.length) + 'mm)'],
        ['수평 환산', round2(hEq / 10000) + ' dm² · 수직 환산 ' + round2(vEq / 10000) + ' dm²'],
        ['V 포함각', t.includeDeg + '° (패널 ' + t.panelDeg + '°)'],
        ['꼬리 모멘트암', out.arm + 'mm · Vh ' + out.vh.toFixed(2) + ' / Vv ' + out.vv.toFixed(3)]
      ];
    } else {
      var hs = t.hstab, fn = t.fin;
      var hA = trap2([hs.rootChord, hs.tipChord], hs.span);
      var vA = trap2([fn.rootChord, fn.tipChord], fn.height);
      var macH = macOf(hs.rootChord, hs.tipChord);
      // 수평미익 1/4 MAC 위치 (T-테일은 수직미익 상단)
      var acZ = hs.rootLE + 0.25 * macH;
      var arm = acZ - wingACz;
      out.arm = Math.round(arm);
      out.hArea = hA; out.vArea = vA; out.totalTailArea = hA + vA;
      out.hAreaDm = round2(hA / 10000);
      out.vAreaDm = round2(vA / 10000);
      out.vh = round2(hA * arm / (sw * mac));
      out.vv = round3(vA * arm / (sw * SPEC.span));
      out.lines = [
        ['수평미익 면적', round2(hA / 10000) + ' dm² (' + fmt(hs.span) + '×' + fmt(hs.rootChord) + '→' + fmt(hs.tipChord) + ')'],
        ['수직미익 면적', round2(vA / 10000) + ' dm² (' + fmt(fn.height) + '×' + fmt(fn.rootChord) + '→' + fmt(fn.tipChord) + ')'],
        ['꼬리 모멘트암', out.arm + 'mm · Vh ' + out.vh.toFixed(2) + ' / Vv ' + out.vv.toFixed(3)]
      ];
    }
    var ailEach = SPEC.aileron.span * ((chordAt(SPEC.aileron.x0) + chordAt(SPEC.aileron.x1)) / 2) * (1 - SPEC.aileron.hingeS) / 10000;
    out.wing = {
      swDm: round2(sw / 10000), mac: round1(mac), span: SPEC.span, halfSpan: SPEC.halfSpan,
      ar: round2(SPEC.span * SPEC.span / sw),
      ailEach: round2(ailEach)
    };
    return out;
  }

  /* ================================================================
     3. Mesh — 삼각형 모음 + Binary STL
     ================================================================ */
  function Mesh() { this.tri = []; }
  Mesh.prototype.tri3 = function (a, b, c) {
    this.tri.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
  };
  Mesh.prototype.quad = function (a, b, c, d) {
    this.tri3(a, b, c); this.tri3(a, c, d);
  };
  Mesh.prototype.box = function (x0, x1, y0, y1, z0, z1) {
    if (x1 - x0 < 0.01 || y1 - y0 < 0.01 || z1 - z0 < 0.01) return;
    var A = [x0, y0, z0], B = [x1, y0, z0], C = [x1, y1, z0], D = [x0, y1, z0];
    var A2 = [x0, y0, z1], B2 = [x1, y0, z1], C2 = [x1, y1, z1], D2 = [x0, y1, z1];
    this.quad(A, D, C, B);       // bottom (-z)
    this.quad(A2, B2, C2, D2);   // top (+z)
    this.quad(A, B, B2, A2);     // front (-y)
    this.quad(D, D2, C2, C);     // back (+y)
    this.quad(A, A2, D2, D);     // left (-x)
    this.quad(B, C, C2, B2);     // right (+x)
  };
  Mesh.prototype.count = function () { return this.tri.length / 9; };
  Mesh.prototype.bbox = function () {
    var t = this.tri, mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
    for (var i = 0; i < t.length; i += 3) {
      for (var k = 0; k < 3; k++) {
        if (t[i + k] < mn[k]) mn[k] = t[i + k];
        if (t[i + k] > mx[k]) mx[k] = t[i + k];
      }
    }
    return { min: mn, max: mx, size: [mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]] };
  };

  function signedArea(poly) {
    var a = 0;
    for (var i = 0; i < poly.length; i++) {
      var p = poly[i], q = poly[(i + 1) % poly.length];
      a += p[0] * q[1] - q[0] * p[1];
    }
    return a / 2;
  }
  // 축 매핑 (순환치환 → 방향 보존)
  // axis 'z': (u,v,w)→(x=u,y=v,z=w) / 'x': (x=w,y=u,z=v) / 'y': (x=v,y=w,z=u)
  function mapPt(axis, u, v, w) {
    if (axis === 'x') return [w, u, v];
    if (axis === 'y') return [v, w, u];
    return [u, v, w];
  }
  /* 2D 다각형(구멍 포함)을 축 방향 a0..a1 로 압출 */
  Mesh.prototype.prism = function (poly, holes, a0, a1, axis) {
    axis = axis || 'z';
    var contour = poly.map(function (p) { return [p[0], p[1]]; });
    if (signedArea(contour) < 0) contour.reverse();
    var hls = (holes || []).map(function (h) {
      var c = h.map(function (p) { return [p[0], p[1]]; });
      if (signedArea(c) > 0) c.reverse();
      return c;
    });
    var all = contour.concat.apply(contour, hls);
    function toV2(pts) { return pts.map(function (p) { return new global.THREE.Vector2(p[0], p[1]); }); }
    var faces = global.THREE.ShapeUtils.triangulateShape(toV2(contour), hls.map(toV2));
    for (var f = 0; f < faces.length; f++) {
      var i0 = faces[f][0], i1 = faces[f][1], i2 = faces[f][2];
      var p0 = all[i0], p1 = all[i1], p2 = all[i2];
      var area2 = (p1[0] - p0[0]) * (p2[1] - p0[1]) - (p2[0] - p0[0]) * (p1[1] - p0[1]);
      if (Math.abs(area2) < 1e-9) continue;
      if (area2 < 0) { var tmp = i1; i1 = i2; i2 = tmp; p1 = all[i1]; p2 = all[i2]; }
      // top (+w)
      this.tri3(mapPt(axis, p0[0], p0[1], a1), mapPt(axis, p1[0], p1[1], a1), mapPt(axis, p2[0], p2[1], a1));
      // bottom (-w)
      this.tri3(mapPt(axis, p0[0], p0[1], a0), mapPt(axis, p2[0], p2[1], a0), mapPt(axis, p1[0], p1[1], a0));
    }
    var loops = [contour].concat(hls);
    for (var l = 0; l < loops.length; l++) {
      var lp = loops[l];
      for (var k = 0; k < lp.length; k++) {
        var a = lp[k], b = lp[(k + 1) % lp.length];
        this.quad(mapPt(axis, a[0], a[1], a0), mapPt(axis, b[0], b[1], a0),
                  mapPt(axis, b[0], b[1], a1), mapPt(axis, a[0], a[1], a1));
      }
    }
  };
  function circlePts(cx, cy, r, seg) {
    var out = [];
    for (var i = 0; i < seg; i++) {
      var a = i / seg * Math.PI * 2;
      out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return out;
  }
  function rectPts(cx, cy, w, h) {
    return [[cx - w / 2, cy - h / 2], [cx + w / 2, cy - h / 2], [cx + w / 2, cy + h / 2], [cx - w / 2, cy + h / 2]];
  }
  /* z 축 원통 (원형 구멍·보스) */
  Mesh.prototype.tubeZ = function (cx, cy, rOut, rIn, z0, z1, seg) {
    seg = seg || 20;
    var o = [], n = [];
    for (var i = 0; i < seg; i++) {
      var a = i / seg * Math.PI * 2;
      o.push([cx + Math.cos(a) * rOut, cy + Math.sin(a) * rOut]);
      n.push([cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn]);
    }
    for (var k = 0; k < seg; k++) {
      var k2 = (k + 1) % seg;
      var o0 = [o[k][0], o[k][1]], o1 = [o[k2][0], o[k2][1]], n0 = [n[k][0], n[k][1]], n1 = [n[k2][0], n[k2][1]];
      // outer wall
      this.quad([o0[0], o0[1], z0], [o1[0], o1[1], z0], [o1[0], o1[1], z1], [o0[0], o0[1], z1]);
      // inner wall
      this.quad([n0[0], n0[1], z0], [n0[0], n0[1], z1], [n1[0], n1[1], z1], [n1[0], n1[1], z0]);
      // top annulus (+z)
      this.quad([o0[0], o0[1], z1], [o1[0], o1[1], z1], [n1[0], n1[1], z1], [n0[0], n0[1], z1]);
      // bottom annulus (-z)
      this.quad([o0[0], o0[1], z0], [n0[0], n0[1], z0], [n1[0], n1[1], z0], [o1[0], o1[1], z0]);
    }
  };

  function stlBytes(mesh, name) {
    var n = mesh.count(), t = mesh.tri;
    var buf = new ArrayBuffer(84 + n * 50);
    var dv = new DataView(buf);
    var head = ('JIMAROMA RC PUSHER ' + (SPEC.span / 1000).toFixed(1) + 'm ' + (SPEC.spar === 'balsa' ? 'BALSA-5x5' : 'CARBON-8x6') + ' ' + (SPEC.cover === 'film' ? 'FILM' : 'CARBON-SHEET') + ' / ' + (name || '')).substr(0, 79);
    for (var i = 0; i < head.length; i++) dv.setUint8(i, head.charCodeAt(i));
    dv.setUint32(80, n, true);
    var off = 84;
    for (var k = 0; k < n; k++) {
      var o = k * 9;
      var ax = t[o], ay = t[o + 1], az = t[o + 2];
      var bx = t[o + 3], by = t[o + 4], bz = t[o + 5];
      var cx = t[o + 6], cy = t[o + 7], cz = t[o + 8];
      var ux = bx - ax, uy = by - ay, uz = bz - az;
      var vx = cx - ax, vy = cy - ay, vz = cz - az;
      var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      var len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      dv.setFloat32(off, nx / len, true); off += 4;
      dv.setFloat32(off, ny / len, true); off += 4;
      dv.setFloat32(off, nz / len, true); off += 4;
      dv.setFloat32(off, ax, true); off += 4; dv.setFloat32(off, ay, true); off += 4; dv.setFloat32(off, az, true); off += 4;
      dv.setFloat32(off, bx, true); off += 4; dv.setFloat32(off, by, true); off += 4; dv.setFloat32(off, bz, true); off += 4;
      dv.setFloat32(off, cx, true); off += 4; dv.setFloat32(off, cy, true); off += 4; dv.setFloat32(off, cz, true); off += 4;
      dv.setUint16(off, 0, true); off += 2;
    }
    return buf;
  }

  /* ================================================================
     4. 파츠 빌더
     ================================================================ */

  /* --- 포드 단면 프로필 (t: 0=기수, 1=꼬리) --- */
  function podProfile(t) {
    var nose = 0.22, f, g, u;
    if (t < nose) { u = 1 - t / nose; f = Math.sqrt(Math.max(0, 1 - u * u)); }
    else if (t <= 0.80) f = 1;
    else f = 1 - 0.12 * (t - 0.80) / 0.20;
    if (t < nose) { u = 1 - t / nose; g = Math.sqrt(Math.max(0, 1 - u * u)); }
    else if (t <= 0.55) g = 1;
    else g = 1 - 0.16 * (t - 0.55) / 0.45;
    return { a: Math.max(1.8, 22.5 * f), b: Math.max(2.0, 25 * g) };
  }

  /* --- 노즈 포드 냉각 공기 흡입(노즈 캡) · 배기(포드 본체·해치) 슬롯 컷아웃 정의 ---
     셸 그리드 셀(i: z 방향, k: 둘레 방향)을 통째로 건너뛰어 실제 관통 슬롯을 만든다.
     · 노즈 캡(앞 44mm): N=12 (3.67mm/셀) · K=48 (7.5°/셀)
     · 포드 본체·해치(t 0.20~1.0, z 44~220mm): N=26 (6.77mm/셀) · K=18 (10°/셀) */
  var POD_GRID = { cap: { N: 12, K: 48 }, body: { N: 26, K: 18 }, hatch: { N: 26, K: 18 } };
  var POD_WINDOWS = {
    // 노즈 캡 공기 흡입 슬롯 3개: 좌·우 측면(약 18.3×5.0mm) + 상면 앞쪽(약 5~9×14.7mm)
    intake: [
      { name: '우측면 흡입', i0: 3, i1: 7, k0: 47, k1: 0 },
      { name: '좌측면 흡입', i0: 3, i1: 7, k0: 23, k1: 24 },
      { name: '상면 흡입', i0: 2, i1: 5, k0: 10, k1: 13 }
    ],
    // 포드 본체 배기 슬롯 6개: 좌·우 상측면(림 아래 10~20°) 각 3개 (약 13.5×3.9mm)
    exhaustSide: [
      { i0: 16, i1: 17, k0: 1, k1: 1 }, { i0: 19, i1: 20, k0: 1, k1: 1 }, { i0: 22, i1: 23, k0: 1, k1: 1 },
      { i0: 16, i1: 17, k0: 16, k1: 16 }, { i0: 19, i1: 20, k0: 16, k1: 16 }, { i0: 22, i1: 23, k0: 16, k1: 16 }
    ],
    // 해치 뒤쪽 상면 배기 슬롯 3개: 정상 80~100° (약 7.4×13.5mm)
    exhaustTop: [
      { i0: 16, i1: 17, k0: 8, k1: 9 }, { i0: 19, i1: 20, k0: 8, k1: 9 }, { i0: 22, i1: 23, k0: 8, k1: 9 }
    ]
  };
  function winSpan(w, K) { return (w.k1 - w.k0 + K) % K; }
  function cellInWin(i, k, w, K) {
    return i >= w.i0 && i <= w.i1 && ((k - w.k0 + K) % K) <= winSpan(w, K);
  }
  function cellInAnyWin(i, k, wins, K) {
    for (var j = 0; j < wins.length; j++) if (cellInWin(i, k, wins[j], K)) return true;
    return false;
  }
  function winCells(w, K) {
    var n = winSpan(w, K), ks = [];
    for (var j = 0; j <= n; j++) ks.push((w.k0 + j) % K);
    return ks;
  }
  /* 잘라낸 창 둘레에 셸 두께(벽면)를 세워 관통구 테두리를 닫는다 */
  function addWinWalls(m, O, I, w, K) {
    var ks = winCells(w, K), kFirst = w.k0 % K, kLastNext = (w.k1 + 1) % K, i, j;
    [kFirst, kLastNext].forEach(function (kk) {
      for (i = w.i0; i <= w.i1; i++) m.quad(O[i][kk], O[i + 1][kk], I[i + 1][kk], I[i][kk]);
    });
    [w.i0, w.i1 + 1].forEach(function (ii) {
      for (j = 0; j < ks.length; j++) m.quad(O[ii][ks[j]], O[ii][ks[j] + 1], I[ii][ks[j] + 1], I[ii][ks[j]]);
    });
  }
  function ringPts(a, b, z, dy, K) {
    var out = [];
    for (var k = 0; k <= K; k++) {
      var ang = (k / K) * Math.PI * 2;
      out.push([a * Math.cos(ang), dy + b * Math.sin(ang), z]);
    }
    return out;
  }

  /* ① 노즈 포드 본체 (하단 선체, 개구부가 위) — 앞 44mm(노즈 캡) 분리 후 176×45×50, 뒤쪽 좌우 상측면 배기 슬롯 6개 */
  function buildPodBody() {
    var m = new Mesh();
    var G = POD_GRID.body, N = G.N, K = G.K, wall = SPEC.pod.wall, L = SPEC.pod.len, T0 = SPEC.pod.capT;
    var O = [], I = [];
    for (var i = 0; i <= N; i++) {
      var t = T0 + (1 - T0) * i / N, pr = podProfile(t);
      var a = pr.a, b = pr.b;
      var a2 = Math.max(0.5, a - wall), b2 = Math.max(0.5, b - wall);
      var ro = [], ri = [];
      for (var k = 0; k <= K; k++) {
        var ang = -(k / K) * Math.PI; // 0(오른쪽) → -π(왼쪽), 아래로
        var z = t * L;
        ro.push([a * Math.cos(ang), 25 + b * Math.sin(ang), z]);
        ri.push([a2 * Math.cos(ang), 25 + b2 * Math.sin(ang), z]);
      }
      O.push(ro); I.push(ri);
    }
    for (var i2 = 0; i2 < N; i2++) {
      for (var k2 = 0; k2 < K; k2++) {
        if (cellInAnyWin(i2, k2, POD_WINDOWS.exhaustSide, K)) continue;
        // outer
        m.quad(O[i2][k2], O[i2 + 1][k2], O[i2 + 1][k2 + 1], O[i2][k2 + 1]);
        // inner (reverse)
        m.quad(I[i2][k2], I[i2][k2 + 1], I[i2 + 1][k2 + 1], I[i2 + 1][k2]);
      }
    }
    POD_WINDOWS.exhaustSide.forEach(function (w) { addWinWalls(m, O, I, w, K); });
    // 좌·우 림 (y=25 평면, +Y)
    for (var i3 = 0; i3 < N; i3++) {
      m.quad(O[i3][0], I[i3][0], I[i3 + 1][0], O[i3 + 1][0]);
      m.quad(O[i3][K], O[i3 + 1][K], I[i3 + 1][K], I[i3][K]);
    }
    // 앞 개구부 림(노즈 캡 결합 자리, z=44: -z) · 꼬리 캡 (z=L: +z)
    for (var k3 = 0; k3 < K; k3++) {
      m.quad(O[0][k3], O[0][k3 + 1], I[0][k3 + 1], I[0][k3]);
      m.quad(O[N][k3], I[N][k3], I[N][k3 + 1], O[N][k3 + 1]);
    }
    return m;
  }

  /* ② 노즈 캐노피 해치 (상단 돔, 개구부가 아래) 176×45×25 — 앞 44mm(노즈 캡) 분리, 뒤쪽 상면 배기 슬롯 3개 */
  function buildHatch() {
    var m = new Mesh();
    var G = POD_GRID.hatch, N = G.N, K = G.K, wall = SPEC.pod.wall, L = SPEC.pod.len, T0 = SPEC.pod.capT;
    var O = [], I = [];
    for (var i = 0; i <= N; i++) {
      var t = T0 + (1 - T0) * i / N, pr = podProfile(t);
      var a = pr.a, b = pr.b;
      var a2 = Math.max(0.5, a - wall), b2 = Math.max(0.5, b - wall);
      var ro = [], ri = [];
      for (var k = 0; k <= K; k++) {
        var ang = (k / K) * Math.PI; // 0(오른쪽) → +π(왼쪽), 위로
        var z = t * L;
        ro.push([a * Math.cos(ang), b * Math.sin(ang), z]);
        ri.push([a2 * Math.cos(ang), b2 * Math.sin(ang), z]);
      }
      O.push(ro); I.push(ri);
    }
    for (var i2 = 0; i2 < N; i2++) {
      for (var k2 = 0; k2 < K; k2++) {
        if (cellInAnyWin(i2, k2, POD_WINDOWS.exhaustTop, K)) continue;
        // outer: 위쪽 바깥 → 반대 순서
        m.quad(O[i2][k2], O[i2][k2 + 1], O[i2 + 1][k2 + 1], O[i2 + 1][k2]);
        // inner
        m.quad(I[i2][k2], I[i2 + 1][k2], I[i2 + 1][k2 + 1], I[i2][k2 + 1]);
      }
    }
    POD_WINDOWS.exhaustTop.forEach(function (w) { addWinWalls(m, O, I, w, K); });
    // 림 (y=0, +Y)
    for (var i3 = 0; i3 < N; i3++) {
      m.quad(O[i3][0], I[i3][0], I[i3 + 1][0], O[i3 + 1][0]);
      m.quad(O[i3][K], O[i3 + 1][K], I[i3 + 1][K], I[i3][K]);
    }
    for (var k3 = 0; k3 < K; k3++) {
      m.quad(O[0][k3], I[0][k3], I[0][k3 + 1], O[0][k3 + 1]);
      m.quad(O[N][k3], O[N][k3 + 1], I[N][k3 + 1], I[N][k3]);
    }
    return m;
  }

  /* ③ 프론트 노즈 캡 (분리형 · 앞 44mm) — 앞쪽 유선형 콘 + 결합 립(8mm) + 냉각 공기 흡입 슬롯 3개(관통) + 좌우 볼트/자석 탭 */
  function buildNoseCap() {
    var m = new Mesh();
    var P = SPEC.pod, wall = P.wall, L = P.len, T1 = P.capT, DY = 25;
    var G = POD_GRID.cap, N = G.N, K = G.K;
    var O = [], I = [];
    for (var i = 0; i <= N; i++) {
      var t = T1 * i / N, pr = podProfile(t), a = pr.a, b = pr.b;
      var a2 = Math.max(0.5, a - wall), b2 = Math.max(0.5, b - wall);
      var ro = [], ri = [];
      for (var k = 0; k <= K; k++) {
        var ang = (k / K) * Math.PI * 2, z = t * L;
        ro.push([a * Math.cos(ang), DY + b * Math.sin(ang), z]);
        ri.push([a2 * Math.cos(ang), DY + b2 * Math.sin(ang), z]);
      }
      O.push(ro); I.push(ri);
    }
    for (var i2 = 0; i2 < N; i2++) {
      for (var k2 = 0; k2 < K; k2++) {
        if (cellInAnyWin(i2, k2, POD_WINDOWS.intake, K)) continue;
        m.quad(O[i2][k2], O[i2][k2 + 1], O[i2 + 1][k2 + 1], O[i2 + 1][k2]);   // 바깥면(바깥 방향)
        m.quad(I[i2][k2], I[i2 + 1][k2], I[i2 + 1][k2 + 1], I[i2][k2 + 1]);   // 안쪽면(안쪽 방향)
      }
    }
    POD_WINDOWS.intake.forEach(function (w) { addWinWalls(m, O, I, w, K); });
    // 기수 끝(z=0) — 벽 두께 고리 + 가운데 팬으로 닫는다
    for (var k3 = 0; k3 < K; k3++) {
      m.quad(O[0][k3], O[0][k3 + 1], I[0][k3 + 1], I[0][k3]);
      m.tri3([0, DY, 0], I[0][k3 + 1], I[0][k3]);
    }
    // 뒤쪽 결합면(z=44, +z): 캡 벽 두께 고리
    for (var k4 = 0; k4 < K; k4++) m.quad(O[N][k4], I[N][k4], I[N][k4 + 1], O[N][k4 + 1]);

    // 결합 립(포드 본체·해치 안쪽으로 끼워지는 슬리브) — z 44 → 52 (+8mm)
    var prE = podProfile(T1), aE = prE.a - wall, bE = prE.b - wall;
    var aL = aE - P.lipGap, bL = bE - P.lipGap, aLi = aL - P.lipWall, bLi = bL - P.lipWall;
    var zR = T1 * L, zL = zR + P.lipLen;
    var rLo = ringPts(aL, bL, zR, DY, K), rLo2 = ringPts(aL, bL, zL, DY, K);
    var rLi = ringPts(aLi, bLi, zR, DY, K), rLi2 = ringPts(aLi, bLi, zL, DY, K);
    for (var k5 = 0; k5 < K; k5++) {
      m.quad(I[N][k5], rLo[k5], rLo[k5 + 1], I[N][k5 + 1]);     // 단차 고리(+z)
      m.quad(rLo[k5], rLo[k5 + 1], rLo2[k5 + 1], rLo2[k5]);     // 립 바깥벽
      m.quad(rLi[k5], rLi2[k5], rLi2[k5 + 1], rLi[k5 + 1]);     // 립 안쪽벽
      m.quad(rLo2[k5], rLi2[k5], rLi2[k5 + 1], rLo2[k5 + 1]);   // 립 끝단(+z)
    }

    // 좌·우 볼트/자석 탭 (M3 볼트 Ø2.8 관통홀) — y 20.5~29.5, z 32~44, x ±20.5~24.5
    [1, -1].forEach(function (sgn) {
      var poly = rectPts(DY, 38, 9, 12);
      var hole = [circlePts(DY, 38, 1.4, 12)];
      if (sgn > 0) m.prism(poly, hole, 20.5, 24.5, 'x');
      else m.prism(poly, hole, -24.5, -20.5, 'x');
    });
    return m;
  }

  /* ③-a 주익 중앙 새들 (3.5° 상반각 크래들) 90×6.8×80 */
  function buildSaddle() {
    var m = new Mesh();
    var poly = [[-45, 0], [45, 0], [45, 6.75], [0, 4], [-45, 6.75]];
    m.prism(poly, [], 0, 80, 'z');
    return m;
  }

  /* ③-b 푸셔 파일런 + 모터 마운트 (STL: x=기체 z-85, y=기체 y-30, z=기체 x+16) */
  function buildPylon() {
    var m = new Mesh();
    // 1.3m 이상(2212 + 7×4" 프롭)은 프롭 간격 14.8mm를 지키려고 모터를 dy만큼 올린다
    var dy = SPEC.motor.y - 95;
    var my = SPEC.motor.y - 30;                 // 모터 중심 STL y (기본 65)
    // 세로 거싯 프로필 (STL x = 기체 z - 85, STL y = 기체 y - 30), 두께 12 (STL z 0..12)
    var body = [[0, 12], [65, 8], [95, 50 + dy], [95, 80 + dy], [77, 80 + dy], [45, 32 + dy * 0.5], [0, 22]];
    m.prism(body, [], 0, 12, 'z');
    // 모터 마운트 플레이트: 기체 z 174..180, 모터 중심 ±14 (세로) × ±16 (좌우)
    var platePoly = rectPts(my, 0, 28, 32);
    var holes = [
      circlePts(my, 0, 3.0, 16),                 // 센터 보어 Ø6
      circlePts(my - 9.5, -8, 1.8, 10), circlePts(my - 9.5, 8, 1.8, 10),
      circlePts(my + 9.5, -8, 1.8, 10), circlePts(my + 9.5, 8, 1.8, 10)
    ];
    m.prism(platePoly, holes, 89, 95, 'x');
    // 거싯-플레이트 접합 보강 플랜지 (기체 x -9..+9)
    m.prism([[75, 46 + dy], [95, 51 + dy], [95, 79 + dy], [75, 74 + dy]], [], -3, 15, 'z');
    return m;
  }

  /* ④ Clark-Y 리브 (R1 180 ~ R5 130), 두께 3
     - 카본 뼈대: 8.4×6.4 스파 홀 + Ø3.4 보조로드 홀
     - 발사목 뼈대: 5.2×5.2 사각 쫄대 홈 6개 + 트러스 경량화 컷아웃 3개 */
  function ribContour(c) {
    var pts = [], n = 16, i, s;
    for (i = 0; i <= n; i++) {
      s = i / n;
      pts.push([s * c, upperNorm(s) * c + 0.6 * Math.pow(s, 8)]);
    }
    for (i = n; i >= 1; i--) {
      s = i / n;
      pts.push([s * c, lowerNorm(s) * c - 0.6 * Math.pow(s, 8)]);
    }
    return pts;
  }
  function buildRib(c) {
    var m = new Mesh();
    var contour = ribContour(c);
    var holes;
    if (SPEC.spar === 'balsa') {
      var f = ribBalsaFeatures(c);
      holes = f.slots.map(function (s) { return rectPts(s.cx, s.cy, s.w, s.h); }).concat(f.cutouts);
    } else {
      var ySpar = clarkY(SPEC.sparMain.s).yc * c;
      var yRod = clarkY(SPEC.sparSub.s).yc * c;
      holes = [
        rectPts(SPEC.sparMain.s * c, ySpar, SPEC.sparMain.w + 0.4, SPEC.sparMain.h + 0.4),  // 8.4 × 6.4
        circlePts(SPEC.sparSub.s * c, yRod, SPEC.sparSub.d / 2 + 0.2, 12)                  // Ø3.4
      ];
    }
    m.prism(contour, holes, 0, 3, 'z');
    return m;
  }

  /* ⑤-a 서보 포켓 (9g 서보 23×12 홀) 44×28×3 */
  function buildServoPocket() {
    var m = new Mesh();
    var poly = rectPts(0, 0, 44, 28);
    var holes = [
      rectPts(0, 0, 23.6, 12.6),
      circlePts(-18.5, -10, 1.15, 10), circlePts(18.5, -10, 1.15, 10),
      circlePts(-18.5, 10, 1.15, 10), circlePts(18.5, 10, 1.15, 10)
    ];
    m.prism(poly, holes, 0, 3, 'z');
    return m;
  }
  /* ⑤-b 컨트롤 혼 (피벗 보스 + 3홀 암) 35×10×3 */
  function buildHorn() {
    var m = new Mesh();
    var poly = [[7, 4.6], [11, 2.6], [31, 2.0], [34.5, 0], [31, -2.0], [11, -2.6], [7, -4.6], [0, -4.6], [-0.6, 0], [0, 4.6]];
    var holes = [
      circlePts(3, 0, 1.35, 12),
      circlePts(14, 0, 1.05, 10), circlePts(21, 0, 1.05, 10), circlePts(28, 0, 1.05, 10)
    ];
    m.prism(poly, holes, 0, 3, 'z');
    return m;
  }

  /* ⑥ 꼬리날개 붐 클램프 — 3종 지오메트리 */
  function buildTailClamp(type) {
    var m = new Mesh();
    var HX = 17, HY = 12, bw = SPEC.boom.w / 2 + 0.2, bh = SPEC.boom.h / 2 + 0.2; // 5.2 × 4.2
    var slot = 1.7;      // 미익 3mm + 여유 0.4 → ±1.7
    var L = 45;
    function bx(x0, x1, y0, y1, z0, z1) { m.box(x0, x1, y0, y1, z0, z1); }

    if (type === 'cross') {
      // 십자형: 붐 터널 + 상단 수직미익 슬롯 + 좌우 수평미익 슬롯
      bx(-HX, HX, -HY, -bh, 0, L);                 // 바닥
      bx(-HX, -bw, -bh, -slot, 0, L);              // 좌 하
      bx(-HX, -bw, slot, bh, 0, L);                // 좌 상
      bx(bw, HX, -bh, -slot, 0, L);                // 우 하
      bx(bw, HX, slot, bh, 0, L);                  // 우 상
      bx(-HX, -slot, bh, HY, 0, L);                // 상 좌
      bx(slot, HX, bh, HY, 0, L);                  // 상 우
      return m;
    }
    if (type === 't') {
      // 1) 붐 클램프(수직미익 슬롯만)
      bx(-HX, HX, -HY, -bh, 0, L);
      bx(-HX, -bw, -bh, bh, 0, L);
      bx(bw, HX, -bh, bh, 0, L);
      bx(-HX, -slot, bh, HY, 0, L);
      bx(slot, HX, bh, HY, 0, L);
      // 2) T-요크(수직미익 상단 크래들 — 수평미익 3mm 슬롯) : z 60..115 에 따로 배치
      var z0 = 60, z1 = 115;
      bx(-14, -slot, -14, 0, z0, z1);              // 좌 벽 (수직미익 끼움)
      bx(slot, 14, -14, 0, z0, z1);                // 우 벽
      bx(-22, 22, 0, 2.5, z0, z1);                 // 테이블
      bx(-22, 22, 5.9, 7.9, z0, z1);               // 상단 리드 (슬롯 위)
      bx(-22, -18, 2.5, 5.9, z0, z1);              // 좌 포스트
      bx(18, 22, 2.5, 5.9, z0, z1);                // 우 포스트
      return m;
    }
    if (type === 'v') {
      // 붐 슬리브
      bx(-10, 10, -10, -bh, 0, L);
      bx(-10, 10, bh, 10, 0, L);
      bx(-10, -bw, -bh, bh, 0, L);
      bx(bw, 10, -bh, bh, 0, L);
      // ±35° V 채널 (포함각 110°) — 로컬 (u:패널 바깥, v:두께방향)
      var ang = SPEC.tail.v.panelDeg * D2R;
      function channel(sign) {
        var dx = sign * Math.cos(ang), dy = Math.sin(ang);       // 패널 방향 (좌우 대칭)
        var nx = -sign * Math.sin(ang), ny = Math.cos(ang);      // 패널에 수직인 두께 방향
        var ox = sign * 4, oy = 8;
        function rrect(uc, vc, wu, wv) {
          var cx = ox + dx * uc + nx * vc, cy = oy + dy * uc + ny * vc;
          var pts = [], sgn = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
          for (var i = 0; i < 4; i++) {
            pts.push([cx + dx * sgn[i][0] * wu / 2 + nx * sgn[i][1] * wv / 2,
                      cy + dy * sgn[i][0] * wu / 2 + ny * sgn[i][1] * wv / 2]);
          }
          return pts;
        }
        m.prism(rrect(1.25, 0, 2.5, 12), [], 0, L, 'z');         // 바닥판 u 0..2.5
        m.prism(rrect(14.25, -3.9, 23.5, 4.2), [], 0, L, 'z');    // 벽 -6..-1.8
        m.prism(rrect(14.25, 3.9, 23.5, 4.2), [], 0, L, 'z');     // 벽 1.8..6
      }
      channel(1); channel(-1);
      return m;
    }
    return m;
  }

  /* ⑦ 카본 스파 조이너 (8×6 스파 소켓 80mm + 3mm 로드 소켓 50mm) */
  function buildJoiner() {
    var m = new Mesh();
    var HX = 7, HY = 6, hw = SPEC.sparMain.w / 2 + 0.2, hh = SPEC.sparMain.h / 2 + 0.2; // 4.2 × 3.2
    // 8×6 조이너 (외 14×12, 내 8.4×6.4, 길이 80)
    m.box(-HX, HX, -HY, -hh, 0, 80);
    m.box(-HX, HX, hh, HY, 0, 80);
    m.box(-HX, -hw, -hh, hh, 0, 80);
    m.box(hw, HX, -hh, hh, 0, 80);
    // 3mm 로드 커플러 (외 Ø6.5 / 내 Ø3.4, 길이 50) — x=+22 로 분리 배치
    m.tubeZ(22, 0, 3.25, 1.7, 0, 50, 16);
    return m;
  }
  /* ⑦-b 발사목 사각 스파 조이너 — 150mm 길이, 상·하 메인 스파 5.2×5.2 사각 소켓 2개 (축 = 스팬 x) */
  function buildJoinerBalsa() {
    var m = new Mesh();
    var c = SPEC.rootChord;
    var half = BALSA.slot / 2;
    var top = balsaSlotCenter(c, BALSA_SLOTS[1]), bot = balsaSlotCenter(c, BALSA_SLOTS[2]);
    var sep = top[1] - bot[1];                       // 상·하 메인 스파 간격 (15.1mm)
    var wall = 2.4, hOut = sep + BALSA.slot + 2 * wall, wOut = 14;
    var poly = rectPts(0, 0, hOut, wOut);            // (u=y, v=z) → axis 'x' 매핑 (x=w, y=u, z=v)
    var holes = [rectPts(sep / 2, 0, BALSA.slot, BALSA.slot), rectPts(-sep / 2, 0, BALSA.slot, BALSA.slot)];
    m.prism(poly, holes, -75, 75, 'x');
    return m;
  }

  /* ================================================================
     5. 파츠 카탈로그
     ================================================================ */
  /* 리브 코드·x 위치 — applySpan()이 스팬에 맞게 다시 채운다 (1200mm: R1 180 → R5 130, 편측 5개) */
  var RIB_CHORDS = [180, 167.5, 155, 142.5, 130];
  var RIB_X = [25, 168.75, 312.5, 456.25, 600];

  var TIPS = {
    common: '레이어 0.2mm · 인필 15~20% · 3 walls · PLA+ 또는 PETG (열·강도 중요 부품)',
    pod: '레이어 0.2mm · 인필 15% · 3 walls · 개구부가 위로 오게 놓고 앞 개구부·꼬리만 서포트 · 뒤쪽 배기 슬롯(관통)은 서포트 없이 지나감',
    noseCap: '레이어 0.2mm · 인필 15~20% · 3 walls · 뒤쪽 결합 립(8mm)이 위로 가게 세워 출력 · 흡입 슬롯 3곳은 브리지로 무서포트 · 착지 충격 흡수엔 TPU/PETG, 강성엔 PLA+',
    hatch: '레이어 0.2mm · 인필 15% · 돔이 위로 오게 세워 출력 · 뒤쪽 상면 배기 슬롯 3개는 무서포트 (돔 안쪽만 필요 시 서포트)',
    saddle: '레이어 0.2mm · 인필 20% · 3 walls · 지지대 불필요 (평평하게 눕힘)',
    pylon: '레이어 0.2mm · 인필 20% · 3 walls · 옆으로 눕혀 출력, 모터 마운트 면(플레이트) 지지대 권장',
    rib: '레이어 0.2mm · 인필 15% · 평평하게 눕혀 지지대 없이 · 5종 각 1개(좌우 대칭 10개 필요시 2배)',
    ribBalsa: '레이어 0.2mm · 인필 15% · 눕혀서 무서포트 · 5.2×5.2 사각 홈 6곳에 5×5 쫄대를 CA로 고정 (홈 여유 0.2mm)',
    servo: '레이어 0.2mm · 인필 20% · 평평하게 눕혀 출력 · 서보는 암나사 M1.7 자가탭',
    horn: '레이어 0.2mm · 인필 25% · 4~6개 출력 (에일러론 2 · 엘리베이터 1 · 러더 1)',
    clampCross: '레이어 0.2mm · 인필 20% · 3 walls · 세워서(긴 축 수직) 출력 · 슬롯에 CA 접착',
    clampT: '레이어 0.2mm · 인필 20% · 3 walls · 한 STL 안에 붐 클램프+상단 T-요크 2셸 (Bambu Studio에서 분리 가능)',
    clampV: '레이어 0.2mm · 인필 20% · 3 walls · 세워서 출력 · ±35° 채널에 V미익 끼우고 CA · 각도 지그로 확인',
    joiner: '레이어 0.2mm · 인필 25% · 3 walls · 세워서 출력 · 8×6 스파 소켓 + Ø3 로드 커플러',
    joinerBalsa: '레이어 0.2mm · 인필 25% · 3 walls · 눕혀서 출력 · 5.2×5.2 사각 스파 소켓 2개(간격 15.1mm) · 150mm 스팬 연결'
  };

  function allParts(tailType) {
    tailType = tailType || 'cross';
    var M = SPEC.motor, half = SPEC.halfSpan, ribN = RIB_CHORDS.length;
    var balsa = SPEC.spar === 'balsa';
    var dy = M.y - 95;
    var _jt = balsaSlotCenter(SPEC.rootChord, BALSA_SLOTS[1]), _jb = balsaSlotCenter(SPEC.rootChord, BALSA_SLOTS[2]);
    var joinerH = round1((_jt[1] - _jb[1]) + BALSA.slot + 4.8);
    var clampFile = tailType === 't' ? '08_꼬리클램프_T테일.stl' : tailType === 'v' ? '08_꼬리클램프_V테일.stl' : '08_꼬리클램프_십자형.stl';
    var clampName = tailType === 't' ? '꼬리 붐 클램프 · T-테일 (클램프+T요크)' : tailType === 'v' ? '꼬리 붐 클램프 · V-테일 (110° 채널)' : '꼬리 붐 클램프 · 일반 십자형';
    var clampTip = tailType === 't' ? TIPS.clampT : tailType === 'v' ? TIPS.clampV : TIPS.clampCross;
    var clampDesc = tailType === 't'
      ? '붐 슬리브(수직미익 슬롯) + 수직미익 상단 T-요크(수평미익 3.0mm 슬롯) 2셸'
      : tailType === 'v'
        ? '붐 슬리브 + 좌·우 ±35° V 채널 (포함각 110°, 미익 3mm 슬롯)'
        : '붐 슬리브 + 상단 수직미익 슬롯 + 좌·우 수평미익 슬롯 (십자형)';
    var clampDims = tailType === 't' ? '44×26×115 (2셸)' : tailType === 'v' ? '58×38×45' : '34×24×45';

    var list = [
      { key: 'pod', group: '①', name: '노즈 포드 본체', file: '01_노즈포드_본체.stl', qty: 1,
        dims: '176×45×50', note: M.battery + ' + 30A ESC + 수신기 수납 · 앞 개구부(노즈 캡 44mm 결합 립 끼움) · 뒤쪽 좌·우 상측면 배기 슬롯 6개(관통)', tip: TIPS.pod, build: buildPodBody, w: 34 },
      { key: 'hatch', group: '②', name: '노즈 캐노피 해치', file: '02_캐노피_해치.stl', qty: 1,
        dims: '176×45×25', note: '상단 돔 해치 · 후면 테이프 힌지 + 앞자석 2개 · 뒤쪽 상면 배기 슬롯 3개(관통)', tip: TIPS.hatch, build: buildHatch, w: 12 },
      { key: 'noseCap', group: '①', name: '프론트 노즈 캡 (분리형 · 흡입 슬롯 + 결합 립)', file: '03_프론트_노즈캡.stl', qty: 1,
        dims: '44×45×50', note: '앞 44mm 유선형 콘 · 결합 립 8mm(길이 52mm, 포드 개구부에 끼움) · 냉각 공기 흡입 슬롯 3개(관통) · 좌우 M3 볼트/자석 탭 · 캡을 빼고 배터리를 앞으로 밀어 넣기', tip: TIPS.noseCap, build: buildNoseCap, w: 8 },
      { key: 'saddle', group: '③', name: '주익 중앙 새들 (3.5° 상반각)', file: '03_중앙새들.stl', qty: 1,
        dims: '90×6.8×80', note: '포드·붐 위에 주익을 3.5° 상반각으로 고정하는 크래들', tip: TIPS.saddle, build: buildSaddle, w: 12 },
      { key: 'pylon', group: '③', name: '푸셔 파일런 + 모터 마운트', file: '04_푸셔파일런.stl', qty: 1,
        dims: '95×' + round1(72 + dy) + '×32', note: M.model + ' 마운트(16×19 M3 4홀 · Ø6 보어) · 프롭 팁이 붐 위 14.8mm', tip: TIPS.pylon, build: buildPylon, w: 18 },
      { key: 'srv', group: '⑤', name: '서보 포켓 (9g 서보)', file: '05_서보포켓.stl', qty: 4,
        dims: '44×28×3', note: '23×12mm 9g 서보 홀 · M3 고정홀 4개 · 주익 에일러론/꼬리용', tip: TIPS.servo, build: buildServoPocket, w: 3 },
      { key: 'horn', group: '⑤', name: '컨트롤 혼 (3홀 암)', file: '06_컨트롤혼.stl', qty: 4,
        dims: '35×10×3', note: '피벗 Ø2.4 + 3홀(14/21/28mm) · 푸시로드 Z-밴드 고정', tip: TIPS.horn, build: buildHorn, w: 1 },
      { key: 'clamp', group: '⑥', name: clampName, file: clampFile, qty: 1,
        dims: clampDims, note: clampDesc, tip: clampTip, build: function () { return buildTailClamp(tailType); }, w: 9, dynamicTail: true },
      balsa
        ? { key: 'joiner', group: '⑦', name: '발사목 사각 스파 조이너 (5.2×5.2 ×2 · 150mm)', file: '07_스파조이너_발사목.stl', qty: 1,
            dims: '150×' + joinerH + '×14', note: '좌우 150mm 결합 · 상·하 메인 스파 5×5mm 사각 소켓 2개 (간격 ' + round1(_jt[1] - _jb[1]) + 'mm) · 중앙 날개 조이너',
            tip: TIPS.joinerBalsa, build: buildJoinerBalsa, w: 6 }
        : { key: 'joiner', group: '⑦', name: '카본 스파 조이너 (8×6 + Ø3)', file: '07_스파조이너.stl', qty: 1,
            dims: '32×12×80', note: fmt(half) + 'mm 분할 스파 2본을 잇는 8×6 소켓 80mm + Ø3 로드 커플러 50mm', tip: TIPS.joiner, build: buildJoiner, w: 6 }
    ];
    for (var i = 0; i < ribN; i++) {
      (function (idx) {
        var c = RIB_CHORDS[idx], label = 'R' + (idx + 1);
        var cStr = String(c).replace('.', '_');
        var fnum = idx + 1 < 10 ? '0' + (idx + 1) : String(idx + 1);
        list.splice(5 + idx, 0, {
          key: 'rib' + (idx + 1), group: '④', rib: true,
          name: (balsa ? 'Clark-Y 트러스 리브 ' : 'Clark-Y 리브 ') + label + ' (' + c + 'mm)',
          file: fnum + '_리브_' + (balsa ? '발사목' : '카본') + '_' + label + '_' + cStr + 'mm.stl', qty: 2,
          dims: c + '×' + round1(0.0954 * c) + '×3',
          note: balsa
            ? '익현 ' + c + 'mm · 트러스 경량화 컷아웃 3 + 5.2×5.2 사각 쫄대 홈 6(앞전·메인 상/하·보조 상/하·뒷전) · 좌우 대칭 2개(' + label + ' x=' + RIB_X[idx] + 'mm)'
            : '익현 ' + c + 'mm · 스파 홀 8.4×6.4 · 보조로드 홀 Ø3.4 · 좌우 대칭 2개(' + label + ' x=' + RIB_X[idx] + 'mm)',
          tip: '레이어 0.2mm · 인필 15% · 평평하게 눕혀 지지대 없이 · ' + ribN + '종 각 1개(좌우 대칭 ' + (ribN * 2) + '개 필요시 2배)' + (balsa ? ' · 홈 6곳 5.2×5.2' : ''),
          build: (function (cc) { return function () { return buildRib(cc); }; })(c), w: 2.5
        });
      })(i);
    }
    return list;
  }

  /* 캐시 포함 파츠 정보 (스팬·꼬리·뼈대별 캐시) */
  var _cache = {};
  function partInfo(key, tailType) {
    tailType = tailType || 'cross';
    var ck = key + '@' + (key === 'clamp' ? tailType : '') + '#' + SPEC.span + '#' + SPEC.spar;
    if (_cache[ck]) return _cache[ck];
    var parts = allParts(tailType), p = null;
    for (var i = 0; i < parts.length; i++) if (parts[i].key === key) { p = parts[i]; break; }
    if (!p) return null;
    var mesh = p.build();
    var bb = mesh.bbox();
    var info = {
      key: p.key, group: p.group, name: p.name, file: p.file, qty: p.qty, dims: p.dims, note: p.note, tip: p.tip, w: p.w,
      rib: !!p.rib, dynamicTail: !!p.dynamicTail,
      tris: mesh.count(),
      bbox: bb,
      size: bb.size.map(round1),
      maxDim: round1(Math.max(bb.size[0], bb.size[1], bb.size[2])),
      fits: Math.max(bb.size[0], bb.size[1], bb.size[2]) <= 256.0
    };
    info.bytes = stlBytes(mesh, p.file);
    info.blobSize = info.bytes.byteLength;
    _cache[ck] = info;
    return info;
  }

  /* ================================================================
     6. BOM & 문서용 데이터
     ================================================================ */
  /* BOM — 선택된 스팬·파워팩·뼈대·스킨에 맞춰 무게까지 다시 계산
     기준(1.2m · 전부 카본) 521g. 발사목 전환 시 주익 뼈대 −24g + 트러스 리브 −8g,
     열수축 필름 전환 시 스킨 −63g(면적 비례: 1.5m −78g) → 1.2m 발사목+필름 = 426g (22.9 g/dm²) */
  function computeBOM() {
    var k = SPEC.scale, half = SPEC.halfSpan, M = SPEC.motor, ribN = SPEC.ribCount;
    var boomLen = SPEC.boom.len;
    var balsa = SPEC.spar === 'balsa', film = SPEC.cover === 'film';
    var sparW = Math.round(26 * k);              // 8×6 카본 스파 (1,200mm = 26g)
    var rodW = Math.round(10 * k);               // Ø3 보조 로드
    var stickW = Math.round(10 * k);             // 발사목 5×5mm 쫄대 6줄 (12본)
    var joinW = Math.round(2 * k);               // 중앙 직사각 스파 조이너 150mm ×2
    var boomW = Math.round(36 * boomLen / 780);  // 10×8 카본 붐 (780mm = 36g)
    var skinCarbonW = Math.round(82 * k);        // 카본 시트지 0.25mm · 약 180g/㎡ (주익 양면 + 미익)
    var skinSave = Math.floor(63 * k + 1e-9);    // 열수축 필름 약 45g/㎡ → 1.2m −63g, 1.5m −78g (면적 비례)
    var skinW = film ? Math.max(0, skinCarbonW - skinSave) : skinCarbonW;
    var printBase = Math.round(103 + 2.5 * ribN + (M.big ? 2 : 0) + 0.5);   // 출력 파츠 합계(1.2m = 116g)
    var ribSave = balsa ? Math.round(8 * ribN / 5) : 0;                    // 트러스 리브 경량화 (5개/측 −8g)
    var printW = printBase - (balsa ? ribSave : 0);
    var props = M.propLabel;
    var airPrefix = [];
    if (balsa) {
      airPrefix = [
        { cat: '발사목', group: 'air', item: '발사목 각재 5×5mm × 6줄', spec: fmt(half) + 'mm × 2본 × 6줄 (앞전 · 메인 스파 상/하 · 보조 스파 상/하 · 뒷전 스파)', qty: '12본', w: stickW },
        { cat: '발사목', group: 'air', item: '중앙 스파 조이너 150mm (사각 소켓 2)', spec: '상·하 메인 스파 5.2×5.2 소켓 ×2 · 좌우 날개 결합', qty: '1', w: joinW }
      ];
    } else {
      airPrefix = [
        { cat: '카본', group: 'air', item: '카본 스파 튜브 8×6mm', spec: fmt(half) + 'mm × 2본 (조이너로 ' + SPEC.span + 'mm 연결)', qty: '1세트', w: sparW },
        { cat: '카본', group: 'air', item: '카본 보조 로드 Ø3mm', spec: fmt(half) + 'mm × 2본 (보조 스파)', qty: '1세트', w: rodW }
      ];
    }
    var skinRow = film
      ? { cat: '필름', group: 'air', item: 'RC 열수축 필름 (약 45g/㎡)', spec: '200×' + fmt(half) + 'mm × 2장 (주익 양면 + 미익 · 히트건/다리미 수축)', qty: '1세트', w: skinW }
      : { cat: '카본', group: 'air', item: '카본 시트지 스킨 0.25mm (약 180g/㎡)', spec: '200×' + fmt(half) + 'mm × 2장 (주익 양면 + 미익)', qty: '1세트', w: skinW };
    var printRow = { cat: '출력', group: 'air', item: 'P1S 3D 프린트 파츠 (①~⑦)',
      spec: 'PLA+/PETG/TPU · 포드·노즈캡·해치·새들·파일런·' + (balsa ? '트러스 리브 ' : '리브 ') + (ribN * 2) + '·서보포켓·혼·클램프·조이너' + (balsa ? ' (리브 경량 −' + ribSave + 'g)' : ''),
      qty: '1세트', w: printW };
    var rows = airPrefix.concat([
      { cat: '카본', group: 'air', item: '테일 붐 카본 파이프 10×8mm', spec: boomLen + 'mm × 1본 (전장 ' + boomLen + 'mm)', qty: '1', w: boomW },
      skinRow,
      printRow,
      { cat: '전자', group: 'elec', item: '브러시리스 모터 ' + M.model, spec: M.big ? '2212 1400KV · ' + props + ' 프롭용 · 16×19 M3 마운트' : '2205 2300KV · ' + props + ' 프롭용 · 16×19 M3 마운트', qty: '1', w: M.motorWeight },
      { cat: '전자', group: 'elec', item: 'ESC 30A (BEC 5V 포함)', spec: '30×25mm 이하 · 3.5mm 바나나', qty: '1', w: 26 },
      { cat: '전자', group: 'elec', item: '프롭 ' + props + ' 2엽 + 어댑터', spec: '직경 ' + M.propD + 'mm · 5mm 보어 (' + M.model.split(' ')[0] + '용)', qty: '1세트', w: M.propWeight },
      { cat: '전자', group: 'elec', item: '서보 9g 마이크로', spec: '에일러론 ×2 · 에일베이터 ×1 · 러더 ×1 (V테일은 러더베이터 2)', qty: '4', w: 48 },
      { cat: '전자', group: 'batt', item: M.battery + ' 25C LiPo', spec: M.batterySpec, qty: '1', w: M.batteryWeight },
      { cat: '전자', group: 'elec', item: '2.4GHz 수신기', spec: '6채널 이상 · 안테나 2개', qty: '1', w: 8 },
      { cat: '기타', group: 'etc', item: '푸시로드 Ø1.2 · 클비스 · 혼 나사', spec: '스틸 와이어 + 열수축 튜브', qty: '1세트', w: 10 },
      { cat: '기타', group: 'etc', item: 'CA 접착제 · 에폭시 5분 · 벨크로', spec: (film ? '필름·리브 접착, ' : '카본 스킨·스파 접착, ') + '배터리 고정', qty: '1세트', w: 12 }
    ]);
    return rows;
  }

  function computePRINTS() {
    var ribN = SPEC.ribCount, balsa = SPEC.spar === 'balsa';
    var out = [
      'Bambu Lab P1S 베드 256×256×256mm 안에 모든 파츠가 들어갑니다 (최대 치수 180mm — 리브 / 노즈 캡 52mm · 포드·해치 176mm).',
      '레이어 높이 0.2mm · 인필 15~20% · 페리미터 3 walls · 상/하단 4겹.',
      '재료는 PLA+ 또는 PETG 권장 (포드·파일런·클램프는 PETG가 열·강도에 유리).',
      '서포트: 포드·해치·파일런만 필요, 리브·새들·클램프·조이너·노즈 캡은 지지대 없이 출력.',
      '프론트 노즈 캡(44mm)은 결합 립(8mm)이 위로 가게 세워 출력 — 흡입 슬롯 3곳은 브리지로 무서포트 통과. 착지 충격 흡수에는 TPU/PETG, 강성에는 PLA+ 권장.',
      (balsa ? '발사목 트러스 리브 R1~R' + ribN + '(편측 ' + ribN + '개) — 5.2×5.2 사각 쫄대 홈 6개 + 트러스 경량화 컷아웃 3개. 눕혀서 무서포트 출력.' : '리브 R1~R' + ribN + '(편측 ' + ribN + '개)은 눕혀서(평평하게) 출력 → 층 방향이 스파 하중에 유리.'),
      '꼬리 클램프는 긴 축을 세워 출력하면 슬롯이 무너지지 않습니다.',
      '출력 후 슬롯·홀은 400방 사포나 드릴로 여유(0.2mm)를 맞춥니다.'
    ];
    return out;
  }

  function computeSKIN_TIPS() {
    var a = SPEC.aileron;
    if (SPEC.cover === 'film') {
      return [
        '열수축 필름(약 45g/㎡)을 날개 폭보다 30~40mm 크게 재단해 리브·쫄대 한쪽 면에 올립니다.',
        '리브 윗면과 쫄대에 스틱 접착제(또는 얇은 CA)를 발라 필름을 고정하고, 히트건·다리미 120~150°C로 가장자리부터 수축시켜 팽팽하게 당깁니다.',
        '에일러론(좌·우 각 ' + a.span + 'mm)은 힌지선(78% 코드)을 따라 재단하고, 경첩은 3M 투명테이프 또는 필름 힌지로 붙입니다.',
        '수축 후 쫄대·리브가 필름에 닿아 흰 자국이 생기지 않게 살짝 띄우고, 주름은 국소 가열로 다시 팽팽하게 잡습니다.',
        '조립 후 좌우 무게를 재서 2g 이상 차이 나면 반대쪽 윙팁에 테이프를 붙여 균형을 맞춥니다.',
        '반투명 앰버 필름 너머로 발사목 쫄대 6줄과 트러스 리브가 비쳐 보입니다 — 뒤틀림이 보이면 그 부분만 다시 가열하세요.'
      ];
    }
    return [
      '카본 시트(0.25mm 필름 스킨) 안쪽과 리브 윗면을 400방 사포로 거칠게 연마합니다.',
      '에폭시 5분을 얇게 펴 바르고 리브·스파 위에 카본 시트를 올린 뒤 테이프로 압착합니다 (과다 도포 금지).',
      '에일러론(좌·우 각 ' + a.span + 'mm)은 재단선을 따라 미리 분리해 두고, 경첩은 3M 투명테이프 또는 포켓 힌지로 붙입니다.',
      '스킨 이음매는 10mm 겹쳐 붙이고, 무게를 줄이려면 에폭시 대신 3M 스프레이 접착제(가볍게)도 가능합니다.',
      '조립 후 좌우 무게를 재서 2g 이상 차이 나면 반대쪽 윙팁에 테이프를 붙여 균형을 맞춥니다.',
      '최종 사포질 후 투명 스프레이(광택) 한 겹 → 카본 결이 살아나고 먼지가 덜 붙습니다.'
    ];
  }

  function computeSETUP_TIPS() {
    var M = SPEC.motor, total = 0;
    for (var i = 0; i < BOM.length; i++) total += BOM[i].w;
    var thr = M.big
      ? '조종기 스로틀: 2212 1400KV + 7×4" 프롭 = 3S에서 약 18~23A · 추력 650~800g (비행 중량 ~' + total + 'g).'
      : '조종기 스로틀: 2205 2300KV + 6×4" 프롭 = 3S에서 약 18~22A · 추력 550~650g (비행 중량 ~' + total + 'g).';
    return [
      thr,
      '에일러론 스로우 ±12mm(저율), 에일베이터 ±10mm, 러더 ±15mm — 첫 비행은 저율(60~70%) 권장.',
      'V-테일은 조종기 믹스에서 V-테일(러더베이터) 활성화: 상승/하강은 좌우 반대, 피치는 좌우 동일.',
      '무게중심은 날개 앞전 ' + SPEC.tail.cross.cg + 'mm 지점(십자형 기준 · T-테일 ' + SPEC.tail.t.cg + 'mm · V-테일 ' + SPEC.tail.v.cg + 'mm)을 손끝으로 잡아 수평 확인 → 45° 상승 후 다이브 테스트로 미세 조정.',
      '프롭 방향: 푸셔이므로 모터를 뒤에서 봤을 때 시계 반대(CCW) 회전 → 프롭 각인면이 기수 쪽을 향하게.',
      '첫 이륙 전 모터 방향(살짝 스로틀)과 서보 방향 4개를 반드시 확인하세요.'
    ];
  }

  var BOM = [];
  var PRINTS = [];
  var SKIN_TIPS = [];
  var SETUP_TIPS = [];

  function tailSteps(type) {
    var half = fmt(SPEC.halfSpan), ribN = SPEC.ribCount, boomEnd = SPEC.boom.z1;
    var c0 = SPEC.tail.cross, tf = SPEC.tail.t, tv = SPEC.tail.v;
    var zA = boomEnd - 68, zB = boomEnd - 23;
    var hr = (c0.hstab.span / 2);
    var balsa = SPEC.spar === 'balsa', film = SPEC.cover === 'film';
    var common = [
      'P1S로 ①~⑦ 파츠를 출력합니다 (레이어 0.2mm · 인필 15~20% · PLA+/PETG).',
      balsa
        ? '발사목 5×5mm 쫄대 6줄(앞전 · 메인 상/하 · 보조 상/하 · 뒷전)을 ' + half + 'mm × 2본으로 준비하고, 중앙 스파 조이너 ⑦(150mm · 5.2×5.2 사각 소켓 2개)에 상·하 메인 스파를 끼워 ' + SPEC.span + 'mm로 결합합니다. CA로 고정.'
        : '8×6 스파 ' + half + 'mm 2본을 조이너 ⑦로 연결해 ' + SPEC.span + 'mm로 만들고, Ø3 보조 로드도 커플러로 연장합니다. CA + 열수축 튜브 보강.',
      balsa
        ? 'Clark-Y 트러스 리브 R1~R' + ribN + '(편측 ' + ribN + '개 · 좌우 대칭 ' + (ribN * 2) + '개)의 5.2×5.2 사각 홈 6개에 쫄대 6줄을 끼웁니다 — 앞전 8% · 메인 스파 30% 상/하 · 보조 스파 52% 상/하 · 뒷전 스파 72% 코드(에일러론 힌지 앞).'
        : 'Clark-Y 리브 R1~R' + ribN + '(편측 ' + ribN + '개 · 좌우 대칭 ' + (ribN * 2) + '개)를 8×6 스파와 Ø3 로드에 끼웁니다. 스파는 30% 코드, 보조 로드는 62% 코드.',
      film
        ? 'RC 열수축 필름 스킨을 윗면·아랫면에 씌우고(히트건/다리미 120~150°C 수축) 에일러론(좌·우 각 ' + SPEC.aileron.span + 'mm, 힌지 78% 코드)을 절개합니다.'
        : '카본 시트 스킨을 윗면·아랫면에 씌우고 에일러론(좌·우 각 ' + SPEC.aileron.span + 'mm, 힌지 78% 코드)을 절개합니다.',
      '프론트 노즈 캡 ③(03_프론트_노즈캡)을 빼고 포드 ① 앞 개구부에서 ' + SPEC.motor.battery + ' · 30A ESC · 수신기를 앞으로 밀어 넣은 뒤 캡을 결합 립으로 끼워 좌우 M3 볼트/자석으로 고정. 캐노피 ②는 자석/테이프로 고정하고 붐 10×8×' + SPEC.boom.len + ' 파이프를 포드 꼬리 쪽에 CA 접착. 공기는 캡 흡입 슬롯 3개 → 뒤쪽 배기 슬롯(포드 본체 6개·해치 3개)으로 ESC 열기를 빼냅니다.',
      '중앙 새들 ③을 포드 위에 올리고 주익을 3.5° 상반각으로 고정. 푸셔 파일런 ③에 ' + SPEC.motor.model + ' 모터를 M3 4볼트로 장착(프롭 팁이 붐 위 14.8mm 확보).'
    ];
    var tail = {
      cross: [
        '⑥ 십자형 클램프를 붐 끝단(끝에서 45mm 구간, z≈' + zA + '~' + zB + ')에 끼웁니다.',
        '수직미익을 클램프 상단 슬롯에, 좌·우 수평미익(각 ' + fmt(hr) + 'mm)을 클램프 좌우 슬롯에 넣고 CA로 고정합니다. 붐과 수직·수평이 정확히 직각인지 확인하세요.',
        '에일베이터·러더 혼을 붙이고 푸시로드를 연결합니다 (에일베이터 ±10mm · 러더 ±15mm).'
      ],
      t: [
        '⑥ T-테일 클램프를 붐 끝단(z≈' + zA + '~' + zB + ')에 끼우고 수직미익을 상단 슬롯에 CA로 고정합니다.',
        '수직미익 상단(높이 ' + fmt(tf.fin.height) + 'mm)에 T-요크(같은 STL의 두 번째 셀)를 씌우고, 수평미익(' + fmt(tf.hstab.span) + 'mm, ' + fmt(tf.hstab.rootChord) + '→' + fmt(tf.hstab.tipChord) + 'mm)을 요크 테이블 위 3mm 슬롯에 넣어 CA로 고정합니다.',
        'T-테일은 무게가 위에 있으므로 수직미익-붐 접합부에 CA+탄소 스트립(30×3×0.5mm) 한 겹 보강을 권장합니다. 착륙 시 테일 충격에 주의하세요.'
      ],
      v: [
        '⑥ V-테일 클램프를 붐 끝단(z≈' + zA + '~' + zB + ')에 끼웁니다. 클램프의 두 채널이 ±35°(포함각 110°)인지 각도 지그로 확인하세요.',
        '좌·우 V미익(패널 길이 ' + fmt(tv.vfin.length) + 'mm, ' + fmt(tv.vfin.rootChord) + '→' + fmt(tv.vfin.tipChord) + 'mm)을 채널에 끝까지 넣고 CA로 고정합니다. 두 패널의 끝이 같은 높이인지 확인.',
        '조종기에서 V-테일(러더베이터) 믹스를 켜고 피치 ±10mm · 요 ±15mm 스로우를 확인합니다. 좌우 반대로 꺾이면 믹스 방향만 바꾸면 됩니다.'
      ]
    };
    return { common: common, tail: tail[type || 'cross'] };
  }

  /* --------------------------------------------------- 내보내기 */
  global.RCPusher = {
    SPEC: SPEC,
    SPAN_MIN: SPAN_MIN, SPAN_MAX: SPAN_MAX, SPAN_STEP: SPAN_STEP, SPAN_DEFAULT: SPAN_DEFAULT,
    setSpan: applySpan, getSpanInfo: getSpanInfo, clampSpan: clampSpan, spanTrait: spanTrait,
    setStructure: applyStructure, getStructureInfo: getStructureInfo, structureDelta: structureDelta,
    sparLabel: sparLabel, coverLabel: coverLabel,
    BALSA: BALSA, BALSA_SLOTS: BALSA_SLOTS, balsaSlotCenter: balsaSlotCenter, ribBalsaFeatures: ribBalsaFeatures,
    clarkY: clarkY, upperNorm: upperNorm, lowerNorm: lowerNorm, chordAt: chordAt, dihedralOffset: dihedralOffset,
    podProfile: podProfile,
    POD_GRID: POD_GRID, POD_WINDOWS: POD_WINDOWS,
    cellInWin: cellInWin, cellInAnyWin: cellInAnyWin, winCells: winCells, addWinWalls: addWinWalls,
    tailStats: tailStats,
    Mesh: Mesh,
    stlBytes: stlBytes,
    allParts: allParts, partInfo: partInfo,
    RIB_CHORDS: RIB_CHORDS, RIB_X: RIB_X,
    BOM: BOM, PRINTS: PRINTS, SKIN_TIPS: SKIN_TIPS, SETUP_TIPS: SETUP_TIPS,
    tailSteps: tailSteps
  };

  // 기준 스팬(1,200mm)으로 초기화 — 이후 setSpan(spanMm)으로 다시 계산
  applySpan(SPAN_DEFAULT);
})(typeof window !== 'undefined' ? window : this);
