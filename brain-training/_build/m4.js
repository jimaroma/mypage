/* ════════════════════════════════════════════════════════════
   모듈 4 · 3D 터널 시지각 & 좌우뇌 협응
   ════════════════════════════════════════════════════════════ */
(function(){
'use strict';
var B = window.BT;
var cv, ctx, W=0, H=0;
var Z_FAR = 20, Z_HIT = 3.05, Z_END = 0.9;
var st = {
  running:false, raf:0, last:0, t:0, dur:0,
  orbs:[], stars:[], spawnT:0, hits:0, miss:0, wrong:0, combo:0,
  pops:[], speed:3, tol:1
};
function cfg(){ return B.cfg().m4; }

function layout(){
  cv = document.getElementById('m4-canvas');
  var h = Math.round(Math.max(250, Math.min(320, (cv.clientWidth||330)*0.83)));
  var f = B.fitCanvas(cv, h);
  ctx = f.ctx; W = f.w; H = f.h;
  if(!st.stars.length) initStars();
  draw();
}
function initStars(){
  st.stars = [];
  for(var i=0;i<64;i++){
    st.stars.push({
      x:(Math.random()*2-1)*3.2, y:(Math.random()*2-1)*2.4,
      z: 2 + Math.random()*(Z_FAR-2), v: 0.7+Math.random()*0.6
    });
  }
}
function focal(){ return W*0.86; }
function px(X, Z){ return W/2 + (X/Z)*focal(); }
function py(Y, Z){ return H*0.48 + (Y/Z)*focal(); }
function radius(Z){ return (0.20/Z)*focal(); }

function hud(){
  document.getElementById('m4-time').textContent = st.running? Math.ceil(st.dur-st.t)+'초' : '--';
  document.getElementById('m4-hit').textContent = st.hits;
  document.getElementById('m4-miss').textContent = st.miss + st.wrong;
}

/* ── 그리기 ── */
function draw(){
  if(!ctx) return;
  ctx.save();
  ctx.beginPath(); ctx.rect(0,0,W,H); ctx.clip();
  // 터널 배경
  var bg = ctx.createRadialGradient(W/2,H*0.48,4,W/2,H*0.48,Math.max(W,H)*0.72);
  bg.addColorStop(0,'rgba(20,60,100,.55)');
  bg.addColorStop(.45,'rgba(8,22,42,.9)');
  bg.addColorStop(1,'#04070d');
  ctx.fillStyle = bg;
  ctx.fillRect(0,0,W,H);

  // 별
  st.stars.forEach(function(s){
    var r = (0.012/s.z)*focal()*3;
    var a = Math.max(0.05, 1 - s.z/Z_FAR);
    ctx.beginPath();
    ctx.arc(px(s.x,s.z), py(s.y,s.z), Math.max(0.6, r), 0, Math.PI*2);
    ctx.fillStyle = 'rgba(190,225,255,'+(a*0.7)+')';
    ctx.fill();
  });
  // 링
  var rings = [22,16,11,7,4.6,Z_HIT];
  rings.forEach(function(Z, i){
    var isHit = (Z === Z_HIT);
    ctx.beginPath();
    var rr = isHit ? (0.98/Z_HIT)*focal() : radius(Z)*3.4;
    ctx.arc(W/2, H*0.48, rr, 0, Math.PI*2);
    ctx.strokeStyle = isHit? 'rgba(52,211,153,.85)' : 'rgba(56,189,248,'+(0.06 + i*0.035)+')';
    ctx.lineWidth = isHit? 2.2 : 1.1;
    if(isHit) ctx.setLineDash([7,6]);
    ctx.stroke();
    ctx.setLineDash([]);
  });
  // 중앙 십자
  ctx.strokeStyle = 'rgba(125,211,252,.25)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(W/2-10,H*0.48); ctx.lineTo(W/2+10,H*0.48);
  ctx.moveTo(W/2,H*0.48-10); ctx.lineTo(W/2,H*0.48+10);
  ctx.stroke();

  // 구슬 (먼 것부터)
  var sorted = st.orbs.slice().sort(function(a,b){ return b.z - a.z; });
  sorted.forEach(function(o){
    var X = px(o.X, o.z), Y = py(o.Y, o.z), R = Math.max(3, radius(o.z)*0.62);
    var inWin = Math.abs(o.z - Z_HIT) <= st.tol;
    var col = o.kind==='dodge'? [148,163,184] : (o.side==='L'? [59,130,246] : [249,115,22]);
    ctx.save();
    if(inWin && o.kind!=='dodge'){
      ctx.shadowColor = 'rgba('+col.join(',')+',.95)';
      ctx.shadowBlur = 22;
    }
    var gr = ctx.createRadialGradient(X-R*0.3, Y-R*0.35, R*0.1, X, Y, R);
    gr.addColorStop(0,'rgba(255,255,255,.95)');
    gr.addColorStop(.35,'rgb('+col.join(',')+')');
    gr.addColorStop(1,'rgba('+col.join(',')+',.55)');
    ctx.beginPath();
    ctx.arc(X,Y,R,0,Math.PI*2);
    ctx.fillStyle = gr;
    ctx.fill();
    if(inWin && o.kind!=='dodge'){
      ctx.beginPath(); ctx.arc(X,Y,R+4,0,Math.PI*2);
      ctx.strokeStyle = 'rgba(52,211,153,.85)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
    if(o.kind === 'dodge' && o.z < 5){
      ctx.font = '900 11px "Noto Sans KR", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(203,213,225,.85)';
      ctx.fillText('피하기', X, Y-R-6);
    }
    // 트레일
    ctx.beginPath();
    ctx.moveTo(X, Y);
    ctx.lineTo(px(o.X*0.6, o.z+1.6), py(o.Y*0.6, o.z+1.6));
    ctx.strokeStyle = 'rgba('+col.join(',')+',.22)';
    ctx.lineWidth = Math.max(1.5, R*0.35);
    ctx.stroke();
  });

  // 팝업
  st.pops.forEach(function(p){
    var k = 1 - p.t/800;
    ctx.globalAlpha = Math.max(0,k);
    ctx.font = '900 15px "Noto Sans KR", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, p.y - (1-k)*24);
    ctx.globalAlpha = 1;
  });

  // 시간 바
  if(st.dur > 0){
    var pw = Math.max(0, 1 - st.t/st.dur);
    ctx.fillStyle = 'rgba(20,40,60,.9)';
    ctx.fillRect(0,0,W,5);
    ctx.fillStyle = pw<0.25? '#fb7185' : '#22d3ee';
    ctx.fillRect(0,0,W*pw,5);
  }
  ctx.restore();
}

/* ── 스폰 ── */
function spawnOrb(side, sync){
  var kind = 'hit';
  if(Math.random() < 0.16 && !sync) kind = 'dodge';
  var o = {
    side: side, kind: kind,
    X: side==='L' ? -0.98 : 0.98,
    Y: (Math.random()*2-1)*0.42,
    z: Z_FAR + (sync? Math.random()*0.6 : 0),
    done:false
  };
  st.orbs.push(o);
}
function spawn(){
  var r = Math.random();
  if(r < 0.24){ spawnOrb('L', true); spawnOrb('R', true); }
  else spawnOrb(Math.random()<0.5? 'L':'R', false);
}

/* ── 루프 ── */
function pop(x,y,text,color){ st.pops.push({x:x,y:y,text:text,color:color,t:0}); }

function loop(now){
  if(!st.running) return;
  if(!st.last) st.last = now;
  var dt = Math.min(0.05, (now-st.last)/1000);
  st.last = now;
  st.t += dt;
  if(st.t >= st.dur){ end(); return; }

  // 별 이동
  st.stars.forEach(function(s){
    s.z -= st.speed*8*dt*s.v;
    if(s.z < 1.2){ s.z = Z_FAR; s.x=(Math.random()*2-1)*3.2; s.y=(Math.random()*2-1)*2.4; }
  });
  // 스폰
  st.spawnT -= dt;
  if(st.spawnT <= 0){ spawn(); st.spawnT = (cfg().spawn||1.4)*(0.8+Math.random()*0.5); }
  // 구슬 이동
  st.orbs.forEach(function(o){
    o.z -= st.speed*dt;
    if(!o.done && o.z < Z_END){
      o.done = true;
      if(o.kind === 'hit'){ st.miss++; st.combo = 0; pop(o.side==='L'? W*0.24 : W*0.76, H*0.55, '놓침', '#94a3b8'); }
    }
  });
  st.orbs = st.orbs.filter(function(o){ return o.z > Z_END - 0.1; });
  // 팝업
  st.pops.forEach(function(p){ p.t += dt*1000; });
  st.pops = st.pops.filter(function(p){ return p.t < 800; });
  // 손 버튼 상태
  updateHands();
  hud();
  draw();
  st.raf = requestAnimationFrame(loop);
}
function nearest(side){
  var best = null;
  st.orbs.forEach(function(o){
    if(o.done || o.side!==side) return;
    if(!best || o.z < best.z) best = o;
  });
  return best;
}
function updateHands(){
  ['L','R'].forEach(function(side){
    var btn = document.getElementById(side==='L'? 'm4-left':'m4-right');
    var fill = document.getElementById(side==='L'? 'm4-fill-l':'m4-fill-r');
    var o = nearest(side);
    var pct = 0, hot = false;
    if(o){
      pct = Math.max(0, Math.min(100, (Z_FAR - o.z)/(Z_FAR - 1.2)*100));
      hot = Math.abs(o.z - Z_HIT) <= st.tol && o.kind !== 'dodge';
    }
    fill.style.height = pct+'%';
    btn.classList.toggle('hot', hot);
  });
}

/* ── 탭 ── */
function tapSide(side){
  if(!st.running) return;
  var btn = document.getElementById(side==='L'? 'm4-left':'m4-right');
  btn.classList.add('flash');
  setTimeout(function(){ btn.classList.remove('flash'); }, 290);
  var o = nearest(side);
  if(!o){
    st.wrong++;
    pop(side==='L'? W*0.24 : W*0.76, H*0.5, '허탕', '#fb7185');
    hud(); return;
  }
  var d = Math.abs(o.z - Z_HIT);
  if(o.kind === 'dodge'){
    o.done = true; st.wrong++;
    pop(px(o.X,o.z), py(o.Y,o.z), '회색은 피해요', '#fb7185');
  } else if(d <= st.tol){
    o.done = true; st.hits++; st.combo++;
    var txt = d < st.tol*0.35 ? '완벽!' : '좋아!';
    if(st.combo >= 3) txt += ' ×'+st.combo;
    pop(px(o.X,o.z), py(o.Y,o.z), txt, '#34d399');
    btn.classList.add('hit');
    setTimeout(function(){ btn.classList.remove('hit'); }, 160);
  } else if(o.z > Z_HIT){
    st.wrong++;
    pop(px(o.X,o.z), py(o.Y,o.z), o.z - Z_HIT > st.tol*3 ? '너무 빨라요' : '조금 일러요', '#fbbf24');
  } else {
    st.wrong++;
    pop(px(o.X,o.z), py(o.Y,o.z), '조금 늦어요', '#fbbf24');
  }
  hud();
}

/* ── 시작·끝 ── */
function start(){
  layout();
  var c = cfg();
  st.running = true; st.last = 0; st.t = 0; st.dur = c.dur;
  st.orbs = []; st.pops = []; st.spawnT = 0.5;
  st.hits = 0; st.miss = 0; st.wrong = 0; st.combo = 0;
  st.speed = (c.speed||0.3)*10;
  st.tol = (c.tol||0.08)*14;
  initStars();
  B.hideResult(4);
  hud();
  cancelAnimationFrame(st.raf);
  st.raf = requestAnimationFrame(loop);
}
function end(){
  st.running = false;
  cancelAnimationFrame(st.raf);
  draw();
  var total = st.hits + st.miss + st.wrong;
  var pct = total? Math.round(st.hits/total*100) : 0;
  B.endModule(4, pct, {
    emoji: pct>=80?'⚡':(pct>=50?'🤝':'💪'),
    title: pct>=80?'좌우 손이 척척!':(pct>=50?'리듬을 탔어요':'조금 천천히'),
    score: pct,
    lines:['정확 타격 '+st.hits+' · 놓침 '+st.miss+' · 실수 '+st.wrong,
           '링이 초록으로 빛날 때 누르는 것이 핵심이에요.']
  });
}
function stop(){
  st.running = false;
  cancelAnimationFrame(st.raf);
}
function reset(){
  stop();
  st.orbs = []; st.pops = []; st.t = 0; st.dur = 0;
  st.hits = 0; st.miss = 0; st.wrong = 0;
  if(ctx) draw();
  document.getElementById('m4-time').textContent = '--';
  document.getElementById('m4-hit').textContent = '0';
  document.getElementById('m4-miss').textContent = '0';
  document.getElementById('m4-fill-l').style.height = '0%';
  document.getElementById('m4-fill-r').style.height = '0%';
}

B.mods[4] = {start:start, stop:stop, layout:layout, reset:reset};
function bind(){
  var L = document.getElementById('m4-left');
  var R = document.getElementById('m4-right');
  L.addEventListener('pointerdown', function(e){ e.preventDefault(); tapSide('L'); });
  R.addEventListener('pointerdown', function(e){ e.preventDefault(); tapSide('R'); });
}
if(document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', bind);
} else { bind(); }
})();
