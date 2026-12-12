/* ════════════════════════════════════════════════════════════
   모듈 5 · 뉴로 알파파 호흡 & 이완
   4-4-6 호흡 · 뉴런 구체 · 10Hz 알파파 소리(선택)
   ════════════════════════════════════════════════════════════ */
(function(){
'use strict';
var B = window.BT;
var cv, ctx, W=0, H=0, raf=0, last=0;
var PHASES = [
  {n:'들이쉬기', d:4, c:'#22d3ee', hint:'코로 천천히'},
  {n:'멈추기',  d:4, c:'#a78bfa', hint:'그대로 잠깐'},
  {n:'내쉬기',  d:6, c:'#34d399', hint:'입으로 길게'}
];
var CYCLE = 14;
var ringPts = [];
var st = {
  running:false, t:0, dur:0, yaw:0, soundOn:false,
  cycles:0, lastPhase:-1, breath:0.86, focus:0
};

function cfg(){ return B.cfg().m5; }

function buildSphere(){
  ringPts = [];
  var lats = [-66,-44,-22,0,22,44,66];
  lats.forEach(function(lat, li){
    var rad = Math.cos(lat*Math.PI/180);
    var y = Math.sin(lat*Math.PI/180);
    var count = Math.max(10, Math.round(46*rad));
    var row = [];
    for(var i=0;i<count;i++){
      var a = i*2*Math.PI/count;
      row.push({x:Math.cos(a)*rad, y:y, z:Math.sin(a)*rad, li:li});
    }
    ringPts.push(row);
  });
}
buildSphere();

function layout(){
  cv = document.getElementById('m5-canvas');
  var h = Math.round(Math.max(300, Math.min(380, (cv.clientWidth||330)*1.0)));
  var f = B.fitCanvas(cv, h);
  ctx = f.ctx; W = f.w; H = f.h;
  draw();
  if(!raf){ last = 0; raf = requestAnimationFrame(loop); }
}

function phaseInfo(t){
  var c = t % CYCLE;
  var acc = 0;
  for(var i=0;i<PHASES.length;i++){
    if(c < acc + PHASES[i].d) return {i:i, p:(c-acc)/PHASES[i].d, left:Math.ceil(acc+PHASES[i].d-c)};
    acc += PHASES[i].d;
  }
  return {i:2, p:1, left:0};
}
function breathValue(info){
  var e = info.p<0.5? 2*info.p*info.p : -1+(4-2*info.p)*info.p;
  if(info.i===0) return 0.78 + 0.40*e;
  if(info.i===1) return 1.18;
  return 1.18 - 0.40*e;
}

function draw(){
  if(!ctx) return;
  ctx.clearRect(0,0,W,H);
  var CX = W/2, CY = H*0.46;
  var R = Math.min(W,H)*0.30;
  var info = phaseInfo(st.t);
  var ph = PHASES[info.i];
  var br = st.running? breathValue(info) : 0.92;
  st.breath = br;

  // 배경
  var bg = ctx.createRadialGradient(CX,CY,10,CX,CY,Math.max(W,H)*0.7);
  bg.addColorStop(0,'rgba(24,46,86,.55)');
  bg.addColorStop(1,'rgba(4,8,14,0)');
  ctx.fillStyle = bg; ctx.fillRect(0,0,W,H);

  // 알파파 잔물결
  var alpha = Math.sin(performance.now()/1000*Math.PI*2*10)*0.5+0.5;
  for(var w=0;w<3;w++){
    var rr = R*(1.22 + w*0.16 + alpha*0.012*(w+1));
    ctx.beginPath();
    ctx.arc(CX,CY, rr, 0, Math.PI*2);
    ctx.strokeStyle = B.hexA(ph.c, 0.10 - w*0.025 + alpha*0.04);
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  // 오라
  var aura = ctx.createRadialGradient(CX,CY,R*0.2,CX,CY,R*1.45*br);
  aura.addColorStop(0, B.hexA(ph.c, 0.20));
  aura.addColorStop(0.7, B.hexA(ph.c, 0.06));
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.beginPath(); ctx.arc(CX,CY,R*1.45*br,0,Math.PI*2); ctx.fill();

  // 뉴런 구체 (위도 링)
  var yaw = st.yaw, pitch = 0.30;
  function project(p){
    var cy2 = Math.cos(yaw), sy2 = Math.sin(yaw);
    var X = p.x*cy2 - p.z*sy2;
    var Z = p.x*sy2 + p.z*cy2;
    var cp = Math.cos(pitch), sp = Math.sin(pitch);
    var Y = p.y*cp - Z*sp;
    var Z2 = p.y*sp + Z*cp;
    var d = 6;
    var k = d/(d - Z2*0.9);
    return {x:CX + X*R*br*k, y:CY - Y*R*br*k, z:Z2, k:k};
  }
  var all = [];
  ringPts.forEach(function(row){
    var poly = row.map(project);
    all.push({poly:poly, z:poly.reduce(function(a,p){return a+p.z;},0)/poly.length});
  });
  all.sort(function(a,b){ return a.z-b.z; });
  all.forEach(function(line){
    for(var i=0;i<line.poly.length;i++){
      var p1 = line.poly[i], p2 = line.poly[(i+1)%line.poly.length];
      var depth = (p1.z+p2.z)/2;
      var a = 0.10 + 0.42*Math.max(0,(depth+1)/2);
      ctx.beginPath();
      ctx.moveTo(p1.x,p1.y); ctx.lineTo(p2.x,p2.y);
      ctx.strokeStyle = B.hexA(ph.c, a*0.75);
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }
    line.poly.forEach(function(p){
      var a = 0.12 + 0.75*Math.max(0,(p.z+1)/2);
      var sz = 1.2 + 1.5*Math.max(0,(p.z+1)/2);
      ctx.beginPath();
      ctx.arc(p.x,p.y,sz,0,Math.PI*2);
      ctx.fillStyle = B.hexA(ph.c, a);
      ctx.fill();
    });
  });

  // 호흡 진행 링
  var arcR = R*1.62*br;
  ctx.beginPath();
  ctx.arc(CX,CY,arcR,-Math.PI/2, Math.PI*2 - Math.PI/2);
  ctx.strokeStyle = 'rgba(40,70,110,.55)';
  ctx.lineWidth = 5;
  ctx.stroke();
  if(st.running){
    var acc = 0;
    for(var q=0;q<PHASES.length;q++){
      if(q < info.i) acc += PHASES[q].d;
    }
    var start = acc/CYCLE, len = ph.d/CYCLE;
    var a0 = -Math.PI/2 + start*Math.PI*2;
    var a1 = -Math.PI/2 + (acc+ph.d*info.p)/CYCLE*Math.PI*2;
    ctx.beginPath();
    ctx.arc(CX,CY,arcR, a0, a1);
    ctx.strokeStyle = ph.c;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.lineCap = 'butt';
    // 전체 진행률 점
    var prog = Math.min(1, st.t/Math.max(1,st.dur));
    var pa = -Math.PI/2 + prog*Math.PI*2;
    ctx.beginPath();
    ctx.arc(CX + Math.cos(pa)*arcR, CY + Math.sin(pa)*arcR, 4, 0, Math.PI*2);
    ctx.fillStyle = '#e6f6ff';
    ctx.fill();
  }

  // 중앙 글자
  ctx.textAlign = 'center';
  if(st.running){
    ctx.font = '900 '+Math.round(Math.min(W,H)*0.085)+'px "Noto Sans KR", sans-serif';
    ctx.fillStyle = ph.c;
    ctx.fillText(ph.n, CX, CY + Math.min(W,H)*0.03);
    ctx.font = '900 13px "Noto Sans KR", sans-serif';
    ctx.fillStyle = 'rgba(226,242,255,.9)';
    ctx.fillText(info.left+'초', CX, CY + Math.min(W,H)*0.11);
    ctx.font = '800 11px "Noto Sans KR", sans-serif';
    ctx.fillStyle = 'rgba(160,190,220,.85)';
    ctx.fillText(ph.hint, CX, CY - Math.min(W,H)*0.08);
  } else {
    ctx.font = '900 15px "Noto Sans KR", sans-serif';
    ctx.fillStyle = '#9fd8f5';
    ctx.fillText('▶ 시작을 누르면 호흡을 안내합니다', CX, CY);
    ctx.font = '800 11px "Noto Sans KR", sans-serif';
    ctx.fillStyle = '#7f9cb9';
    ctx.fillText('4초 들이쉬기 · 4초 멈추기 · 6초 내쉬기', CX, CY+22);
  }

  // 바닥 정보
  ctx.font = '800 10.5px "Noto Sans KR", sans-serif';
  ctx.fillStyle = st.soundOn? '#7dd3fc' : '#5f7691';
  ctx.fillText(st.soundOn? '🔊 10Hz 알파파 소리 켜짐 (이어폰 권장)' : '🔇 알파파 소리 꺼짐', W/2, H-12);
}

function loop(now){
  if(!last) last = now;
  var dt = Math.min(0.06, (now-last)/1000);
  last = now;
  st.yaw += dt*0.22;
  if(st.running){
    var prevCycle = Math.floor(st.t/CYCLE);
    st.t += dt;
    var cur = Math.floor(st.t/CYCLE);
    if(cur > prevCycle){ st.cycles = cur; paintHud(); }
    var info = phaseInfo(st.t);
    if(info.i !== st.lastPhase){
      if(st.lastPhase !== -1) chime(PHASES[info.i].i===2? 396 : 528);
      st.lastPhase = info.i;
    }
    if(st.t >= st.dur){ finish(); return; }
    paintHud();
  }
  draw();
  raf = requestAnimationFrame(loop);
}

function paintHud(){
  document.getElementById('m5-cycles').textContent = st.cycles;
  document.getElementById('m5-time').textContent = st.running? Math.ceil(st.dur-st.t)+'초' : '--';
  var pct = st.running? Math.min(100, Math.round(st.t/Math.max(1,st.dur)*100)) : 0;
  document.getElementById('m5-focus').textContent = st.running? pct+'%' : '--';
}

/* ── 소리 (Web Audio · 기본 꺼짐) ── */
var ac = null, master = null, oscL = null, oscR = null;
function ensureAudio(){
  if(ac) return true;
  var AC = window.AudioContext || window.webkitAudioContext;
  if(!AC) return false;
  try{
    ac = new AC();
    master = ac.createGain();
    master.gain.value = 0;
    master.connect(ac.destination);
    oscL = ac.createOscillator(); oscL.type='sine'; oscL.frequency.value = 200;
    oscR = ac.createOscillator(); oscR.type='sine'; oscR.frequency.value = 210;
    var gL = ac.createGain(); gL.gain.value = 0.55;
    var gR = ac.createGain(); gR.gain.value = 0.55;
    if(ac.createStereoPanner){
      var pL = ac.createStereoPanner(); pL.pan.value = -0.95;
      var pR = ac.createStereoPanner(); pR.pan.value = 0.95;
      oscL.connect(gL); gL.connect(pL); pL.connect(master);
      oscR.connect(gR); gR.connect(pR); pR.connect(master);
    } else {
      oscL.connect(gL); gL.connect(master);
      oscR.connect(gR); gR.connect(master);
    }
    oscL.start(); oscR.start();
    return true;
  }catch(e){ ac = null; return false; }
}
function setSound(on){
  if(on){
    if(!ensureAudio()){ st.soundOn = false; paintSound(); return; }
    if(ac.state === 'suspended') ac.resume();
    master.gain.cancelScheduledValues(ac.currentTime);
    master.gain.setTargetAtTime(0.11, ac.currentTime, 0.6);
    st.soundOn = true;
    chime(528);
  } else {
    st.soundOn = false;
    if(ac && master){
      master.gain.cancelScheduledValues(ac.currentTime);
      master.gain.setTargetAtTime(0, ac.currentTime, 0.25);
    }
  }
  paintSound();
}
function paintSound(){
  var b = document.getElementById('m5-sound');
  b.textContent = st.soundOn? '🔊 알파파 켜짐' : '🔇 알파파 소리';
  b.classList.toggle('warm', st.soundOn);
}
function chime(freq){
  if(!st.soundOn || !ac) return;
  try{
    var o = ac.createOscillator(), g = ac.createGain();
    o.type = 'triangle';
    o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.16, ac.currentTime+0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime+1.1);
    o.connect(g); g.connect(ac.destination);
    o.start(); o.stop(ac.currentTime+1.2);
  }catch(e){}
}

/* ── 시작·끝 ── */
function start(){
  layout();
  st.running = true; st.t = 0; st.dur = cfg().dur;
  st.cycles = 0; st.lastPhase = -1;
  B.hideResult(5);
  paintHud();
  if(!raf){ last = 0; raf = requestAnimationFrame(loop); }
}
function finish(){
  st.running = false;
  var expect = Math.max(1, Math.floor(st.dur/CYCLE));
  var pct = Math.min(100, Math.round(st.cycles/expect*100));
  var minutes = Math.round(st.dur/6)/10;
  B.endModule(5, pct, {
    emoji: pct>=80?'🌿':'🫧',
    title: pct>=80?'몸이 가라앉았어요':'짧아도 충분해요',
    score: pct,
    lines:[st.cycles+'번 호흡 · 약 '+minutes+'분',
           '내쉬기를 조금 더 길게 하면 부교감신경이 더 편안해집니다.']
  });
  paintHud();
}
function stop(){
  st.running = false;
  if(raf){ cancelAnimationFrame(raf); raf = 0; }
  if(st.soundOn) setSound(false);
  paintHud();
}
function reset(){
  stop();
  st.t = 0; st.dur = 0; st.cycles = 0; st.lastPhase = -1;
  paintHud();
  draw();
}

B.mods[5] = {start:start, stop:stop, layout:layout, reset:reset};
function bind(){
  document.getElementById('m5-sound').addEventListener('click', function(){ setSound(!st.soundOn); });
  paintSound();
}
if(document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', bind);
} else { bind(); }

})();
