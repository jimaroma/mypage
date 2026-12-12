/* ════════════════════════════════════════════════════════════
   모듈 1 · 3D 공간 회전 (정육면체 복셀 · 직접 그린 3D 투영)
   ════════════════════════════════════════════════════════════ */
(function(){
'use strict';
var B = window.BT;
var cv, ctx, W=0, H=0;
var view = {yaw:-0.62, pitch:0.44};
var drag = null;
var item = null, idx = 0, TOTAL = 6, score = 0;
var timeLeft = 0, tickId = 0, rafId = 0;
var running = false, locked = false;
var candCanvases = [];
var DIRS = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];

function cfg(){ return B.cfg().m1; }

/* ── 수학 유틸 ── */
function key(v){ return v.x+','+v.y+','+v.z; }
function keySet(vox){
  var mnx=1e9,mny=1e9,mnz=1e9;
  vox.forEach(function(v){ mnx=Math.min(mnx,v.x); mny=Math.min(mny,v.y); mnz=Math.min(mnz,v.z); });
  return vox.map(function(v){ return (v.x-mnx)+','+(v.y-mny)+','+(v.z-mnz); }).sort().join('|');
}
function rotVox(vox, axis, times){
  times = ((times%4)+4)%4;
  var out = vox.map(function(v){ return {x:v.x,y:v.y,z:v.z}; });
  for(var t=0;t<times;t++){
    out = out.map(function(v){
      if(axis==='x') return {x:v.x, y:-v.z, z:v.y};
      if(axis==='y') return {x:v.z, y:v.y, z:-v.x};
      return {x:-v.y, y:v.x, z:v.z};
    });
  }
  return out;
}
function rotKeys(vox){
  var set = {};
  for(var a=0;a<4;a++) for(var b=0;b<4;b++) for(var c=0;c<4;c++){
    var v = rotVox(rotVox(rotVox(vox,'x',a),'y',b),'z',c);
    set[keySet(v)] = 1;
  }
  return set;
}
function equivalent(a,b){
  return rotKeys(a)[keySet(b)] === 1;
}
function mirror(vox){ return vox.map(function(v){ return {x:-v.x,y:v.y,z:v.z}; }); }
function randRot(vox){
  var ax = ['x','y','z'][Math.floor(Math.random()*3)];
  var t = 1 + Math.floor(Math.random()*3);
  return rotVox(vox, ax, t);
}
function bboxSpread(vox){
  var mn=[1e9,1e9,1e9], mx=[-1e9,-1e9,-1e9];
  vox.forEach(function(v){ var a=[v.x,v.y,v.z]; for(var i=0;i<3;i++){ mn[i]=Math.min(mn[i],a[i]); mx[i]=Math.max(mx[i],a[i]); } });
  var dims = [mx[0]-mn[0], mx[1]-mn[1], mx[2]-mn[2]];
  return dims.filter(function(d){ return d>=1; }).length;
}
function randShape(n){
  var occ = {'0,0,0':1};
  var cells = [{x:0,y:0,z:0}];
  var guard = 0;
  while(cells.length < n && guard++ < 400){
    var base = cells[Math.floor(Math.random()*cells.length)];
    var d = DIRS[Math.floor(Math.random()*6)];
    var c = {x:base.x+d[0], y:base.y+d[1], z:base.z+d[2]};
    if(occ[key(c)]) continue;
    occ[key(c)] = 1; cells.push(c);
  }
  return cells;
}

/* ── 3D 투영 ── */
function rotPt(p, yaw, pitch){
  var cy=Math.cos(yaw), sy=Math.sin(yaw);
  var x = p.x*cy - p.z*sy;
  var z = p.x*sy + p.z*cy;
  var cp=Math.cos(pitch), sp=Math.sin(pitch);
  var y = p.y*cp - z*sp;
  var z2 = p.y*sp + z*cp;
  return {x:x, y:y, z:z2};
}
function project(p, cx, cy, scale){
  var d = 11;
  var k = d/(d - p.z*0.85);
  return {x:cx + p.x*k*scale, y:cy - p.y*k*scale, z:p.z};
}
function faceCorners(v, d){
  var s = 0.5, x=v.x, y=v.y, z=v.z;
  if(d[0] !== 0){
    var sx = x + d[0]*s;
    return [{x:sx,y:y-s,z:z-s},{x:sx,y:y+s,z:z-s},{x:sx,y:y+s,z:z+s},{x:sx,y:y-s,z:z+s}];
  }
  if(d[1] !== 0){
    var sy = y + d[1]*s;
    return [{x:x-s,y:sy,z:z-s},{x:x+s,y:sy,z:z-s},{x:x+s,y:sy,z:z+s},{x:x-s,y:sy,z:z+s}];
  }
  var sz = z + d[2]*s;
  return [{x:x-s,y:y-s,z:sz},{x:x+s,y:y-s,z:sz},{x:x+s,y:y+s,z:sz},{x:x-s,y:y+s,z:sz}];
}
function drawShape(c, vox, cx, cy, scale, yaw, pitch, bright){
  if(!c) return;
  var mnx=1e9,mny=1e9,mnz=1e9,mxx=-1e9,mxy=-1e9,mxz=-1e9;
  vox.forEach(function(v){
    mnx=Math.min(mnx,v.x); mny=Math.min(mny,v.y); mnz=Math.min(mnz,v.z);
    mxx=Math.max(mxx,v.x); mxy=Math.max(mxy,v.y); mxz=Math.max(mxz,v.z);
  });
  var ox=(mnx+mxx)/2, oy=(mny+mxy)/2, oz=(mnz+mxz)/2;
  var occ = {};
  vox.forEach(function(v){ occ[key(v)] = 1; });
  var faces = [];
  vox.forEach(function(v0){
    var v = {x:v0.x-ox, y:v0.y-oy, z:v0.z-oz};
    for(var di=0; di<6; di++){
      var d = DIRS[di];
      if(occ[(v0.x+d[0])+','+(v0.y+d[1])+','+(v0.z+d[2])]) continue;
      var n = rotPt({x:d[0],y:d[1],z:d[2]}, yaw, pitch);
      if(n.z <= 0.02) continue;
      var cs = faceCorners(v, d);
      var pts = cs.map(function(p){ return project(rotPt(p, yaw, pitch), cx, cy, scale); });
      var zavg = (pts[0].z+pts[1].z+pts[2].z+pts[3].z)/4;
      faces.push({pts:pts, z:zavg, n:n});
    }
  });
  faces.sort(function(a,b){ return a.z - b.z; });
  var base = bright ? 1 : 0.86;
  faces.forEach(function(f){
    var lum = 0.30 + 0.70*Math.max(0, f.n.y*0.78 - f.n.x*0.30 + f.n.z*0.52 + 0.22);
    lum = Math.min(1, lum*base);
    var light = Math.round(24 + 46*lum);
    c.beginPath();
    c.moveTo(f.pts[0].x, f.pts[0].y);
    for(var i=1;i<4;i++) c.lineTo(f.pts[i].x, f.pts[i].y);
    c.closePath();
    c.fillStyle = 'hsl(190, 86%, '+(light+22)+'%)';
    c.fill();
    c.strokeStyle = 'hsl(196, 90%, '+(light+2)+'%)';
    c.lineWidth = 1.2;
    c.lineJoin = 'round';
    c.stroke();
  });
}

/* ── 무대 ── */
var CAND_H = 108;
function layout(){
  cv = document.getElementById('m1-target');
  var h = Math.round(Math.max(168, Math.min(226, (cv.clientWidth||330)*0.62)));
  var f = B.fitCanvas(cv, h);
  ctx = f.ctx; W = f.w; H = f.h;
  drawTarget();
  candCanvases.forEach(function(o){
    var ch = CAND_H;
    var cf = B.fitCanvas(o.cv, ch);
    o.ctx = cf.ctx; o.w = cf.w; o.h = cf.h;
    drawCand(o);
  });
  paintHud();
}
function drawTarget(){
  if(!ctx) return;
  ctx.clearRect(0,0,W,H);
  var g = ctx.createRadialGradient(W/2,H*0.55,10,W/2,H*0.55,W*0.62);
  g.addColorStop(0,'rgba(14,60,88,.55)');
  g.addColorStop(1,'rgba(4,9,16,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0,0,W,H);
  if(!item) return;
  var scale = Math.min(W,H)*0.20;
  drawShape(ctx, item.voxels, W/2, H*0.52, scale, view.yaw, view.pitch, true);
  // 바닥 그림자 링
  ctx.beginPath();
  ctx.ellipse(W/2, H*0.86, scale*1.5, scale*0.28, 0, 0, Math.PI*2);
  ctx.fillStyle = 'rgba(34,211,238,.10)';
  ctx.fill();
}
function drawCand(o){
  if(!o.ctx) return;
  o.ctx.clearRect(0,0,o.w,o.h);
  var scale = Math.min(o.w, o.h)*0.205;
  drawShape(o.ctx, o.vox, o.w/2, o.h*0.5, scale, view.yaw, view.pitch, false);
  if(o.state === 'ok'){
    o.ctx.strokeStyle = 'rgba(52,211,153,.9)';
    o.ctx.lineWidth = 6; o.ctx.strokeRect(3,3,o.w-6,o.h-6);
  } else if(o.state === 'no'){
    o.ctx.fillStyle = 'rgba(6,10,18,.62)';
    o.ctx.fillRect(0,0,o.w,o.h);
  }
}

/* ── 문제 만들기 ── */
function newItem(){
  var c = cfg();
  var tgt, guard = 0;
  do {
    tgt = randShape(c.cubes);
  } while((bboxSpread(tgt) < 2 || equivalent(tgt, mirror(tgt))) && guard++ < 80);
  var cands = [{vox:randRot(tgt), ok:true}];
  var mir = randRot(mirror(tgt));
  if(!equivalent(mir, tgt)) cands.push({vox:mir, ok:false});
  var guard2 = 0;
  while(cands.length < c.opts && guard2++ < 300){
    var d = randShape(c.cubes);
    if(equivalent(d, tgt)) continue;
    cands.push({vox:randRot(d), ok:false});
  }
  // 섞기
  for(var i=cands.length-1;i>0;i--){
    var j = Math.floor(Math.random()*(i+1));
    var t = cands[i]; cands[i] = cands[j]; cands[j] = t;
  }
  item = {voxels:tgt, cands:cands, tries:0};
  buildCands();
  drawTarget();
  paintHud();
}
function buildCands(){
  var box = document.getElementById('m1-cands');
  box.innerHTML = '';
  candCanvases = [];
  var marks = ['①','②','③','④','⑤'];
  item.cands.forEach(function(cd, i){
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cand';
    btn.setAttribute('aria-label','보기 '+(i+1));
    var tag = document.createElement('span');
    tag.className = 'tag';
    tag.textContent = marks[i]||('#'+(i+1));
    var c2 = document.createElement('canvas');
    btn.appendChild(tag);
    btn.appendChild(c2);
    btn.addEventListener('click', function(){ pick(i, btn); });
    box.appendChild(btn);
    var f = B.fitCanvas(c2, CAND_H);
    var o = {cv:c2, ctx:f.ctx, w:f.w, h:f.h, vox:cd.vox, ok:cd.ok, state:'', btn:btn};
    candCanvases.push(o);
    drawCand(o);
  });
}

/* ── 진행 ── */
function pick(i, btn){
  if(!running || locked) return;
  var o = candCanvases[i];
  if(!o || o.state === 'no' || o.state === 'ok') return;
  if(o.ok){
    locked = true;
    o.state = 'ok';
    drawCand(o);
    var gain = [100,60,30][Math.min(item.tries,2)];
    score += gain;
    paintHud();
    setTimeout(nextItem, 620);
  } else {
    item.tries++;
    o.state = 'no';
    drawCand(o);
    // 잠깐 흔들기
    btn.animate && btn.animate([{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'none'}],{duration:180});
  }
}
function nextItem(){
  locked = false;
  idx++;
  if(idx >= TOTAL){ finish(); return; }
  timeLeft = cfg().time;
  newItem();
}
function finish(){
  running = false;
  clearInterval(tickId);
  cancelAnimationFrame(rafId);
  var pct = Math.round(score/TOTAL);
  B.endModule(1, pct, {
    emoji: pct>=80?'🏆':(pct>=50?'🧊':'💪'),
    title: pct>=80?'공간지각 최고예요!':(pct>=50?'좋아요, 계속!':'천천히 다시!'),
    score: pct,
    lines:['6문제 중 '+Math.round(score/100)+'문제 만점 수준','정답을 많이 찾을수록 두정엽이 좋아해요.']
  });
}
function paintHud(){
  document.getElementById('m1-idx').textContent = Math.min(idx+1, TOTAL);
  document.getElementById('m1-total').textContent = TOTAL;
  document.getElementById('m1-score').textContent = score;
  document.getElementById('m1-time').textContent = running ? Math.ceil(timeLeft)+'초' : '--';
}
function tick(){
  if(!running) return;
  timeLeft -= 0.1;
  if(timeLeft <= 0){ timeLeft = 0; paintHud(); locked = true; setTimeout(nextItem, 300); return; }
  paintHud();
}

/* ── 시작·정지 ── */
function start(){
  layout();
  idx = 0; score = 0; locked = false; running = true;
  timeLeft = cfg().time;
  B.hideResult(1);
  clearInterval(tickId);
  tickId = setInterval(tick, 100);
  newItem();
}
function stop(){
  running = false;
  clearInterval(tickId);
  cancelAnimationFrame(rafId);
}
function reset(){
  stop();
  item = null; idx = 0; score = 0; locked = false;
  document.getElementById('m1-cands').innerHTML = '';
  candCanvases = [];
  if(ctx){ ctx.clearRect(0,0,W,H); }
  paintHud();
}
function paintHudReset(){
  document.getElementById('m1-time').textContent = '--';
  document.getElementById('m1-score').textContent = '0';
  document.getElementById('m1-idx').textContent = '1';
}

/* ── 드래그 회전 ── */
function bindDrag(){
  var el = document.getElementById('m1-target');
  function pos(e){
    var r = el.getBoundingClientRect();
    var p = e.touches? e.touches[0] : e;
    return {x:p.clientX-r.left, y:p.clientY-r.top};
  }
  function down(e){
    if(e.touches && e.touches.length>1) return;
    drag = pos(e);
    el.style.cursor = 'grabbing';
    if(e.cancelable && e.type==='touchstart') e.preventDefault();
  }
  function move(e){
    if(!drag) return;
    var p = pos(e);
    view.yaw += (p.x-drag.x)*0.014;
    view.pitch += (p.y-drag.y)*0.012;
    view.pitch = Math.max(-1.15, Math.min(1.15, view.pitch));
    drag = p;
    drawTarget();
    candCanvases.forEach(drawCand);
    if(e.cancelable) e.preventDefault();
  }
  function up(){
    drag = null;
    el.style.cursor = 'grab';
    // 후보 보기도 같은 각도로 맞춰 비교할 수 있게
    candCanvases.forEach(drawCand);
  }
  el.style.cursor = 'grab';
  el.style.touchAction = 'none';
  el.addEventListener('touchstart', down, {passive:false});
  el.addEventListener('touchmove', move, {passive:false});
  el.addEventListener('touchend', up);
  el.addEventListener('touchcancel', up);
  el.addEventListener('mousedown', down);
  window.addEventListener('mousemove', move);
  window.addEventListener('mouseup', up);
}

/* ── 등록 ── */
B.mods[1] = {
  start:start, stop:stop, layout:layout, reset:function(){ reset(); paintHudReset(); }
};
if(document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', bindDrag);
} else { bindDrag(); }

})();
