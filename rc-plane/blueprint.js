/* ============================================================================
   RC 비행기 공방 · 자작 설계도 엔진
   우드락(폼보드) 1:1 도면 · 3D 프린트 프레임 + 카본 시트 스킨
   - 모든 수치는 mm, 모든 계산은 파라메트릭
   ========================================================================== */
(function (global) {
  'use strict';

  /* ---------------------------------------------------------------- 0. 유틸 */
  /* RC 자작 설계도 엔진 v1.0 */
  var R1 = function (v) { return Math.round(v); };
  var R5 = function (v) { return Math.round(v / 5) * 5; };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var D2R = Math.PI / 180;
  var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };

  var DEFAULTS = {
    span: 1200, pos: 'high', plan: 'taper', foil: 'kfm2', tail: 'cross',
    thick: 5, ch: 4, mode: 'foam', carbon: 0.5
  };

  var LABEL = {
    pos: { high: '고익기', mid: '중익기', low: '저익기' },
    plan: { rect: '직사각익', taper: '테이퍼익', swept: '후퇴익' },
    foil: { flat: '평판익', kfm2: 'KFm-2', kfm3: 'KFm-3' },
    tail: { cross: '십자 꼬리', ttail: 'T-테일', vtail: 'V-테일', twin: '쌍수직미익' },
    mode: { foam: '우드락 일체형', print: '3D 프린트 프레임' },
    ch: { 3: '3채널(R/E/T)', 4: '4채널(A/E/R/T)' }
  };

  /* --------------------------------------------------------- 1. 설계 계산 */
  function computeSpec(input) {
    var s = Object.assign({}, DEFAULTS, input || {});
    var W = clamp(R5(s.span), 800, 1600);
    s.span = W;

    /* --- 주익 --- */
    var cr, ct, sweep = 0;
    if (s.plan === 'rect') { cr = 0.150 * W; ct = cr; }
    else if (s.plan === 'taper') { cr = 0.190 * W; ct = 0.110 * W; }
    else { cr = 0.190 * W; ct = 0.115 * W; sweep = 0.12 * W / 2; }
    cr = R1(cr); ct = R1(ct); sweep = R1(sweep);
    var lambda = ct / cr;
    var S = (cr + ct) / 2 * W;                       // 주익 면적 mm²
    var MAC = cr * (2 / 3) * (1 + lambda + lambda * lambda) / (1 + lambda);
    var leMac = sweep * (1 + 2 * lambda) / (3 * (1 + lambda));
    var cg = leMac + 0.28 * MAC;                     // 앞전 기준 CG
    var cgPctRoot = cg / cr * 100;

    /* --- 동체 --- */
    var Hf = clamp(R5(0.070 * W), 55, 110);
    var Wf = clamp(R5(0.052 * W), 52, 85);
    var L = clamp(R5(0.72 * W), 560, 1160);
    var wingY = R5(0.26 * L);
    var Lbody = R5(wingY + cr + 45);
    var boomW = clamp(R5(Wf * 0.55), 28, 48);
    var boomZ0 = R5(Hf * 0.10);
    var boomH = boomW;

    /* --- 날개 위치 --- */
    var thick = s.thick;
    var wingZ, dih;
    if (s.pos === 'high') { wingZ = Hf; dih = 4; }
    else if (s.pos === 'mid') { wingZ = R1(Hf / 2 - thick / 2); dih = 2; }
    else { wingZ = Math.max(2, R5(Hf * 0.12)); dih = 5; }
    if (s.ch === 3) dih += 1.5;
    dih = Math.round(dih * 10) / 10;

    /* --- 꼬리날개 --- */
    var hSpan = R5(0.34 * W), hRootC = R5(0.115 * W), hTipC = R5(0.075 * W);
    var vH = R5(0.165 * W), vRootC = R5(0.125 * W), vTipC = R5(0.075 * W);

    /* --- 중량 / 익면하중 --- */
    var loading = (s.mode === 'print')
      ? (s.carbon === 1.0 ? 36 : 32)
      : (thick === 3 ? 33 : thick === 10 ? 44 : 38);
    var Sdm = S / 10000;
    var auw = Math.round(loading * Sdm);

    /* --- 파워트레인 --- */
    var PWR = [
      { max: 380, m: '1806 2300KV', p: '5×4.5', d: 5, esc: '20A', bat: '2S 850mAh', cells: 2, mah: 850, cur: 9, sv: '5g', spar: 4 },
      { max: 520, m: '2204 1800KV', p: '6×4', d: 6, esc: '20A', bat: '3S 850mAh', cells: 3, mah: 850, cur: 10, sv: '9g', spar: 5 },
      { max: 700, m: '2212 1400KV', p: '7×5', d: 7, esc: '25A', bat: '3S 1300mAh', cells: 3, mah: 1300, cur: 13, sv: '9g', spar: 6 },
      { max: 900, m: '2216 1200KV', p: '8×6', d: 8, esc: '30A', bat: '3S 1800mAh', cells: 3, mah: 1800, cur: 16, sv: '9g', spar: 6 },
      { max: 1150, m: '2216 1100KV', p: '9×5', d: 9, esc: '30A', bat: '3S 2200mAh', cells: 3, mah: 2200, cur: 18, sv: '9g', spar: 6 },
      { max: 1400, m: '2826 1000KV', p: '10×5', d: 10, esc: '40A', bat: '3S 3300mAh', cells: 3, mah: 3300, cur: 24, sv: '12g', spar: 8 },
      { max: 99999, m: '2814 900KV', p: '11×5.5', d: 11, esc: '50A', bat: '4S 3300mAh', cells: 4, mah: 3300, cur: 30, sv: '12g', spar: 8 }
    ];
    var pwr = PWR[PWR.length - 1];
    for (var i = 0; i < PWR.length; i++) { if (auw <= PWR[i].max) { pwr = PWR[i]; break; } }

    var propD = R1(pwr.d * 25.4);
    var propR = propD / 2;

    /* --- 푸셔 파일런 / 모터 위치 --- */
    var motorY = Lbody + 45;
    var motorZ = R5(boomZ0 + boomH + 15 + propR);
    var pylY0 = Lbody - 80, pylY1 = Lbody + 15;
    var pylH = motorZ - Hf;
    var propGap = Math.round(motorZ - propR - (boomZ0 + boomH));

    /* --- 꼬리 장착 --- */
    var hstabLE = L - 5 - hRootC;
    var hz = (s.tail === 'ttail') ? boomZ0 + boomH + vH
      : (s.tail === 'vtail') ? boomZ0 + boomH
        : boomZ0 + boomH * 0.5;
    if (s.tail === 'twin') hz = boomZ0 + boomH;

    /* --- 서보 / 스파 --- */
    var servoN = s.ch === 4 ? 4 : 2;
    var sparL = R1((W / 2) / Math.cos(dih * D2R) + 40);

    /* --- 꼬리 체적비 --- */
    var Ah = (hRootC + hTipC) / 2 * hSpan;
    var Av = (vRootC + vTipC) / 2 * vH;
    var armH = (hstabLE + hRootC * 0.25) - cg;
    var Vh = Ah * armH / (S * MAC);
    var Vv = Av * armH / (S * W);

    /* --- 비행 성향 --- */
    var tendency = loading < 34 ? '초저속·실내/공원' : loading < 40 ? '안정·초보 추천' : '경쾌·스포티';
    var endurance = Math.max(4, Math.round((pwr.mah * 0.7 / 1000) / (pwr.cur * 0.42) * 60));

    return {
      st: s,
      span: W, cr: cr, ct: ct, sweep: sweep, lambda: lambda,
      S: S, Sdm: Sdm, MAC: MAC, cg: cg, cgPctRoot: cgPctRoot, leMac: leMac,
      Hf: Hf, Wf: Wf, L: L, wingY: wingY, Lbody: Lbody,
      boomW: boomW, boomH: boomH, boomZ0: boomZ0, boomZ1: boomZ0 + boomH,
      wingZ: wingZ, dih: dih, thick: thick,
      hSpan: hSpan, hRootC: hRootC, hTipC: hTipC,
      vH: vH, vRootC: vRootC, vTipC: vTipC, hstabLE: hstabLE, hz: hz,
      loading: loading, auw: auw, tendency: tendency, endurance: endurance,
      pwr: pwr, propD: propD, propR: propR, propGap: propGap,
      motorY: motorY, motorZ: motorZ, pylY0: pylY0, pylY1: pylY1, pylH: pylH,
      servoN: servoN, servoSize: pwr.sv, sparD: pwr.spar, sparL: sparL,
      Vh: Vh, Vv: Vv, Ah: Ah, Av: Av
    };
  }

  /* --------------------------------------------------------- 2. 그리기 도구 */
  var ST = {
    cut: { stroke: '#0f172a', w: 0.65 },
    cut2: { stroke: '#334155', w: 0.35 },
    fold: { stroke: '#2563eb', w: 0.38, dash: [5, 3] },
    glue: { stroke: '#7c3aed', w: 0.38, dash: [2, 2] },
    dim: { stroke: '#64748b', w: 0.2 },
    cg: { stroke: '#dc2626', w: 0.7, dash: [7, 3] },
    thrust: { stroke: '#ea580c', w: 0.55, dash: [10, 3, 2, 3] },
    fillW: { fill: '#dbeafe', stroke: '#1d4ed8', w: 0.6 },
    fillW2: { fill: '#eff6ff', stroke: '#60a5fa', w: 0.45 },
    fillF: { fill: '#f1f5f9', stroke: '#334155', w: 0.55 },
    fillT: { fill: '#dcfce7', stroke: '#15803d', w: 0.55 },
    fillP: { fill: '#fee2e2', stroke: '#b91c1c', w: 0.5 },
    fillC: { fill: '#e2e8f0', stroke: '#475569', w: 0.5 },
    txt: { fill: '#0f172a', fs: 7, fw: 700 },
    txtD: { fill: '#475569', fs: 6.8, fw: 700 },
    txtS: { fill: '#475569', fs: 5.6, fw: 600 },
    txtB: { fill: '#0f172a', fs: 9, fw: 800 },
    txtR: { fill: '#b91c1c', fs: 6.6, fw: 800 },
    txtO: { fill: '#c2410c', fs: 6.2, fw: 700 },
    txtB2: { fill: '#1d4ed8', fs: 5.8, fw: 700 }
  };

  function DW() { this.ops = []; }
  DW.prototype._ = function (o) { this.ops.push(o); return this; };
  DW.prototype.line = function (x1, y1, x2, y2, s) {
    return this._({ t: 'l', x1: x1, y1: y1, x2: x2, y2: y2, s: s || ST.cut2 });
  };
  DW.prototype.poly = function (pts, s) {
    return this._({ t: 'p', pts: pts, s: s || ST.cut });
  };
  DW.prototype.circle = function (x, y, r, s) {
    return this._({ t: 'c', x: x, y: y, r: r, s: s || ST.cut2 });
  };
  DW.prototype.text = function (x, y, str, s, o) {
    o = o || {};
    return this._({ t: 't', x: x, y: y, text: String(str), s: s || ST.txt, anc: o.anc || 'start', rot: o.rot || 0 });
  };
  DW.prototype.arrow = function (x1, y1, x2, y2, s, head) {
    head = head || 5;
    this.line(x1, y1, x2, y2, s);
    var a = Math.atan2(y2 - y1, x2 - x1);
    for (var k = -1; k <= 1; k += 2) {
      this.line(x2, y2, x2 - head * Math.cos(a + k * 0.35), y2 - head * Math.sin(a + k * 0.35), s);
    }
    return this;
  };
  /* 수평 치수선 */
  DW.prototype.dimH = function (x1, x2, y, label, opt) {
    opt = opt || {};
    var s = opt.s || ST.dim;
    this.line(x1, y, x2, y, s);
    this.line(x1 - 1.5, y + 1.5, x1 + 1.5, y - 1.5, s);
    this.line(x2 - 1.5, y + 1.5, x2 + 1.5, y - 1.5, s);
    if (label) this.text((x1 + x2) / 2, y - 1.8, label, opt.ts || ST.txtD, { anc: 'middle' });
    return this;
  };
  DW.prototype.dimV = function (x, y1, y2, label, opt) {
    opt = opt || {};
    var s = opt.s || ST.dim;
    this.line(x, y1, x, y2, s);
    this.line(x - 1.5, y1 + 1.5, x + 1.5, y1 - 1.5, s);
    this.line(x - 1.5, y2 + 1.5, x + 1.5, y2 - 1.5, s);
    if (label) this.text(x - 1.8, (y1 + y2) / 2, label, opt.ts || ST.txtD, { anc: 'middle', rot: -90 });
    return this;
  };
  /* 지시선 + 글자 */
  DW.prototype.leader = function (x, y, tx, ty, label, opt) {
    opt = opt || {};
    this.line(x, y, tx, ty, opt.ls || ST.dim);
    this.line(tx, ty, tx + (opt.dx || 0), ty, opt.ls || ST.dim);
    this.circle(x, y, 0.9, { fill: '#0f172a' });
    this.text(tx + (opt.dx || 0) + (opt.dx ? 1.5 : 0), ty - 1.4, label, opt.ts || ST.txtS,
      { anc: (opt.dx || 0) >= 0 ? 'start' : 'end' });
    return this;
  };
  /* 화살표 표시(치수 없이) */
  DW.prototype.mark = function (x, y, r, color) {
    this.line(x - r, y, x + r, y, { stroke: color, w: 0.5 });
    this.line(x, y - r, x, y + r, { stroke: color, w: 0.5 });
    return this;
  };

  function bboxOf(ops) {
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    var add = function (x, y) {
      if (x < x0) x0 = x; if (y < y0) y0 = y;
      if (x > x1) x1 = x; if (y > y1) y1 = y;
    };
    var tw = function (txt, fs) {
      var w = 0;
      for (var i = 0; i < txt.length; i++) {
        var c = txt.charCodeAt(i);
        w += (c > 0x2000 ? 1.0 : 0.56) * fs;
      }
      return w;
    };
    for (var i = 0; i < ops.length; i++) {
      var o = ops[i];
      if (o.t === 'l') { add(o.x1, o.y1); add(o.x2, o.y2); }
      else if (o.t === 'p') { for (var j = 0; j < o.pts.length; j++) add(o.pts[j][0], o.pts[j][1]); }
      else if (o.t === 'c') { add(o.x - o.r, o.y - o.r); add(o.x + o.r, o.y + o.r); }
      else if (o.t === 't') {
        var w = tw(o.text, o.s.fs), h = o.s.fs;
        var ax = o.anc === 'middle' ? -w / 2 : o.anc === 'end' ? -w : 0;
        if (o.rot) { add(o.x + ax - h, o.y - w); add(o.x + ax + h, o.y + w); }
        else { add(o.x + ax, o.y - h); add(o.x + ax + w, o.y + h * 0.3); }
      }
    }
    return { x0: x0, y0: y0, x1: x1, y1: y1, w: x1 - x0, h: y1 - y0 };
  }

  /* ================================================================
     3. 도면 뷰
     ================================================================ */

  /* ---------------------------------------------------- 3-1. 주익 평면도 */
  function viewWing(sp) {
    var d = new DW();
    var half = sp.span / 2;
    var sw = sp.sweep;
    var le = function (x) { return sw * Math.abs(x) / half; };
    var ch = function (x) { return sp.cr + (sp.ct - sp.cr) * Math.abs(x) / half; };
    var te = function (x) { return le(x) + ch(x); };
    var yOf = function (frac, x) { return le(x) + ch(x) * frac; };

    var pts = [];
    var i, n = 12;
    for (i = -n; i <= n; i++) { var x = half * i / n; pts.push([x, le(x)]); }
    for (i = n; i >= -n; i--) { var x2 = half * i / n; pts.push([x2, te(x2)]); }
    d.poly(pts, ST.fillW);

    /* 스파 */
    d.line(-half * 0.97, 0.30 * ch(half * 0.97) + le(half * 0.97), half * 0.97, 0.30 * ch(half * 0.97) + le(half * 0.97), ST.fold);
    d.text(-half * 0.97, 0.30 * ch(half * 0.97) + le(half * 0.97) - 2.2,
      '카본 스파 Ø' + sp.sparD + ' · 30%c (' + R1(0.30 * sp.cr) + 'mm)', ST.txtB2);

    /* KFm 단 */
    if (sp.st.foil !== 'flat') {
      var f1 = 0.5;
      d.line(-half * 0.99, yOf(f1, -half * 0.99), half * 0.99, yOf(f1, half * 0.99), ST.glue);
      d.text(0, yOf(f1, 0) + 6, 'KFm 스텝 1단 · 50%c', ST.txtS, { anc: 'middle' });
      if (sp.st.foil === 'kfm3') {
        d.line(-half * 0.99, yOf(0.75, -half * 0.99), half * 0.99, yOf(0.75, half * 0.99), ST.glue);
        d.text(0, yOf(0.75, 0) + 6, 'KFm 스텝 2단 · 75%c', ST.txtS, { anc: 'middle' });
      }
    }

    /* 상반각 시작선 */
    d.line(-half * 0.3, le(-half * 0.3) - 8, -half * 0.3, te(-half * 0.3) + 8, ST.fold);
    d.line(half * 0.3, le(half * 0.3) - 8, half * 0.3, te(half * 0.3) + 8, ST.fold);

    /* 에일러론 */
    if (sp.st.ch === 4) {
      var aIn = half * 0.55, aOut = half * 0.95, depth = 0.24;
      [[1, 1], [-1, -1]].forEach(function (sg) {
        var s = sg[0];
        var p = [
          [s * aIn, yOf(1 - depth, s * aIn)],
          [s * aOut, yOf(1 - depth, s * aOut)],
          [s * aOut, yOf(1, s * aOut)],
          [s * aIn, yOf(1, s * aIn)]
        ];
        d.poly(p, { fill: '#fff', stroke: '#1d4ed8', w: 0.5 });
        d.text(s * (aIn + aOut) / 2, yOf(1 - depth, s * (aIn + aOut) / 2) + 4.5, '에일러론', ST.txtB2, { anc: 'middle' });
      });
    }

    /* CG */
    d.line(0, -34, 0, sp.cr + 12, ST.cg);
    d.poly([[0, -30], [-4, -37], [4, -37]], { fill: '#dc2626', stroke: '#dc2626' });
    d.text(6, -30, 'CG ' + R1(sp.cg) + 'mm', ST.txtR);

    /* 치수 */
    d.dimH(-half, half, -52, '주익 폭 ' + sp.span + ' mm');
    d.line(-half, -40, -half, 0, ST.dim);
    d.line(half, -40, half, le(half), ST.dim);
    d.dimV(-half - 26, 0, sp.cr, '루트 익현 ' + sp.cr);
    d.line(-half, sp.cr, -half - 30, sp.cr, ST.dim);
    d.dimV(half + 26, le(half), te(half), '팁 익현 ' + sp.ct);
    d.line(half, le(half), half + 30, le(half), ST.dim);
    d.line(half, te(half), half + 30, te(half), ST.dim);


    /* 앞전 안내 */
    d.text(-half + 4, -4, '앞전(LE)', ST.txtS);
    d.text(-half + 4, sp.cr - 4, '뒷전(TE)', ST.txtS);

    /* 익형 단면(확대) — 화면 전용 */
    var ins = new DW();
    sectionInset(ins, -half * 0.05, te(0) + 55, sp, 2.2);
    for (var ii = 0; ii < ins.ops.length; ii++) { ins.ops[ii].so = 1; ins.ops[ii].zo = 1; d.ops.push(ins.ops[ii]); }

    return { ops: d.ops, title: '주익 전개도', sub: LABEL.plan[sp.st.plan] + ' · ' + LABEL.foil[sp.st.foil] + ' · 상반각 ' + sp.dih + '° · ' + sp.cr + '×' + sp.ct + 'mm' };
  }

  /* 익형 단면 확대 */
  function sectionInset(d, x0, y0, sp, k) {
    var c = sp.cr * k;
    var t = Math.max(6, c * 0.11);
    var step = sp.thick * k;
    var pts = [];
    var N = 26, i, x, yTop;
    for (i = 0; i <= N; i++) {
      x = i / N;
      yTop = t * (0.30 * Math.sqrt(Math.max(0, 1 - Math.pow((x - 0.28) / 0.32, 2))) * (x < 0.60 ? 1 : 0) + 0.09 + 0.25 * Math.pow(1 - x, 1.4));
      if (sp.st.foil !== 'flat' && x > 0.5) {
        yTop = t * 0.34 * (1 - x) / 0.5;
        if (sp.st.foil === 'kfm3' && x > 0.75) yTop = t * 0.30 * (1 - x) / 0.25;
      }
      pts.push([x0 + x * c, y0 - yTop]);
    }
    pts.push([x0 + c, y0]);
    for (i = N; i >= 0; i--) { pts.push([x0 + (i / N) * c, y0]); }
    d.poly(pts, { fill: '#e0f2fe', stroke: '#0369a1', w: 0.5 });
    d.text(x0 + c / 2, y0 + 9, '익형 단면 (확대 ' + k.toFixed(1) + ':1) · 두께 ' + sp.thick + 'mm', ST.txtB2, { anc: 'middle' });
    if (sp.st.foil !== 'flat') {
      d.line(x0 + c * 0.5, y0 - t * 1.4, x0 + c * 0.5, y0 + 2, ST.glue);
      d.text(x0 + c * 0.5 + 2, y0 - t * 1.5, '스텝 +' + sp.thick + 'mm · 45° 베벨', ST.txtB2);
    }
    d.text(x0, y0 + 5, '45° 베벨', ST.txtS);
  }

  /* ---------------------------------------------------- 3-2. 동체 3면도 */
  function viewFuselage(sp) {
    var d = new DW();
    var S = sp;
    var Q = function (s, z) { return [s + 70, -z]; };

    /* ---- 측면도 ---- */
    var out = [
      [0, 0], [0, S.Hf * 0.62], [18, S.Hf], [S.Lbody, S.Hf],
      [S.Lbody, S.boomZ1], [S.L, S.boomZ1], [S.L, S.boomZ0],
      [S.Lbody, S.boomZ0], [S.Lbody, 0]
    ].map(function (p) { return Q(p[0], p[1]); });
    d.poly(out, ST.fillF);

    /* 포드 안쪽 점선(배터리 트레이) */
    d.line.apply(d, Q(6, S.boomZ1 * 0.8).concat(Q(S.wingY - 20, S.boomZ1 * 0.8), [ST.fold]));
    d.text.apply(d, Q(8, S.boomZ1 * 0.8 + 4).concat(['배터리 트레이', ST.txtB2]));

    /* 날개 단면 */
    var wt = S.thick;
    var wingSec = [Q(S.wingY, S.wingZ), Q(S.wingY + S.cr, S.wingZ), Q(S.wingY + S.cr, S.wingZ + wt), Q(S.wingY, S.wingZ + wt)];
    d.poly(wingSec, { fill: '#bfdbfe', stroke: '#1d4ed8', w: 0.6 });
    d.text.apply(d, Q(S.wingY + 6, S.wingZ + wt + 9).concat(['주익 단면', ST.txtB2]));

    /* 파일런 + 모터 + 프롭 */
    var pyl = [Q(S.pylY0, S.Hf), Q(S.pylY1, S.Hf), Q(S.pylY1, S.motorZ), Q(S.pylY0 + 18, S.motorZ)];
    d.poly(pyl, { fill: '#e2e8f0', stroke: '#334155', w: 0.55 });
    d.circle.apply(d, Q(S.motorY, S.motorZ).concat([14, { fill: '#fecaca', stroke: '#b91c1c', w: 0.5 }]));
    d.line.apply(d, Q(S.motorY, S.motorZ - S.propR).concat(Q(S.motorY, S.motorZ + S.propR), [ST.thrust]));

    /* 꼬리 */
    if (S.st.tail !== 'vtail') {
      var hs = [Q(S.hstabLE, S.hz), Q(S.L - 5, S.hz), Q(S.L - 5, S.hz + 4), Q(S.hstabLE, S.hz + 4)];
      d.poly(hs, { fill: '#bbf7d0', stroke: '#15803d', w: 0.5 });
    }
    if (S.st.tail === 'cross' || S.st.tail === 'ttail') {
      /* T-테일은 수평미익이 수직미익 '위'에 오므로 수직미익은 붐 위에서 시작 */
      var hzBase = (S.st.tail === 'ttail') ? S.boomZ1 : S.hz;
      var vs = [Q(S.L - 5 - S.vRootC, hzBase), Q(S.L - 5, hzBase), Q(S.L - 5, hzBase + S.vH), Q(S.L - 5 - S.vTipC, hzBase + S.vH)];
      d.poly(vs, { fill: '#dcfce7', stroke: '#15803d', w: 0.5 });
    }

    /* CG / 추력선 */
    d.line.apply(d, Q(S.cg, -18).concat(Q(S.cg, S.Hf + 46), [ST.cg]));
    d.poly([Q(S.cg, S.Hf + 40), Q(S.cg - 5, S.Hf + 50), Q(S.cg + 5, S.Hf + 50)], { fill: '#dc2626', stroke: '#dc2626' });
    d.text.apply(d, Q(S.cg + 7, S.Hf + 52).concat(['CG ' + R1(S.cg) + 'mm', ST.txtR]));
    d.line.apply(d, Q(-30, S.motorZ).concat(Q(S.L + 90, S.motorZ), [ST.thrust]));
    d.arrow.apply(d, Q(S.L + 40, S.motorZ).concat(Q(S.L + 96, S.motorZ), [ST.thrust, 8]));
    d.text.apply(d, Q(S.L + 10, S.motorZ - 7).concat(['추력선', ST.txtO]));

    /* 치수 */
    d.line.apply(d, Q(0, 0).concat(Q(0, -30), [ST.dim]));
    d.line.apply(d, Q(S.L, 0).concat(Q(S.L, -30), [ST.dim]));
    d.dimH(70, 70 + S.L, 34, '동체 길이 ' + S.L + ' mm');
    d.dimH(70, 70 + S.Lbody, 46, '포드 ' + S.Lbody, { ts: ST.txtS });
    d.dimV(70 - 22, 0, -S.Hf, 'H ' + S.Hf);
    d.dimH(70, 70 + S.wingY, -S.Hf - 26, '날개 앞전 ' + S.wingY, { ts: ST.txtS });
    d.dimH(70 + S.wingY, 70 + S.wingY + S.cr, -S.Hf - 38, '익현 ' + S.cr, { ts: ST.txtS });
    d.dimV(70 + S.motorY + 40, -S.motorZ, -(S.motorZ - S.propR), '프롭 Ø' + S.propD, { ts: ST.txtS });
    d.dimV(70 + S.L + 22, -S.boomZ1, -S.Hf, '파일런 ' + S.pylH, { ts: ST.txtS });

    /* 날개 위치 표시 */
    var posTxt = { high: '상단(고익)', mid: '중앙(중익)', low: '하단(저익)' }[S.st.pos];
    d.text.apply(d, Q(8, S.Hf + 26).concat(['날개 위치: ' + posTxt, ST.txtB]));

    /* ---- 평면도 ---- */
    var dy = S.Hf + 120;
    var P = function (s, w) { return [s + 70, dy + w]; };
    var pl = [P(0, -S.Wf / 2), P(S.Lbody, -S.Wf / 2), P(S.Lbody, -S.boomW / 2),
    P(S.L, -S.boomW / 2), P(S.L, S.boomW / 2), P(S.Lbody, S.boomW / 2),
    P(S.Lbody, S.Wf / 2), P(0, S.Wf / 2)];
    d.poly(pl, ST.fillF);
    d.line.apply(d, P(0, 0).concat(P(S.L + 20, 0), [ST.dim]));
    /* 해치 */
    d.poly([P(S.wingY - 30, -S.Wf * 0.36), P(S.wingY + 10, -S.Wf * 0.36), P(S.wingY + 10, S.Wf * 0.36), P(S.wingY - 30, S.Wf * 0.36)], ST.fold);
    d.text.apply(d, P(S.wingY - 24, 0).concat(['배터리 해치', ST.txtB2]));
    /* 스파 채널 */
    d.line.apply(d, P(S.wingY + S.cr * 0.3, -S.Wf / 2 - 8).concat(P(S.wingY + S.cr * 0.3, S.Wf / 2 + 8), [ST.glue]));
    d.text.apply(d, P(S.wingY + S.cr * 0.3 + 4, S.Wf / 2 + 14).concat(['스파 채널', ST.txtB2]));
    d.dimH(70, 70 + S.Wf, dy + S.Wf / 2 + 24, 'W ' + S.Wf, { ts: ST.txtS });
    d.text(70, dy + S.Wf / 2 + 40, '평면도(아래에서 본 모습)', ST.txtS);

    /* ---- 격벽 단면 ---- */
    var sx = 70 + S.L + 90, sy = -S.Hf;
    d.text(sx - 20, sy - S.Hf - 16, '격벽 단면', ST.txtB);
    var secs = [
      { n: 'F1 기수', w: S.Wf, h: S.Hf },
      { n: 'F2 날개', w: S.Wf, h: S.Hf },
      { n: 'F3 붐', w: S.boomW, h: S.boomH }
    ];
    for (var i = 0; i < secs.length; i++) {
      var o = secs[i], ox = sx + i * (S.Wf + 42), oy = sy;
      d.poly([[ox, oy], [ox + o.w, oy], [ox + o.w, oy - o.h], [ox, oy - o.h]], { fill: '#f8fafc', stroke: '#334155', w: 0.5 });
      if (i < 2) d.poly([[ox + o.w * 0.2, oy - o.h * 0.18], [ox + o.w * 0.8, oy - o.h * 0.18], [ox + o.w * 0.8, oy - o.h * 0.82], [ox + o.w * 0.2, oy - o.h * 0.82]], { fill: '#fff', stroke: '#94a3b8', w: 0.35, dash: [3, 2] });
      d.text(ox + o.w / 2, oy + 8, o.n, ST.txtS, { anc: 'middle' });
      d.text(ox + o.w / 2, oy + 14.5, o.w + '×' + o.h, ST.txtB2, { anc: 'middle' });
    }

    return { ops: d.ops, title: '동체 3면도', sub: '포드 ' + S.Lbody + ' + 붐 · 높이 ' + S.Hf + ' · 폭 ' + S.Wf + ' · 날개 ' + LABEL.pos[S.st.pos] };
  }

  /* ---------------------------------------------------- 3-3. 꼬리날개 */
  function viewTail(sp) {
    var d = new DW();
    var S = sp, tail = S.st.tail;
    var cx = 0;

    if (tail === 'vtail') {
      /* V-테일: 평면 투영 + 후면도 */
      var panelL = S.hSpan * 0.55;
      var th = 35 * D2R;
      var projX = panelL * Math.cos(th), projY = panelL * Math.sin(th);
      [1, -1].forEach(function (sg) {
        var s = sg;
        var p = [[s * 4, 0], [s * 4, S.hRootC], [s * (4 + projX), S.hRootC - projY * 0.25], [s * (4 + projX), 0 - projY * 0.25]];
        d.poly(p, ST.fillT);
        d.line(s * (4 + projX * 0.7), S.hRootC * 0.72, s * (4 + projX), S.hRootC * 0.72 - projY * 0.25, ST.glue);
      });
      d.text(0, -20, 'V-테일 평면 투영', ST.txtB, { anc: 'middle' });
      d.dimH(-(4 + projX), 4 + projX, S.hRootC + 26, '전개 폭 ' + R1(2 * (4 + projX)));

      /* 후면도 */
      var bx = 0, by = S.hRootC + 80;
      d.text(bx, by - 40, '후면도 (V ' + 35 + '°)', ST.txtS, { anc: 'middle' });
      [1, -1].forEach(function (s) {
        d.line(bx, by, bx + s * projX, by - projY, ST.cut);
        d.line(bx, by + 5, bx + s * projX, by - projY + 5, ST.cut2);
      });
      d.line(bx, by - projY - 10, bx, by + 12, ST.dim);
      d.text(bx + 10, by - projY + 4, '35°', ST.txtS);
    } else {
      /* 수평미익 */
      var hs = S.hSpan, hc = S.hRootC, ht = S.hTipC;
      var hp = [];
      var n = 8, i;
      for (i = -n; i <= n; i++) hp.push([hs / 2 * i / n, 0]);
      for (i = n; i >= -n; i--) {
        var xx = hs / 2 * i / n, f = Math.abs(xx) / (hs / 2);
        hp.push([xx, hc + (ht - hc) * f]);
      }
      d.poly(hp, ST.fillT);
      d.line(-hs / 2 + 5, hc * 0.70, hs / 2 - 5, hc * 0.70, ST.glue);
      d.text(0, hc * 0.70 + 6, '승강타 힌지 · 30%', ST.txtS, { anc: 'middle' });
      d.dimH(-hs / 2, hs / 2, -18, '수평미익 폭 ' + hs);
      d.dimV(-hs / 2 - 18, 0, hc, '루트 ' + hc, { ts: ST.txtS });
      d.dimV(hs / 2 + 18, 0, ht, '팁 ' + ht, { ts: ST.txtS });
      d.text(0, -32, '수평미익 (평면)', ST.txtB, { anc: 'middle' });

      /* 수직미익 */
      var vx = hs / 2 + 90, vy = 0;
      var vp = [[vx, vy], [vx + S.vRootC, vy], [vx + S.vRootC, vy - S.vH], [vx + S.vRootC - S.vTipC, vy - S.vH]];
      d.poly([vp[0], [vx + S.vRootC, vy], vp[2], vp[3]], ST.fillT);
      d.line(vx + S.vRootC * 0.28, vy, vx + S.vRootC * 0.28, vy - S.vH, ST.glue);
      d.dimV(vx - 18, vy, vy - S.vH, '높이 ' + S.vH, { ts: ST.txtS });
      d.dimH(vx, vx + S.vRootC, vy + 20, '루트 ' + S.vRootC, { ts: ST.txtS });
      d.text(vx + S.vRootC / 2, vy - S.vH - 14, '수직미익 (측면)', ST.txtB, { anc: 'middle' });

      /* 쌍수직미익 위치 표시 */
      if (tail === 'twin') {
        [1, -1].forEach(function (s) {
          var fx = s * hs * 0.32;
          d.line(fx, 0, fx, hc * 0.4, { stroke: '#15803d', w: 1.4 });
          d.line(fx - 6, hc * 0.4, fx + 6, hc * 0.4, { stroke: '#15803d', w: 0.6 });
        });
        d.text(0, hc + 20, '핀 장착 위치 ±' + R1(hs * 0.32) + 'mm', ST.txtB2, { anc: 'middle' });
      }
      if (tail === 'ttail') {
        d.text(0, hc + 20, 'T-테일: 수직미익 상단에 수평미익 장착', ST.txtB2, { anc: 'middle' });
      }
    }

    /* 장착 위치 공통 */
    d.text(0, (tail === 'vtail' ? S.hRootC + 150 : S.hRootC + 70),
      '장착: 꼬리 끝 ' + S.L + 'mm · 높이 ' + R1(S.hz) + 'mm', ST.txtS, { anc: 'middle' });

    return { ops: d.ops, title: '꼬리날개 전개도', sub: LABEL.tail[tail] + ' · 수평 ' + S.hSpan + '×' + S.hRootC + ' · 수직 ' + S.vH };
  }

  /* ---------------------------------------------------- 3-4. 전체 투시도 */
  function viewAssembly(sp) {
    var d = new DW();
    var S = sp;
    var K = 0.42, KY = 0.40, KZ = 0.82;
    var P = function (x, y, z) { return [x + y * K, -z * KZ - y * KY]; };
    var solids = [];
    var addSolid = function (depth, fn) { solids.push({ d: depth, fn: fn }); };

    var quad3 = function (a, b, c2, dd, st) {
      return { t: 'p', pts: [P.apply(null, a), P.apply(null, b), P.apply(null, c2), P.apply(null, dd)], s: st };
    };
    var box = function (o) {
      var x0 = o.x0, x1 = o.x1, y0 = o.y0, y1 = o.y1, z0 = o.z0, z1 = o.z1;
      var A = [x0, y0, z1], B = [x1, y0, z1], C = [x1, y1, z1], D = [x0, y1, z1];
      var A2 = [x0, y0, z0], B2 = [x1, y0, z0], C2 = [x1, y1, z0], D2 = [x0, y1, z0];
      addSolid(y1, function (dw) {
        dw._(quad3(A2, B2, C2, D2, o.bottom || o.side));   // 아래
        dw._(quad3(D, C, C2, D2, o.side));                  // 뒤
        dw._(quad3(A2, B2, B, A, o.front));                 // 앞
        dw._(quad3(A, D, D2, A2, o.side));                  // 왼
        dw._(quad3(A, B, C, D, o.top));                     // 위
        dw._(quad3(B, C, C2, B2, o.side));
      });
    };

    var F = { top: { fill: '#c7dcf7', stroke: '#1d4ed8', w: 0.45 }, side: { fill: '#a9c8ee', stroke: '#1d4ed8', w: 0.45 }, front: { fill: '#dbeafe', stroke: '#1d4ed8', w: 0.45 }, bottom: { fill: '#b8d3f0', stroke: '#1d4ed8', w: 0.4 } };
    var G = { top: { fill: '#e2e8f0', stroke: '#334155', w: 0.45 }, side: { fill: '#cbd5e1', stroke: '#334155', w: 0.45 }, front: { fill: '#eef2f7', stroke: '#334155', w: 0.45 }, bottom: { fill: '#cbd5e1', stroke: '#334155', w: 0.4 } };
    var T = { top: { fill: '#c8f0d5', stroke: '#15803d', w: 0.45 }, side: { fill: '#b1e7c3', stroke: '#15803d', w: 0.45 }, front: { fill: '#dcfce7', stroke: '#15803d', w: 0.45 }, bottom: { fill: '#b1e7c3', stroke: '#15803d', w: 0.4 } };

    /* 동체 포드 */
    box({ x0: -S.Wf / 2, x1: S.Wf / 2, y0: 0, y1: S.Lbody, z0: 0, z1: S.Hf, top: F.top, side: F.side, front: F.front, bottom: F.bottom });
    /* 붐 */
    box({ x0: -S.boomW / 2, x1: S.boomW / 2, y0: S.Lbody - 10, y1: S.L, z0: S.boomZ0, z1: S.boomZ1, top: G.top, side: G.side, front: G.front, bottom: G.bottom });
    /* 파일런 */
    box({ x0: -4, x1: 4, y0: S.pylY0, y1: S.pylY1, z0: S.Hf, z1: S.motorZ, top: G.top, side: G.side, front: G.front, bottom: G.bottom });
    /* 모터 */
    box({ x0: -14, x1: 14, y0: S.motorY - 14, y1: S.motorY + 12, z0: S.motorZ - 14, z1: S.motorZ + 14, top: { fill: '#fca5a5', stroke: '#b91c1c', w: 0.45 }, side: { fill: '#f87171', stroke: '#b91c1c', w: 0.45 }, front: { fill: '#fecaca', stroke: '#b91c1c', w: 0.45 }, bottom: { fill: '#f87171', stroke: '#b91c1c', w: 0.4 } });

    /* 주익 (좌우) */
    var wingSolid = function (sgn) {
      var half = S.span / 2;
      var zAt = function (x) { return S.wingZ + Math.abs(x) * Math.tan(S.dih * D2R); };
      var leAt = function (x) { return S.wingY + S.sweep * Math.abs(x) / half; };
      var cAt = function (x) { return S.cr + (S.ct - S.cr) * Math.abs(x) / half; };
      var x0 = 0, x1 = sgn * half;
      var y0a = leAt(x0), y1a = leAt(x1);
      var teA = y0a + cAt(x0), teB = y1a + cAt(x1);
      var zA = zAt(x0), zB = zAt(x1);
      addSolid(S.Lbody - 1, function (dw) {
        var top = [
          [x0, y0a, zA + S.thick], [x1, y1a, zB + S.thick], [x1, teB, zB + S.thick], [x0, teA, zA + S.thick]
        ].map(function (p) { return P.apply(null, p); });
        dw.poly(top, { fill: '#c7dcf7', stroke: '#1d4ed8', w: 0.5 });
        var leF = [[x0, y0a, zA + S.thick], [x1, y1a, zB + S.thick], [x1, y1a, zB], [x0, y0a, zA]]
          .map(function (p) { return P.apply(null, p); });
        dw.poly(leF, { fill: '#dbeafe', stroke: '#1d4ed8', w: 0.45 });
        var tipF = [[x1, y1a, zB + S.thick], [x1, teB, zB + S.thick], [x1, teB, zB], [x1, y1a, zB]]
          .map(function (p) { return P.apply(null, p); });
        dw.poly(tipF, { fill: '#a9c8ee', stroke: '#1d4ed8', w: 0.45 });
      });
    };
    wingSolid(-1);
    box({ x0: -S.Wf / 2, x1: S.Wf / 2, y0: S.wingY + S.cr * 0.3 - 3, y1: S.wingY + S.cr * 0.3 + 3, z0: S.wingZ - 2, z1: S.wingZ + S.thick + 2, top: { fill: '#64748b' }, side: { fill: '#475569' }, front: { fill: '#94a3b8' }, bottom: { fill: '#475569' } });
    wingSolid(1);

    /* 꼬리 */
    if (S.st.tail === 'vtail') {
      [1, -1].forEach(function (sgn) {
        var th = 35 * D2R;
        var l0 = S.L - 5 - S.hRootC;
        addSolid(S.L + 1, function (dw) {
          var base = P(sgn * 3, l0, S.boomZ1);
          var tip = P(sgn * (3 + S.hSpan * 0.55 * Math.cos(th)), l0 + S.hRootC * 0.35, S.boomZ1 + S.hSpan * 0.55 * Math.sin(th));
          dw.line(base[0], base[1], tip[0], tip[1], { stroke: '#15803d', w: 1.6 });
        });
      });
    } else {
      box({ x0: -S.hSpan / 2, x1: S.hSpan / 2, y0: S.hstabLE, y1: S.L - 5, z0: S.hz - 2, z1: S.hz + 3, top: T.top, side: T.side, front: T.front, bottom: T.bottom });
      if (S.st.tail === 'twin') {
        [1, -1].forEach(function (s) {
          box({ x0: s * S.hSpan * 0.32 - 2, x1: s * S.hSpan * 0.32 + 2, y0: S.hstabLE + 10, y1: S.L - 8, z0: S.hz, z1: S.hz + S.vH * 0.8, top: T.top, side: T.side, front: T.front, bottom: T.bottom });
        });
      } else {
        box({ x0: -2, x1: 2, y0: S.L - 5 - S.vRootC, y1: S.L - 5, z0: S.hz, z1: S.hz + S.vH, top: T.top, side: T.side, front: T.front, bottom: T.bottom });
      }
    }

    /* 정렬 후 그리기 */
    solids.sort(function (a, b) { return b.d - a.d; });
    solids.forEach(function (s) { s.fn(d); });

    /* 프롭 원반 */
    var disc = [], N = 40;
    for (var i = 0; i <= N; i++) {
      var a = i / N * Math.PI * 2;
      disc.push(P(S.propR * Math.cos(a), S.motorY + 2, S.motorZ + S.propR * Math.sin(a)));
    }
    d.poly(disc, { fill: 'rgba(251,146,60,0.13)', stroke: '#ea580c', w: 0.5, dash: [6, 3] });
    d.line.apply(d, P(-S.propR, S.motorY + 2, S.motorZ).concat(P(S.propR, S.motorY + 2, S.motorZ), [{ stroke: '#ea580c', w: 0.7 }]));
    d.text.apply(d, P(S.propR + 4, S.motorY + 2, S.motorZ + 4).concat(['프롭 ' + S.pwr.p + ' (Ø' + S.propD + ')', ST.txtO]));

    /* CG · 추력선 */
    var cgTop = P(0, S.cg, S.Hf + 60), cgBot = P(0, S.cg, -30);
    d.line(cgTop[0], cgTop[1], cgBot[0], cgBot[1], ST.cg);
    d.text(cgTop[0] + 4, cgTop[1] - 2, 'CG ' + R1(S.cg) + 'mm', ST.txtR);
    var tA = P(0, S.motorY, S.motorZ), tB = P(0, S.L + 150, S.motorZ);
    d.line(tA[0], tA[1], tB[0], tB[1], ST.thrust);
    d.arrow(tA[0], tA[1], tB[0], tB[1], ST.thrust, 8);
    d.text(tB[0] - 4, tB[1] + 8, '추력선', ST.txtO, { anc: 'end' });

    /* 라벨 */
    var wl = P(-S.span / 2 * 0.75, S.wingY + S.cr * 0.4, S.wingZ + S.thick);
    d.leader(wl[0], wl[1], wl[0] - 26, wl[1] - 26, '주익 ' + S.span, { dx: -16, ts: ST.txt });
    var fl = P(0, S.Lbody * 0.5, 0);
    d.leader(fl[0], fl[1], fl[0] - 10, fl[1] + 40, '동체 ' + S.L, { dx: -40, ts: ST.txt });
    var tl = P(0, S.L - S.vRootC, S.hz + S.vH);
    d.leader(tl[0], tl[1], tl[0] + 10, tl[1] - 22, LABEL.tail[S.st.tail], { dx: 6, ts: ST.txt });

    return { ops: d.ops, title: '전체 조립 투시도', sub: '푸셔 · ' + LABEL.pos[S.st.pos] + ' · ' + LABEL.plan[S.st.plan] + ' · ' + LABEL.tail[S.st.tail] };
  }

  /* ---------------------------------------------------- 3-5. 3D 프레임·카본 재단 */
  function foilY(x, c, t, m) {
    if (x < 0) x = 0; if (x > 1) x = 1;
    var yt = 5 * t * (0.2969 * Math.sqrt(x) - 0.1260 * x - 0.3516 * x * x + 0.2843 * x * x * x - 0.1015 * x * x * x * x);
    var yc = m * (2 * x * (1 - x));
    return Math.max(0.15, (yc + yt) * c);
  }
  function ribPath(c, t, m, n) {
    n = n || 24;
    var pts = [], i, x;
    for (i = 0; i <= n; i++) { x = i / n; pts.push([x * c, -foilY(x, c, t, m)]); }
    for (i = n; i >= 0; i--) { x = i / n; pts.push([x * c, 0]); }
    return pts;
  }

  function viewFrames(sp) {
    var d = new DW(), S = sp;
    var W = S.Wf, H = S.Hf, gap = 58;

    /* ---- 1. 기수 격벽 ---- */
    var bx = 0, by = 0;
    d.poly([[bx, by], [bx + W, by], [bx + W, by + H], [bx, by + H]], { fill: '#f8fafc', stroke: '#334155', w: 0.65 });
    var ix = W * 0.13, iy = H * 0.16;
    d.poly([[bx + ix, by + iy], [bx + W - ix, by + iy], [bx + W - ix, by + H - iy], [bx + ix, by + H - iy]], { fill: '#fff', stroke: '#94a3b8', w: 0.4, dash: [3, 2] });
    d.text(bx + W / 2, by + H / 2 + 2, '경량 홀', ST.txtS, { anc: 'middle' });
    d.dimH(bx, bx + W, by - 10, W + 'mm');
    d.dimV(bx - 10, by, by + H, H + '');
    d.text(bx, by + H + 11, '① 기수 격벽', ST.txt);
    d.text(bx, by + H + 17, W + '×' + H + '×4mm · 1개', ST.txtS);

    /* ---- 2. 날개 안장 프레임 ---- */
    var sx = W + gap;
    d.poly([[sx, by], [sx + W, by], [sx + W, by + H], [sx, by + H]], { fill: '#f8fafc', stroke: '#334155', w: 0.65 });
    var slotA = H - (S.wingZ + S.thick + 0.4), slotB = H - S.wingZ;
    d.poly([[sx, by + slotA], [sx + W, by + slotA], [sx + W, by + slotB], [sx, by + slotB]], { fill: '#dbeafe', stroke: '#1d4ed8', w: 0.5 });
    d.text(sx + W / 2, by + (slotA + slotB) / 2 + 2, 'WING SLOT', { fill: '#1d4ed8', fs: 4.6, fw: 700 }, { anc: 'middle' });
    d.dimH(sx, sx + W, by - 10, W + '');
    d.text(sx, by + H + 11, '② 날개 안장', ST.txt);
    d.text(sx, by + H + 17, W + '×' + H + '×4mm · 2개 · ' + LABEL.pos[S.st.pos], ST.txtS);

    /* ---- 3. 모터 마운트 ---- */
    var mx = 2 * W + 2 * gap, mw = 46;
    d.poly([[mx, by], [mx + mw, by], [mx + mw, by + mw], [mx, by + mw]], { fill: '#f8fafc', stroke: '#334155', w: 0.65 });
    d.circle(mx + mw / 2, by + mw / 2, 3.2, { fill: '#fff', stroke: '#334155', w: 0.4 });
    d.circle(mx + mw / 2, by + mw / 2, 11, { stroke: '#94a3b8', w: 0.35, dash: [2, 2] });
    [[8, 9.5], [-8, 9.5], [8, -9.5], [-8, -9.5]].forEach(function (p) {
      d.circle(mx + mw / 2 + p[0], by + mw / 2 + p[1], 1.6, { fill: '#fff', stroke: '#334155', w: 0.4 });
    });
    d.text(mx, by + mw + 11, '③ 모터 마운트', ST.txt);
    d.text(mx, by + mw + 17, '46×46×4mm · M3 16×19', ST.txtS);

    /* ---- 4. 테일 붐 커넥터 ---- */
    var cx0 = mx + mw + gap, cy0 = by + 8, ow = S.boomW + 6;
    d.poly([[cx0, cy0], [cx0 + ow, cy0], [cx0 + ow, cy0 + ow], [cx0, cy0 + ow]], { fill: '#e2e8f0', stroke: '#334155', w: 0.6 });
    d.poly([[cx0 + 3, cy0 + 3], [cx0 + ow - 3, cy0 + 3], [cx0 + ow - 3, cy0 + ow - 3], [cx0 + 3, cy0 + ow - 3]], { fill: '#fff', stroke: '#334155', w: 0.45 });
    d.text(cx0 + ow / 2, cy0 + ow / 2 + 1.8, 'Ø' + S.boomW, { fill: '#334155', fs: 4.6, fw: 700 }, { anc: 'middle' });
    d.text(cx0 - 2, by + H + 11, '④ 붐 커넥터', ST.txt);
    d.text(cx0 - 2, by + H + 17, ow + '×55mm · 1개', ST.txtS);

    /* ---- 5. 주익 리브 ---- */
    var ry = H + 76;
    var rr = ribPath(S.cr, 0.11, 0.03);
    d.poly(rr.map(function (p) { return [p[0], ry + p[1]]; }), { fill: '#e0f2fe', stroke: '#0369a1', w: 0.6 });
    d.circle(S.cr * 0.30, ry - foilY(0.30, S.cr, 0.11, 0.03) / 2, (S.sparD + 0.4) / 2, { fill: '#fff', stroke: '#b91c1c', w: 0.45 });
    d.circle(S.cr * 0.58, ry - foilY(0.58, S.cr, 0.11, 0.03) / 2, Math.min(S.cr * 0.075, 9), { fill: '#fff', stroke: '#94a3b8', w: 0.4 });
    d.dimH(0, S.cr, ry + 14, '루트 ' + S.cr);
    d.text(0, ry + 27, '⑤ 리브 루트 ×' + Math.max(2, Math.round(S.span / 300)), ST.txt);
    d.text(0, ry + 33, '스파 홀 Ø' + (S.sparD + 0.4) + ' · 3mm', ST.txtS);

    var tx = S.cr + gap, tr = ribPath(S.ct, 0.11, 0.03);
    d.poly(tr.map(function (p) { return [tx + p[0], ry + p[1]]; }), { fill: '#e0f2fe', stroke: '#0369a1', w: 0.6 });
    d.circle(tx + S.ct * 0.30, ry - foilY(0.30, S.ct, 0.11, 0.03) / 2, (S.sparD + 0.4) / 2, { fill: '#fff', stroke: '#b91c1c', w: 0.45 });
    d.dimH(tx, tx + S.ct, ry + 14, '팁 ' + S.ct);
    d.text(tx, ry + 27, '⑥ 리브 팁 ×2', ST.txt);
    d.text(tx, ry + 33, '중간 리브는 루트·팁 사이', ST.txtS);

    /* ---- 6. 카본 시트 재단 (1:3 축소 도해) ---- */
    var k = 0.34, ky = ry + 58;
    var half = S.span / 2 * k;
    var skin = [[0, ky], [half, ky], [half, ky + S.ct * 1.04 * k], [0, ky + S.cr * 1.04 * k]];
    d.poly(skin, { fill: '#f1f5f9', stroke: '#0f172a', w: 0.7, dash: [6, 3] });
    d.dimH(0, half, ky - 8, '반폭 ' + R1(S.span / 2 + 10) + 'mm');
    d.dimV(-8, ky, ky + S.cr * 1.04 * k, R1(S.cr * 1.04) + '');
    d.text(0, ky + S.cr * 1.04 * k + 10, '⑦ 카본 스킨 재단 · 4장 (1:3)', ST.txt);
    d.text(0, ky + S.cr * 1.04 * k + 16, '두께 ' + S.st.carbon + 'mm · 겹침 10mm · 사포 400 후 에폭시', ST.txtS);

    return { ops: d.ops, title: '3D 프린트 프레임 · 카본 재단', sub: '프레임 7종 · 리브 ' + Math.max(2, Math.round(S.span / 300)) + '개 · 카본 ' + S.st.carbon + 'mm' };
  }

  /* ================================================================
     4. STL (ASCII 없이 바이너리 — 모든 슬라이서 호환)
     ================================================================ */
  function Mesh() { this.tri = []; }
  Mesh.prototype.tri3 = function (a, b, c) {
    this.tri.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
  };
  Mesh.prototype.quad = function (a, b, c, d) {
    this.tri3(a, b, c); this.tri3(a, c, d);
  };
  Mesh.prototype.box = function (x0, x1, y0, y1, z0, z1) {
    if (x1 - x0 < 0.05 || y1 - y0 < 0.05 || z1 - z0 < 0.05) return;
    var v = function (x, y, z) { return [x, y, z]; };
    var A = v(x0, y0, z0), B = v(x1, y0, z0), C = v(x1, y1, z0), D = v(x0, y1, z0);
    var A2 = v(x0, y0, z1), B2 = v(x1, y0, z1), C2 = v(x1, y1, z1), D2 = v(x0, y1, z1);
    this.quad(A, D, C, B);       // bottom
    this.quad(A2, B2, C2, D2);   // top
    this.quad(A, B, B2, A2);     // front (-y)
    this.quad(D, D2, C2, C);     // back (+y)
    this.quad(A, A2, D2, D);     // left
    this.quad(B, C, C2, B2);     // right
  };
  /* 홀이 있는 판/날개 단면 — x 방향 얇은 조각으로 분해 */
  Mesh.prototype.slice = function (o) {
    var step = o.step || 0.6;
    var holes = o.holes || [];
    for (var x = o.x0; x < o.x1 - 1e-6; x += step) {
      var xa = x, xb = Math.min(x + step, o.x1), xc = (xa + xb) / 2;
      var yb = (typeof o.bottom === 'function') ? o.bottom(xc) : (o.bottom || 0);
      var yt = (typeof o.top === 'function') ? o.top(xc) : (o.top || 1);
      if (yt <= yb) continue;
      var segs = [[yb, yt]];
      for (var h = 0; h < holes.length; h++) {
        var ho = holes[h], cut = null;
        if (ho.type === 'c') {
          var dx = xc - ho.cx;
          if (Math.abs(dx) < ho.r) { var hy = Math.sqrt(ho.r * ho.r - dx * dx); cut = [ho.cy - hy, ho.cy + hy]; }
        } else {
          if (xc > ho.x0 && xc < ho.x1) cut = [ho.y0, ho.y1];
        }
        if (!cut) continue;
        var next = [];
        for (var k = 0; k < segs.length; k++) {
          var a = segs[k][0], b = segs[k][1];
          if (cut[1] <= a || cut[0] >= b) { next.push([a, b]); continue; }
          if (cut[0] > a) next.push([a, cut[0]]);
          if (cut[1] < b) next.push([cut[1], b]);
        }
        segs = next;
      }
      for (var q = 0; q < segs.length; q++) this.box(xa, xb, segs[q][0], segs[q][1], o.z0, o.z1);
    }
  };
  Mesh.prototype.count = function () { return this.tri.length / 9; };
  Mesh.prototype.volume = function () {
    var v = 0, t = this.tri;
    for (var i = 0; i < t.length; i += 9) {
      var ax = t[i], ay = t[i + 1], az = t[i + 2];
      var bx = t[i + 3], by = t[i + 4], bz = t[i + 5];
      var cx = t[i + 6], cy = t[i + 7], cz = t[i + 8];
      v += (ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx)) / 6;
    }
    return Math.abs(v);
  };

  function stlBytes(mesh, name) {
    var n = mesh.count();
    var buf = new ArrayBuffer(84 + n * 50);
    var dv = new DataView(buf);
    var head = ('JIMAROMA RC PLANE / ' + name).substr(0, 79);
    for (var i = 0; i < head.length; i++) dv.setUint8(i, head.charCodeAt(i));
    dv.setUint32(80, n, true);
    var off = 84, t = mesh.tri;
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
      [ax, ay, az, bx, by, bz, cx, cy, cz].forEach(function (v) { dv.setFloat32(off, v, true); off += 4; });
      dv.setUint16(off, 0, true); off += 2;
    }
    return buf;
  }

  /* --- 부품 생성 --- */
  var PARTS = [
    {
      id: 'nose', file: '기수격벽.stl', name: '① 기수 격벽', t: 4,
      size: function (S) { return S.Wf + '×' + S.Hf + '×4mm'; },
      qty: function () { return 1; },
      build: function (S) {
        var m = new Mesh();
        m.slice({
          x0: -S.Wf / 2, x1: S.Wf / 2, bottom: 0, top: S.Hf, z0: 0, z1: 4, step: 0.5,
          holes: [{ type: 'r', x0: -S.Wf * 0.37, x1: S.Wf * 0.37, y0: S.Hf * 0.16, y1: S.Hf * 0.84 }]
        });
        return m;
      }
    },
    {
      id: 'saddle', file: '날개안장_프레임.stl', name: '② 날개 안장 프레임', t: 6,
      size: function (S) { return S.Wf + '×' + S.Hf + '×4mm'; },
      qty: function () { return 2; },
      build: function (S) {
        var m = new Mesh();
        var s0 = S.wingZ, s1 = S.wingZ + S.thick + 0.4;
        var gap = R5(S.cr * 0.45) + 6;
        var wy0 = Math.max(8, Math.min(s0 * 0.25, S.Hf * 0.18));
        var wy1 = Math.min(S.Hf - 8, Math.max(s1 + 8, S.Hf * 0.82));
        for (var f = 0; f < 2; f++) {
          var z = f * gap;
          m.slice({
            x0: -S.Wf / 2, x1: S.Wf / 2, bottom: 0, top: S.Hf, z0: z, z1: z + 4, step: 0.6,
            holes: [
              { type: 'r', x0: -S.Wf / 2 - 6, x1: S.Wf / 2 + 6, y0: s0, y1: s1 },
              { type: 'r', x0: -S.Wf * 0.32, x1: S.Wf * 0.32, y0: wy0, y1: wy1 }
            ]
          });
        }
        m.box(-S.Wf / 2, S.Wf / 2, 0, 4, 0, gap);
        return m;
      }
    },
    {
      id: 'mount', file: '모터마운트.stl', name: '③ 푸셔 모터 마운트', t: 4,
      size: function () { return '46×46×4mm'; },
      qty: function () { return 1; },
      build: function () {
        var m = new Mesh();
        m.slice({
          x0: -23, x1: 23, bottom: 0, top: 46, z0: 0, z1: 4, step: 0.4,
          holes: [
            { type: 'c', cx: 0, cy: 23, r: 3.2 },
            { type: 'c', cx: -8, cy: 13.5, r: 1.7 }, { type: 'c', cx: 8, cy: 13.5, r: 1.7 },
            { type: 'c', cx: -8, cy: 32.5, r: 1.7 }, { type: 'c', cx: 8, cy: 32.5, r: 1.7 }
          ]
        });
        return m;
      }
    },
    {
      id: 'boom', file: '테일붐_커넥터.stl', name: '④ 테일 붐 커넥터', t: 55,
      size: function (S) { return (S.boomW + 6) + '×' + (S.boomW + 6) + '×55mm'; },
      qty: function () { return 1; },
      build: function (S) {
        var m = new Mesh();
        var ow = S.boomW + 6, iw = S.boomW + 0.4, L = 55;
        m.box(-ow / 2, ow / 2, -ow / 2, -iw / 2, 0, L);
        m.box(-ow / 2, ow / 2, iw / 2, ow / 2, 0, L);
        m.box(-ow / 2, -iw / 2, -iw / 2, iw / 2, 0, L);
        m.box(iw / 2, ow / 2, -iw / 2, iw / 2, 0, L);
        return m;
      }
    },
    {
      id: 'rib-root', file: '주익리브_루트.stl', name: '⑤ 주익 리브 (루트)', t: 3,
      size: function (S) { return S.cr + '×(약' + R1(0.14 * S.cr) + ')×3mm'; },
      qty: function (S) { return Math.max(2, Math.round(S.span / 300)); },
      build: function (S) { return ribMesh(S.cr, S); }
    },
    {
      id: 'rib-mid', file: '주익리브_중간.stl', name: '⑥ 주익 리브 (중간)', t: 3,
      size: function (S) { return R1((S.cr + S.ct) / 2) + '×(약' + R1(0.14 * (S.cr + S.ct) / 2) + ')×3mm'; },
      qty: function (S) { return Math.max(2, Math.round(S.span / 300) * 2); },
      build: function (S) { return ribMesh((S.cr + S.ct) / 2, S); }
    },
    {
      id: 'rib-tip', file: '주익리브_팁.stl', name: '⑦ 주익 리브 (팁)', t: 3,
      size: function (S) { return S.ct + '×(약' + R1(0.14 * S.ct) + ')×3mm'; },
      qty: function () { return 2; },
      build: function (S) { return ribMesh(S.ct, S); }
    }
  ];

  function ribMesh(c, S) {
    var m = new Mesh();
    var sparR = (S.sparD + 0.4) / 2;
    var holes = [
      { type: 'c', cx: c * 0.30, cy: foilY(0.30, c, 0.11, 0.03) / 2, r: sparR },
      { type: 'c', cx: c * 0.58, cy: foilY(0.58, c, 0.11, 0.03) / 2, r: Math.min(c * 0.075, 9) }
    ];
    m.slice({
      x0: 0, x1: c, bottom: 0, top: function (x) { return foilY(x / c, c, 0.11, 0.03); },
      z0: 0, z1: 3, step: 0.5, holes: holes
    });
    return m;
  }

  function buildPart(id, sp) {
    for (var i = 0; i < PARTS.length; i++) if (PARTS[i].id === id) return PARTS[i].build(sp);
    return null;
  }

  /* ================================================================
     5. 렌더링 — 화면 canvas / SVG 내보내기 / A4 타일 인쇄
     ================================================================ */
  var TW = 277, TH = 174;              // A4 가로 인쇄 영역(mm) · 타일 크기

  function getView(name, sp) {
    if (name === 'wing') return viewWing(sp);
    if (name === 'fuselage') return viewFuselage(sp);
    if (name === 'tail') return viewTail(sp);
    if (name === 'frames') return viewFrames(sp);
    return viewAssembly(sp);
  }

  function paint(cv, ops, bb, cssW, cssH, opt) {
    opt = opt || {};
    var dpr = opt.dpr || 1;
    cv.style.width = cssW + 'px';
    cv.style.height = cssH + 'px';
    cv.width = Math.round(cssW * dpr);
    cv.height = Math.round(cssH * dpr);
    var ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, cssW, cssH);
    var pad = opt.pad || 12;
    var k = Math.min((cssW - pad * 2) / bb.w, (cssH - pad * 2) / bb.h);
    var ox = pad + ((cssW - pad * 2) - bb.w * k) / 2 - bb.x0 * k;
    var oy = pad + ((cssH - pad * 2) - bb.h * k) / 2 - bb.y0 * k;
    var X = function (v) { return ox + v * k; };
    var Y = function (v) { return oy + v * k; };
    var minW = opt.minW || 0.85;
    var minFont = opt.minFont || 8.2;

    for (var i = 0; i < ops.length; i++) {
      var o = ops[i], s = o.s || {};
      if (o.t === 'l') {
        ctx.beginPath();
        ctx.strokeStyle = s.stroke || '#0f172a';
        ctx.lineWidth = Math.max((s.w || 0.4) * k, minW);
        ctx.setLineDash(s.dash ? s.dash.map(function (d) { return Math.max(d * k, 1.5); }) : []);
        ctx.moveTo(X(o.x1), Y(o.y1)); ctx.lineTo(X(o.x2), Y(o.y2));
        ctx.stroke();
      } else if (o.t === 'p') {
        if (!o.pts.length) continue;
        ctx.beginPath();
        ctx.moveTo(X(o.pts[0][0]), Y(o.pts[0][1]));
        for (var j = 1; j < o.pts.length; j++) ctx.lineTo(X(o.pts[j][0]), Y(o.pts[j][1]));
        ctx.closePath();
        if (s.fill) { ctx.fillStyle = s.fill; ctx.fill(); }
        if (s.stroke) {
          ctx.strokeStyle = s.stroke;
          ctx.lineWidth = Math.max((s.w || 0.4) * k, minW);
          ctx.setLineDash(s.dash ? s.dash.map(function (d) { return Math.max(d * k, 1.5); }) : []);
          ctx.stroke();
        }
      } else if (o.t === 'c') {
        ctx.beginPath();
        ctx.arc(X(o.x), Y(o.y), Math.max(o.r * k, 0.6), 0, Math.PI * 2);
        if (s.fill) { ctx.fillStyle = s.fill; ctx.fill(); }
        if (s.stroke) { ctx.strokeStyle = s.stroke; ctx.lineWidth = Math.max((s.w || 0.4) * k, minW); ctx.stroke(); }
      } else if (o.t === 't') {
        if (!opt.rich && (o.s.fs < 6.4 || o.zo)) continue;
        var fs = Math.max(o.s.fs * k, minFont);
        ctx.font = (o.s.fw || 600) + ' ' + fs + 'px "Noto Sans KR",system-ui,sans-serif';
        ctx.textAlign = o.anc === 'middle' ? 'center' : o.anc === 'end' ? 'right' : 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.save();
        ctx.translate(X(o.x), Y(o.y));
        if (o.rot) ctx.rotate(o.rot * Math.PI / 180);
        ctx.lineWidth = Math.max(2, fs * 0.30);
        ctx.strokeStyle = 'rgba(255,255,255,0.92)';
        ctx.lineJoin = 'round';
        ctx.strokeText(o.text, 0, 0);
        ctx.fillStyle = o.s.fill || '#0f172a';
        ctx.fillText(o.text, 0, 0);
        ctx.restore();
      }
    }
  }

  function f1(v) { return Math.round(v * 10) / 10; }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function svgBody(ops) {
    var out = [];
    for (var i = 0; i < ops.length; i++) {
      var o = ops[i], s = o.s || {};
      var dash = s.dash ? ' stroke-dasharray="' + s.dash.join(' ') + '"' : '';
      if (o.t === 'l') {
        out.push('<line x1="' + f1(o.x1) + '" y1="' + f1(o.y1) + '" x2="' + f1(o.x2) + '" y2="' + f1(o.y2) +
          '" stroke="' + (s.stroke || '#0f172a') + '" stroke-width="' + (s.w || 0.4) + '"' + dash + ' stroke-linecap="round"/>');
      } else if (o.t === 'p') {
        var pts = o.pts.map(function (p) { return f1(p[0]) + ',' + f1(p[1]); }).join(' ');
        out.push('<polygon points="' + pts + '" fill="' + (s.fill || 'none') + '" stroke="' + (s.stroke || 'none') +
          '" stroke-width="' + (s.w || 0.4) + '"' + dash + ' stroke-linejoin="round"/>');
      } else if (o.t === 'c') {
        out.push('<circle cx="' + f1(o.x) + '" cy="' + f1(o.y) + '" r="' + f1(o.r) + '" fill="' + (s.fill || 'none') +
          '" stroke="' + (s.stroke || 'none') + '" stroke-width="' + (s.w || 0.4) + '"' + dash + '/>');
      } else if (o.t === 't') {
        var anc = o.anc === 'middle' ? 'middle' : o.anc === 'end' ? 'end' : 'start';
        var tr = o.rot ? ' transform="rotate(' + o.rot + ' ' + f1(o.x) + ' ' + f1(o.y) + ')"' : '';
        out.push('<text x="' + f1(o.x) + '" y="' + f1(o.y) + '" font-family="Noto Sans KR,Malgun Gothic,sans-serif" font-size="' +
          o.s.fs + '" font-weight="' + (o.s.fw || 400) + '" fill="' + (o.s.fill || '#0f172a') + '" text-anchor="' + anc + '"' + tr + '>' + esc(o.text) + '</text>');
      }
    }
    return out.join('');
  }

  function gridOps(x0, y0, w, h) {
    var ops = [], g = { stroke: '#e2e8f0', w: 0.18 }, m = { stroke: '#94a3b8', w: 0.25 };
    for (var x = Math.ceil(x0 / 50) * 50; x < x0 + w; x += 50) ops.push({ t: 'l', x1: x, y1: y0, x2: x, y2: y0 + h, s: g });
    for (var y = Math.ceil(y0 / 50) * 50; y < y0 + h; y += 50) ops.push({ t: 'l', x1: x0, y1: y, x2: x0 + w, y2: y, s: g });
    ops.push({ t: 'p', pts: [[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]], s: m });
    /* 모서리·모서리 중앙 맞춤 십자 */
    var cross = function (cx, cy, a) {
      ops.push({ t: 'l', x1: cx - a, y1: cy, x2: cx + a, y2: cy, s: m });
      ops.push({ t: 'l', x1: cx, y1: cy - a, x2: cx, y2: cy + a, s: m });
    };
    cross(x0 + 6, y0 + 6, 5); cross(x0 + w - 6, y0 + 6, 5);
    cross(x0 + 6, y0 + h - 6, 5); cross(x0 + w - 6, y0 + h - 6, 5);
    cross(x0 + w / 2, y0, 5); cross(x0 + w / 2, y0 + h, 5);
    cross(x0, y0 + h / 2, 5); cross(x0 + w, y0 + h / 2, 5);
    return ops;
  }

  function svgDoc(ops, x0, y0, w, h, mm) {
    var s = '<svg xmlns="http://www.w3.org/2000/svg" width="' + (mm ? f1(w) + 'mm' : f1(w)) + '" height="' + (mm ? f1(h) + 'mm' : f1(h)) +
      '" viewBox="' + f1(x0) + ' ' + f1(y0) + ' ' + f1(w) + ' ' + f1(h) + '" shape-rendering="geometricPrecision">';
    s += '<rect x="' + f1(x0) + '" y="' + f1(y0) + '" width="' + f1(w) + '" height="' + f1(h) + '" fill="#ffffff"/>';
    s += svgBody(ops);
    return s + '</svg>';
  }

  /* ================================================================
     6. 인쇄 · 내보내기
     ================================================================ */
  function printOps(v) {
    return v.ops.filter(function (o) { return !o.so; });
  }
  function tilesFor(sp, target) {
    var v = getView(target, sp), bb = bboxOf(printOps(v));
    var ox = Math.floor((bb.x0 - 8) / 10) * 10, oy = Math.floor((bb.y0 - 8) / 10) * 10;
    var cols = Math.max(1, Math.ceil((bb.x1 + 8 - ox) / TW));
    var rows = Math.max(1, Math.ceil((bb.y1 + 8 - oy) / TH));
    return { cols: cols, rows: rows, n: cols * rows, view: v };
  }

  function printDialogLabel(sp) {
    return sp.span + 'mm · ' + LABEL.pos[sp.st.pos] + ' · ' + LABEL.plan[sp.st.plan] + ' · ' + LABEL.tail[sp.st.tail] + ' · ' + LABEL.mode[sp.st.mode];
  }

  function buildPages(sp, target) {
    var t = tilesFor(sp, target), v = t.view;
    var pOps = printOps(v);
    var bb = bboxOf(pOps);
    var ox = Math.floor((bb.x0 - 8) / 10) * 10, oy = Math.floor((bb.y0 - 8) / 10) * 10;
    var head = '<b>' + v.title + '</b> · ' + printDialogLabel(sp);
    var html = '', idx = 0, total = t.n;
    for (var r = 0; r < t.rows; r++) {
      for (var c = 0; c < t.cols; c++) {
        idx++;
        var px = ox + c * TW, py = oy + r * TH;
        var ops = gridOps(px, py, TW, TH).concat(pOps);
        html += '<div class="bp-page">' +
          '<div class="bp-ph"><span>' + head + '</span><span>#' + sp.code + '</span></div>' +
          '<div class="bp-pb">' + svgDoc(ops, px, py, TW, TH, true) + '</div>' +
          '<div class="bp-pf"><span class="bp-ruler"></span><span>1:1 · 100mm 확인자</span>' +
          '<span>가로 ' + (c + 1) + '/' + t.cols + ' · 세로 ' + (r + 1) + '/' + t.rows + ' · 쪽 ' + idx + '/' + total + '</span></div>' +
          '</div>';
      }
    }
    return { html: html, count: total };
  }

  function download(name, buf, type) {
    var blob = new Blob([buf], { type: type || 'application/octet-stream' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
  }

  function exportSvg(sp, target) {
    var v = getView(target, sp), bb = bboxOf(v.ops), pad = 14;
    var x0 = bb.x0 - pad, y0 = bb.y0 - pad, w = bb.w + pad * 2, h = bb.h + pad * 2;
    var svg = svgDoc(v.ops, x0, y0, w, h, true);
    download('RC설계_' + v.title.replace(/\s/g, '') + '_' + sp.span + 'mm.svg', svg, 'image/svg+xml;charset=utf-8');
  }

  /* ================================================================
     7. BOM · 가이드 · 이름
     ================================================================ */
  function buildBOM(sp) {
    var S = sp, st = S.st, L = [];
    L.push({ g: '전자', n: '브러시리스 모터', s: S.pwr.m + ' (푸셔 장착)', q: 1 });
    L.push({ g: '전자', n: 'ESC 변속기', s: S.pwr.esc + ' · BEC 5V/2A', q: 1 });
    L.push({ g: '전자', n: '서보', s: S.servoSize + (st.ch === 4 ? ' · 에일러론2+승강+방향' : ' · 승강+방향'), q: S.servoN });
    L.push({ g: '전자', n: 'LiPo 배터리', s: S.pwr.bat, q: 1 });
    L.push({ g: '전자', n: '수신기', s: st.ch === 4 ? '6채널 이상' : '4채널 이상', q: 1 });
    L.push({ g: '전자', n: '커넥터', s: S.pwr.cur <= 10 ? 'XT30 1쌍' : 'XT60 1쌍', q: 1 });
    L.push({ g: '전자', n: '프로펠러 + 어댑터', s: S.pwr.p + ' 푸셔 · 콜릿/세이버', q: 1 });
    L.push({ g: '기구', n: '컨트롤 혼 · 클레비스', s: '1.2mm 푸시로드 세트', q: S.servoN });
    L.push({ g: '기구', n: '푸시로드 강선', s: 'Ø1.2 × ' + R1(S.L * 0.55 + 60) + 'mm', q: S.servoN });
    L.push({ g: '기구', n: '카본 스파/파이프', s: 'Ø' + S.sparD + ' × ' + S.sparL + 'mm', q: 2 });
    L.push({ g: '기구', n: '벨크로 스트랩', s: '20 × 200mm', q: 2 });
    L.push({ g: '기구', n: '힌지 테이프', s: '유리섬유 20mm × 1m', q: 1 });
    L.push({ g: '기구', n: 'M3 스크루 세트', s: '모터·서보·혼 장착', q: 1 });
    if (st.mode === 'foam') {
      L.push({ g: '재료', n: '우드락(폼보드)', s: st.thick + 'mm · 900×600', q: 3 });
      L.push({ g: '재료', n: '폼세이프 접착제', s: '우드락 전용', q: 1 });
      L.push({ g: '재료', n: '글루건 + 스틱', s: '힌지·보강', q: 1 });
    } else {
      L.push({ g: '재료', n: '카본 시트', s: st.carbon + 'mm · 500×1000', q: 2 });
      L.push({ g: '재료', n: '3D 필라멘트', s: 'PLA+/PETG · 약 ' + S.printGrams + 'g', q: 1 });
      L.push({ g: '재료', n: '에폭시', s: '30분 경화 · 스킨 접합', q: 1 });
    }
    return L;
  }

  var GUIDE_FOAM = [
    { t: '새 칼날 · 3~4회 나눠 긋기', d: '우드락은 한 번에 힘주면 찢어집니다. 자를 대고 같은 선을 3~4번 가볍게 그어 앞뒷면을 모두 자릅니다. 칼날은 날마다 교체하세요.', i: '🔪' },
    { t: '반컷 45° 베벨', d: 'KFm 스텝 앞전과 조종면 힌지는 칼을 45° 눕혀 반만 파냅니다. 깊이는 두께의 1/3(P 1.5mm)까지만.', i: '📐' },
    { t: '포장 테이프 힌지', d: '에일러론·승강타·러더는 위아래를 테이프로 교차해 붙입니다. 간격 1mm를 두고 붙이면 45°까지 부드럽게 움직입니다.', i: '🎗️' },
    { t: '카본 스파 보강', d: '30% 익현 위치에 홈을 파고 Ø' + '6 카본 관을 에폭시로 넣습니다. 상반각은 중앙에 5mm 합판/우드락 브레이스를 넣어 고정합니다.', i: '▬' },
    { t: '접착제 주의', d: '폼세이프는 24시간 완전 경화, 글루건은 힌지·보강에만. 모터 마운트는 에폭시나 2액형으로 단단하게.', i: '🧪' }
  ];
  var GUIDE_PRINT = [
    { t: '프레임 출력', d: 'PLA+ 또는 PETG · 0.2mm · 벽 3줄 · 인필 20%(모터마운트 40%). 리브는 서포트 없이, 파일런·마운트만 서포트 자동.', i: '🖨️' },
    { t: '리브 배열', d: '스파 홀에 Ø' + '6 카본 관을 꿰고 150mm 피치로 리브를 끼웁니다. 루트→중간→팁 순서로 익현이 줄어듭니다.', i: '📏' },
    { t: '카본 시트 재단', d: '상·하 스킨 각 좌우 1장씩(4장). 네 귀퉁이는 10mm 겹쳐 두고 사포 400으로 접합면을 긁어 줍니다.', i: '✂️' },
    { t: '에폭시 접합', d: '리브에 스킨을 올리고 추를 올려 24시간. 추력선은 모터 축과 CG가 같은 높이(또는 5mm 위)가 되게.', i: '🧴' },
    { t: '마무리', d: '프롭은 글자(숫자)가 앞을 보게, CG는 28% MAC. 첫 비행은 30% 스로틀로 30초만.', i: '✅' }
  ];

  function conceptName(S) {
    var st = S.st;
    if (st.tail === 'vtail') return 'V-테일 슬림 슬리퍼';
    if (st.tail === 'twin') return '쌍꼬리 정찰 서퍼';
    if (S.span < 950) return '미니 백야드 플라이어';
    if (S.span > 1450 && st.plan === 'taper') return '장거리 열기류 글라이더';
    if (st.plan === 'swept' && st.ch === 4) return '경쾌한 스포티 서퍼';
    if (st.pos === 'low' && st.ch === 4) return '민첩한 로우윙 스포츠';
    if (st.ch === 3 && st.plan === 'rect') return '초저속 공원 유람기';
    if (st.foil === 'kfm3' && st.plan === 'taper') return '매끈한 활공 서퍼';
    if (st.pos === 'mid') return '밸런스 미드윙 트레이너';
    if (st.tail === 'ttail') return 'T-테일 하이글라이더';
    return '주말 강변 순항기';
  }
  function hashCode(s) {
    var str = JSON.stringify(s), h = 5381;
    for (var i = 0; i < str.length; i++) h = ((h * 33) ^ str.charCodeAt(i)) >>> 0;
    return ('0000' + (h % 65536).toString(16).toUpperCase()).slice(-4);
  }

  /* ================================================================
     8. UI
     ================================================================ */
  var state, spec, view = 'assembly', zoom = false, lastView = null;
  var STORE = 'rcbp-v1', BOMKEY = 'rcbp-bom', printTarget = 'wing';

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  function renderCanvas() {
    var wrap = $('bp-canvas-wrap'), cv = $('bp-canvas');
    if (!wrap || !cv) return;
    var v = getView(view, spec);
    lastView = v;
    $('bp-vtitle').textContent = v.title;
    $('bp-vsub').textContent = v.sub;
    $('bp-zoom').textContent = zoom ? '↩️ 전체 보기' : '🔍 확대';

    var B3 = global.RCBlueprint3D;
    var is3 = !!B3 && view === 'assembly';
    var ui = $('bp-3d-ui');
    if (ui) ui.classList.toggle('hidden', !is3);

    if (is3) {
      /* ---- 3D 투시도: canvas 직접 렌더 · 360° 회전 ---- */
      wrap.classList.add('bp-3d');
      wrap.classList.toggle('bp-3d-zoom', !!zoom);
      var W3 = Math.max(280, (wrap.clientWidth || 340) - 2);
      wrap.style.height = zoom ? '' : Math.round(clamp(W3 * 0.9, 300, 470)) + 'px';
      $('bp-vsub').textContent = v.sub + ' · 끌어서 360° 회전';
      var fb = $('bp-3d-fbar');
      if (fb) fb.classList.toggle('hidden', !zoom);
      B3.activate(cv, spec, { zoom: !!zoom });
      return;
    }

    wrap.classList.remove('bp-3d', 'bp-3d-zoom');
    document.body.classList.remove('bp-3d-lock');
    var fb2 = $('bp-3d-fbar');
    if (fb2) fb2.classList.add('hidden');
    if (B3) B3.deactivate();

    var bb = bboxOf(zoom ? v.ops : v.ops.filter(function (o) { return !o.zo; }));
    var W = Math.max(280, (wrap.clientWidth || 340) - 2);
    var H = Math.round(clamp(W * 0.86, 300, 500));
    if (zoom) { W = Math.round(W * 2.6); H = Math.round(Math.max(W * (bb.h / bb.w), 260)); }
    paint(cv, v.ops, bb, W, H, {
      dpr: Math.min(window.devicePixelRatio || 1, 2.5), pad: zoom ? 26 : 12,
      minFont: zoom ? 11 : 8.2, minW: zoom ? 1.1 : 0.85
    });
    wrap.style.height = zoom ? '58vh' : H + 'px';
  }

  function renderBadges() {
    var b = $('bp-badges'); if (!b) return;
    var items = [
      ['CG', R1(spec.cg) + 'mm', 'bg-rose-50 border-rose-200 text-rose-700'],
      ['비행중량', spec.auw + 'g', 'bg-amber-50 border-amber-200 text-amber-800'],
      ['익면하중', Math.round(spec.loading) + 'g/dm²', 'bg-sky-50 border-sky-200 text-sky-800'],
      ['성향', spec.tendency, 'bg-indigo-50 border-indigo-200 text-indigo-800']
    ];
    b.innerHTML = items.map(function (it) {
      return '<span class="text-[10px] font-bold border rounded-full px-2 py-1 ' + it[2] + '">' + it[0] + ' <b>' + it[1] + '</b></span>';
    }).join('');
  }

  function renderDims() {
    var box = $('bp-dims'); if (!box) return;
    var S = spec;
    var rows = [
      ['주익 폭', S.span + ' mm'],
      ['루트 / 팁 익현', S.cr + ' / ' + S.ct + ' mm'],
      ['주익 면적', S.Sdm.toFixed(1) + ' dm²'],
      ['상반각', S.dih + '°'],
      ['무게중심 CG', R1(S.cg) + ' mm · MAC 28% (루트 ' + Math.round(S.cgPctRoot) + '%)'],
      ['동체 길이', S.L + ' mm'],
      ['포드 길이', S.Lbody + ' mm'],
      ['동체 높이 / 폭', S.Hf + ' / ' + S.Wf + ' mm'],
      ['테일 붐', S.boomW + ' × ' + S.boomH + ' mm'],
      ['수평미익', S.hSpan + ' × ' + S.hRootC + ' mm'],
      ['수직미익', S.vH + ' × ' + S.vRootC + ' mm'],
      ['푸셔 파일런', S.pylH + ' mm'],
      ['프롭 간극', S.propGap + ' mm'],
      ['추력선 높이', S.motorZ + ' mm']
    ];
    box.innerHTML = rows.map(function (r) {
      return '<div class="flex justify-between gap-2 py-1.5 border-b border-slate-100">' +
        '<span class="text-[11px] text-slate-500">' + r[0] + '</span>' +
        '<span class="text-[11px] font-bold text-slate-800 text-right">' + r[1] + '</span></div>';
    }).join('');
  }

  function renderPower() {
    var box = $('bp-power'); if (!box) return;
    var S = spec;
    var items = [
      ['모터', S.pwr.m], ['프롭', S.pwr.p + ' · Ø' + S.propD], ['ESC', S.pwr.esc],
      ['배터리', S.pwr.bat], ['서보', S.servoSize + ' × ' + S.servoN],
      ['카본 스파', 'Ø' + S.sparD + ' × ' + S.sparL], ['예상 비행', '약 ' + S.endurance + '분'],
      ['비행중량', S.auw + ' g']
    ];
    box.innerHTML = items.map(function (it) {
      return '<div class="rounded-lg bg-slate-50 border border-slate-200 px-2 py-1.5">' +
        '<div class="text-[9.5px] text-slate-500">' + it[0] + '</div>' +
        '<div class="text-[11px] font-bold text-slate-800 leading-tight">' + it[1] + '</div></div>';
    }).join('');
  }

  function renderBOM() {
    var box = $('bp-bom'); if (!box) return;
    var list = buildBOM(spec);
    var checked = {};
    try { checked = JSON.parse(localStorage.getItem(BOMKEY) || '{}'); } catch (e) { checked = {}; }
    var groups = {};
    list.forEach(function (it) { (groups[it.g] = groups[it.g] || []).push(it); });
    var html = '';
    Object.keys(groups).forEach(function (g) {
      html += '<div class="text-[10px] font-bold text-blue-700 mt-2 mb-1">' + g + '</div>';
      groups[g].forEach(function (it, i) {
        var key = g + '|' + it.n;
        var on = !!checked[key];
        html += '<label class="flex items-start gap-2 py-1.5 border-b border-slate-100 cursor-pointer">' +
          '<input type="checkbox" class="bp-bom-c mt-0.5 shrink-0" data-key="' + key.replace(/"/g, '') + '"' + (on ? ' checked' : '') + '>' +
          '<span class="flex-1 min-w-0"><span class="block text-[11px] font-bold text-slate-800' + (on ? ' line-through opacity-50' : '') + '">' + it.n + '</span>' +
          '<span class="block text-[10px] text-slate-500 leading-tight">' + it.s + '</span></span>' +
          '<span class="shrink-0 text-[10px] font-bold text-slate-500">×' + it.q + '</span></label>';
      });
    });
    box.innerHTML = html;
    box.querySelectorAll('.bp-bom-c').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var cur = {};
        try { cur = JSON.parse(localStorage.getItem(BOMKEY) || '{}'); } catch (e) { cur = {}; }
        cur[cb.dataset.key] = cb.checked;
        try { localStorage.setItem(BOMKEY, JSON.stringify(cur)); } catch (e) { }
        cb.parentElement.querySelector('span span').classList.toggle('line-through', cb.checked);
        cb.parentElement.querySelector('span span').classList.toggle('opacity-50', cb.checked);
      });
    });
  }

  function renderStl() {
    var panel = $('bp-stl-panel'); if (!panel) return;
    panel.classList.toggle('hidden', state.mode !== 'print');
    if (state.mode !== 'print') return;
    var box = $('bp-stl-list'); if (!box) return;
    box.innerHTML = PARTS.map(function (p) {
      return '<div class="flex items-center gap-2 py-1.5 border-b border-slate-100">' +
        '<div class="flex-1 min-w-0"><div class="text-[11px] font-bold text-slate-800">' + p.name + '</div>' +
        '<div class="text-[10px] text-slate-500">' + p.size(spec) + ' · ' + p.qty(spec) + '개</div></div>' +
        '<button type="button" class="bp-stl-dl shrink-0 text-[10px] font-bold bg-emerald-600 text-white px-2.5 py-1.5 rounded-lg" data-id="' + p.id + '">⬇ STL</button></div>';
    }).join('');
    box.querySelectorAll('.bp-stl-dl').forEach(function (b) {
      b.addEventListener('click', function () { downloadStl(b.dataset.id); });
    });
  }

  function downloadStl(id) {
    var p = null, i;
    for (i = 0; i < PARTS.length; i++) if (PARTS[i].id === id) p = PARTS[i];
    if (!p) return;
    var mesh = p.build(spec);
    var buf = stlBytes(mesh, p.id);
    download(p.file, buf, 'model/stl');
  }

  function renderGuide() {
    var box = $('bp-guide'); if (!box) return;
    var g = state.mode === 'print' ? GUIDE_PRINT : GUIDE_FOAM;
    box.innerHTML = g.map(function (it, i) {
      return '<div class="flex gap-2.5 rounded-xl bg-white border border-blue-100 p-2.5 shadow-sm">' +
        '<div class="shrink-0 w-7 h-7 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-sm">' + it.i + '</div>' +
        '<div class="min-w-0"><div class="text-[11.5px] font-bold text-slate-800">' + (i + 1) + '. ' + it.t + '</div>' +
        '<div class="text-[10.5px] text-slate-600 leading-relaxed mt-0.5">' + it.d + '</div></div></div>';
    }).join('');
  }

  function renderPrintBar() {
    var sel = $('bp-print-sel'); if (!sel) return;
    var opts = [['wing', '주익'], ['fuselage', '동체'], ['tail', '꼬리']];
    if (state.mode === 'print') opts.push(['frames', '프레임·카본']);
    if (!opts.some(function (o) { return o[0] === printTarget; })) printTarget = 'wing';
    sel.innerHTML = opts.map(function (o) {
      return '<option value="' + o[0] + '"' + (o[0] === printTarget ? ' selected' : '') + '>' + o[1] + '</option>';
    }).join('');
    var t = tilesFor(spec, printTarget);
    $('bp-tiles').textContent = 'A4 ' + t.n + '장 (' + t.cols + '×' + t.rows + ')';
  }

  function refresh() {
    spec = computeSpec(state);
    spec.code = hashCode([state.span, state.pos, state.plan, state.foil, state.tail, state.thick, state.ch, state.mode, state.carbon]);
    spec.printGrams = state.mode === 'print' ? printedGrams() : 0;
    $('bp-code').textContent = '#' + spec.code;
    $('bp-span-val').textContent = state.span + ' mm';
    $('bp-span').value = state.span;
    $('bp-concept').textContent = conceptName(spec);
    $('bp-concept-sub').textContent =
      '익면하중 ' + Math.round(spec.loading) + 'g/dm² · 미익 체적비 Vh ' + spec.Vh.toFixed(2) +
      ' · CG 28% MAC — 실제로 날 수 있는 범위에서 조합한 설계입니다.';
    document.querySelectorAll('.bp-chip').forEach(function (b) {
      b.classList.toggle('bp-on', String(state[b.dataset.k]) === String(b.dataset.v));
    });
    document.querySelectorAll('.bp-mode').forEach(function (b) {
      b.classList.toggle('bp-on', b.dataset.mode === state.mode);
    });
    document.querySelectorAll('.bp-preset').forEach(function (b) {
      b.classList.toggle('bp-on', Number(b.dataset.span) === state.span);
    });
    document.querySelectorAll('.bp-view').forEach(function (b) {
      b.classList.toggle('bp-on', b.dataset.view === view);
    });
    $('bp-thick-row').classList.toggle('hidden', state.mode !== 'foam');
    $('bp-carbon-row').classList.toggle('hidden', state.mode !== 'print');
    $('bp-view-frames').classList.toggle('hidden', state.mode !== 'print');
    if (state.mode !== 'print' && view === 'frames') view = 'assembly';
    renderCanvas();
    renderBadges();
    renderDims();
    renderPower();
    renderBOM();
    renderStl();
    renderGuide();
    renderPrintBar();
    try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) { }
  }

  var volCache = {};
  function printedGrams() {
    var key = [spec.Wf, spec.Hf, spec.cr, spec.ct, spec.span, spec.sparD].join('/');
    if (volCache[key] != null) return volCache[key];
    var v = 0;
    for (var i = 0; i < PARTS.length; i++) {
      var m = PARTS[i].build(spec);
      v += m.volume() * PARTS[i].qty(spec);
    }
    var g = Math.round(v / 1000 * 1.24 * 1.15);   // 15% 인필/벽 보정
    volCache[key] = g;
    return g;
  }

  function randomize() {
    var pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
    var span = 850 + 50 * Math.floor(Math.random() * 14);   // 850~1500
    var tail = pick(['cross', 'cross', 'ttail', 'vtail', 'twin']);
    var plan = pick(['rect', 'taper', 'taper', 'swept']);
    var pos = pick(['high', 'high', 'mid', 'low']);
    var foil = pick(['flat', 'kfm2', 'kfm2', 'kfm3']);
    var ch = (tail === 'vtail' || tail === 'twin' || plan === 'swept') ? 4 : pick([3, 4]);
    state = {
      span: span, pos: pos, plan: plan, foil: foil, tail: tail,
      thick: pick([3, 5, 5, 5, 10]), ch: ch, mode: state.mode,
      carbon: pick([0.5, 0.5, 1.0])
    };
    if (state.mode === 'print') view = 'frames';
    refresh();
    $('bp-concept').parentElement.classList.add('ring-2', 'ring-fuchsia-300');
    setTimeout(function () { $('bp-concept').parentElement.classList.remove('ring-2', 'ring-fuchsia-300'); }, 900);
  }

  function blurView() {
    zoom = false;
    var wrap = $('bp-canvas-wrap');
    if (wrap) wrap.classList.remove('bp-3d-zoom');
    document.body.classList.remove('bp-3d-lock');
    var fb = $('bp-3d-fbar');
    if (fb) fb.classList.add('hidden');
    if (global.RCBlueprint3D) global.RCBlueprint3D.deactivate();
  }

  function bind() {
    var sec = $('tab-blueprint');
    sec.addEventListener('click', function (e) {
      var t = e.target.closest('.bp-chip, .bp-mode, .bp-preset, .bp-view');
      if (!t) return;
      if (t.classList.contains('bp-chip')) { state[t.dataset.k] = isNaN(+t.dataset.v) ? t.dataset.v : +t.dataset.v; }
      else if (t.classList.contains('bp-mode')) { state.mode = t.dataset.mode; }
      else if (t.classList.contains('bp-preset')) { state.span = +t.dataset.span; }
      else if (t.classList.contains('bp-view')) { view = t.dataset.view; if (view !== 'assembly') zoom = false; }
      refresh();
    });
    $('bp-span').addEventListener('input', function (e) {
      state.span = clamp(R5(+e.target.value), 800, 1600);
      refresh();
    });
    $('bp-random').addEventListener('click', randomize);
    $('bp-zoom').addEventListener('click', function () { zoom = !zoom; renderCanvas(); });

    /* ---- 3D 회전 조작부 ---- */
    var ui3 = $('bp-3d-ui');
    if (ui3) {
      ui3.addEventListener('click', function (e) {
        var t = e.target.closest('.bp-3d-p');
        if (t) { if (global.RCBlueprint3D) global.RCBlueprint3D.setView(t.dataset.p); return; }
        if (e.target.closest('#bp-3d-rot')) { if (global.RCBlueprint3D) global.RCBlueprint3D.toggleAuto(); return; }
        if (e.target.closest('#bp-3d-in')) { if (global.RCBlueprint3D) global.RCBlueprint3D.zoomBy(1.22); return; }
        if (e.target.closest('#bp-3d-out')) { if (global.RCBlueprint3D) global.RCBlueprint3D.zoomBy(1 / 1.22); return; }
      });
    }
    var fbar = $('bp-3d-fbar');
    if (fbar) {
      fbar.addEventListener('click', function (e) {
        var b = e.target.closest('.bp-fb');
        if (!b) return;
        var f = b.dataset.f;
        if (f === 'close') { zoom = false; renderCanvas(); return; }
        if (f === 'rot') { if (global.RCBlueprint3D) global.RCBlueprint3D.toggleAuto(); return; }
        if (f === 'in') { if (global.RCBlueprint3D) global.RCBlueprint3D.zoomBy(1.22); return; }
        if (f === 'out') { if (global.RCBlueprint3D) global.RCBlueprint3D.zoomBy(1 / 1.22); return; }
        if (global.RCBlueprint3D) global.RCBlueprint3D.setView(f);
      });
    }
    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && zoom && view === 'assembly') { zoom = false; renderCanvas(); }
    });
    $('bp-print-sel').addEventListener('change', function (e) { printTarget = e.target.value; renderPrintBar(); });
    $('bp-svg').addEventListener('click', function () { exportSvg(spec, view === 'assembly' ? 'wing' : view); });
    $('bp-print').addEventListener('click', function () {
      var r = buildPages(spec, printTarget);
      $('bp-print-root').innerHTML = r.html;
      document.body.classList.add('bp-printing');
      setTimeout(function () { window.print(); }, 120);
    });
    $('bp-stl-all').addEventListener('click', function () {
      var i = 0;
      (function next() {
        if (i >= PARTS.length) return;
        downloadStl(PARTS[i].id); i++;
        setTimeout(next, 700);
      })();
    });
    window.addEventListener('afterprint', function () { document.body.classList.remove('bp-printing'); });
    window.addEventListener('resize', function () { if (typeof document !== 'undefined') renderCanvas(); });
  }

  function init() {
    state = Object.assign({}, DEFAULTS);
    try {
      var j = JSON.parse(localStorage.getItem(STORE) || 'null');
      if (j) Object.assign(state, j);
    } catch (e) { }
    state.span = clamp(R5(state.span), 800, 1600);
    if (!document.getElementById('tab-blueprint')) return;
    bind();
    refresh();
  }

  var API = {
    init: init, refresh: refresh, randomize: randomize, blurView: blurView,
    computeSpec: computeSpec, getView: getView, buildPages: buildPages, tilesFor: tilesFor,
    buildBOM: buildBOM, PARTS: PARTS, buildPart: buildPart, stlBytes: stlBytes,
    state: function () { return state; }, spec: function () { return spec; }
  };
  global.RCBlueprint = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;

})(typeof window !== 'undefined' ? window : globalThis);
