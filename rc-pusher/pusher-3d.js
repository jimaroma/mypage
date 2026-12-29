/* ============================================================================
   가변 푸셔 RC (Pod & Boom, 주익 1.0m~1.5m) — Three.js 3D 설계 뷰어
   - 주익 길이(spanMm 1000~1500)에 따라 반폭·스파·에일러론·리브·붐·꼬리·프롭을 즉시 재빌드
   - 꼬리날개 3종(십자형 / T-테일 / V-테일) 실시간 교체
   - 카메라 프리셋(전체·상면·측면·푸셔·꼬리) · 분해도 · 카본 스킨 반투명 · CG 마커
   - 의존: window.THREE (r128) + window.RCPusher (pusher-stl.js)
   ========================================================================== */
(function (global) {
  'use strict';
  var S = global.RCPusher.SPEC;
  var RCP = global.RCPusher;
  var D2R = Math.PI / 180;
  var CLAMP_LEN = 45;
  function clampZ() { return S.boom.z1 - 40; }    // 꼬리 클램프 중심 z (붐 끝단에서 40mm 앞)

  function create(container, opts) {
    opts = opts || {};
    if (!global.THREE) throw new Error('THREE not loaded');
    var THREE = global.THREE;

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (e) {
      container.innerHTML = '<div style="padding:24px;color:#cbd5e1;text-align:center">이 브라우저에서는 WebGL 3D를 표시할 수 없습니다.<br>Chrome 브라우저에서 열어 주세요.</div>';
      return null;
    }
    renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth || 800, container.clientHeight || 560);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.setAttribute('aria-label', '1.2m 푸셔 RC 3D 설계 뷰어');
    container.appendChild(renderer.domElement);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(38, 1, 25, 7000);

    /* ---------------------------------------------------- 조명 */
    scene.add(new THREE.HemisphereLight(0xc6dcff, 0x18233a, 0.95));
    var dl = new THREE.DirectionalLight(0xffffff, 1.05); dl.position.set(-700, 1300, -600); scene.add(dl);
    var dl2 = new THREE.DirectionalLight(0x6fb0ff, 0.5); dl2.position.set(800, 400, 900); scene.add(dl2);
    var dl3 = new THREE.DirectionalLight(0xffb36b, 0.32); dl3.position.set(100, -500, 500); scene.add(dl3);

    var grid = new THREE.GridHelper(2600, 26, 0x2f4a75, 0x172742);
    grid.position.set(0, -120, 140);
    grid.material.transparent = true; grid.material.opacity = 0.4;
    scene.add(grid);

    /* ---------------------------------------------------- 텍스처·재질 */
    function makeCarbonTexture() {
      var c = document.createElement('canvas'); c.width = 64; c.height = 64;
      var g = c.getContext('2d');
      g.fillStyle = '#10141b'; g.fillRect(0, 0, 64, 64);
      for (var y = 0; y < 8; y++) {
        for (var x = 0; x < 8; x++) {
          var on = ((x + y) % 4) < 2;
          g.fillStyle = on ? '#2b3340' : '#151a22';
          g.fillRect(x * 8, y * 8, 8, 8);
          g.fillStyle = on ? 'rgba(150,170,200,0.18)' : 'rgba(0,0,0,0.25)';
          g.fillRect(x * 8, y * 8, 8, 2.5);
        }
      }
      var tex = new THREE.CanvasTexture(c);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(9, 2.2);
      tex.anisotropy = 4;
      return tex;
    }
    var carbonTex = makeCarbonTexture();

    var MAT = {
      skin: new THREE.MeshStandardMaterial({ color: 0xffffff, map: carbonTex, metalness: 0.28, roughness: 0.5, side: THREE.DoubleSide, transparent: true, opacity: 0.26, depthWrite: false }),
      // 가동 조종면(에일러론·엘리베이터·러더·러더베이터): 카본 스킨과 확 구별되는 불투명 선명 코랄 오렌지 + 약한 발광
      // — 스킨 반투명(ON) 상태에서도 opacity 1.0 불투명 유지
      aileron: new THREE.MeshStandardMaterial({ color: 0xd9480f, emissive: 0x8a2c08, emissiveIntensity: 0.4, metalness: 0.12, roughness: 0.42, side: THREE.DoubleSide }),
      tail: new THREE.MeshStandardMaterial({ color: 0xffffff, map: carbonTex, metalness: 0.28, roughness: 0.5, side: THREE.DoubleSide }),
      tailCtrl: new THREE.MeshStandardMaterial({ color: 0xd9480f, emissive: 0x8a2c08, emissiveIntensity: 0.4, metalness: 0.12, roughness: 0.42, side: THREE.DoubleSide }),
      // 조종면 힌지·윤곽 강조선(빛을 받지 않는 밝은 크림색 — 어두운 스킨·오렌지 위에서 모두 또렷)
      hinge: new THREE.MeshBasicMaterial({ color: 0xfff1cf }),
      rib: new THREE.MeshStandardMaterial({ color: 0x25c8e8, roughness: 0.5, metalness: 0.15 }),
      print: new THREE.MeshStandardMaterial({ color: 0xff7d1f, roughness: 0.52, metalness: 0.12 }),
      printDeep: new THREE.MeshStandardMaterial({ color: 0xd9640e, roughness: 0.55, metalness: 0.12 }),
      hatch: new THREE.MeshStandardMaterial({ color: 0xffa24a, roughness: 0.5, metalness: 0.12 }),
      // 프론트 노즈 캡: 포드(주황)와 어울리는 포인트 앰버-골드 · 안쪽 공동·슬롯 벽은 어두운 관통구로 표현
      noseCap: new THREE.MeshStandardMaterial({ color: 0xffc24d, roughness: 0.42, metalness: 0.16, emissive: 0x3a2400, emissiveIntensity: 0.28, side: THREE.DoubleSide }),
      cavity: new THREE.MeshBasicMaterial({ color: 0x05080f, side: THREE.DoubleSide }),
      spar: new THREE.MeshStandardMaterial({ color: 0x262c37, roughness: 0.55, metalness: 0.25 }),
      rod: new THREE.MeshStandardMaterial({ color: 0x7f8a9b, roughness: 0.4, metalness: 0.5 }),
      metal: new THREE.MeshStandardMaterial({ color: 0xb9c4d3, roughness: 0.32, metalness: 0.85 }),
      gold: new THREE.MeshStandardMaterial({ color: 0xf0a92e, roughness: 0.35, metalness: 0.85 }),
      prop: new THREE.MeshStandardMaterial({ color: 0x46505f, roughness: 0.45, metalness: 0.3 }),
      propTip: new THREE.MeshStandardMaterial({ color: 0xff7d1f, roughness: 0.5, metalness: 0.15 }),
      disc: new THREE.MeshBasicMaterial({ color: 0xbfd9ff, transparent: true, opacity: 0.055, side: THREE.DoubleSide, depthWrite: false }),
      cg: new THREE.MeshBasicMaterial({ color: 0xff4d4d, transparent: true, opacity: 0.95 }),
      cgLine: new THREE.MeshBasicMaterial({ color: 0xff4d4d }),
      // 발사목 5×5mm 쫄대 6줄 — 밝은 우드 톤 (#dfc18b)
      wood: new THREE.MeshStandardMaterial({ color: 0xdfc18b, roughness: 0.62, metalness: 0.02 })
    };

    // 뷰어 상태 (주익·미익 빌드 전에 선언) — spar: 'carbon'|'balsa', cover: 'carbon'|'film'
    var state = { tail: 'cross', skinTranslucent: true, explode: 0, cgVisible: true, preset: 'all', spar: 'carbon', cover: 'carbon' };
    // 발사목 쫄대 6줄 배치 순서: 앞전 · 메인 상/하 · 보조 상/하 · 뒷전
    var BALSA_KINDS = ['le', 'mainTop', 'mainBot', 'subTop', 'subBot', 'te'];

    /* ================================================================
       기체 조립
       ================================================================ */
    var wingL = new THREE.Group(), wingR = new THREE.Group();
    var podGroup = new THREE.Group(), hatchGroup = new THREE.Group(), noseCapGroup = new THREE.Group();
    var boomGroup = new THREE.Group(), saddleGroup = new THREE.Group();
    var pusherGroup = new THREE.Group(), centerGroup = new THREE.Group();
    var tailGroup = new THREE.Group(), cgGroup = new THREE.Group();
    scene.add(wingL, wingR, podGroup, hatchGroup, noseCapGroup, boomGroup, saddleGroup, pusherGroup, centerGroup, tailGroup, cgGroup);

    // 분해도 이동 벡터 — sk:1 은 스팬 비율(span/1200)을 곱해 날개·붐·꼬리 분해 폭도 함께 커진다
    var EXPLODE = [
      { obj: wingL, v: [-175, 10, 0], sk: 1 },
      { obj: wingR, v: [175, 10, 0], sk: 1 },
      { obj: podGroup, v: [0, -55, -185], sk: 0 },
      { obj: noseCapGroup, v: [0, 20, -280], sk: 0 },   // 포드보다 z로 -95mm 더 앞으로(-Z) 빠져나오는 분리형 노즈 캡
      { obj: hatchGroup, v: [0, 155, -120], sk: 0 },
      { obj: boomGroup, v: [0, 0, 55], sk: 1 },
      { obj: saddleGroup, v: [0, 55, -25], sk: 0 },
      { obj: centerGroup, v: [0, 135, 0], sk: 0 },
      { obj: pusherGroup, v: [0, 135, 55], sk: 0 },
      { obj: tailGroup, v: [0, 30, 225], sk: 1 }
    ];

    function addMesh(group, geom, mat) {
      var m = new THREE.Mesh(geom, mat);
      group.add(m);
      return m;
    }
    function boxTo(group, x0, x1, y0, y1, z0, z1, mat) {
      var g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
      var m = new THREE.Mesh(g, mat);
      m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
      group.add(m);
      return m;
    }
    // 두 점을 잇는 가느다란 원통 — 조종면 힌지 라인·윤곽 강조선용
    function tubeBetween(group, a, b, radius, mat) {
      var va = new THREE.Vector3(a[0], a[1], a[2]);
      var vb = new THREE.Vector3(b[0], b[1], b[2]);
      var d = new THREE.Vector3().subVectors(vb, va);
      var len = d.length();
      if (len < 1e-4) return null;
      var m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 8), mat);
      m.position.copy(va).addScaledVector(d, 0.5);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
      group.add(m);
      return m;
    }

    /* ---------------- 조종면 힌지(회전) 상태 ---------------- */
    var ailerons = {};                 // sign(-1/1) → { group, mesh, axis, angleDeg }
    var tailSurf = { elevators: [], rudder: null, vpanels: [] };
    var HINGE_S = 0.745;                // 꼬리 조종면 힌지(코드 74.5%) — 고정면 0~74%, 조종면 75.5~100%
    var ctrl = { thr: 0, ail: 0, ele: 0, rud: 0 };
    var LIMIT = { ail: 35, ele: 32, rud: 32, vtail: 32 };   // 최대 타각(°) — 에일러론 ±35°, 엘리베이터·러더·러더베이터 ±32°(가시성 확대)
    var PROP_MAX_OMEGA = 42;            // 100% 스로틀 시 프롭 각속도(rad/s)
    var propAngle = 0, propOmega = 0, thrNow = 0;

    function clampUnit(v) { v = Number(v); if (!isFinite(v)) v = 0; return Math.max(-1, Math.min(1, v)); }

    /* ---------------- 주익 스킨 (Clark-Y 로프트) ---------------- */
    function wingPoint(x, s, upper) {
      var c = RCP.chordAt(x);
      var yc = S.wingCenterY + Math.tan(S.dihedralDeg * D2R) * Math.abs(x);
      var prof = upper ? RCP.upperNorm(s) : RCP.lowerNorm(s);
      return [x, yc + prof * c, S.wingLEz + s * c];
    }
    function cosS(j, ns, s0, s1) {
      var k = 0.5 * (1 - Math.cos(Math.PI * j / ns));
      return s0 + (s1 - s0) * k;
    }
    function buildSkinGeom(sign, x0, x1, s0, s1) {
      var nx = Math.max(3, Math.round((x1 - x0) / 40));
      var ns = 36;
      var pos = [], idx = [];
      for (var surf = 0; surf < 2; surf++) {
        var upper = surf === 0;
        var base = pos.length / 3;
        for (var i = 0; i <= nx; i++) {
          var xa = x0 + (x1 - x0) * i / nx;
          for (var j = 0; j <= ns; j++) {
            var s = cosS(j, ns, s0, s1);
            var p = wingPoint(sign * xa, s, upper);
            pos.push(p[0], p[1], p[2]);
          }
        }
        for (var i2 = 0; i2 < nx; i2++) {
          for (var j2 = 0; j2 < ns; j2++) {
            var a = base + i2 * (ns + 1) + j2, b = a + 1, c = a + (ns + 1), d = c + 1;
            if ((sign > 0) === upper) idx.push(a, c, b, b, c, d);
            else idx.push(a, b, c, b, d, c);
          }
        }
      }
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    }

    /* ---------------- 리브 (ExtrudeGeometry + 스파 홀)
       카본 뼈대: 8.4×6.4 스파 홀 + Ø3.4 보조로드 홀
       발사목 뼈대: 5.2×5.2 사각 쫄대 홈 6개 + 트러스 경량화 컷아웃 3개 ---------------- */
    function ribGeom(chord, inset) {
      inset = inset || 0.96;
      var c = chord * inset, n = 24, i, s;
      var sh = new THREE.Shape();
      sh.moveTo(0, 0);
      for (i = 1; i <= n; i++) { s = 0.5 * (1 - Math.cos(Math.PI * i / n)); sh.lineTo(s * c, RCP.lowerNorm(s) * c); }
      for (i = n; i >= 1; i--) { s = 0.5 * (1 - Math.cos(Math.PI * i / n)); sh.lineTo(s * c, RCP.upperNorm(s) * c); }
      if (state.spar === 'balsa') {
        var f = RCP.ribBalsaFeatures(c);
        f.slots.forEach(function (sl) {
          var p = new THREE.Path();
          p.moveTo(sl.cx - sl.w / 2, sl.cy - sl.h / 2); p.lineTo(sl.cx + sl.w / 2, sl.cy - sl.h / 2);
          p.lineTo(sl.cx + sl.w / 2, sl.cy + sl.h / 2); p.lineTo(sl.cx - sl.w / 2, sl.cy + sl.h / 2); p.closePath();
          sh.holes.push(p);
        });
        f.cutouts.forEach(function (tri) {
          var p = new THREE.Path();
          p.moveTo(tri[0][0], tri[0][1]); p.lineTo(tri[1][0], tri[1][1]); p.lineTo(tri[2][0], tri[2][1]); p.closePath();
          sh.holes.push(p);
        });
      } else {
        // 주 스파 홀 8.4×6.4
        var yS = RCP.clarkY(S.sparMain.s).yc * c;
        var xS = S.sparMain.s * c;
        var h1 = new THREE.Path();
        h1.moveTo(xS - 4.2, yS - 3.2); h1.lineTo(xS + 4.2, yS - 3.2);
        h1.lineTo(xS + 4.2, yS + 3.2); h1.lineTo(xS - 4.2, yS + 3.2); h1.closePath();
        sh.holes.push(h1);
        // 보조 로드 홀 Ø3.4
        var h2 = new THREE.Path();
        h2.absarc(S.sparSub.s * c, RCP.clarkY(S.sparSub.s).yc * c, 1.7, 0, Math.PI * 2, true);
        sh.holes.push(h2);
      }
      var g = new THREE.ExtrudeGeometry(sh, { depth: 3, bevelEnabled: false, curveSegments: 10 });
      g.rotateY(-Math.PI / 2); // local (u,v,w) → world (-w, v, u)
      return g;
    }

    /* ---------------- 에일러론 분리 메시 (힌지축 기준 회전) ---------------- */
    function hingePointOnWing(sign, xAbs, s) {
      var c = RCP.chordAt(xAbs);
      var th = S.dihedralDeg * D2R;
      return [sign * xAbs, S.wingCenterY + Math.tan(th) * xAbs + RCP.clarkY(s).yc * c, S.wingLEz + s * c];
    }
    function buildHingedAileron(sign, group) {
      var hs = S.aileron.hingeS, x0 = S.aileron.x0 + 2, x1 = S.aileron.x1;
      var A = hingePointOnWing(sign, x0, hs), B = hingePointOnWing(sign, x1, hs);
      var piv = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2];
      var g = buildSkinGeom(sign, x0, x1, hs + 0.004, 1.0);
      g.translate(-piv[0], -piv[1], -piv[2]);          // 기체 좌표 → 힌지 중심 로컬 좌표
      var mesh = new THREE.Mesh(g, MAT.aileron);
      var grp = new THREE.Group();
      grp.position.set(piv[0], piv[1], piv[2]);
      grp.add(mesh);
      // 조종면 윤곽 강조선(뒷전·좌우 끝단, 윗면·아랫면) — 밝은 선이 조종면과 함께 회전해 움직임이 또렷
      function loc(p) { return [p[0] - piv[0], p[1] - piv[1], p[2] - piv[2]]; }
      var sH = hs + 0.004;
      tubeBetween(grp, loc(wingPoint(sign * x0, 1.0, false)), loc(wingPoint(sign * x1, 1.0, false)), 1.6, MAT.hinge);
      [true, false].forEach(function (upper) {
        [x0, x1].forEach(function (xa) {
          var p0 = loc(wingPoint(sign * xa, sH, upper));
          var pm = loc(wingPoint(sign * xa, (sH + 1) / 2, upper));
          var p1 = loc(wingPoint(sign * xa, 1.0, upper));
          tubeBetween(grp, p0, pm, 0.95, MAT.hinge);
          tubeBetween(grp, pm, p1, 0.95, MAT.hinge);
        });
      });
      group.add(grp);
      // 힌지축: 안쪽(352) → 바깥쪽(590) 방향(왼쪽 날개는 -x로 향함 = 바깥쪽)
      var axis = new THREE.Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2]).normalize();
      var rec = { group: grp, mesh: mesh, axis: axis, sign: sign, angleDeg: 0 };
      ailerons[sign] = rec;
      return rec;
    }

    function buildWingHalf(sign, group) {
      var H = S.halfSpan, a = S.aileron;
      // 스킨: 주익(0~78% 코드) + 고정 TE(0~x0-2) + 에일러론(x0+2~x1, 힌지 회전 분리 메시) — 반폭 비례
      addMesh(group, buildSkinGeom(sign, 0, H, 0, a.hingeS), MAT.skin);
      addMesh(group, buildSkinGeom(sign, 0, a.x0 - 2, a.hingeS, 1.0), MAT.skin);
      buildHingedAileron(sign, group);

      // 리브 R1~Rn (좌우 대칭 · 스팬에 따라 4/5/6개)
      for (var i = 0; i < RCP.RIB_X.length; i++) {
        var sx = Math.min(RCP.RIB_X[i], H - 4);
        var x = sign * sx;
        var cAt = RCP.chordAt(sx);
        var yc = S.wingCenterY + Math.tan(S.dihedralDeg * D2R) * sx;
        var g = ribGeom(cAt);
        g.translate(x + sign * 1.5, yc - 0.3, S.wingLEz + 0.5);
        addMesh(group, g, MAT.rib);
      }

      // 뼈대 — 카본: 메인 스파 8×6 + 보조 로드 Ø3 / 발사목: 5×5mm 쫄대 6줄 (반폭 H 길이, 리브 홈 관통)
      var th = S.dihedralDeg * D2R;
      if (state.spar === 'balsa') {
        addBalsaSticks(sign, group, H);
      } else {
        var mainS = S.sparMain.s, subS = S.sparSub.s;
        var midX = H / 2;
        var sparY = S.wingCenterY + Math.tan(th) * midX + RCP.clarkY(mainS).yc * RCP.chordAt(midX);
        var sparG = new THREE.BoxGeometry(H, S.sparMain.h, S.sparMain.w);
        var spar = new THREE.Mesh(sparG, MAT.spar);
        spar.position.set(sign * midX, sparY, S.wingLEz + mainS * RCP.chordAt(midX));
        spar.rotation.z = sign * th;
        group.add(spar);

        var rodY = S.wingCenterY + Math.tan(th) * midX + RCP.clarkY(subS).yc * RCP.chordAt(midX);
        var rodG = new THREE.CylinderGeometry(S.sparSub.d / 2, S.sparSub.d / 2, H, 10);
        rodG.rotateZ(Math.PI / 2);
        var rod = new THREE.Mesh(rodG, MAT.rod);
        rod.position.set(sign * midX, rodY, S.wingLEz + subS * RCP.chordAt(midX));
        rod.rotation.z = sign * th;
        group.add(rod);
      }

      // 에일러론 힌지 라인 — 윗면·아랫면 모두 밝은 선으로 경계를 또렷하게(움직이는 동안에도 고정)
      var hsA = a.hingeS;
      tubeBetween(group, wingPoint(sign * a.x0, hsA, true), wingPoint(sign * a.x1, hsA, true), 1.5, MAT.hinge);
      tubeBetween(group, wingPoint(sign * a.x0, hsA, false), wingPoint(sign * a.x1, hsA, false), 1.5, MAT.hinge);
    }

    /* 발사목 5×5mm 쫄대 6줄 — 앞전·메인 상/하·보조 상/하·뒷전을 리브 홈 위치 그대로 관통시켜 배치 */
    function balsaStickPoint(sign, xAbs, sl) {
      var c = RCP.chordAt(xAbs), p = RCP.balsaSlotCenter(c, sl);
      var th = S.dihedralDeg * D2R;
      return new THREE.Vector3(sign * xAbs, S.wingCenterY + Math.tan(th) * xAbs + p[1], S.wingLEz + p[0]);
    }
    function addBalsaSticks(sign, group, H) {
      var w = RCP.BALSA.stick;
      RCP.BALSA_SLOTS.forEach(function (sl) {
        var A = balsaStickPoint(sign, 0, sl), B = balsaStickPoint(sign, H, sl);
        var d = new THREE.Vector3().subVectors(B, A);
        var len = d.length();
        if (len < 1) return;
        var m = new THREE.Mesh(new THREE.BoxGeometry(w, w, len), MAT.wood);
        m.position.copy(A).addScaledVector(d, 0.5);
        m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.clone().normalize());
        m.userData.woodStick = sl.key;
        m.userData.woodName = sl.name;
        m.name = 'balsa_' + sl.key;
        group.add(m);
      });
    }

    function clearGroup(g) {
      while (g.children.length) {
        var ch = g.children.pop();
        if (ch.traverse) ch.traverse(function (o) { if (o.geometry) o.geometry.dispose(); });
        if (ch.geometry) ch.geometry.dispose();
      }
    }

    function buildWings() {
      clearGroup(wingL); clearGroup(wingR); clearGroup(centerGroup);
      ailerons = {};
      buildWingHalf(-1, wingL);
      buildWingHalf(1, wingR);
      if (state.spar === 'balsa') {
        // 중앙 스파 조이너 150mm — 상·하 메인 스파 5.2×5.2 사각 소켓 2개 (좌우 날개 결합)
        var c0 = S.rootChord;
        var top = RCP.balsaSlotCenter(c0, RCP.BALSA_SLOTS[1]), bot = RCP.balsaSlotCenter(c0, RCP.BALSA_SLOTS[2]);
        var sep = top[1] - bot[1], midY = (top[1] + bot[1]) / 2;
        var hOut = sep + RCP.BALSA.slot + 4.8;
        boxTo(centerGroup, -75, 75, S.wingCenterY + midY - hOut / 2, S.wingCenterY + midY + hOut / 2,
          S.wingLEz + RCP.BALSA.sMain * c0 - 7, S.wingLEz + RCP.BALSA.sMain * c0 + 7, MAT.wood);
      } else {
        // 스파 조이너 (중앙) — 8×6 튜브 + Ø3 커플러
        var joinerY = S.wingCenterY + RCP.clarkY(S.sparMain.s).yc * S.rootChord;
        boxTo(centerGroup, -40, 40, joinerY - 6, joinerY + 6, S.wingLEz + S.sparMain.s * S.rootChord - 7, S.wingLEz + S.sparMain.s * S.rootChord + 7, MAT.print);
        var rcY = S.wingCenterY + RCP.clarkY(S.sparSub.s).yc * S.rootChord;
        var rcG = new THREE.CylinderGeometry(3.2, 3.2, 50, 12); rcG.rotateZ(Math.PI / 2);
        var rc = new THREE.Mesh(rcG, MAT.printDeep);
        rc.position.set(0, rcY, S.wingLEz + S.sparSub.s * S.rootChord);
        centerGroup.add(rc);
      }
    }
    buildWings();

    /* ---------------- 붐 (스팬에 따라 길이 변함) ---------------- */
    function buildBoom() {
      clearGroup(boomGroup);
      boxTo(boomGroup, -5, 5, -4, 4, S.boom.z0, S.boom.z1, MAT.spar);
    }
    buildBoom();

    /* ---------------- 포드·해치 (로프트 셸) ---------------- */
    function TriBag() { this.pos = []; }
    TriBag.prototype.tri = function (a, b, c) { this.pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); };
    TriBag.prototype.quad = function (a, b, c, d) { this.tri(a, b, c); this.tri(a, c, d); };
    TriBag.prototype.geom = function () {
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
      g.computeVertexNormals();
      return g;
    };

    function buildPodMeshes(isHatch) {
      var wall = S.pod.wall, L = S.pod.len, z0 = S.pod.z0, T0 = S.pod.capT;
      var G = RCP.POD_GRID[isHatch ? 'hatch' : 'body'], N = G.N, K = G.K;
      var wins = isHatch ? RCP.POD_WINDOWS.exhaustTop : RCP.POD_WINDOWS.exhaustSide;
      var bagOut = new TriBag(), bagIn = new TriBag(), bagWall = new TriBag();
      var O = [], I = [];
      for (var i = 0; i <= N; i++) {
        var t = T0 + (1 - T0) * i / N, pr = RCP.podProfile(t), a = pr.a, b = pr.b;
        var a2 = Math.max(0.5, a - wall), b2 = Math.max(0.5, b - wall);
        var ro = [], ri = [];
        for (var k = 0; k <= K; k++) {
          var ang = (k / K) * Math.PI * (isHatch ? 1 : -1);
          var z = z0 + t * L;
          ro.push([a * Math.cos(ang), b * Math.sin(ang), z]);
          ri.push([a2 * Math.cos(ang), b2 * Math.sin(ang), z]);
        }
        O.push(ro); I.push(ri);
      }
      for (var i2 = 0; i2 < N; i2++) {
        for (var k2 = 0; k2 < K; k2++) {
          if (RCP.cellInAnyWin(i2, k2, wins, K)) continue;   // 뒤쪽 배기 슬롯(관통)
          if (isHatch) {
            bagOut.quad(O[i2][k2], O[i2][k2 + 1], O[i2 + 1][k2 + 1], O[i2 + 1][k2]);
            bagIn.quad(I[i2][k2], I[i2 + 1][k2], I[i2 + 1][k2 + 1], I[i2][k2 + 1]);
          } else {
            bagOut.quad(O[i2][k2], O[i2 + 1][k2], O[i2 + 1][k2 + 1], O[i2][k2 + 1]);
            bagIn.quad(I[i2][k2], I[i2][k2 + 1], I[i2 + 1][k2 + 1], I[i2 + 1][k2]);
          }
        }
      }
      wins.forEach(function (w) { RCP.addWinWalls(bagWall, O, I, w, K); });
      for (var i3 = 0; i3 < N; i3++) {
        bagOut.quad(O[i3][0], I[i3][0], I[i3 + 1][0], O[i3 + 1][0]);
        bagOut.quad(O[i3][K], O[i3 + 1][K], I[i3 + 1][K], I[i3][K]);
      }
      for (var k3 = 0; k3 < K; k3++) {
        if (isHatch) {
          bagOut.quad(O[0][k3], I[0][k3], I[0][k3 + 1], O[0][k3 + 1]);
          bagOut.quad(O[N][k3], O[N][k3 + 1], I[N][k3 + 1], I[N][k3]);
        } else {
          bagOut.quad(O[0][k3], O[0][k3 + 1], I[0][k3 + 1], I[0][k3]);
          bagOut.quad(O[N][k3], I[N][k3], I[N][k3 + 1], O[N][k3 + 1]);
        }
      }
      return { outer: bagOut.geom(), inner: bagIn.geom(), walls: bagWall.geom() };
    }
    function buildNoseCapMeshes() {
      var P = S.pod, wall = P.wall, L = P.len, z0 = P.z0, T1 = P.capT;
      var G = RCP.POD_GRID.cap, N = G.N, K = G.K;
      var bagOut = new TriBag(), bagIn = new TriBag(), bagDark = new TriBag(), bagLip = new TriBag();
      var O = [], I = [];
      for (var i = 0; i <= N; i++) {
        var t = T1 * i / N, pr = RCP.podProfile(t), a = pr.a, b = pr.b;
        var a2 = Math.max(0.5, a - wall), b2 = Math.max(0.5, b - wall);
        var ro = [], ri = [];
        for (var k = 0; k <= K; k++) {
          var ang = (k / K) * Math.PI * 2, z = z0 + t * L;
          ro.push([a * Math.cos(ang), b * Math.sin(ang), z]);
          ri.push([a2 * Math.cos(ang), b2 * Math.sin(ang), z]);
        }
        O.push(ro); I.push(ri);
      }
      for (var i2 = 0; i2 < N; i2++) {
        for (var k2 = 0; k2 < K; k2++) {
          if (RCP.cellInAnyWin(i2, k2, RCP.POD_WINDOWS.intake, K)) continue;   // 냉각 공기 흡입 슬롯(관통)
          bagOut.quad(O[i2][k2], O[i2][k2 + 1], O[i2 + 1][k2 + 1], O[i2 + 1][k2]);
          bagIn.quad(I[i2][k2], I[i2 + 1][k2], I[i2 + 1][k2 + 1], I[i2][k2 + 1]);
        }
      }
      RCP.POD_WINDOWS.intake.forEach(function (w) { RCP.addWinWalls(bagDark, O, I, w, K); });
      for (var k3 = 0; k3 < K; k3++) {
        bagOut.quad(O[0][k3], O[0][k3 + 1], I[0][k3 + 1], I[0][k3]);
        bagOut.tri([0, 0, z0], I[0][k3 + 1], I[0][k3]);                    // 기수 끝 닫기
        bagOut.quad(O[N][k3], I[N][k3], I[N][k3 + 1], O[N][k3 + 1]);      // 뒤쪽 결합면 고리
      }
      // 결합 립(포드 본체·해치 안쪽으로 끼우는 슬리브, +8mm)
      var prE = RCP.podProfile(T1), aE = prE.a - wall, bE = prE.b - wall;
      var aL = aE - P.lipGap, bL = bE - P.lipGap, aLi = aL - P.lipWall, bLi = bL - P.lipWall;
      var zR = z0 + T1 * L, zL = zR + P.lipLen;
      function ring(a, b, z) {
        var out = [];
        for (var k = 0; k <= K; k++) { var an = (k / K) * Math.PI * 2; out.push([a * Math.cos(an), b * Math.sin(an), z]); }
        return out;
      }
      var rLo = ring(aL, bL, zR), rLo2 = ring(aL, bL, zL), rLi = ring(aLi, bLi, zR), rLi2 = ring(aLi, bLi, zL);
      for (var k5 = 0; k5 < K; k5++) {
        bagLip.quad(I[N][k5], rLo[k5], rLo[k5 + 1], I[N][k5 + 1]);
        bagLip.quad(rLo[k5], rLo[k5 + 1], rLo2[k5 + 1], rLo2[k5]);
        bagLip.quad(rLi[k5], rLi2[k5], rLi2[k5 + 1], rLi[k5 + 1]);
        bagLip.quad(rLo2[k5], rLi2[k5], rLi2[k5 + 1], rLo2[k5 + 1]);
      }
      return { outer: bagOut.geom(), inner: bagIn.geom(), dark: bagDark.geom(), lip: bagLip.geom() };
    }
    var podM = buildPodMeshes(false);
    addMesh(podGroup, podM.outer, MAT.print);
    addMesh(podGroup, podM.inner, MAT.printDeep);
    addMesh(podGroup, podM.walls, MAT.cavity);
    var hatchM = buildPodMeshes(true);
    addMesh(hatchGroup, hatchM.outer, MAT.hatch);
    addMesh(hatchGroup, hatchM.inner, MAT.printDeep);
    addMesh(hatchGroup, hatchM.walls, MAT.cavity);

    /* 프론트 노즈 캡 (분리형 · 앞 44mm) — 냉각 공기 흡입 슬롯 3개(관통·어두운 공동) + 결합 립 + 좌우 볼트/자석 탭 */
    var capM = buildNoseCapMeshes();
    addMesh(noseCapGroup, capM.outer, MAT.noseCap);
    addMesh(noseCapGroup, capM.inner, MAT.cavity);
    addMesh(noseCapGroup, capM.dark, MAT.cavity);
    addMesh(noseCapGroup, capM.lip, MAT.printDeep);
    [1, -1].forEach(function (sgn) {
      boxTo(noseCapGroup, sgn > 0 ? 20.5 : -24.5, sgn > 0 ? 24.5 : -20.5, -4.5, 4.5, S.pod.z0 + 32, S.pod.z0 + 44, MAT.metal);
      var hg = new THREE.CylinderGeometry(1.4, 1.4, 4.6, 12); hg.rotateZ(Math.PI / 2);
      var hm = new THREE.Mesh(hg, MAT.spar);
      hm.position.set(sgn * 22.5, 0, S.pod.z0 + 38);
      noseCapGroup.add(hm);
    });

    // 해치 앞자석 2개 (작은 어두운 점) — 해치 앞단(노즈 캡 결합면)
    boxTo(hatchGroup, -14, -10, -0.6, 2.2, S.pod.z0 + S.pod.capLen + 2, S.pod.z0 + S.pod.capLen + 6, MAT.spar);
    boxTo(hatchGroup, 10, 14, -0.6, 2.2, S.pod.z0 + S.pod.capLen + 2, S.pod.z0 + S.pod.capLen + 6, MAT.spar);


    /* ---------------- 붐 10×8 (길이는 buildBoom) ---------------- */

    /* ---------------- 중앙 새들 ---------------- */
    (function () {
      var pts = [[-45, 0], [45, 0], [45, 6.75], [0, 4], [-45, 6.75]];
      var sh = new THREE.Shape();
      sh.moveTo(pts[0][0], pts[0][1]);
      for (var i = 1; i < pts.length; i++) sh.lineTo(pts[i][0], pts[i][1]);
      sh.closePath();
      var g = new THREE.ExtrudeGeometry(sh, { depth: 80, bevelEnabled: false });
      var m = new THREE.Mesh(g, MAT.print);
      m.position.set(0, 25, -32);
      saddleGroup.add(m);
    })();

    /* ---------------- 푸셔 파일런 + 모터 + 프롭 (스팬·파워팩에 따라 재빌드) ---------------- */
    function buildPusher() {
      clearGroup(pusherGroup);
      pusherGroup.userData = {};
      var dy = S.motor.y - 95;     // 1.3m↑(2212 + 7×4" 프롭)은 모터를 dy만큼 올려 프롭 간격 14.8mm 유지
      var pts = [[85, 42], [150, 38], [180, 80 + dy], [180, 110 + dy], [162, 110 + dy], [130, 62 + dy * 0.5], [85, 52]];
      var sh = new THREE.Shape();
      sh.moveTo(pts[0][0], pts[0][1]);
      for (var i = 1; i < pts.length; i++) sh.lineTo(pts[i][0], pts[i][1]);
      sh.closePath();
      var g = new THREE.ExtrudeGeometry(sh, { depth: 12, bevelEnabled: false });
      g.rotateY(-Math.PI / 2);
      g.translate(6, 0, 0);
      addMesh(pusherGroup, g, MAT.print);
      // 모터 마운트 플레이트 (32×28×5, z 175~180)
      boxTo(pusherGroup, -16, 16, S.motor.y - 14, S.motor.y + 14, 175, 180, MAT.print);
      // 모터 (지름 28, 길이 30, z 180~210)
      var mg = new THREE.CylinderGeometry(S.motor.r, S.motor.r, S.motor.len, 24);
      mg.rotateX(Math.PI / 2);
      var motor = new THREE.Mesh(mg, MAT.metal);
      motor.position.set(0, S.motor.y, S.motor.z);
      pusherGroup.add(motor);
      // 골드 벨 링 (앞쪽 z 180~187)
      var bg = new THREE.CylinderGeometry(S.motor.r + 0.6, S.motor.r + 0.6, 7, 24);
      bg.rotateX(Math.PI / 2);
      var bell = new THREE.Mesh(bg, MAT.gold);
      bell.position.set(0, S.motor.y, S.motor.z - S.motor.len / 2 + 3.5);
      pusherGroup.add(bell);
      // 프롭 어댑터
      var ag = new THREE.CylinderGeometry(4.2, 4.2, 8, 12);
      ag.rotateX(Math.PI / 2);
      var ad = new THREE.Mesh(ag, MAT.metal);
      ad.position.set(0, S.motor.y, S.motor.z + S.motor.len / 2 + 3);
      pusherGroup.add(ad);
      // 프롭 6×4"(152.4mm) 또는 7×4"(177.8mm) — 반지름 R
      var prop = new THREE.Group();
      prop.position.set(0, S.motor.y, S.motor.propZ);
      var R = S.motor.propD / 2;
      for (var b = 0; b < 2; b++) {
        var blade = new THREE.Group();
        var bg1 = new THREE.BoxGeometry(13, R, 2.2);
        var bm = new THREE.Mesh(bg1, MAT.prop);
        bm.position.y = R / 2;
        blade.add(bm);
        var tip = new THREE.Mesh(new THREE.BoxGeometry(13.6, 14, 2.6), MAT.propTip);
        tip.position.y = R - 7;
        blade.add(tip);
        blade.rotation.y = 0.32; // 피치(블레이드 비틀림)
        blade.rotation.z = b * Math.PI;
        prop.add(blade);
      }
      var hub = new THREE.Mesh(new THREE.CylinderGeometry(6, 5, 8, 12).rotateX(Math.PI / 2), MAT.prop);
      prop.add(hub);
      pusherGroup.add(prop);
      // 프롭 회전 블러 디스크 + 링 (스로틀에 따라 은은하게 표시)
      var blurTex = makeBlurTexture();
      var discMat = new THREE.MeshBasicMaterial({ map: blurTex, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
      var disc = new THREE.Mesh(new THREE.CircleGeometry(R + 2, 48), discMat);
      disc.position.set(0, S.motor.y, S.motor.propZ);
      disc.visible = false;
      pusherGroup.add(disc);
      var ringMat = new THREE.MeshBasicMaterial({ color: 0xa9d4ff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
      var ring = new THREE.Mesh(new THREE.RingGeometry(R - 3.5, R + 2.2, 64), ringMat);
      ring.position.set(0, S.motor.y, S.motor.propZ);
      ring.visible = false;
      pusherGroup.add(ring);
      pusherGroup.userData.prop = prop;
      pusherGroup.userData.disc = disc;
      pusherGroup.userData.ring = ring;
    }
    buildPusher();

    function makeBlurTexture() {
      var c = document.createElement('canvas'); c.width = c.height = 128;
      var g = c.getContext('2d');
      g.clearRect(0, 0, 128, 128);
      var grd = g.createRadialGradient(64, 64, 6, 64, 64, 61);
      grd.addColorStop(0, 'rgba(180,215,255,0)');
      grd.addColorStop(0.42, 'rgba(170,205,255,0.20)');
      grd.addColorStop(0.92, 'rgba(200,228,255,0.62)');
      grd.addColorStop(1, 'rgba(200,228,255,0)');
      g.fillStyle = grd;
      g.beginPath(); g.arc(64, 64, 62, 0, Math.PI * 2); g.fill();
      // 2엽 블러 스트릭(디스크를 천천히 돌려 회전 방향을 은은히 보여 줌)
      g.strokeStyle = 'rgba(150,195,255,0.5)'; g.lineWidth = 9; g.lineCap = 'round';
      for (var i = 0; i < 2; i++) {
        g.beginPath(); g.arc(64, 64, 38, i * Math.PI + 0.12, i * Math.PI + 0.78); g.stroke();
      }
      var tex = new THREE.CanvasTexture(c);
      tex.anisotropy = 4;
      return tex;
    }

    /* ================================================================
       꼬리날개 (3종 실시간 빌드)
       ================================================================ */
    function plateHalf(s) {
      if (s < 0.08) return 0.35 + 0.65 * Math.sqrt(s / 0.08);
      if (s > 0.85) return 1 - 0.45 * (s - 0.85) / 0.15;
      return 1;
    }
    function plateGeometry(cfg, s0, s1) {
      var nt = cfg.nt || 5, ns = cfg.ns || 10;
      var dir = new THREE.Vector3(cfg.dir[0], cfg.dir[1], cfg.dir[2]).normalize();
      var td = new THREE.Vector3(cfg.thickDir[0], cfg.thickDir[1], cfg.thickDir[2]).normalize();
      var pos = [], idx = [];
      for (var surf = 0; surf < 2; surf++) {
        var side = surf === 0 ? 1 : -1;
        var base = pos.length / 3;
        for (var i = 0; i <= nt; i++) {
          var t = i / nt;
          for (var j = 0; j <= ns; j++) {
            var s = s0 + (s1 - s0) * j / ns;
            var c = cfg.rootChord + (cfg.tipChord - cfg.rootChord) * t;
            var le = cfg.rootLE + (cfg.tipLE - cfg.rootLE) * t;
            var half = (cfg.thickness / 2) * plateHalf(s);
            pos.push(
              cfg.origin[0] + dir.x * cfg.span * t + td.x * half * side,
              cfg.origin[1] + dir.y * cfg.span * t + td.y * half * side,
              le + s * c
            );
          }
        }
        for (var i2 = 0; i2 < nt; i2++) {
          for (var j2 = 0; j2 < ns; j2++) {
            var a = base + i2 * (ns + 1) + j2, b = a + 1, cc = a + (ns + 1), d = cc + 1;
            if (side > 0) idx.push(a, b, cc, b, d, cc); else idx.push(a, cc, b, b, cc, d);
          }
        }
      }
      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    }

    function addClampMeshes(group, type) {
      var HX = 17, HY = 12, bw = 5.2, bh = 4.2, slot = 1.7;
      var CLAMP_Z = clampZ();
      var z0 = CLAMP_Z - CLAMP_LEN / 2, z1 = CLAMP_Z + CLAMP_LEN / 2;
      function bx(x0, x1, y0, y1, za, zb) { boxTo(group, x0, x1, y0, y1, za, zb, MAT.print); }
      if (type === 'cross') {
        bx(-HX, HX, -HY, -bh, z0, z1);
        bx(-HX, -bw, -bh, -slot, z0, z1); bx(-HX, -bw, slot, bh, z0, z1);
        bx(bw, HX, -bh, -slot, z0, z1); bx(bw, HX, slot, bh, z0, z1);
        bx(-HX, -slot, bh, HY, z0, z1); bx(slot, HX, bh, HY, z0, z1);
      } else if (type === 't') {
        bx(-HX, HX, -HY, -bh, z0, z1);
        bx(-HX, -bw, -bh, bh, z0, z1); bx(bw, HX, -bh, bh, z0, z1);
        bx(-HX, -slot, bh, HY, z0, z1); bx(slot, HX, bh, HY, z0, z1);
        // T-요크 (수직미익 상단 기준 — 스팬에 따라 높이 변함)
        var top = S.tail.t.fin.y0 + S.tail.t.fin.height;
        var zy0 = CLAMP_Z - 27.5, zy1 = CLAMP_Z + 27.5;
        bx(-14, -slot, top - 14, top, zy0, zy1);
        bx(slot, 14, top - 14, top, zy0, zy1);
        bx(-22, 22, top, top + 2.5, zy0, zy1);
        bx(-22, 22, top + 5.9, top + 7.9, zy0, zy1);
        bx(-22, -18, top + 2.5, top + 5.9, zy0, zy1);
        bx(18, 22, top + 2.5, top + 5.9, zy0, zy1);
      } else if (type === 'v') {
        bx(-10, 10, -10, -bh, z0, z1); bx(-10, 10, bh, 10, z0, z1);
        bx(-10, -bw, -bh, bh, z0, z1); bx(bw, 10, -bh, bh, z0, z1);
        var ang = S.tail.v.panelDeg * D2R;
        [-1, 1].forEach(function (sign) {
          var dx = sign * Math.cos(ang), dy = Math.sin(ang);
          var nx = -sign * Math.sin(ang), ny = Math.cos(ang);
          var ox = sign * 4, oy = 8;
          function rrect(uc, vc, wu, wv) {
            var cx = ox + dx * uc + nx * vc, cy = oy + dy * uc + ny * vc;
            var sgn = [[-1, -1], [1, -1], [1, 1], [-1, 1]], pts = [];
            for (var i = 0; i < 4; i++) {
              pts.push([cx + dx * sgn[i][0] * wu / 2 + nx * sgn[i][1] * wv / 2,
                        cy + dy * sgn[i][0] * wu / 2 + ny * sgn[i][1] * wv / 2]);
            }
            var sh = new THREE.Shape();
            sh.moveTo(pts[0][0], pts[0][1]);
            for (var k = 1; k < 4; k++) sh.lineTo(pts[k][0], pts[k][1]);
            sh.closePath();
            var g = new THREE.ExtrudeGeometry(sh, { depth: CLAMP_LEN, bevelEnabled: false });
            var m = new THREE.Mesh(g, MAT.print);
            m.position.z = z0;
            group.add(m);
          }
          rrect(1.25, 0, 2.5, 12);
          rrect(14.25, -3.9, 23.5, 4.2);
          rrect(14.25, 3.9, 23.5, 4.2);
        });
      }
    }

    /* 꼬리 조종면(엘리베이터·러더·러더베이터) 분리 메시 — 힌지선(루트→팁) 기준 회전 */
    function plateHingePoints(cfg, sHinge) {
      var dir = new THREE.Vector3(cfg.dir[0], cfg.dir[1], cfg.dir[2]).normalize();
      function pt(t) {
        var c = cfg.rootChord + (cfg.tipChord - cfg.rootChord) * t;
        var le = cfg.rootLE + (cfg.tipLE - cfg.rootLE) * t;
        return [cfg.origin[0] + dir.x * cfg.span * t, cfg.origin[1] + dir.y * cfg.span * t, le + sHinge * c];
      }
      return [pt(0), pt(1)];   // root → tip (바깥쪽)
    }
    function addHingedPlate(parent, cfg, mat, s0, s1, sHinge, sign) {
      var hp = plateHingePoints(cfg, sHinge);
      var A = hp[0], B = hp[1];
      var piv = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2];
      var g = plateGeometry(cfg, s0, s1);
      g.translate(-piv[0], -piv[1], -piv[2]);
      var mesh = new THREE.Mesh(g, mat);
      var grp = new THREE.Group();
      grp.position.set(piv[0], piv[1], piv[2]);
      grp.add(mesh);
      // 꼬리 조종면 윤곽·힌지 강조선 — 밝은 크림색 선으로 오렌지 조종면의 윤곽이 또렷
      function loc(p) { return [p[0] - piv[0], p[1] - piv[1], p[2] - piv[2]]; }
      var dir = new THREE.Vector3(cfg.dir[0], cfg.dir[1], cfg.dir[2]).normalize();
      var td = new THREE.Vector3(cfg.thickDir[0], cfg.thickDir[1], cfg.thickDir[2]).normalize();
      function facePt(t, s, side) {
        var c = cfg.rootChord + (cfg.tipChord - cfg.rootChord) * t;
        var le = cfg.rootLE + (cfg.tipLE - cfg.rootLE) * t;
        var half = (cfg.thickness / 2) * plateHalf(s) * side;
        return loc([
          cfg.origin[0] + dir.x * cfg.span * t + td.x * half,
          cfg.origin[1] + dir.y * cfg.span * t + td.y * half,
          le + s * c
        ]);
      }
      [1, -1].forEach(function (side) {
        tubeBetween(grp, facePt(0, s1, side), facePt(1, s1, side), 1.1, MAT.hinge);   // 뒷전
        tubeBetween(grp, facePt(0, s0, side), facePt(0, s1, side), 0.95, MAT.hinge);  // 루트 끝단
        tubeBetween(grp, facePt(1, s0, side), facePt(1, s1, side), 0.95, MAT.hinge);  // 팁 끝단
      });
      // 힌지축 자신을 따라가는 밝은 선 — 회전축 위에 있어 회전해도 제자리 고정
      tubeBetween(grp, loc(A), loc(B), 2.2, MAT.hinge);
      parent.add(grp);
      var axis = new THREE.Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2]).normalize();
      return { group: grp, mesh: mesh, axis: axis, sign: sign || 1, angleDeg: 0 };
    }

    function buildTail(type) {
      // 기존 자식 제거 (힌지 그룹 포함)
      while (tailGroup.children.length) {
        var ch = tailGroup.children.pop();
        if (ch.traverse) ch.traverse(function (o) { if (o.geometry) o.geometry.dispose(); });
        else if (ch.geometry) ch.geometry.dispose();
      }
      tailSurf = { elevators: [], rudder: null, vpanels: [] };
      var tS = S.tail[type];
      function addPlate(cfg, mat, s0, s1) {
        var g = plateGeometry(cfg, s0, s1);
        tailGroup.add(new THREE.Mesh(g, mat));
      }
      if (type === 'cross' || type === 't') {
        var fn = tS.fin;
        var finCfg = {
          origin: [0, fn.y0, 0], dir: [0, 1, 0], span: fn.height, thickDir: [1, 0, 0], thickness: 3,
          rootChord: fn.rootChord, tipChord: fn.tipChord, rootLE: fn.rootLE, tipLE: fn.tipLE, nt: 5, ns: 7
        };
        addPlate(finCfg, MAT.tail, 0, 0.74);
        // 러더: 수직 힌지축 기준 좌우 회전
        tailSurf.rudder = addHingedPlate(tailGroup, finCfg, MAT.tailCtrl, 0.755, 1.0, HINGE_S, 1);
        var hs = tS.hstab;
        [1, -1].forEach(function (sgn) {
          var hCfg = {
            origin: [0, hs.y, 0], dir: [sgn, 0, 0], span: hs.span / 2, thickDir: [0, 1, 0], thickness: 3,
            rootChord: hs.rootChord, tipChord: hs.tipChord, rootLE: hs.rootLE, tipLE: hs.tipLE, nt: 4, ns: 7
          };
          addPlate(hCfg, MAT.tail, 0, 0.74);
          // 엘리베이터: 좌·우 각각 힌지축 기준 상하 회전
          tailSurf.elevators.push(addHingedPlate(tailGroup, hCfg, MAT.tailCtrl, 0.755, 1.0, HINGE_S, sgn));
        });
      } else {
        var vf = tS.vfin, ang = tS.panelDeg * D2R;
        [1, -1].forEach(function (sgn) {
          var cfg = {
            origin: [sgn * vf.rootX, vf.rootY, 0], dir: [sgn * Math.cos(ang), Math.sin(ang), 0],
            span: vf.length, thickDir: [-sgn * Math.sin(ang), Math.cos(ang), 0], thickness: 3,
            rootChord: vf.rootChord, tipChord: vf.tipChord, rootLE: vf.rootLE, tipLE: vf.tipLE, nt: 5, ns: 7
          };
          addPlate(cfg, MAT.tail, 0, 0.74);
          // V-테일 러더베이터: 패널별 힌지축 기준 회전(믹싱으로 각도 결정)
          tailSurf.vpanels.push(addHingedPlate(tailGroup, cfg, MAT.tailCtrl, 0.755, 1.0, HINGE_S, sgn));
        });
      }
      addClampMeshes(tailGroup, type);
      applyControls();
    }

    /* applyControls: 조종 입력(스틱) → 조종면 회전각 적용
       - AIL + = 우측 롤(우 에일러론 TE↑, 좌 에일러론 TE↓) ±35°
       - ELE + = 업 엘리베이터(당김, TE↑) ±32°
       - RUD + = 우 방향 러더(TE→우측) ±32°
       - V-테일: 러더베이터 좌 = ELE + RUD, 우 = ELE - RUD (합산 후 ±32° 클램핑) */
    function applyControls() {
      var ail = clampUnit(ctrl.ail), ele = clampUnit(ctrl.ele), rud = clampUnit(ctrl.rud);
      // 에일러론: 바깥쪽 힌지축 기준 θ = -AIL·35° (차동: 우측 TE↑ / 좌측 TE↓)
      [-1, 1].forEach(function (sgn) {
        var a = ailerons[sgn];
        if (!a) return;
        var deg = -ail * LIMIT.ail;
        a.angleDeg = deg;
        a.group.setRotationFromAxisAngle(a.axis, deg * D2R);
      });
      // 일반 십자형 · T-테일
      if (tailSurf.rudder) {
        var rdeg = rud * LIMIT.rud;
        tailSurf.rudder.angleDeg = rdeg;
        tailSurf.rudder.group.setRotationFromAxisAngle(tailSurf.rudder.axis, rdeg * D2R);
      }
      tailSurf.elevators.forEach(function (el) {
        var deg = -el.sign * ele * LIMIT.ele;   // 바깥쪽 힌지축 기준: 우(+1)는 -ELE, 좌(-1)는 +ELE
        el.angleDeg = deg;
        el.group.setRotationFromAxisAngle(el.axis, deg * D2R);
      });
      // V-테일 믹싱
      tailSurf.vpanels.forEach(function (pv) {
        var up = ele * LIMIT.vtail - pv.sign * rud * LIMIT.vtail;   // + = 패널 윗면(TE↑)
        up = Math.max(-LIMIT.vtail, Math.min(LIMIT.vtail, up));     // 합산 클램핑
        var deg = -pv.sign * up;
        pv.angleDeg = deg;
        pv.upDeg = up;
        pv.group.setRotationFromAxisAngle(pv.axis, deg * D2R);
      });
    }

    function setControls(c) {
      if (!c) return getControls();
      if (c.thr !== undefined) ctrl.thr = Math.max(0, Math.min(1, Number(c.thr) || 0));
      if (c.ail !== undefined) ctrl.ail = clampUnit(c.ail);
      if (c.ele !== undefined) ctrl.ele = clampUnit(c.ele);
      if (c.rud !== undefined) ctrl.rud = clampUnit(c.rud);
      applyControls();
      return getControls();
    }
    function getControls() {
      return { thr: ctrl.thr, ail: ctrl.ail, ele: ctrl.ele, rud: ctrl.rud };
    }
    function resetControls() {
      ctrl.thr = 0; ctrl.ail = 0; ctrl.ele = 0; ctrl.rud = 0;
      applyControls();
      return getControls();
    }
    function surfaceSnapshot() {
      var out = { ailL: ailerons[-1] ? ailerons[-1].angleDeg : null, ailR: ailerons[1] ? ailerons[1].angleDeg : null, elevL: null, elevR: null, rudder: null, vL: null, vR: null, vUpL: null, vUpR: null };
      tailSurf.elevators.forEach(function (el) { if (el.sign < 0) out.elevL = el.angleDeg; else out.elevR = el.angleDeg; });
      if (tailSurf.rudder) out.rudder = tailSurf.rudder.angleDeg;
      tailSurf.vpanels.forEach(function (pv) { if (pv.sign < 0) { out.vL = pv.angleDeg; out.vUpL = pv.upDeg; } else { out.vR = pv.angleDeg; out.vUpR = pv.upDeg; } });
      return out;
    }

    /* ================================================================
       CG 마커
       ================================================================ */
    var cgCanvas = document.createElement('canvas');
    cgCanvas.width = 360; cgCanvas.height = 110;
    var cgTex = new THREE.CanvasTexture(cgCanvas);
    function drawCGLabel(cgmm) {
      var g = cgCanvas.getContext('2d');
      g.clearRect(0, 0, 360, 110);
      g.fillStyle = 'rgba(15,8,10,0.88)';
      g.strokeStyle = '#ff5a5a'; g.lineWidth = 6;
      var r = 22, x = 4, y = 4, w = 352, h = 102;
      g.beginPath();
      g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
      g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
      g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath();
      g.fill(); g.stroke();
      g.fillStyle = '#ffffff'; g.font = '900 54px "Noto Sans KR", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('CG ' + cgmm + 'mm', 180, 52);
      cgTex.needsUpdate = true;
    }
    (function buildCG() {
      var pin = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 38, 8), MAT.cgLine);
      pin.position.set(0, 65, 0); cgGroup.add(pin);
      var ring = new THREE.Mesh(new THREE.TorusGeometry(15, 1.1, 8, 40), MAT.cg);
      ring.rotation.x = Math.PI / 2; ring.position.set(0, 47.5, 0); cgGroup.add(ring);
      var ball = new THREE.Mesh(new THREE.SphereGeometry(4.6, 16, 12), MAT.cg);
      ball.position.set(0, 86, 0); cgGroup.add(ball);
      var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cgTex, transparent: true, depthWrite: false }));
      sp.scale.set(104, 32, 1); sp.position.set(0, 112, 0);
      cgGroup.add(sp);
    })();
    function updateCG(cgmm) {
      cgGroup.position.set(0, 0, S.wingLEz + cgmm);
      drawCGLabel(cgmm);
    }

    /* ================================================================
       카메라 · 컨트롤
       ================================================================ */
    var cam = {
      theta: 0.7, phi: 1.1, radius: 1600, target: new THREE.Vector3(0, 40, 140),
      gTheta: 0.7, gPhi: 1.1, gRadius: 1600, gTarget: new THREE.Vector3(0, 40, 140),
      minR: 230, maxR: 4200, minPhi: 0.06, maxPhi: 2.72
    };
    // 카메라 프리셋 — 방향벡터는 1200mm 기준. 스팬이 커지면 거리(cs)와 초점 z(기체 중앙/꼬리 끝)를 함께 맞춘다.
    var PRESET_BASE = {
      all: { dir: [-900, 660, -935], target: [0, 40, null] },
      nose: { dir: [-520, 320, -520], target: [0, 20, -220] },   // 분리형 프론트 노즈 캡·흡입 슬롯·배기 슬롯 클로즈업
      top: { dir: [0, 1800, 0.5], target: [0, 0, null] },
      side: { dir: [-1250, 105, 5], target: [0, 45, null] },
      pusher: { dir: [-400, 272, 605], target: [0, 68, 185] },
      tail: { dir: [0, 278, 480], target: [0, 52, null] }
    };
    function getPreset(name) {
      var b = PRESET_BASE[name] || PRESET_BASE.all;
      var cs = Math.max(1, S.span / 1200);
      var tz = b.target[2] !== null ? b.target[2]
        : (name === 'tail' ? S.boom.z1 - 50 : (S.boom.z0 + S.boom.z1) / 2);
      var target = [b.target[0], b.target[1], tz];
      return { pos: [target[0] + b.dir[0] * cs, target[1] + b.dir[1] * cs, target[2] + b.dir[2] * cs], target: target };
    }
    var currentPreset = 'all';
    function applyCamera() {
      var sp = Math.sin(cam.phi), cp = Math.cos(cam.phi);
      camera.position.set(
        cam.target.x + cam.radius * sp * Math.sin(cam.theta),
        cam.target.y + cam.radius * cp,
        cam.target.z + cam.radius * sp * Math.cos(cam.theta)
      );
      camera.lookAt(cam.target);
    }
    function setPreset(name, instant) {
      var p = getPreset(name);
      currentPreset = PRESET_BASE[name] ? name : 'all';
      var tx = p.target[0], ty = p.target[1], tz = p.target[2];
      var ox = p.pos[0] - tx, oy = p.pos[1] - ty, oz = p.pos[2] - tz;
      var r = Math.sqrt(ox * ox + oy * oy + oz * oz);
      var th = Math.atan2(ox, oz);
      var ph = Math.acos(Math.max(-1, Math.min(1, oy / r)));
      ph = Math.max(cam.minPhi, Math.min(cam.maxPhi, ph));
      cam.gTheta = th; cam.gPhi = ph; cam.gRadius = r; cam.gTarget.set(tx, ty, tz);
      if (instant) {
        cam.theta = th; cam.phi = ph; cam.radius = r; cam.target.set(tx, ty, tz);
        applyCamera();
      }
    }

    // 포인터 드래그 · 핀치 · 휠
    var pointers = {}, pinchStart = 0, pinchR0 = 0, dragLast = null;
    var el = renderer.domElement;
    el.addEventListener('pointerdown', function (e) {
      el.setPointerCapture && el.setPointerCapture(e.pointerId);
      pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (Object.keys(pointers).length === 1) dragLast = { x: e.clientX, y: e.clientY };
      if (Object.keys(pointers).length === 2) {
        var ids = Object.keys(pointers);
        pinchStart = Math.hypot(pointers[ids[0]].x - pointers[ids[1]].x, pointers[ids[0]].y - pointers[ids[1]].y);
        pinchR0 = cam.gRadius;
        dragLast = null;
      }
    });
    el.addEventListener('pointermove', function (e) {
      if (!pointers[e.pointerId]) return;
      pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(pointers);
      if (ids.length === 1 && dragLast) {
        var dx = e.clientX - dragLast.x, dy = e.clientY - dragLast.y;
        dragLast = { x: e.clientX, y: e.clientY };
        cam.gTheta -= dx * 0.0065;
        cam.gPhi = Math.max(cam.minPhi, Math.min(cam.maxPhi, cam.gPhi - dy * 0.0055));
        cam.gTheta += 0; // free
        currentPreset = 'custom';
      } else if (ids.length === 2) {
        var d = Math.hypot(pointers[ids[0]].x - pointers[ids[1]].x, pointers[ids[0]].y - pointers[ids[1]].y);
        if (pinchStart > 0) cam.gRadius = Math.max(cam.minR, Math.min(cam.maxR, pinchR0 * pinchStart / Math.max(1, d)));
      }
      e.preventDefault();
    });
    function endPointer(e) {
      delete pointers[e.pointerId];
      if (Object.keys(pointers).length < 2) pinchStart = 0;
      if (Object.keys(pointers).length === 1) {
        var id = Object.keys(pointers)[0];
        dragLast = { x: pointers[id].x, y: pointers[id].y };
      } else dragLast = null;
    }
    el.addEventListener('pointerup', endPointer);
    el.addEventListener('pointercancel', endPointer);
    el.addEventListener('wheel', function (e) {
      e.preventDefault();
      cam.gRadius = Math.max(cam.minR, Math.min(cam.maxR, cam.gRadius * Math.exp(e.deltaY * 0.0011)));
    }, { passive: false });
    el.addEventListener('dblclick', function () { setPreset('all'); });

    /* ================================================================
       상태 — 꼬리 · 스킨 · 분해도 · CG (state 선언은 상단으로 이동)
       ================================================================ */
    var firstFrame = false;

    function setTail(type) {
      if (!S.tail[type]) type = 'cross';
      state.tail = type;
      buildTail(type);
      updateCG(S.tail[type].cg);
      applyExplode();
      return true;
    }
    /* 주익 길이 변경 — 호출 전에 RCPusher.setSpan(spanMm)이 SPEC을 갱신해 둔다.
       날개·스파·리브·에일러론·붐·꼬리·푸셔를 다시 만들고 조종면 각도와 분해·카메라를 유지한다. */
    function setSpan(spanMm) {
      buildWings();
      buildBoom();
      buildTail(state.tail);
      buildPusher();
      updateCG(S.tail[state.tail].cg);
      applyControls();
      applyExplode();
      if (PRESET_BASE[currentPreset]) setPreset(currentPreset);
      return debugInfo().span;
    }
    /* 뼈대·스킨 재질 전환 — spar: 'carbon'|'balsa', cover: 'carbon'|'film'
       발사목: 5×5mm 쫄대 6줄 + 트러스 리브 / 필름: 반투명 앰버 스킨으로 교체 */
    function setStructure(spar, cover) {
      var changed = false;
      if ((spar === 'balsa' || spar === 'carbon') && spar !== state.spar) { state.spar = spar; changed = true; }
      if ((cover === 'film' || cover === 'carbon') && cover !== state.cover) { state.cover = cover; changed = true; }
      if (changed) {
        buildWings();
        applyCoverMaterials();
        applyControls();
        applyExplode();
      }
      return debugInfo().structure;
    }
    function applyCoverMaterials() {
      var film = state.cover === 'film';
      if (film) {
        MAT.skin.map = null; MAT.skin.color.setHex(0xf3bd4e); MAT.skin.metalness = 0.04; MAT.skin.roughness = 0.3;
        MAT.skin.emissive.setHex(0x442b00); MAT.skin.emissiveIntensity = 0.22;
        MAT.tail.map = null; MAT.tail.color.setHex(0xf3bd4e); MAT.tail.metalness = 0.04; MAT.tail.roughness = 0.3;
        MAT.tail.emissive.setHex(0x442b00); MAT.tail.emissiveIntensity = 0.22;
      } else {
        MAT.skin.map = carbonTex; MAT.skin.color.setHex(0xffffff); MAT.skin.metalness = 0.28; MAT.skin.roughness = 0.5;
        MAT.skin.emissive.setHex(0x000000); MAT.skin.emissiveIntensity = 0;
        MAT.tail.map = carbonTex; MAT.tail.color.setHex(0xffffff); MAT.tail.metalness = 0.28; MAT.tail.roughness = 0.5;
        MAT.tail.emissive.setHex(0x000000); MAT.tail.emissiveIntensity = 0;
      }
      MAT.skin.needsUpdate = true; MAT.tail.needsUpdate = true;
      applySkinOpacity();
    }
    /* 스킨 불투명도 — 카본: 반투명 0.26 / 실물 1.0 · 필름: 반투명 0.42 / 진하게 0.86 */
    function applySkinOpacity() {
      var on = !!state.skinTranslucent, film = state.cover === 'film';
      MAT.skin.transparent = film ? true : on;
      MAT.skin.opacity = film ? (on ? 0.42 : 0.86) : (on ? 0.26 : 1);
      MAT.skin.depthWrite = film ? on : !on;
      MAT.skin.needsUpdate = true;
      // 미익 스킨: 카본은 불투명 유지, 필름은 반투명 앰버
      if (film) { MAT.tail.transparent = true; MAT.tail.opacity = on ? 0.5 : 0.86; MAT.tail.depthWrite = !on; }
      else { MAT.tail.transparent = false; MAT.tail.opacity = 1; MAT.tail.depthWrite = true; }
      MAT.tail.needsUpdate = true;
      // 가동 조종면(MAT.aileron·MAT.tailCtrl)은 항상 불투명(1.0) 선명 오렌지 유지
      MAT.aileron.transparent = false;
      MAT.aileron.opacity = 1;
      MAT.aileron.depthWrite = true;
      MAT.tailCtrl.transparent = false;
      MAT.tailCtrl.opacity = 1;
      MAT.tailCtrl.depthWrite = true;
    }
    function setSkinTranslucent(on) {
      state.skinTranslucent = !!on;
      applySkinOpacity();
    }
    function setExplode(v) {
      state.explode = Math.max(0, Math.min(1, Number(v) || 0));
      applyExplode();
    }
    function applyExplode() {
      var e = state.explode, kk = S.span / 1200;
      EXPLODE.forEach(function (it) {
        var f = it.sk ? kk : 1;
        it.obj.position.set(it.v[0] * e * f, it.v[1] * e * f, it.v[2] * e * f);
      });
    }
    function setCGVisible(on) {
      state.cgVisible = !!on;
      cgGroup.visible = state.cgVisible;
    }
    function resize() {
      var w = container.clientWidth, h = container.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    var ro = null;
    if (global.ResizeObserver) { ro = new ResizeObserver(resize); ro.observe(container); }
    global.addEventListener('resize', resize);

    /* ---------------------------------------------------- 초기화 */
    setTail('cross');
    setPreset(opts.preset || 'all', true);
    applyCoverMaterials();
    resize();

    /* ---------------------------------------------------- 렌더 루프 */
    var raf = 0, last = 0;
    function tick(now) {
      raf = requestAnimationFrame(tick);
      var dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      // 카메라 보간
      var k = 1 - Math.pow(0.001, dt);
      cam.theta += (cam.gTheta - cam.theta) * k;
      cam.phi += (cam.gPhi - cam.phi) * k;
      cam.radius += (cam.gRadius - cam.radius) * k;
      cam.target.lerp(cam.gTarget, k);
      applyCamera();
      // 프롭: 스로틀 0~100% → 0% 정지 / 100% 고속 회전 + 블러 디스크·링
      var ud = pusherGroup.userData;
      thrNow += (ctrl.thr - thrNow) * (1 - Math.pow(0.00004, dt));
      if (Math.abs(ctrl.thr - thrNow) < 0.0005) thrNow = ctrl.thr;
      propOmega = thrNow * PROP_MAX_OMEGA;
      propAngle += dt * propOmega;
      if (propAngle > Math.PI * 2000) propAngle -= Math.PI * 2000;
      if (ud.prop) ud.prop.rotation.z = propAngle;
      var blur = Math.pow(thrNow, 1.5);
      if (ud.disc) {
        ud.disc.visible = thrNow > 0.02;
        ud.disc.material.opacity = 0.55 * blur;
        ud.disc.rotation.z = propAngle * 0.4;
      }
      if (ud.ring) {
        ud.ring.visible = thrNow > 0.02;
        ud.ring.material.opacity = 0.5 * blur;
        ud.ring.scale.setScalar(1 + 0.03 * blur);
      }
      renderer.render(scene, camera);
      if (!firstFrame) {
        firstFrame = true;
        if (opts.onFirstFrame) opts.onFirstFrame();
      }
    }
    raf = requestAnimationFrame(tick);

    function dispose() {
      cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
      global.removeEventListener('resize', resize);
      renderer.dispose();
      if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
    }

    function wingBBox() {
      var b = new THREE.Box3(), r1 = function (v) { return Math.round(v * 10) / 10; };
      b.setFromObject(wingR); var R = [r1(b.min.x - wingR.position.x), r1(b.max.x - wingR.position.x)];
      b.setFromObject(wingL); var L = [r1(b.min.x - wingL.position.x), r1(b.max.x - wingL.position.x)];
      return { L: L, R: R };
    }

    function structureDebug() {
      var sticks = [];
      [wingL, wingR].forEach(function (g) {
        g.children.forEach(function (ch) { if (ch.userData && ch.userData.woodStick) sticks.push(ch.userData.woodStick); });
      });
      var ribMeshes = 0;
      [wingL, wingR].forEach(function (g) {
        g.children.forEach(function (ch) { if (ch.isMesh && ch.material === MAT.rib) ribMeshes++; });
      });
      return {
        spar: state.spar, cover: state.cover,
        woodStickCount: sticks.length, woodStickKinds: sticks.slice(),
        woodColor: '#' + MAT.wood.color.getHexString(),
        ribMeshes: ribMeshes, ribBalsa: state.spar === 'balsa',
        centerChildren: centerGroup.children.length,
        skin: { color: '#' + MAT.skin.color.getHexString(), hasMap: !!MAT.skin.map, opacity: MAT.skin.opacity, transparent: MAT.skin.transparent },
        tail: { color: '#' + MAT.tail.color.getHexString(), hasMap: !!MAT.tail.map, opacity: MAT.tail.opacity, transparent: MAT.tail.transparent },
        aileron: { color: '#' + MAT.aileron.color.getHexString(), opacity: MAT.aileron.opacity, transparent: MAT.aileron.transparent }
      };
    }

    function debugInfo() {
      var triCount = 0, meshCount = 0;
      scene.traverse(function (o) { if (o.isMesh && o.geometry && o.geometry.index) triCount += o.geometry.index.count / 3; else if (o.isMesh && o.geometry) triCount += (o.geometry.attributes.position ? o.geometry.attributes.position.count / 3 : 0); if (o.isMesh) meshCount++; });
      var pd = pusherGroup.userData;
      return {
        tail: state.tail, preset: currentPreset, explode: state.explode, skinTranslucent: state.skinTranslucent,
        span: {
          mm: S.span, halfSpan: S.halfSpan, ribCount: RCP.RIB_X.length, ribX: RCP.RIB_X.slice(),
          aileron: { x0: S.aileron.x0, x1: S.aileron.x1, span: S.aileron.span },
          boomLen: S.boom.len, boomEnd: S.boom.z1, tailScale: S.tailScale, clampZ: clampZ(),
          motor: S.motor.model, motorY: S.motor.y, propD: S.motor.propD, propR: S.motor.propD / 2,
          wingBBox: wingBBox()
        },
        cgVisible: state.cgVisible, cgZ: cgGroup.position.z, meshCount: meshCount, triCount: Math.round(triCount),
        structure: structureDebug(),
        renderTriangles: renderer.info.render.triangles, renderCalls: renderer.info.render.calls,
        tailChildren: tailGroup.children.length, canvas: [renderer.domElement.width, renderer.domElement.height],
        noseCap: noseCapDebug(),
        camera: { theta: cam.theta, phi: cam.phi, radius: cam.radius, target: cam.target.toArray().map(function (v) { return Math.round(v); }) },
        controls: { thr: ctrl.thr, ail: ctrl.ail, ele: ctrl.ele, rud: ctrl.rud },
        surfaces: surfaceSnapshot(),
        limits: LIMIT,
        controlMats: {
          aileronColor: '#' + MAT.aileron.color.getHexString(), aileronOpacity: MAT.aileron.opacity, aileronTransparent: MAT.aileron.transparent,
          tailCtrlColor: '#' + MAT.tailCtrl.color.getHexString(), tailCtrlOpacity: MAT.tailCtrl.opacity,
          skinOpacity: MAT.skin.opacity, skinTranslucent: MAT.skin.transparent
        },
        prop: {
          angle: propAngle, omega: propOmega, thrNow: thrNow,
          rotationZ: pd.prop ? pd.prop.rotation.z : null,
          discVisible: !!(pd.disc && pd.disc.visible), discOpacity: pd.disc ? pd.disc.material.opacity : null,
          ringVisible: !!(pd.ring && pd.ring.visible), ringOpacity: pd.ring ? pd.ring.material.opacity : null
        }
      };
    }

    function noseCapDebug() {
      scene.updateMatrixWorld(true);
      var nb = new THREE.Box3().setFromObject(noseCapGroup), pb = new THREE.Box3().setFromObject(podGroup);
      var p = noseCapGroup.position;
      return {
        position: [Math.round(p.x * 10) / 10, Math.round(p.y * 10) / 10, Math.round(p.z * 10) / 10],
        children: noseCapGroup.children.length,
        minZ: Math.round(nb.min.z * 10) / 10, maxZ: Math.round(nb.max.z * 10) / 10,
        podMinZ: Math.round(pb.min.z * 10) / 10, podMaxZ: Math.round(pb.max.z * 10) / 10,
        gapToPod: Math.round((pb.min.z - nb.max.z) * 10) / 10
      };
    }

    return {
      setTail: setTail, getTail: function () { return state.tail; },
      setSpan: setSpan,
      setStructure: setStructure, getStructure: function () { return { spar: state.spar, cover: state.cover }; },
      setControls: setControls, getControls: getControls, resetControls: resetControls,
      setSkinTranslucent: setSkinTranslucent, setExplode: setExplode, setCGVisible: setCGVisible,
      setPreset: setPreset, resize: resize, dispose: dispose,
      getState: function () { return JSON.parse(JSON.stringify({ tail: state.tail, skinTranslucent: state.skinTranslucent, explode: state.explode, cgVisible: state.cgVisible, preset: currentPreset, spar: state.spar, cover: state.cover })); },
      debugInfo: debugInfo,
      renderer: renderer, scene: scene, camera: camera, groups: { wingL: wingL, wingR: wingR, tail: tailGroup, pod: podGroup, noseCap: noseCapGroup, hatch: hatchGroup, pusher: pusherGroup, cg: cgGroup }
    };
  }

  global.RCPusher3D = { create: create };
})(typeof window !== 'undefined' ? window : this);
