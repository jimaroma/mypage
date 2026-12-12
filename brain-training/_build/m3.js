/* ════════════════════════════════════════════════════════════
   모듈 3 · 3D 기억력 큐브 (3×3×3 작업기억)
   ════════════════════════════════════════════════════════════ */
(function(){
'use strict';
var B = window.BT;
var cv, ctx, W=0, H=0;
var view = {yaw:-0.66, pitch:0.52};
var drag = null, raf = 0, last = 0, anim = null;

var cells = [];
for(var x=-1;x<=1;x++) for(var y=-1;y<=1;y++) for(var z=-1;z<=1;z++) cells.push({x:x,y:y,z:z,glow:0,mark:''});

var st = {
  running:false, token:0, level:0, span:0, limit:0,
  seq:[], inputIdx:0, mistakes:0, score:0, phase:'idle', maxScore:0, lastCell:null
};
function cfg(){ return B.cfg().m3; }
function ckey(c){ return c.x+','+c.y+','+c.z; }
function cellAt(c){ for(var i=0;i<cells.length;i++){ if(cells[i].x===c.x&&cells[i].y===c.y&&cells[i].z===c.z) return cells[i]; } return null; }

/* ── 투영 ── */
function rotPt(p){
  var cy=Math.cos(view.yaw), sy=Math.sin(view.yaw);
  var X = p.x*cy - p.z*sy;
  var Z = p.x*sy + p.z*cy;
  var cp=Math.cos(view.pitch), sp=Math.sin(view.pitch);
  var Y = p.y*cp - Z*sp;
  var Z2 = p.y*sp + Z*cp;
  return {x:X, y:Y, z:Z2};
}
var CX=0, CY=0, SC=60;
function proj(p){
  var d = 14;
  var k = d/(d - p.z*0.9);
  return {x:CX + p.x*k*SC, y:CY - p.y*k*SC, z:p.z};
}
var DIRS = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
function facePts(cx,cy,cz,d){
  var s = 0.46;
  if(d[0] !== 0){ var X = cx + d[0]*s; return [{x:X,y:cy-s,z:cz-s},{x:X,y:cy+s,z:cz-s},{x:X,y:cy+s,z:cz+s},{x:X,y:cy-s,z:cz+s}]; }
  if(d[1] !== 0){ var Y = cy + d[1]*s; return [{x:cx-s,y:Y,z:cz-s},{x:cx+s,y:Y,z:cz-s},{x:cx+s,y:Y,z:cz+s},{x:cx-s,y:Y,z:cz+s}]; }
  var Z = cz + d[2]*s; return [{x:cx-s,y:cy-s,z:Z},{x:cx+s,y:cy-s,z:Z},{x:cx+s,y:cy+s,z:Z},{x:cx-s,y:cy+s,z:Z}];
}
function cubePath(c, size){
  var s = size || 0.46;
  var polys = [];
  DIRS.forEach(function(d){
    var n = rotPt({x:d[0],y:d[1],z:d[2]});
    if(n.z <= 0.02) return;
    var pts = facePts(c.x,c.y,c.z,[d[0]*s/0.46, d[1]*s/0.46, d[2]*s/0.46]).map(function(p){ return proj(rotPt(p)); });
    polys.push({pts:pts, n:n, z:(pts[0].z+pts[1].z+pts[2].z+pts[3].z)/4});
  });
  polys.sort(function(a,b){ return a.z-b.z; });
  return polys;
}

/* ── 그리기 ── */
function draw(){
  if(!ctx) return;
  ctx.clearRect(0,0,W,H);
  CX = W/2; CY = H*0.52; SC = Math.min(W,H)*0.135;
  var bg = ctx.createRadialGradient(CX,CY,8,CX,CY,Math.max(W,H)*0.62);
  bg.addColorStop(0,'rgba(30,40,90,.55)');
  bg.addColorStop(1,'rgba(4,9,16,0)');
  ctx.fillStyle = bg; ctx.fillRect(0,0,W,H);

  // 뒤에서 앞으로 정렬
  var list = cells.map(function(c){
    var p = proj(rotPt({x:c.x,y:c.y,z:c.z}));
    return {c:c, p:p};
  }).sort(function(a,b){ return a.p.z - b.p.z; });

  // 바닥 그림자
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(CX, CY+SC*2.5, SC*2.1, SC*0.5, 0, 0, Math.PI*2);
  ctx.fillStyle = 'rgba(34,211,238,.07)';
  ctx.fill();
  ctx.restore();

  // 옅은 큐브 격자
  list.forEach(function(o){
    var polys = cubePath(o.c);
    polys.forEach(function(f){
      ctx.beginPath();
      ctx.moveTo(f.pts[0].x,f.pts[0].y);
      for(var i=1;i<4;i++) ctx.lineTo(f.pts[i].x,f.pts[i].y);
      ctx.closePath();
      var a = 0.055 + 0.10*Math.max(0,f.n.y);
      ctx.fillStyle = 'rgba(56,189,248,'+a+')';
      ctx.fill();
      ctx.strokeStyle = 'rgba(94,152,200,.20)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
    });
  });

  // 빛나는 칸
  list.forEach(function(o){
    var c = o.c;
    if(c.glow <= 0.02) return;
    var g = Math.min(1, c.glow);
    var col = c.mark === 'bad' ? [251,113,133] : (c.mark === 'ok' ? [52,211,153] : [250,204,21]);
    var polys = cubePath(c);
    ctx.save();
    ctx.shadowColor = 'rgba('+col.join(',')+',0.85)';
    ctx.shadowBlur = 16*g;
    polys.forEach(function(f){
      ctx.beginPath();
      ctx.moveTo(f.pts[0].x,f.pts[0].y);
      for(var i=1;i<4;i++) ctx.lineTo(f.pts[i].x,f.pts[i].y);
      ctx.closePath();
      var lum = 0.45 + 0.55*Math.max(0, f.n.y*0.8 - f.n.x*0.25 + f.n.z*0.5);
      ctx.fillStyle = 'rgba('+col[0]+','+col[1]+','+col[2]+','+(0.35+0.6*lum)*g+')';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,'+(0.55*g)+')';
      ctx.lineWidth = 1.3;
      ctx.stroke();
    });
    ctx.restore();
  });

  // 안내 문구
  if(st.phase === 'show' || st.phase === 'gap'){
    ctx.font = '900 11px "Noto Sans KR", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde68a';
    ctx.fillText('순서를 기억하세요 ('+st.seq.length+'개)', W/2, 18);
  } else if(st.phase === 'input'){
    ctx.font = '900 11px "Noto Sans KR", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#7dd3fc';
    ctx.fillText('같은 순서로 탭 ('+(st.inputIdx+1)+'/'+st.seq.length+')', W/2, 18);
  } else if(st.phase === 'rotate'){
    ctx.font = '900 11px "Noto Sans KR", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#a78bfa';
    ctx.fillText('시점이 회전합니다…', W/2, 18);
  }
}

/* ── 루프 ── */
function loop(now){
  if(!last) last = now;
  var dt = Math.min(0.06, (now-last)/1000);
  last = now;
  cells.forEach(function(c){ if(c.glow>0) c.glow = Math.max(0, c.glow - dt*1.7); });
  if(anim){
    anim.t += dt;
    var k = Math.min(1, anim.t/anim.dur);
    var e = k<0.5 ? 2*k*k : -1+(4-2*k)*k;
    view.yaw = anim.fromYaw + (anim.toYaw-anim.fromYaw)*e;
    view.pitch = anim.fromPitch + (anim.toPitch-anim.fromPitch)*e;
    if(k>=1){ anim.cb && anim.cb(); anim = null; }
  }
  draw();
  raf = requestAnimationFrame(loop);
}
function startLoop(){
  cancelAnimationFrame(raf);
  last = 0;
  raf = requestAnimationFrame(loop);
}

/* ── 라운드 ── */
function wait(ms, fn){
  var my = st.token;
  setTimeout(function(){ if(st.running && st.token===my) fn(); }, ms);
}
function beginRound(){
  st.phase = 'show';
  st.inputIdx = 0;
  st.seq = [];
  var prev = null;
  for(var i=0;i<st.span;i++){
    var pick;
    var guard = 0;
    do { pick = cells[Math.floor(Math.random()*cells.length)]; } while(prev && ckey(prev)===ckey(pick) && guard++<40);
    st.seq.push(pick);
    prev = pick;
  }
  st.lastCell = null;
  var my = st.token;
  var i2 = 0;
  function step(){
    if(!st.running || st.token!==my) return;
    if(i2 >= st.seq.length){
      // 다 보여줌 → 회전 → 입력
      st.phase = 'rotate';
      var dy = (Math.random()<0.5?1:-1) * (42 + Math.random()*18) * Math.PI/180;
      anim = {t:0, dur:0.85, fromYaw:view.yaw, toYaw:view.yaw+dy,
              fromPitch:view.pitch, toPitch:Math.max(-0.9,Math.min(1.0, view.pitch+0.10)),
              cb:function(){
                st.phase = 'input';
                document.getElementById('m3-hint').textContent = '👆 기억한 칸을 순서대로 탭하세요';
              }};
      return;
    }
    var c = st.seq[i2];
    c.glow = 1; c.mark = 'seq';
    wait(Math.max(360, cfg().show*0.62), function(){
      c.glow = 0.35;
      i2++;
      wait(cfg().gap, step);
    });
  }
  wait(420, step);
}

function paintHud(){
  document.getElementById('m3-level').textContent = Math.min(st.level+1, Math.max(1, st.limit));
  document.getElementById('m3-span').textContent = st.span || cfg().span;
  document.getElementById('m3-score').textContent = st.score;
}

function onTap(e){
  if(st.phase !== 'input' || !st.running) return;
  var r = cv.getBoundingClientRect();
  var px = (e.clientX-r.left)*(W/r.width);
  var py = (e.clientY-r.top)*(H/r.height);
  var best = null, bd = 1e9;
  cells.forEach(function(c){
    var p = proj(rotPt({x:c.x,y:c.y,z:c.z}));
    var dx = p.x-px, dy = p.y-py;
    var d2 = dx*dx+dy*dy;
    if(d2 < bd - 0.001 || (Math.abs(d2-bd) <= 0.001 && best && p.z > best.z)){ bd = d2; best = {c:c, z:p.z}; }
  });
  if(!best) return;
  var rad = Math.max(20, SC*0.62);
  if(Math.sqrt(bd) > rad) return;
  var tapped = best.c;
  var wish = st.seq[st.inputIdx];
  if(ckey(tapped) === ckey(wish)){
    tapped.glow = 1; tapped.mark = 'ok';
    st.inputIdx++;
    if(st.inputIdx >= st.seq.length){
      // 성공
      st.score += st.span*12;
      st.phase = 'gap';
      paintHud();
      var my = st.token;
      wait(650, function(){
        st.level++;
        if(st.level >= st.limit){ finish(true); return; }
        st.span = Math.min(9, st.span+1);
        paintHud();
        beginRound();
      });
    }
  } else {
    tapped.glow = 1; tapped.mark = 'bad';
    st.mistakes++;
    st.phase = 'reveal';
    wish.glow = 1; wish.mark = 'seq';
    var my2 = st.token;
    wait(1000, function(){
      if(st.mistakes >= 2){ finish(false); return; }
      document.getElementById('m3-hint').textContent = '같은 개수로 한 번 더!';
      beginRound();
    });
  }
}

/* ── 시작·끝 ── */
function start(){
  layout();
  var c = cfg();
  st.running = true; st.token++;
  st.level = 0; st.span = c.span; st.limit = c.levels;
  st.mistakes = 0; st.score = 0; st.phase = 'idle';
  st.maxScore = 0;
  for(var i=0;i<c.levels;i++) st.maxScore += Math.min(9, c.span+i)*12;
  cells.forEach(function(cl){ cl.glow = 0; cl.mark = ''; });
  document.getElementById('m3-hint').textContent = '👆 큐브를 드래그해 어느 각도에서든 볼 수 있어요';
  B.hideResult(3);
  paintHud();
  beginRound();
}
function finish(done){
  st.running = false;
  st.phase = 'idle';
  var pct = st.maxScore? Math.round(Math.min(1, st.score/Math.max(1,st.maxScore))*100) : 0;
  if(!done && pct > 0) pct = Math.round(pct*0.9);
  var bestSpan = Math.min(9, cfg().span + Math.max(0, st.level));
  B.endModule(3, pct, {
    emoji: done? '🏆':'🧠',
    title: done? '작업기억 한 단계 성장!':'기억은 조금씩 늘어요',
    score: pct,
    lines:['최고 기억 개수 '+bestSpan+'개 · '+st.level+'단계 통과',
           '색이 사라진 뒤 회전해도 위치를 기억하는 힘이 작업기억입니다.']
  });
}
function stop(){
  st.running = false;
  st.token++;
  anim = null;
  cancelAnimationFrame(raf);
}
function reset(){
  stop();
  st.level = 0; st.span = cfg().span; st.score = 0; st.mistakes = 0; st.phase = 'idle';
  cells.forEach(function(c){ c.glow = 0; c.mark = ''; });
  paintHud();
  var sc = document.getElementById('screen-3');
  if(sc && sc.classList.contains('on')) startLoop();
}

function layout(){
  cv = document.getElementById('m3-canvas');
  var h = Math.round(Math.max(280, Math.min(360, (cv.clientWidth||330)*0.95)));
  var f = B.fitCanvas(cv, h);
  ctx = f.ctx; W = f.w; H = f.h;
  st.span = st.span || cfg().span;
  if(!st.limit) st.limit = cfg().levels;
  paintHud();
  startLoop();
}

/* ── 드래그 ── */
function bindDrag(){
  var el = document.getElementById('m3-canvas');
  function pos(e){
    var r = el.getBoundingClientRect();
    var p = e.touches? e.touches[0] : e;
    return {x:p.clientX-r.left, y:p.clientY-r.top};
  }
  el.style.touchAction = 'none';
  var downPt = null, moved = 0;
  el.addEventListener('pointerdown', function(e){
    drag = {x:e.clientX, y:e.clientY};
    downPt = {x:e.clientX, y:e.clientY};
    moved = 0;
  });
  el.addEventListener('pointermove', function(e){
    if(!drag) return;
    moved += Math.abs(e.clientX-drag.x) + Math.abs(e.clientY-drag.y);
    view.yaw += (e.clientX-drag.x)*0.012;
    view.pitch = Math.max(-1.1, Math.min(1.2, view.pitch + (e.clientY-drag.y)*0.010));
    drag = {x:e.clientX, y:e.clientY};
  });
  el.addEventListener('pointerup', function(e){
    drag = null;
    if(downPt && moved < 12) onTap({clientX:e.clientX, clientY:e.clientY});
    downPt = null;
  });
  el.addEventListener('pointercancel', function(){ drag = null; downPt = null; });
  el.addEventListener('pointerleave', function(){ drag = null; });
}

B.mods[3] = {start:start, stop:stop, layout:layout, reset:reset};
if(document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', bindDrag);
} else { bindDrag(); }
})();
