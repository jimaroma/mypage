/* ════════════════════════════════════════════════════════════
   브레인 트레이닝 · core (모드·저장·화면·레이더·홈)
   BM센터(브레인앤마인드센터) 프로그램 틀 참고
   ════════════════════════════════════════════════════════════ */
(function(){
'use strict';

var LS_KEY = 'jimaroma.brainTraining.v1';
var AXES = [
  {k:'space',  name:'공간지각', color:'#22d3ee'},
  {k:'inhibit',name:'억제조절', color:'#fbbf24'},
  {k:'memory', name:'작업기억', color:'#a78bfa'},
  {k:'sync',   name:'반응협응', color:'#34d399'},
  {k:'calm',   name:'정서안정', color:'#fb7185'}
];
var MODULES = {
  1:{icon:'🧊', name:'3D 공간 회전', axis:'space'},
  2:{icon:'🎯', name:'전두엽 브레이크', axis:'inhibit'},
  3:{icon:'🔮', name:'3D 기억력 큐브', axis:'memory'},
  4:{icon:'⚡', name:'3D 터널 협응', axis:'sync'},
  5:{icon:'🌿', name:'알파파 호흡', axis:'calm'}
};
var MODES = {
  kid:{
    name:'아동·청소년', chip:'🧒 아동·청소년',
    heroTitle:'3분이면 뇌가 깨어나요',
    heroDesc:'뇌발달·자기조절·집중력. 3개 모듈을 차례로 안내합니다.',
    routine:[1,3,5],
    m1:{cubes:4, opts:4, time:70},
    m2:{dur:40, speed:82},
    m3:{span:3, show:820, gap:230, levels:5},
    m4:{dur:45, speed:0.30, tol:0.085, spawn:1.55},
    m5:{dur:56}
  },
  adult:{
    name:'성인·집중', chip:'🧑 성인·집중',
    heroTitle:'브레인 포그, 3분에 날려요',
    heroDesc:'스트레스 관리·실행기능. 간섭이 많고 속도가 빠른 성인용 코스입니다.',
    routine:[2,1,5],
    m1:{cubes:6, opts:4, time:35},
    m2:{dur:50, speed:132},
    m3:{span:4, show:600, gap:170, levels:6},
    m4:{dur:50, speed:0.46, tol:0.062, spawn:1.15},
    m5:{dur:56}
  },
  senior:{
    name:'시니어·치매예방', chip:'👵 시니어·치매예방',
    heroTitle:'오늘 3분, 기억을 지켜요',
    heroDesc:'인지력·기억력·공간지각 유지. 큰 글씨와 넉넉한 시간으로 진행합니다.',
    routine:[3,1,2],
    m1:{cubes:4, opts:3, time:120},
    m2:{dur:60, speed:62},
    m3:{span:3, show:1150, gap:340, levels:4},
    m4:{dur:60, speed:0.24, tol:0.115, spawn:2.0},
    m5:{dur:70}
  }
};

/* ── 저장 ── */
function freshState(){
  return {
    mode:'kid',
    axes:{space:0,inhibit:0,memory:0,sync:0,calm:0},
    sessions:[],
    streak:{days:0,last:''},
    best:{},
    total:0
  };
}
var state = freshState();
function load(){
  try{
    var raw = localStorage.getItem(LS_KEY);
    if(raw){
      var o = JSON.parse(raw);
      if(o && typeof o === 'object'){
        state = Object.assign(freshState(), o);
        state.axes = Object.assign({space:0,inhibit:0,memory:0,sync:0,calm:0}, o.axes||{});
        state.sessions = Array.isArray(o.sessions)? o.sessions.slice(-80) : [];
        state.best = o.best||{};
        state.streak = o.streak||{days:0,last:''};
      }
    }
  }catch(e){}
  if(!MODES[state.mode]) state.mode='kid';
}
function save(){ try{ localStorage.setItem(LS_KEY, JSON.stringify(state)); }catch(e){} }
function todayStr(d){
  d = d || new Date();
  var m = d.getMonth()+1, day = d.getDate();
  return d.getFullYear()+'-'+(m<10?'0':'')+m+'-'+(day<10?'0':'')+day;
}
function dateAdd(str, n){
  var p = str.split('-');
  var d = new Date(+p[0], +p[1]-1, +p[2]);
  d.setDate(d.getDate()+n);
  return todayStr(d);
}

/* ── 모드 ── */
var currentMode = 'kid';
function applyMode(m){
  currentMode = m;
  state.mode = m;
  document.body.dataset.mode = m;
  document.querySelectorAll('.mode').forEach(function(b){
    b.classList.toggle('on', b.dataset.mode===m);
  });
  var cfg = MODES[m];
  routine = null;
  document.getElementById('radar-chip').textContent = cfg.chip;
  document.getElementById('hero-title').textContent = cfg.heroTitle;
  document.getElementById('hero-desc').textContent = cfg.heroDesc;
  document.getElementById('hero-badge').textContent = '오늘의 3분 뇌운동 코스 · '+cfg.name;
  save();
  renderHome();
  if(window.BT && window.BT.resetForMode) window.BT.resetForMode();
}

/* ── 공용 캔버스 ── */
function fitCanvas(cv, cssH){
  var dpr = Math.min(window.devicePixelRatio||1, 2.5);
  var w = cv.clientWidth || cv.parentNode.clientWidth || 320;
  if(cssH) cv.style.height = cssH+'px';
  var h = cssH || cv.clientHeight || 240;
  cv.width = Math.round(w*dpr);
  cv.height = Math.round(h*dpr);
  var ctx = cv.getContext('2d');
  ctx.setTransform(dpr,0,0,dpr,0,0);
  return {ctx:ctx, w:w, h:h};
}
function roundRect(ctx,x,y,w,h,r){
  r = Math.min(r, w/2, h/2);
  ctx.beginPath();
  ctx.moveTo(x+r,y);
  ctx.arcTo(x+w,y,x+w,y+h,r);
  ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r);
  ctx.arcTo(x,y,x+w,y,r);
  ctx.closePath();
}
function hexA(hex, a){
  var h = hex.replace('#','');
  if(h.length===3) h = h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
  var n = parseInt(h,16);
  return 'rgba('+((n>>16)&255)+','+((n>>8)&255)+','+(n&255)+','+a+')';
}

/* ── 화면 이동 ── */
var activeId = 'home';
function go(id){
  if(activeId !== id && activeId !== 'home' && window.BT && window.BT.stop) window.BT.stop(+activeId);
  // 다른 화면으로 떠날 때는 결과 창을 닫는다(돌아왔을 때 옛 결과가 덮지 않도록)
  document.querySelectorAll('.ov.on').forEach(function(o){ o.classList.remove('on'); });
  activeId = id;
  document.querySelectorAll('.screen').forEach(function(s){
    s.classList.toggle('on', s.id === 'screen-'+id);
  });
  document.querySelectorAll('.tab').forEach(function(t){
    t.classList.toggle('on', t.dataset.tab === String(id));
  });
  window.scrollTo({top:0, behavior:'auto'});
  if(id === 'home'){ renderHome(); }
  if(window.BT && window.BT.onShow) window.BT.onShow(id);
}

/* ── 레이더 ── */
function drawRadar(){
  var cv = document.getElementById('radar');
  var cssH = 312;
  var S = fitCanvas(cv, cssH), ctx = S.ctx, w = S.w, h = S.h;
  ctx.clearRect(0,0,w,h);
  var cx = w/2, cy = h/2+6, R = Math.min(w/2-46, h/2-46);
  var nAxis = AXES.length;
  var vals = AXES.map(function(a){ return Math.max(0, Math.min(100, state.axes[a.k]||0)); });

  // 배경 링
  for(var ring=1; ring<=4; ring++){
    var rr = R*ring/4;
    ctx.beginPath();
    for(var i=0;i<nAxis;i++){
      var ang = -Math.PI/2 + i*2*Math.PI/nAxis;
      var x = cx+Math.cos(ang)*rr, y = cy+Math.sin(ang)*rr;
      if(i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
    }
    ctx.closePath();
    ctx.strokeStyle = ring===4? '#2b4b73' : '#182c47';
    ctx.lineWidth = ring===4? 1.6 : 1;
    ctx.stroke();
  }
  // 축선
  for(var i2=0;i2<nAxis;i2++){
    var ang2 = -Math.PI/2 + i2*2*Math.PI/nAxis;
    ctx.beginPath();
    ctx.moveTo(cx,cy);
    ctx.lineTo(cx+Math.cos(ang2)*R, cy+Math.sin(ang2)*R);
    ctx.strokeStyle = '#1b3352';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  // 값 폴리곤
  ctx.beginPath();
  for(var i3=0;i3<nAxis;i3++){
    var ang3 = -Math.PI/2 + i3*2*Math.PI/nAxis;
    var rv = R * (vals[i3]/100);
    if(rv < 4) rv = 4;
    var x3 = cx+Math.cos(ang3)*rv, y3 = cy+Math.sin(ang3)*rv;
    if(i3===0) ctx.moveTo(x3,y3); else ctx.lineTo(x3,y3);
  }
  ctx.closePath();
  var g = ctx.createRadialGradient(cx,cy,6,cx,cy,R);
  g.addColorStop(0,'rgba(34,211,238,.42)');
  g.addColorStop(.6,'rgba(167,139,250,.28)');
  g.addColorStop(1,'rgba(52,211,153,.20)');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = '#67e8f9';
  ctx.lineWidth = 2;
  ctx.stroke();
  // 값 점 + 이름
  for(var i4=0;i4<nAxis;i4++){
    var ang4 = -Math.PI/2 + i4*2*Math.PI/nAxis;
    var rv4 = R * (Math.max(vals[i4],4)/100);
    var px = cx+Math.cos(ang4)*rv4, py = cy+Math.sin(ang4)*rv4;
    ctx.beginPath();
    ctx.arc(px,py,4.4,0,Math.PI*2);
    ctx.fillStyle = AXES[i4].color;
    ctx.fill();
    ctx.strokeStyle = '#04121d'; ctx.lineWidth = 1.4; ctx.stroke();
    // 라벨 (이름 + 점수, 축 방향으로 바깥에)
    var dx4 = Math.cos(ang4), dy4 = Math.sin(ang4);
    var align = Math.abs(dx4)<0.3? 'center' : (dx4>0? 'left':'right');
    var vbase = Math.abs(dy4)<0.3? 'middle' : (dy4>0? 'top':'bottom');
    ctx.textAlign = align;
    ctx.textBaseline = vbase;
    ctx.font = '900 11px "Noto Sans KR", sans-serif';
    ctx.fillStyle = AXES[i4].color;
    ctx.fillText(AXES[i4].name, cx+dx4*(R+34), cy+dy4*(R+34));
    ctx.font = '800 10px "Noto Sans KR", sans-serif';
    ctx.fillStyle = '#8fa9c7';
    ctx.fillText((state.axes[AXES[i4].k]||0)+'점', cx+dx4*(R+20), cy+dy4*(R+20));
  }
}

/* ── 7일 활동 ── */
function drawWeek(){
  var cv = document.getElementById('week');
  var S = fitCanvas(cv, 104), ctx = S.ctx, w = S.w, h = S.h;
  ctx.clearRect(0,0,w,h);
  var days = [];
  var t = todayStr();
  for(var i=5;i>=0;i--) days.push(dateAdd(t,-i));
  days.push(t);
  var counts = days.map(function(d){
    return state.sessions.filter(function(s){ return todayStr(new Date(s.t))===d; }).length;
  });
  var max = Math.max(1, Math.max.apply(null, counts));
  var padL = 4, gap = 6;
  var bw = (w-padL*2-gap*6)/7;
  var baseY = h-18;
  var names = ['일','월','화','수','목','금','토'];
  for(var j=0;j<7;j++){
    var x = padL + j*(bw+gap);
    var bh = counts[j]>0 ? Math.max(8,(baseY-8)*(counts[j]/max)) : 3;
    var d2 = new Date(days[j].replace(/-/g,'/'));
    var isToday = days[j]===t;
    roundRect(ctx, x, baseY-bh, bw, bh, 4);
    var grd = ctx.createLinearGradient(0, baseY-bh, 0, baseY);
    if(isToday){ grd.addColorStop(0,'#67e8f9'); grd.addColorStop(1,'#0891b2'); }
    else { grd.addColorStop(0,'#3b82f6'); grd.addColorStop(1,'#1e3a8a'); }
    ctx.fillStyle = counts[j]>0 ? grd : '#16263d';
    ctx.fill();
    ctx.font = '800 9.5px "Noto Sans KR", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = isToday? '#7dd3fc' : '#6f88a8';
    ctx.fillText(names[d2.getDay()], x+bw/2, baseY+12);
    if(counts[j]>0){
      ctx.fillStyle = '#bcd8f5';
      ctx.font = '900 9px "Noto Sans KR", sans-serif';
      ctx.fillText(String(counts[j]), x+bw/2, baseY-bh-4);
    }
  }
  document.getElementById('week-chip').textContent = counts.reduce(function(a,b){return a+b;},0)+'회';
}

/* ── 홈 렌더 ── */
function renderHome(){
  drawRadar();
  drawWeek();
  // 축 범례
  var lg = document.getElementById('axis-legend');
  lg.innerHTML = AXES.map(function(a){
    var v = state.axes[a.k]||0;
    return '<div class="axis-item"><span class="axis-dot" style="background:'+a.color+'"></span>'+a.name+'<b>'+v+'</b></div>';
  }).join('');
  // 통계
  document.getElementById('stat-streak').textContent = state.streak.days||0;
  var t = todayStr();
  document.getElementById('stat-today').textContent = state.sessions.filter(function(s){return todayStr(new Date(s.t))===t;}).length;
  var bestAll = Math.max(0, Object.keys(state.best).reduce(function(m,k){ return Math.max(m, state.best[k]||0); }, 0));
  document.getElementById('stat-best').textContent = bestAll;
  // 모듈별 최근 점수
  var ml = document.getElementById('mod-list');
  ml.innerHTML = Object.keys(MODULES).map(function(id){
    var m = MODULES[id];
    var last = null;
    for(var i=state.sessions.length-1;i>=0;i--){ if(state.sessions[i].m===+id){ last = state.sessions[i]; break; } }
    var v = last? last.s : 0;
    var col = AXES.find(function(a){return a.k===m.axis;}).color;
    return '<div class="mod-line"><span class="nm">'+m.icon+' '+m.name+'</span>'+
      '<span class="bar"><i style="width:'+v+'%;background:linear-gradient(90deg,'+col+','+hexA(col,.45)+')"></i></span>'+
      '<span class="vl">'+(last? v : '-')+'</span></div>';
  }).join('');
  // 오늘의 팁
  var tip = TIPS[Math.floor(Date.now()/86400000) % TIPS.length];
  document.getElementById('tip-title').textContent = '오늘의 뇌 이야기 · '+tip.t;
  document.getElementById('tip-body').textContent = tip.b;
}

/* ── 세션 기록 ── */
function recordSession(id, score){
  score = Math.max(0, Math.min(100, Math.round(score)));
  var ax = MODULES[id].axis;
  var prev = state.axes[ax]||0;
  state.axes[ax] = prev===0 ? score : Math.round(Math.max(prev*0.86, prev*0.62 + score*0.38));
  state.sessions.push({t:Date.now(), m:+id, s:score, mode:currentMode});
  if(state.sessions.length>80) state.sessions = state.sessions.slice(-80);
  var t = todayStr();
  if(state.streak.last !== t){
    state.streak.days = (state.streak.last === dateAdd(t,-1)) ? (state.streak.days||0)+1 : 1;
    state.streak.last = t;
  }
  state.best[id] = Math.max(state.best[id]||0, score);
  state.total = (state.total||0)+1;
  save();
  renderHome();
}

/* ── 결과 오버레이 ── */
function showResult(id, opt){
  var ov = document.getElementById('m'+id+'-ov');
  var card = document.getElementById('m'+id+'-ov-card');
  var html = '<div class="em">'+opt.emoji+'</div><h3>'+opt.title+'</h3>';
  if(typeof opt.score === 'number') html += '<div class="sc">'+Math.round(opt.score)+'<small>점</small></div>';
  if(opt.lines && opt.lines.length) html += '<p style="margin-top:6px;">'+opt.lines.join('<br>')+'</p>';
  html += '<div class="row2" style="margin-top:10px;">';
  (opt.buttons||[]).forEach(function(b,i){
    html += '<button class="'+b.cls+'" data-bi="'+i+'">'+b.label+'</button>';
  });
  html += '</div>';
  card.innerHTML = html;
  (opt.buttons||[]).forEach(function(b,i){
    var el = card.querySelector('[data-bi="'+i+'"]');
    if(el) el.addEventListener('click', function(){ ov.classList.remove('on'); b.fn(); });
  });
  ov.classList.add('on');
}
function hideResult(id){
  var ov = document.getElementById('m'+id+'-ov');
  if(ov) ov.classList.remove('on');
}

/* ── 3분 코스 ── */
var routine = null;
function startRoutine(){
  var q = MODES[currentMode].routine.slice();
  routine = {queue:q, i:0};
  openRoutineStep();
}
function openRoutineStep(){
  var id = routine.queue[routine.i];
  go(String(id));
  setTimeout(function(){ if(window.BT) window.BT.start(id); }, 120);
}
function routineNextButtons(id){
  var last = routine.i >= routine.queue.length-1;
  var btns = [];
  if(!last){
    var nid = routine.queue[routine.i+1];
    btns.push({label:'다음 · '+MODULES[nid].icon+' '+MODULES[nid].name, cls:'btn go', fn:function(){
      routine.i++;
      hideResult(id);
      openRoutineStep();
    }});
  } else {
    btns.push({label:'✅ 3분 코스 완료!', cls:'btn go', fn:function(){
      routine = null;
      hideResult(id);
      go('home');
    }});
  }
  btns.push({label:'그만하기', cls:'btn', fn:function(){ routine = null; hideResult(id); go('home'); }});
  return btns;
}
function endModule(id, score, opt){
  recordSession(id, score);
  opt = opt||{};
  var btns;
  if(routine && routine.queue[routine.i]===+id){
    btns = routineNextButtons(id);
    if(routine.i < routine.queue.length-1){
      opt.title = (opt.title||'완료!')+' <span style="font-size:11px;color:#7dd3fc;">('+(routine.i+1)+'/'+routine.queue.length+')</span>';
    }
  } else {
    btns = [
      {label:'🔄 다시 하기', cls:'btn', fn:function(){ hideResult(id); if(window.BT) window.BT.start(id); }},
      {label:'🏠 홈으로', cls:'btn go', fn:function(){ hideResult(id); go('home'); }}
    ];
  }
  opt.buttons = btns;
  showResult(id, opt);
}

/* ── 팁 (BM센터 뇌과학 개념) ── */
var TIPS = [
  {t:'편도체 경보와 전전두엽 브레이크', b:'위험하거나 놀란 순간 편도체가 먼저 경보를 울립니다. 그 신호를 "잠깐, 지금 반응할 때인가?" 하고 멈춰 세우는 곳이 전전두엽입니다. 숨을 한 번 길게 내쉬면 그 브레이크가 조금 더 잘 걸립니다.'},
  {t:'감각 게이팅(문지기)', b:'뇌는 들어오는 모든 소리와 빛을 다 처리하지 않습니다. 시상이 필요한 것만 통과시키는 문지기 역할을 하죠. 꼭 필요한 신호에만 반응하는 연습이 집중력을 만듭니다.'},
  {t:'작업기억은 7±2', b:'머릿속에 잠깐 붙잡아 두는 정보는 보통 5~7개입니다. 공간과 순서를 함께 기억하면 더 오래 남습니다. 그래서 3D 큐브 훈련은 "무엇"과 "어디"를 같이 씁니다.'},
  {t:'알파파와 이완', b:'편안히 쉬는 뇌에서는 8~12Hz 알파파가 늘어납니다. 숨을 내쉴 때 부교감신경이 켜지며 몸이 가라앉습니다. 4초 들이쉬고 6초 내쉬는 리듬이 특히 편안합니다.'},
  {t:'공간지각은 두정엽', b:'머릿속에서 도형을 돌려 보는 능력은 두정엽이 맡습니다. 종이 지도 대신 머릿속 지도를 쓰면 길을 잃지 않습니다.'},
  {t:'뇌는 예측 기계', b:'뇌는 늘 다음 장면을 미리 그려 봅니다. 예측과 실제가 어긋날 때 주의가 확 켜지죠. 규칙이 바뀌는 게임이 뇌를 깨우는 이유입니다.'},
  {t:'느린 학습자도 각성은 된다', b:'배움이 느린 아이도 뇌가 깨어 있는 시간대가 있습니다. 짧게 자주, 성공 경험을 쌓는 방식이 뇌의 보상 회로를 켭니다.'},
  {t:'수면이 기억을 저장한다', b:'낮에 익힌 것은 잠자는 동안 해마에서 피질로 옮겨집니다. 오늘 배운 것을 내일 다시 꺼내 보면 기억이 더 단단해집니다.'}
];

/* ── 이벤트 연결 ── */
function bind(){
  document.querySelectorAll('.mode').forEach(function(b){
    b.addEventListener('click', function(){ applyMode(b.dataset.mode); });
  });
  document.querySelectorAll('.tab').forEach(function(t){
    t.addEventListener('click', function(){ go(t.dataset.tab); });
  });
  document.getElementById('btn-routine').addEventListener('click', startRoutine);
  var sheet = document.getElementById('info-sheet');
  document.getElementById('btn-info').addEventListener('click', function(){ sheet.classList.add('on'); });
  document.getElementById('info-close').addEventListener('click', function(){ sheet.classList.remove('on'); });
  sheet.addEventListener('click', function(e){ if(e.target === sheet) sheet.classList.remove('on'); });
  var rt = null;
  window.addEventListener('resize', function(){
    clearTimeout(rt);
    rt = setTimeout(function(){ if(activeId==='home'){ drawRadar(); drawWeek(); } }, 160);
  });
  // 모듈별 버튼
  document.getElementById('m1-start').addEventListener('click', function(){ hideResult(1); window.BT.start(1); });
  document.getElementById('m1-restart').addEventListener('click', function(){ hideResult(1); window.BT.start(1); });
  document.getElementById('m2-start').addEventListener('click', function(){ hideResult(2); window.BT.start(2); });
  document.getElementById('m2-restart').addEventListener('click', function(){ hideResult(2); window.BT.start(2); });
  document.getElementById('m3-start').addEventListener('click', function(){ hideResult(3); window.BT.start(3); });
  document.getElementById('m3-restart').addEventListener('click', function(){ hideResult(3); window.BT.start(3); });
  document.getElementById('m4-start').addEventListener('click', function(){ hideResult(4); window.BT.start(4); });
  document.getElementById('m4-restart').addEventListener('click', function(){ hideResult(4); window.BT.start(4); });
  document.getElementById('m5-start').addEventListener('click', function(){ hideResult(5); window.BT.start(5); });
  document.getElementById('m5-stop').addEventListener('click', function(){ window.BT.stop(5); });
}

/* ── 공개 API ── */
window.BT = window.BT || {};
window.BT.state = state;
window.BT.getState = function(){ return state; };
window.BT.save = save;
window.BT.fitCanvas = fitCanvas;
window.BT.roundRect = roundRect;
window.BT.hexA = hexA;
window.BT.go = go;
window.BT.MODES = MODES;
window.BT.MODULES = MODULES;
window.BT.AXES = AXES;
window.BT.mode = function(){ return currentMode; };
window.BT.cfg = function(){ return MODES[currentMode]; };
window.BT.endModule = endModule;
window.BT.showResult = showResult;
window.BT.hideResult = hideResult;
window.BT.renderHome = renderHome;
window.BT.todayStr = todayStr;
window.BT.mods = {};
window.BT.start = function(id){ var m = window.BT.mods[id]; if(m && m.start) m.start(); };
window.BT.stop = function(id){ var m = window.BT.mods[id]; if(m && m.stop) m.stop(); };
window.BT.resetForMode = function(){
  Object.keys(window.BT.mods).forEach(function(k){ var m = window.BT.mods[k]; if(m && m.reset) m.reset(); });
};
window.BT.onShow = function(id){
  var m = window.BT.mods[id];
  if(m && m.layout) setTimeout(function(){ if(m.layout) m.layout(); }, 30);
};
window.BT._boot = function(){
  load();
  bind();
  applyMode(state.mode || 'kid');
};

/* 캔버스 크기 재계산용 공용 */
window.BT.fit = fitCanvas;

})();
