/* ════════════════════════════════════════════════════════════
   boot · 시작
   ════════════════════════════════════════════════════════════ */
(function(){
'use strict';
var B = window.BT;

function boot(){
  B._boot();
  // 홈 그래프 한 번 더(폰트 로딩 후 크기 반영)
  setTimeout(function(){ B.renderHome(); }, 120);
  // 화면 회전·크기 변화 시 현재 화면 캔버스 다시 맞추기
  var rt = null;
  window.addEventListener('resize', function(){
    clearTimeout(rt);
    rt = setTimeout(function(){
      var on = document.querySelector('.screen.on');
      if(!on) return;
      var id = on.id.replace('screen-','');
      if(id === 'home'){ B.renderHome(); return; }
      var m = B.mods[id];
      if(m && m.layout && !(B.mods[id].runningNow && B.mods[id].runningNow())) m.layout();
    }, 200);
  });
  window.addEventListener('orientationchange', function(){
    setTimeout(function(){ B.renderHome(); }, 300);
  });
}

if(document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
})();
