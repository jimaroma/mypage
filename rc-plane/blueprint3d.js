/* ============================================================================
   RC 비행기 공방 · 3D 투시도 뷰어
   - 외부 라이브러리 없이 canvas 2d 로 직접 그리는 파라메트릭 3D (무지연·무CDN)
   - 드래그 360° 회전(yaw/pitch) · 핀치/휠 확대 · 자동회전 · 빠른 시점
   - 설계 옵션(날개 길이·코드·테이퍼/후퇴/직사각·고익/중익/저익·상반각·
     꼬리 4종·우드락/카본 두께·푸셔 포드·프롭 원반·추력선·CG) 실시간 반영
   좌표계: x = 날개 방향(+, 조종사 기준 왼쪽), y = 기수(0) → 꼬리(+), z = 위(+)
   단위: mm
   ========================================================================== */
(function (global) {
  'use strict';

  var D2R = Math.PI / 180;
  var Z_UP = [0, 0, 1];
  var LIGHT = [0, 0, 0];

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function mul(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  }
  function norm(a) {
    var l = Math.sqrt(dot(a, a)) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  }
  (function () {
    var l = norm([-0.44, -0.52, 0.73]);
    LIGHT = l;
  })();

  function hex2rgb(h) {
    h = String(h).replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0];
  }
  function shade(rgb, k) {
    return 'rgb(' + Math.round(clamp(rgb[0] * k, 0, 255)) + ',' +
      Math.round(clamp(rgb[1] * k, 0, 255)) + ',' +
      Math.round(clamp(rgb[2] * k, 0, 255)) + ')';
  }

  /* ------------------------------------------------------------ 1. 팔레트 */
  var C = {
    podTop: '#dde7f3', pod: '#c6d6e8', podSide: '#b4c8de', podBot: '#c0d1e4',
    canopy: '#8fa6c2',
    wingTop: '#c6dcf9', wingBot: '#a8c4e8', wingSide: '#9dbde3',
    ail: '#f9b573',
    stabTop: '#ccf0d8', stabBot: '#ade0c2', stabSide: '#a3d9ba',
    ele: '#9dbcef', rud: '#8fdcaa',
    boomTop: '#e6edf5', boom: '#d0dae6', boomSide: '#c3cfdd', boomBot: '#c8d3df',
    linkTop: '#dde5ee', link: '#c8d4e2',
    motorTop: '#f7acac', motor: '#eb9494', motorSide: '#e28888',
    spar: '#93a6bc'
  };

  /* --------------------------------------------------- 2. 모델 만들기 */
  function buildModel(S) {
    var F = [], LN = [], TX = [];
    var st = S.st || {};
    var wt = (st.mode === 'print') ? Math.max(6, (st.carbon || 0.5) * 6) : S.thick;
    var half = S.span / 2;
    var hw = S.Wf / 2, H = S.Hf, LB = S.Lbody;

    function face(pts, fill, o) {
      o = o || {};
      F.push({ p: pts, fill: fill, lw: o.lw || 0.7, alpha: (o.alpha == null ? 1 : o.alpha), dash: o.dash || null });
    }
    function line(a, b, color, dash, lw, alpha) {
      LN.push({ a: a, b: b, c: color || '#334155', dash: dash || null, lw: lw || 1.1, alpha: alpha == null ? 1 : alpha });
    }
    function text(p, str, color, dx, dy) {
      TX.push({ p: p, s: str, c: color || '#1e293b', dx: dx || 0, dy: dy || 0 });
    }
    function slab(q, off, fTop, fBot, fSide) {
      var t = [add(q[0], off), add(q[1], off), add(q[2], off), add(q[3], off)];
      face(t, fTop);
      face([q[3], q[2], q[1], q[0]], fBot || fTop);
      for (var i = 0; i < 4; i++) {
        var j = (i + 1) % 4;
        face([q[i], q[j], t[j], t[i]], fSide || fBot || fTop);
      }
    }
    function box(x0, x1, y0, y1, z0, z1, c) {
      if (x1 - x0 < 0.4 || y1 - y0 < 0.4 || z1 - z0 < 0.4) return;
      var a = [x0, y0, z0], b = [x1, y0, z0], q = [x1, y1, z0], d = [x0, y1, z0];
      var A = [x0, y0, z1], B = [x1, y0, z1], Cc = [x1, y1, z1], D = [x0, y1, z1];
      face([A, B, Cc, D], c.top || c.side);
      face([d, q, b, a], c.bot || c.side);
      face([a, b, B, A], c.front || c.side);
      face([q, d, D, Cc], c.back || c.side);
      face([d, a, A, D], c.side);
      face([b, q, Cc, B], c.side);
    }

    /* ---- 동체 포드 (단면 4개를 이어 붙인 테이퍼 상자) ---- */
    var secs = [
      { y: -7, k: 0.34, z0: H * 0.32, z1: H * 0.58 },
      { y: Math.min(36, LB * 0.11), k: 0.76, z0: H * 0.10, z1: H * 0.90 },
      { y: Math.min(100, LB * 0.30), k: 1.0, z0: 0, z1: H },
      { y: LB, k: 1.0, z0: 0, z1: H }
    ];
    var rings = secs.map(function (s) {
      return {
        lt: [-hw * s.k, s.y, s.z1], rt: [hw * s.k, s.y, s.z1],
        rb: [hw * s.k, s.y, s.z0], lb: [-hw * s.k, s.y, s.z0]
      };
    });
    for (var i = 0; i < rings.length - 1; i++) {
      var a = rings[i], b = rings[i + 1];
      face([a.lt, a.rt, b.rt, b.lt], C.podTop);
      face([b.lb, b.rb, a.rb, a.lb], C.podBot);
      face([a.lb, a.lt, b.lt, b.lb], C.podSide);
      face([a.rt, a.rb, b.rb, b.rt], C.podSide);
    }
    face([rings[0].lt, rings[0].lb, rings[0].rb, rings[0].rt], C.pod);
    face([rings[3].lt, rings[3].rt, rings[3].rb, rings[3].lb], C.pod);

    /* ---- 캐노피 ---- */
    var cy0 = Math.max(18, Math.min(LB * 0.14, S.wingY - S.cr * 1.15));
    var cy1 = Math.max(cy0 + 40, Math.min(LB - 30, S.wingY - 16));
    if (cy1 > cy0 + 12) {
      box(-S.Wf * 0.29, S.Wf * 0.29, cy0, cy1, H - 1, H + H * 0.17,
        { top: C.canopy, side: C.canopy, front: C.canopy, bot: C.canopy, back: C.canopy });
    }

    /* ---- 테일 붐 ---- */
    box(-S.boomW / 2, S.boomW / 2, LB - 12, S.L, S.boomZ0, S.boomZ1,
      { top: C.boomTop, side: C.boom, front: C.boomSide, bot: C.boomBot, back: C.boomSide });

    /* ---- 푸셔 파일런 · 모터 ---- */
    box(-5, 5, S.pylY0, S.pylY1, H * 0.9, S.motorZ,
      { top: C.linkTop, side: C.link, front: C.link, bot: C.link, back: C.link });
    box(-16, 16, S.motorY - 15, S.motorY + 13, S.motorZ - 16, S.motorZ + 16,
      { top: C.motorTop, side: C.motorSide, front: C.motor, bot: C.motor, back: C.motorTop });

    /* ---- 주익 ---- */
    var leAt = function (x) { return S.wingY + S.sweep * Math.abs(x) / half; };
    var cAt = function (x) { return S.cr + (S.ct - S.cr) * Math.abs(x) / half; };
    var zAt = function (x) { return S.wingZ + Math.abs(x) * Math.tan(S.dih * D2R); };

    [-1, 1].forEach(function (sg) {
      var x1 = sg * half;
      var q = [
        [0, leAt(0), zAt(0)],
        [x1, leAt(x1), zAt(x1)],
        [x1, leAt(x1) + cAt(x1), zAt(x1)],
        [0, leAt(0) + cAt(0), zAt(0)]
      ];
      slab(q, [0, 0, wt], C.wingTop, C.wingBot, C.wingSide);
    });
    /* 스파 커버 */
    box(-S.Wf / 2, S.Wf / 2, S.wingY + S.cr * 0.3 - 3, S.wingY + S.cr * 0.3 + 3,
      S.wingZ - 1.5, S.wingZ + wt + 1.5, { top: C.spar, side: '#6f8199' });

    /* KFm 단(step) — 윗면 표시(오버레이) */
    var topMarks = [];
    if (st.foil !== 'flat') {
      var fr = st.foil === 'kfm3' ? [0.5, 0.75] : [0.5];
      fr.forEach(function (f) {
        [-1, 1].forEach(function (sg) {
          topMarks.push({
            pts: [[0, leAt(0) + cAt(0) * f, zAt(0) + wt + 0.8],
              [sg * half, leAt(half) + cAt(half) * f, zAt(half) + wt + 0.8]],
            stroke: '#7c3aed', dash: [3, 2], lw: 1.0
          });
        });
      });
    }

    /* 에일러론 — 윗면 표시(오버레이) */
    if (st.ch === 4) {
      [-1, 1].forEach(function (sg) {
        var xi = sg * half * 0.55, xo = sg * half * 0.95;
        topMarks.push({
          pts: [
            [xi, leAt(xi) + cAt(xi) * 0.76, zAt(xi) + wt + 0.9],
            [xo, leAt(xo) + cAt(xo) * 0.76, zAt(xo) + wt + 0.9],
            [xo, leAt(xo) + cAt(xo) * 0.995, zAt(xo) + wt + 0.9],
            [xi, leAt(xi) + cAt(xi) * 0.995, zAt(xi) + wt + 0.9]
          ],
          fill: C.ail, stroke: '#d97706', lw: 0.8
        });
      });
    }

    /* ---- 꼬리날개 ---- */
    var tail = st.tail;
    var fin = function (xc, zbase, hgt, chordRoot, chordTip) {
      var fy0 = S.L - 6 - chordRoot, fy1 = S.L - 6;
      var q = [
        [xc - 1.6, fy0, zbase],
        [xc - 1.6, fy1, zbase],
        [xc - 1.6, fy1, zbase + hgt],
        [xc - 1.6, fy0 + (chordRoot - chordTip), zbase + hgt]
      ];
      slab(q, [3.2, 0, 0], C.stabTop, C.stabBot, C.stabSide);
      /* 러더 힌지 */
      line([xc + 0.2, fy0 + (chordRoot - chordTip) * 0.72 + chordTip * 0.0, zbase + hgt],
        [xc + 0.2, fy0 + chordRoot * 0.72, zbase], '#15803d', [4, 2], 1.0, 0.9);
    };

    if (tail === 'vtail') {
      var pl = S.hSpan * 0.55, th = 35 * D2R;
      var vy0 = S.L - 6 - S.hRootC;
      [-1, 1].forEach(function (sg) {
        var tLen = S.hRootC * 0.64;
        var r0 = [sg * 2, vy0, S.boomZ1];
        var r1 = [sg * 2, vy0 + S.hRootC, S.boomZ1];
        var t0 = [sg * (2 + pl * Math.cos(th)), vy0 + S.hRootC * 0.34, S.boomZ1 + pl * Math.sin(th)];
        var t1 = [t0[0], t0[1] + tLen, t0[2]];
        slab([r0, r1, t1, t0], [0, 0, 3], C.stabTop, C.stabBot, C.stabSide);
        line([sg * 2, vy0 + S.hRootC * 0.72, S.boomZ1], [t0[0], t0[1] + tLen * 0.72, t0[2]], '#15803d', [4, 2], 1.0, 0.9);
      });
    } else {
      var hy = S.hstabLE, hz = S.hz;
      [-1, 1].forEach(function (sg) {
        var xs = sg * S.hSpan / 2;
        var q = [
          [0, hy, hz],
          [xs, hy, hz],
          [xs, hy + S.hTipC, hz],
          [0, hy + S.hRootC, hz]
        ];
        slab(q, [0, 0, 4], C.stabTop, C.stabBot, C.stabSide);
        /* 엘리베이터 (뒷전 30%) */
        face([
          [0, hy + S.hRootC * 0.70, hz + 4.8],
          [xs, hy + S.hTipC * 0.70, hz + 4.8],
          [xs, hy + S.hTipC, hz + 4.8],
          [0, hy + S.hRootC, hz + 4.8]
        ], C.ele, { alpha: 0.95 });
      });
      if (tail === 'twin') {
        [-1, 1].forEach(function (sg) { fin(sg * S.hSpan * 0.32, hz, S.vH * 0.82, S.vRootC * 0.86, S.vTipC * 0.86); });
      } else if (tail === 'ttail') {
        /* T-테일: 수평미익이 수직미익 꼭대기에 오도록 수직미익은 붐 위에서 시작 */
        fin(0, S.boomZ1, S.vH, S.vRootC, S.vTipC);
      } else {
        fin(0, hz, S.vH, S.vRootC, S.vTipC);
      }
    }

    /* ---- 프롭 회전 원반 ---- */
    var disc = [], N = 44;
    for (var k = 0; k <= N; k++) {
      var ang = k / N * Math.PI * 2;
      disc.push([S.propR * Math.cos(ang), S.motorY + 3, S.motorZ + S.propR * Math.sin(ang)]);
    }

    /* ---- CG · 추력선 ---- */
    var cgY = S.wingY + S.cg;   /* S.cg는 주익 앞전 기준 → 동체 절대좌표로 변환 */
    var cgTop = [0, cgY, H + Math.max(66, H * 0.95)];
    var cgBot = [0, cgY, -26];
    var thA = [0, S.motorY, S.motorZ];
    var thB = [0, S.L + Math.max(150, S.L * 0.2), S.motorZ];

    /* ---- 라벨 ---- */
    text([half * 0.58, leAt(half * 0.58) + cAt(half * 0.58) * 0.45, zAt(half * 0.58) + wt],
      '주익 ' + S.span, '#1d4ed8', 6, -13);
    text([S.Wf / 2, LB * 0.46, H * 0.45], '동체 ' + S.L, '#1e293b', 8, 2);
    TX[TX.length - 1].minW = 430;   /* 좁은 화면(휴대폰)에서는 라벨이 겹치므로 생략 */

    /* ---- 경계상자 (실제 형상만 — 주석선은 제외) ---- */
    var lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    function grow(p) {
      for (var q2 = 0; q2 < 3; q2++) { if (p[q2] < lo[q2]) lo[q2] = p[q2]; if (p[q2] > hi[q2]) hi[q2] = p[q2]; }
    }
    var fitPts = [];
    F.forEach(function (f) {
      f.p.forEach(function (p) { grow(p); fitPts.push(p); });
    });
    /* 주석(CG 선·추력선·프롭 원반)은 화면 밖으로 살짝 넘어가도 되도록 앞뒤 끝만 포함 */
    fitPts.push(cgTop); fitPts.push(cgBot);

    var center = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
    var dx = hi[0] - lo[0], dy = hi[1] - lo[1], dz = hi[2] - lo[2];
    var radius = 0.5 * Math.sqrt(dx * dx + dy * dy + dz * dz);

    return {
      F: F, L: LN, T: TX,
      guides: { disc: disc, cgTop: cgTop, cgBot: cgBot, thA: thA, thB: thB, propR: S.propR, propLabel: S.pwr ? S.pwr.p : '',
        propC: [S.propR * 0.72, S.motorY + 3, S.motorZ - S.propR * 0.72], topMarks: topMarks },
      center: center, radius: radius, fitPts: fitPts,
      ext: [dx, dy, dz]
    };
  }

  /* --------------------------------------------------- 3. 상태 · 카메라 */
  var cv = null, ctx = null, model = null, spec = null, ro = null;
  var yaw = -64, pitch = 28, zoomF = 1;
  var autoRot = false, preset = 'iso';
  var active = false, rafId = 0, lastT = 0, needDraw = true, anim = null;
  var W = 320, H = 320, dpr = 1;
  var ptrs = {}, dragState = null, pinchState = null;
  var bound = false;

  var VIEWS = {
    iso: { yaw: -64, pitch: 28 },
    top: { yaw: 90, pitch: 84 },
    side: { yaw: 0, pitch: 2 },
    front: { yaw: -90, pitch: 4 }
  };

  function camState(w, h, distOverride) {
    var vfov = 36 * D2R;
    var hfov = 2 * Math.atan(Math.tan(vfov / 2) * (w / h));
    var halfMin = Math.min(vfov, hfov) / 2;
    var fit = (model ? model.radius : 600) / Math.sin(halfMin) * 0.94;
    var dist = distOverride || fit;
    var yr = yaw * D2R, pr = pitch * D2R;
    var dir = [Math.cos(pr) * Math.cos(yr), Math.cos(pr) * Math.sin(yr), Math.sin(pr)];
    var C0 = model ? model.center : [0, 400, 60];
    var pos = [C0[0] + dir[0] * dist, C0[1] + dir[1] * dist, C0[2] + dir[2] * dist];
    var f = [-dir[0], -dir[1], -dir[2]];
    var right = cross(f, Z_UP);
    if (Math.sqrt(dot(right, right)) < 1e-6) right = [1, 0, 0]; else right = norm(right);
    var up = norm(cross(right, f));
    return {
      pos: pos, f: f, r: right, u: up, center: C0,
      focal: (h / 2) / Math.tan(vfov / 2), dist: dist
    };
  }

  /* 화면 맞춤 계산은 fitView()로 이동 */

  function project(cam, p, w, h) {
    var v = sub(p, cam.pos);
    var vz = dot(v, cam.f);
    var vx = dot(v, cam.r);
    var vy = dot(v, cam.u);
    var z = Math.max(vz, 1);
    return [w / 2 + cam.focal * vx / z + (cam.panX || 0),
      h / 2 - cam.focal * vy / z + (cam.panY || 0), vz];
  }

  /* 화면을 꽉 채우는 거리 + 중심 이동 (투영된 경계상자에 정확히 맞춤) */
  var fitCache = { yaw: 1e9, pitch: 1e9, w: 0, h: 0, dist: 0, px: 0, py: 0 };
  function fitView(w, h) {
    if (Math.abs(fitCache.yaw - yaw) < 1.2 && Math.abs(fitCache.pitch - pitch) < 1.2 &&
      fitCache.w === w && fitCache.h === h && fitCache.dist > 0) {
      return fitCache;
    }
    var pts = (model && model.fitPts) ? model.fitPts : [];
    var padX = Math.max(9, w * 0.032), padY = Math.max(9, h * 0.045);
    var d = (model ? model.radius : 600) * 2.4;
    var px = 0, py = 0;
    for (var it = 0; it < 4; it++) {
      var cam = camState(w, h, d);
      var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
      for (var i = 0; i < pts.length; i++) {
        var p = project(cam, pts[i], w, h);
        if (p[0] < minX) minX = p[0];
        if (p[0] > maxX) maxX = p[0];
        if (p[1] < minY) minY = p[1];
        if (p[1] > maxY) maxY = p[1];
      }
      if (!isFinite(minX)) break;
      var bw = Math.max(1, maxX - minX), bh = Math.max(1, maxY - minY);
      var k = Math.min((w - padX * 2) / bw, (h - padY * 2) / bh);
      k = Math.max(0.2, Math.min(5, k));
      d = d / k;
      px = w / 2 - (minX + maxX) / 2;
      py = h / 2 - (minY + maxY) / 2;
    }
    fitCache = { yaw: yaw, pitch: pitch, w: w, h: h, dist: d, px: px, py: py };
    return fitCache;
  }

  /* --------------------------------------------------------- 4. 그리기 */
  function render() {
    if (!ctx || !model) return;
    var rect = cv.getBoundingClientRect();
    if (rect.width < 20 || rect.height < 20) return;
    W = Math.max(80, Math.round(rect.width || 320));
    H = Math.max(80, Math.round(rect.height || 320));
    dpr = Math.min(global.devicePixelRatio || 1, 2.5);
    var bw = Math.round(W * dpr), bh = Math.round(H * dpr);
    if (cv.width !== bw || cv.height !== bh) { cv.width = bw; cv.height = bh; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(1, '#eef6ff');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    var fv = fitView(W, H);
    var cam = camState(W, H, fv.dist / zoomF);
    cam.panX = fv.px * zoomF;
    cam.panY = fv.py * zoomF;
    var P = function (p) { return project(cam, p, W, H); };

    /* 바닥 그리드 (위에서 볼수록 진하게) */
    if (pitch > 3) drawGround(P, clamp((pitch - 3) / 34, 0, 1));

    /* 면 정렬 · 음영 */
    var list = [];
    var i, j;
    for (i = 0; i < model.F.length; i++) {
      var f = model.F[i];
      if (!f.p || f.p.length < 3) continue;
      var pts = new Array(f.p.length);
      var dsum = 0;
      for (j = 0; j < f.p.length; j++) { pts[j] = P(f.p[j]); dsum += pts[j][2]; }
      var n = norm(cross(sub(f.p[1], f.p[0]), sub(f.p[2], f.p[0])));
      var cen = [0, 0, 0];
      for (j = 0; j < f.p.length; j++) { cen[0] += f.p[j][0] / f.p.length; cen[1] += f.p[j][1] / f.p.length; cen[2] += f.p[j][2] / f.p.length; }
      if (dot(n, sub(cam.pos, cen)) < 0) n = [-n[0], -n[1], -n[2]];
      list.push({ f: f, pts: pts, d: dsum / f.p.length, n: n });
    }
    list.sort(function (a, b) { return b.d - a.d; });

    for (i = 0; i < list.length; i++) {
      var it = list[i], ff = it.f;
      var rgb = hex2rgb(ff.fill);
      var lit = 0.60 + 0.44 * Math.max(0, dot(it.n, LIGHT));
      ctx.beginPath();
      var p0 = it.pts[0];
      ctx.moveTo(p0[0], p0[1]);
      for (j = 1; j < it.pts.length; j++) ctx.lineTo(it.pts[j][0], it.pts[j][1]);
      ctx.closePath();
      ctx.globalAlpha = ff.alpha;
      ctx.fillStyle = shade(rgb, lit);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.lineJoin = 'round';
      ctx.lineWidth = ff.lw;
      ctx.strokeStyle = shade(rgb, lit * 0.62);
      if (ff.dash) ctx.setLineDash(ff.dash); else ctx.setLineDash([]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    /* 윗면 표시(에일러론·KFm 단) — 위에서 볼 때만 */
    var G = model.guides;
    if (cam.pos[2] > model.center[2] + 10 && G.topMarks && G.topMarks.length) {
      for (i = 0; i < G.topMarks.length; i++) {
        var mk = G.topMarks[i];
        ctx.beginPath();
        var m0 = P(mk.pts[0]);
        ctx.moveTo(m0[0], m0[1]);
        for (j = 1; j < mk.pts.length; j++) { var m1 = P(mk.pts[j]); ctx.lineTo(m1[0], m1[1]); }
        if (mk.fill) {
          ctx.closePath();
          ctx.globalAlpha = 0.95;
          ctx.fillStyle = mk.fill;
          ctx.fill();
          ctx.globalAlpha = 1;
        }
        ctx.strokeStyle = mk.stroke || '#d97706';
        ctx.lineWidth = mk.lw || 0.9;
        ctx.setLineDash(mk.dash || []);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    /* 프롭 회전 원반 */
    if (G.disc && G.disc.length) {
      ctx.beginPath();
      var q0 = P(G.disc[0]);
      ctx.moveTo(q0[0], q0[1]);
      for (i = 1; i < G.disc.length; i++) { var q1 = P(G.disc[i]); ctx.lineTo(q1[0], q1[1]); }
      ctx.closePath();
      ctx.fillStyle = 'rgba(249,115,22,0.13)';
      ctx.fill();
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = 'rgba(234,88,12,0.85)';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.setLineDash([]);
    }

    /* 3D 선(가이드) */
    for (i = 0; i < model.L.length; i++) {
      var l = model.L[i];
      var pa = P(l.a), pb = P(l.b);
      ctx.beginPath();
      ctx.moveTo(pa[0], pa[1]);
      ctx.lineTo(pb[0], pb[1]);
      ctx.globalAlpha = l.alpha;
      ctx.strokeStyle = l.c;
      ctx.lineWidth = l.lw;
      ctx.setLineDash(l.dash || []);
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.setLineDash([]);
    }

    /* CG 수직선 + 마커 */
    var ct = P(G.cgTop), cb = P(G.cgBot);
    ctx.beginPath();
    ctx.moveTo(ct[0], ct[1]);
    ctx.lineTo(cb[0], cb[1]);
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([7, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(ct[0], ct[1] + 1);
    ctx.lineTo(ct[0] - 6, ct[1] - 10);
    ctx.lineTo(ct[0] + 6, ct[1] - 10);
    ctx.closePath();
    ctx.fillStyle = '#dc2626';
    ctx.fill();

    /* 추력선 화살촉 */
    var ta = P(G.thA), tb = P(G.thB);
    ctx.beginPath();
    ctx.moveTo(ta[0], ta[1]);
    ctx.lineTo(tb[0], tb[1]);
    ctx.strokeStyle = '#ea580c';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([9, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
    var ang = Math.atan2(tb[1] - ta[1], tb[0] - ta[0]);
    ctx.beginPath();
    ctx.moveTo(tb[0], tb[1]);
    ctx.lineTo(tb[0] - 10 * Math.cos(ang - 0.36), tb[1] - 10 * Math.sin(ang - 0.36));
    ctx.lineTo(tb[0] - 10 * Math.cos(ang + 0.36), tb[1] - 10 * Math.sin(ang + 0.36));
    ctx.closePath();
    ctx.fillStyle = '#ea580c';
    ctx.fill();

    /* 글자 */
    ctx.textBaseline = 'middle';
    for (i = 0; i < model.T.length; i++) {
      var t = model.T[i];
      if (t.minW && W < t.minW) continue;
      var pt = P(t.p);
      if (pt[2] <= 1) continue;
      var fs = Math.max(9.5, Math.min(13, W / 26));
      ctx.font = '800 ' + fs + 'px "Noto Sans KR",system-ui,sans-serif';
      ctx.textAlign = 'left';
      ctx.lineWidth = 3.2;
      ctx.strokeStyle = 'rgba(255,255,255,0.92)';
      ctx.lineJoin = 'round';
      ctx.strokeText(t.s, pt[0] + t.dx, pt[1] + t.dy);
      ctx.fillStyle = t.c;
      ctx.fillText(t.s, pt[0] + t.dx, pt[1] + t.dy);
    }
    /* CG · 추력선 글자 (보이는 길이가 짧을 때는 생략) */
    ctx.font = '800 ' + Math.max(9.5, Math.min(13, W / 26)) + 'px "Noto Sans KR",system-ui,sans-serif';
    ctx.textAlign = 'left';
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    var cgLen = Math.sqrt(Math.pow(ct[0] - cb[0], 2) + Math.pow(ct[1] - cb[1], 2));
    if (cgLen > 26) {
      var cgTxt = 'CG ' + Math.round(spec.cg) + 'mm';
      ctx.strokeText(cgTxt, ct[0] + 8, ct[1] - 4);
      ctx.fillStyle = '#dc2626';
      ctx.fillText(cgTxt, ct[0] + 8, ct[1] - 4);
    }
    var thLen = Math.sqrt(Math.pow(tb[0] - ta[0], 2) + Math.pow(tb[1] - ta[1], 2));
    if (thLen > 58) {
      var thTxt = '추력선';
      ctx.strokeText(thTxt, tb[0] + 6, tb[1] + 12);
      ctx.fillStyle = '#ea580c';
      ctx.fillText(thTxt, tb[0] + 6, tb[1] + 12);
    }
  }

  function drawGround(P, alpha) {
    if (!model) return;
    var half = model.ext[0] / 2 * 1.05;
    var y0 = -model.ext[1] * 0.12, y1 = model.ext[1] * 1.12;
    var z = -8;
    var stepX = 100, stepY = 100;
    ctx.save();
    ctx.lineWidth = 0.8;
    ctx.strokeStyle = 'rgba(59,110,190,' + (0.055 + 0.06 * alpha) + ')';
    var x, y, a, b;
    for (x = -Math.ceil(half / stepX) * stepX; x <= half + 1; x += stepX) {
      a = P([x, y0, z]); b = P([x, y1, z]);
      if (a[2] <= 1 || b[2] <= 1) continue;
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    }
    for (y = y0; y <= y1 + 1; y += stepY) {
      a = P([-half, y, z]); b = P([half, y, z]);
      if (a[2] <= 1 || b[2] <= 1) continue;
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    }
    ctx.restore();
  }

  /* ----------------------------------------------------- 5. 루프 · 갱신 */
  function invalidate() {
    needDraw = true;
    if (!active) return;
    if (!rafId) { lastT = 0; rafId = global.requestAnimationFrame(loop); }
  }

  function loop(t) {
    rafId = 0;
    if (!active) return;
    if (cv && !cv.getClientRects().length) { lastT = 0; return; }
    var dt = lastT ? Math.min(80, t - lastT) : 16;
    lastT = t;
    var moving = false;
    if (anim) {
      var k = Math.min(1, (t - anim.t0) / anim.dur);
      var e = 1 - Math.pow(1 - k, 3);
      yaw = anim.y0 + (anim.y1 - anim.y0) * e;
      pitch = anim.p0 + (anim.p1 - anim.p0) * e;
      zoomF = anim.z0 + (anim.z1 - anim.z0) * e;
      moving = true;
      if (k >= 1) { anim = null; moving = true; }
    }
    if (autoRot && !dragState) { yaw -= dt * 0.022; moving = true; if (yaw < -3600) yaw += 3600; }
    if (moving || needDraw) { needDraw = false; render(); }
    if (moving || anim || (autoRot && !dragState) || needDraw) rafId = global.requestAnimationFrame(loop);
    else lastT = 0;
  }

  /* ------------------------------------------------------- 6. 입력 */
  function ptCount() { var n = 0; for (var k in ptrs) if (ptrs[k]) n++; return n; }
  function ptrList() { var a = []; for (var k in ptrs) if (ptrs[k]) a.push(ptrs[k]); return a; }
  function dist2(a, b) { var dx = a.x - b.x, dy = a.y - b.y; return Math.sqrt(dx * dx + dy * dy); }

  function onDown(e) {
    if (!active) return;
    try { cv.setPointerCapture(e.pointerId); } catch (err) { }
    ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (e.pointerType === 'mouse') { e.preventDefault(); }
    var n = ptCount();
    if (n === 1) {
      dragState = { x: e.clientX, y: e.clientY, moved: false };
      anim = null;
    } else if (n === 2) {
      var l = ptrList();
      pinchState = { d0: dist2(l[0], l[1]) || 1, z0: zoomF };
      dragState = null;
    }
    cv.style.cursor = 'grabbing';
  }

  function onMove(e) {
    if (!active) return;
    if (ptrs[e.pointerId]) { ptrs[e.pointerId].x = e.clientX; ptrs[e.pointerId].y = e.clientY; }
    var n = ptCount();
    if (n >= 2 && pinchState) {
      var l = ptrList();
      var d = dist2(l[0], l[1]) || 1;
      zoomF = clamp(pinchState.z0 * (d / pinchState.d0), 0.55, 3.4);
      invalidate();
      return;
    }
    if (!dragState) return;
    var dx = e.clientX - dragState.x;
    var dy = e.clientY - dragState.y;
    if (Math.abs(dx) + Math.abs(dy) > 1) dragState.moved = true;
    dragState.x = e.clientX;
    dragState.y = e.clientY;
    yaw -= dx * 0.42;
    pitch = clamp(pitch + dy * 0.34, -28, 86);
    if (yaw < -3600) yaw += 3600; else if (yaw > 3600) yaw -= 3600;
    setPreset(null);
    invalidate();
  }

  function onUp(e) {
    if (ptrs[e.pointerId]) delete ptrs[e.pointerId];
    if (ptCount() < 2) pinchState = null;
    if (ptCount() === 0) { dragState = null; cv.style.cursor = 'grab'; }
    try { cv.releasePointerCapture(e.pointerId); } catch (err) { }
  }

  function onWheel(e) {
    if (!active) return;
    e.preventDefault();
    var k = Math.exp(-e.deltaY * 0.0014);
    zoomF = clamp(zoomF * k, 0.55, 3.4);
    invalidate();
  }

  function onKey(e) {
    if (!active) return;
    var stepT = 6, stepP = 5;
    if (e.key === 'ArrowLeft') { yaw += stepT; setPreset(null); invalidate(); e.preventDefault(); }
    else if (e.key === 'ArrowRight') { yaw -= stepT; setPreset(null); invalidate(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { pitch = clamp(pitch + stepP, -28, 86); invalidate(); e.preventDefault(); }
    else if (e.key === 'ArrowDown') { pitch = clamp(pitch - stepP, -28, 86); invalidate(); e.preventDefault(); }
    else if (e.key === '+' || e.key === '=') { zoomBy(1.18); e.preventDefault(); }
    else if (e.key === '-') { zoomBy(1 / 1.18); e.preventDefault(); }
    else if (e.key === '0') { setView('iso'); e.preventDefault(); }
  }

  function bind() {
    if (bound || !cv) return;
    bound = true;
    cv.addEventListener('pointerdown', onDown);
    cv.addEventListener('pointermove', onMove);
    cv.addEventListener('pointerup', onUp);
    cv.addEventListener('pointercancel', onUp);
    cv.addEventListener('wheel', onWheel, { passive: false });
    cv.addEventListener('keydown', onKey);
    cv.addEventListener('dblclick', function () { setView('iso'); });
    cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }

  /* ------------------------------------------------------- 7. 공개 API */
  function setPreset(name) {
    preset = name;
    var box = document.getElementById('bp-3d-ui');
    if (box) {
      var btns = box.querySelectorAll('.bp-3d-p');
      for (var i = 0; i < btns.length; i++) btns[i].classList.toggle('bp-on', btns[i].dataset.p === name);
    }
  }

  function syncAuto() {
    var b = document.getElementById('bp-3d-rot');
    if (b) b.classList.toggle('bp-on', autoRot);
    var f = document.querySelector('#bp-3d-fbar [data-f="rot"]');
    if (f) f.classList.toggle('bp-on', autoRot);
  }

  function nearAngle(cur, target) {
    var t = target;
    while (t - cur > 180) t -= 360;
    while (cur - t > 180) t += 360;
    return t;
  }

  function animateTo(ty, tp, tz, dur) {
    anim = {
      t0: (global.performance && global.performance.now ? global.performance.now() : Date.now()),
      dur: dur || 460,
      y0: yaw, y1: nearAngle(yaw, ty),
      p0: pitch, p1: tp,
      z0: zoomF, z1: (tz == null ? zoomF : tz)
    };
    if (!rafId) { lastT = 0; rafId = global.requestAnimationFrame(loop); }
    else { lastT = 0; }
    needDraw = true;
    invalidate();
  }

  function setView(name) {
    var v = VIEWS[name] || VIEWS.iso;
    setPreset(name);
    animateTo(v.yaw, v.pitch, zoomF);
  }

  function zoomBy(k) {
    zoomF = clamp(zoomF * k, 0.55, 3.4);
    invalidate();
  }

  function toggleAuto() {
    autoRot = !autoRot;
    syncAuto();
    if (!rafId) { lastT = 0; rafId = global.requestAnimationFrame(loop); }
    needDraw = true;
  }

  function activate(canvas, sp, opts) {
    opts = opts || {};
    if (cv !== canvas) {
      if (cv) { cv.style.cursor = ''; }
      cv = canvas;
      ctx = cv.getContext('2d');
      cv.tabIndex = 0;
      cv.style.cursor = 'grab';
      bind();
      if (global.ResizeObserver && !ro) {
        ro = new global.ResizeObserver(function () { invalidate(); });
      }
      if (ro) { try { ro.disconnect(); ro.observe(cv); } catch (e) { } }
    }
    active = true;
    spec = sp;
    model = buildModel(sp);
    fitCache.dist = 0;
    /* 2D 도면에서 넘어올 때 남아 있는 캔버스 픽셀 크기 인라인 스타일 제거 */
    cv.style.width = '';
    cv.style.height = '';
    document.body.classList.toggle('bp-3d-lock', !!opts.zoom);
    syncAuto();
    invalidate();
  }

  function deactivate() {
    active = false;
    if (rafId) { global.cancelAnimationFrame(rafId); rafId = 0; }
    document.body.classList.remove('bp-3d-lock');
    if (ro) { try { ro.disconnect(); } catch (e) { } }
    if (cv) cv.style.cursor = '';
  }

  global.RCBlueprint3D = {
    activate: activate, deactivate: deactivate,
    setView: setView, zoomBy: zoomBy, toggleAuto: toggleAuto,
    invalidate: invalidate,
    state: function () { return { yaw: yaw, pitch: pitch, zoom: zoomF, auto: autoRot, preset: preset }; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
