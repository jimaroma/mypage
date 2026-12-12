/* ════════════════════════════════════════════════════════════
   모듈 2 · 전두엽 브레이크 & 감각 필터
   스트룹(글자 뜻 vs 잉크 색) + Go/No-Go + 감각 방해물
   ════════════════════════════════════════════════════════════ */
(function(){
'use strict';
var B = window.BT;
var cv, ctx, W=0, H=0;
var COLS = [
  {n:'빨강', hex:'#f43f5e'},
  {n:'파랑', hex:'#3b82f6'},
  {n:'초록', hex:'#22c55e'},
  {n:'노랑', hex:'#facc15'},
  {n:'보라', hex:'#a855f7'}
];
var st = {
  running:false, raf:0, last:0, t:0, dur:0,
  objs:[], pops:[], spawnT:0, goal:null,
  hits:0, go:0, wrong:0, miss:0
};

function cfg(){ return B.cfg().m2; }

function layout(){
  cv = document.getElementById('m2-canvas');
  var h = Math.round(Math.max(262, Math.min(330, (cv.clientWidth||330)*0.86)));
  var f = B.fitCanvas(cv, h);
  ctx = f.ctx; W = f.w; H = f.h;
  draw();
}
function hud(){
  document.getElementById('m2-time').textContent = st.running ? Math.ceil(st.dur-st.t)+'초' : '--';
  document.getElementById('m2-hit').textContent = st.hits;
  document.getElementById('m2-false').textContent = st.wrong;
}

/* ── 물체 만들기 ── */
function mkObj(){
  var c = cfg();
  var r = Math.random();
  var speed = (c.speed||90) * (W/390) * (0.9 + Math.random()*0.3);
  var fs = document.body.dataset.mode==='senior' ? 27 : 24;
  var obj;
  if(r < 0.20){
    // 참기 표시 (bait)
    obj = {kind:'bait', text:'✋ 멈춰', ink:'#94a3b8', border:'#fbbf24', w:fs*4.1, h:fs*1.7};
  } else {
    var ink = COLS[Math.floor(Math.random()*COLS.length)];
    var word;
    if(Math.random() < 0.62 && st.goal){
      word = (Math.random()<0.5)? ink.n : st.goal.n;   // 스트룹 간섭
    } else {
      word = COLS[Math.floor(Math.random()*COLS.length)].n;
    }
    var isGo = st.goal && ink.n === st.goal.n;
    obj = {kind: isGo? 'go':'nogo', text: word, ink: ink.hex, w: fs*3.0, h: fs*1.7, fs: fs};
  }
  obj.fs = obj.fs || fs;
  obj.x = W + obj.w*0.6;
  obj.y = 34 + Math.random()*(H-96);
  obj.vx = -speed;
  obj.born = performance.now();
  obj.alive = true;
  st.objs.push(obj);
  if(obj.kind === 'go') st.go++;
}

/* ── 그리기 ── */
function draw(){
  if(!ctx) return;
  ctx.clearRect(0,0,W,H);
  // 배경
  var g = ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#061020');
  g.addColorStop(1,'#040910');
  ctx.fillStyle = g;
  ctx.fillRect(0,0,W,H);
  // 은은한 격자
  ctx.strokeStyle = 'rgba(34,90,130,.16)';
  ctx.lineWidth = 1;
  for(var gy=20; gy<H; gy+=34){
    ctx.beginPath(); ctx.moveTo(0,gy); ctx.lineTo(W,gy); ctx.stroke();
  }
  // 시간 바
  if(st.dur>0){
    var pw = Math.max(0, 1 - st.t/st.dur);
    ctx.fillStyle = 'rgba(20,40,60,.9)';
    ctx.fillRect(0,0,W,5);
    var gr = ctx.createLinearGradient(0,0,W,0);
    gr.addColorStop(0,'#22d3ee'); gr.addColorStop(1,'#34d399');
    ctx.fillStyle = pw<0.25? '#fb7185' : gr;
    ctx.fillRect(0,0,W*pw,5);
  }
  // 물체
  st.objs.forEach(function(o){
    if(o.kind === 'bait'){
      B.roundRect(ctx, o.x-o.w/2, o.y-o.h/2, o.w, o.h, 12);
      ctx.fillStyle = 'rgba(30,41,59,.92)';
      ctx.fill();
      var pulse = 0.55 + 0.45*Math.sin(performance.now()/160);
      ctx.strokeStyle = 'rgba(251,191,36,'+pulse+')';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.font = '900 '+(o.fs)+'px "Noto Sans KR", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText(o.text, o.x, o.y+1);
    } else {
      B.roundRect(ctx, o.x-o.w/2, o.y-o.h/2, o.w, o.h, 12);
      ctx.fillStyle = 'rgba(9,18,30,.94)';
      ctx.fill();
      ctx.strokeStyle = B.hexA(o.ink, 0.75);
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.font = '900 '+(o.fs)+'px "Noto Sans KR", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = o.ink;
      ctx.fillText(o.text, o.x, o.y+1);
    }
  });
  // 팝업
  st.pops.forEach(function(p){
    var k = 1 - p.t/700;
    ctx.globalAlpha = Math.max(0, k);
    ctx.font = '900 15px "Noto Sans KR", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, p.y - (1-k)*26);
    ctx.globalAlpha = 1;
  });
  // 목표 칩
  if(st.goal){
    ctx.font = '900 11px "Noto Sans KR", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = st.goal.hex;
    ctx.fillText('목표 잉크: '+st.goal.n, 10, 22);
  }
}

/* ── 루프 ── */
function pop(x,y,text,color){ st.pops.push({x:x,y:y,text:text,color:color,t:0}); }

function loop(now){
  if(!st.running) return;
  if(!st.last) st.last = now;
  var dt = Math.min(0.06, (now - st.last)/1000);
  st.last = now;
  st.t += dt;
  if(st.t >= st.dur){ end(); return; }

  // 스폰
  st.spawnT -= dt;
  if(st.spawnT <= 0){
    mkObj();
    var sp = (cfg().spawn || 0.9) * (0.82 + Math.random()*0.5);
    st.spawnT = sp;
  }
  // 이동
  st.objs.forEach(function(o){
    o.x += o.vx*dt;
    if(o.kind === 'go' && o.x + o.w/2 < -6 && o.alive){
      st.miss++;
      pop(28, H-24, '놓쳤어요…', '#94a3b8');
    }
    if(o.x + o.w/2 < -8) o.alive = false;
  });
  st.objs = st.objs.filter(function(o){ return o.alive; });
  // 팝업
  st.pops.forEach(function(p){ p.t += dt*1000; });
  st.pops = st.pops.filter(function(p){ return p.t < 700; });
  hud();
  draw();
  st.raf = requestAnimationFrame(loop);
}

/* ── 탭 처리 ── */
function onTap(e){
  if(!st.running) return;
  var r = cv.getBoundingClientRect();
  var px = (e.clientX - r.left) * (W / r.width);
  var py = (e.clientY - r.top) * (H / r.height);
  for(var i=st.objs.length-1; i>=0; i--){
    var o = st.objs[i];
    if(!o.alive) continue;
    if(Math.abs(px-o.x) < o.w/2+4 && Math.abs(py-o.y) < o.h/2+6){
      o.alive = false;
      if(o.kind === 'go'){
        st.hits++;
        pop(o.x, o.y, '정확!', '#34d399');
      } else if(o.kind === 'nogo'){
        st.wrong++;
        pop(o.x, o.y, '브레이크! 이건 참아요', '#fb7185');
      } else {
        st.wrong++;
        pop(o.x, o.y, '그건 멈춰 표시예요', '#fb7185');
      }
      hud();
      draw();
      return;
    }
  }
}

/* ── 시작·끝 ── */
function start(){
  layout();
  var c = cfg();
  st.running = true; st.last = 0; st.t = 0; st.dur = c.dur;
  st.objs = []; st.pops = []; st.spawnT = 0.35;
  st.hits = 0; st.go = 0; st.wrong = 0; st.miss = 0;
  st.goal = COLS[Math.floor(Math.random()*COLS.length)];
  var el = document.getElementById('m2-goal');
  el.textContent = st.goal.n;
  el.style.color = st.goal.hex;
  el.style.background = B.hexA(st.goal.hex, 0.16);
  el.style.border = '1px solid '+B.hexA(st.goal.hex, 0.55);
  B.hideResult(2);
  hud();
  draw();
  cancelAnimationFrame(st.raf);
  st.raf = requestAnimationFrame(loop);
}
function end(){
  st.running = false;
  cancelAnimationFrame(st.raf);
  draw();
  var pct;
  if(st.go === 0){ pct = 0; }
  else {
    pct = Math.round(st.hits/Math.max(1,st.go)*100) - st.wrong*8;
    pct = Math.max(0, Math.min(100, pct));
  }
  B.endModule(2, pct, {
    emoji: pct>=80?'🎯':(pct>=50?'🧠':'💪'),
    title: pct>=80?'전전두엽 브레이크 최고!':(pct>=50?'집중 잘 했어요':'조금씩 늘려 봐요'),
    score: pct,
    lines:['목표 '+st.go+'개 중 '+st.hits+'개 정확','참기 실수 '+st.wrong+'회 · 놓침 '+st.miss+'회',
           st.wrong<=2? '충동을 잘 눌렀어요 👍' : '색을 보기 전에 손이 먼저 나가지 않게 해 보세요.']
  });
}
function stop(){
  st.running = false;
  cancelAnimationFrame(st.raf);
}
function reset(){
  stop();
  st.objs = []; st.pops = []; st.t = 0; st.dur = 0;
  st.hits = 0; st.go = 0; st.wrong = 0; st.miss = 0;
  if(ctx) draw();
  document.getElementById('m2-time').textContent = '--';
  document.getElementById('m2-hit').textContent = '0';
  document.getElementById('m2-false').textContent = '0';
}

B.mods[2] = {start:start, stop:stop, layout:layout, reset:reset};
if(document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', function(){
    document.getElementById('m2-canvas').addEventListener('pointerdown', onTap);
  });
} else {
  document.getElementById('m2-canvas').addEventListener('pointerdown', onTap);
}
})();
