/* =========================================================
   공간 코드 (SPACE CODE) — 실시간 서버 연동판
   서버: Google Apps Script + Google 시트 (Spaces/Checkins/Greetings/Messages)
   · 여러 기기가 같은 공간을 함께 봄 (3.5초 자동 동기화, 화면이 보일 때만)
   · 체험용 샘플 대기자와의 대화만 이 기기(브라우저) 안에서 흘러감
   ========================================================= */
(function(){
'use strict';

/* 배포된 Apps Script 웹 앱 (/exec) — 사용자가 따로 설정할 필요 없음 */
var GAS_URL='https://script.google.com/macros/s/AKfycbwcVPD5K72dZ_hVBNw3Si16t3ilfy9321df3n1DKlRPxtWTmanqbIyJ1rt6cbonXMbqGQ/exec';

var $=function(s,r){return (r||document).querySelector(s);};
var $$=function(s,r){return [].slice.call((r||document).querySelectorAll(s));};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){
  return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function now(){return Date.now();}
function rnd(a,b){return a+Math.floor(Math.random()*(b-a+1));}
function uid(p){return (p||'x')+now().toString(36)+Math.random().toString(36).slice(2,5);}
function hhmm(t){var d=new Date(t);return ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);}
var PIN='<svg class="pin" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" fill="#ffc46b"/></svg>';

/* 선호: opp(이성) · same(동성) · any(프리). 서로의 선호가 맞을 때만 보이고 첫인사를 주고받을 수 있다 */
var PREF={
  opp:{em:'💞', label:'이성', hint:'이성에게만 첫인사를 주고받아요'},
  same:{em:'🤝', label:'동성', hint:'같은 성별끼리 — 운동·취미 파트너 찾기에도 좋아요'},
  any:{em:'🌈', label:'프리', hint:'남녀 모두에게 열려 있어요'}
};
var PREF_KEYS=['opp','same','any'];
function normPref(p){ return (p==='opp'||p==='same'||p==='any') ? p : 'any'; }
function prefEm(p){ var k=normPref(p); return PREF[k].em+' '+PREF[k].label; }
function prefAccepts(pref, targetG, myG){ if(pref==='opp') return targetG!==myG; if(pref==='same') return targetG===myG; return true; }

/* 공간 성격(mode): free(🌈 자유·기본) · opp(💞 이성 전용) · same(🤝 동성 전용). 비어 있으면 free */
var SPACE_MODE={
  free:{em:'🌈', label:'자유', chip:'🌈 자유 (기본)', desc:'들어온 사람이 보드에서 찾는 사람(이성·동성·프리)을 직접 골라요'},
  opp:{em:'💞', label:'이성 전용', chip:'💞 이성 전용', desc:'이 공간에서는 반대 성별(이성)에게만 첫인사가 오가요'},
  same:{em:'🤝', label:'동성 전용', chip:'🤝 동성 전용', desc:'이 공간에서는 같은 성별(동성)끼리만 첫인사가 오가요'}
};
var MODE_KEYS=['free','opp','same'];
function normMode(m){ return (m==='opp'||m==='same') ? m : 'free'; }
function roomMode(){ return (R && R.space) ? normMode(R.space.mode) : 'free'; }
function modeBadge(m){ var k=normMode(m); return '<span class="badge mode-'+k+'">'+SPACE_MODE[k].em+' '+SPACE_MODE[k].label+'</span>'; }
function modeChips(sel){
  sel=normMode(sel);
  return '<div class="gchips pchips mchips" id="mChips" role="group" aria-label="공간 성격">'+
    MODE_KEYS.map(function(k){
      return '<button type="button" data-m="'+k+'" class="'+(sel===k?'on':'')+'" aria-pressed="'+(sel===k?'true':'false')+'">'+SPACE_MODE[k].chip+'</button>';
    }).join('')+'</div>';
}
function wireMode(sel){
  var md=normMode(sel);
  $$('#sheet #mChips button').forEach(function(btn){
    btn.addEventListener('click',function(){
      md=btn.getAttribute('data-m');
      btn.parentNode.querySelectorAll('button').forEach(function(x){ x.classList.remove('on'); x.setAttribute('aria-pressed','false'); });
      btn.classList.add('on'); btn.setAttribute('aria-pressed','true');
    });
  });
  return function(){ return md; };
}

/* 대표 이모지 추천 칩 — 누르면 입력칸에 채워지고, 직접 입력하면 그 값에 맞춰 강조가 바뀐다 */
var EMOJI_PRESETS=['☕','🏓','🎾','🏃','🏔️','🥂','📚','💘','✨'];
function normEmoji(v){ return String(v==null?'':v).trim().replace(/\uFE0F/g,''); }
function emojiChips(inputId,val){
  var cur=normEmoji(val);
  return '<div class="emj-picks" data-for="'+inputId+'" role="group" aria-label="대표 이모지 추천">'+
    EMOJI_PRESETS.map(function(e){
      var on=normEmoji(e)===cur;
      return '<button type="button" class="emj-chip'+(on?' on':'')+'" data-em="'+e+'" aria-pressed="'+(on?'true':'false')+'" aria-label="대표 이모지 '+e+'">'+e+'</button>';
    }).join('')+'</div>';
}
function wireEmojiChips(inputId){
  var inp=$('#'+inputId); if(!inp) return;
  var box=$('#sheet .emj-picks[data-for="'+inputId+'"]'); if(!box) return;
  var btns=$$('.emj-chip',box);
  function sync(){
    var cur=normEmoji(inp.value);
    btns.forEach(function(b){
      var on=normEmoji(b.getAttribute('data-em'))===cur;
      b.classList.toggle('on',on);
      b.setAttribute('aria-pressed',on?'true':'false');
    });
  }
  box.addEventListener('click',function(ev){
    var b=ev.target && ev.target.closest ? ev.target.closest('.emj-chip') : null;
    if(!b || !box.contains(b)) return;
    inp.value=b.getAttribute('data-em');
    sync();
  });
  inp.addEventListener('input',sync);
  inp.addEventListener('change',sync);
  sync();
}

/* ---------------- 체험용 샘플 상대의 대화 대사 (닉네임으로 찾음) ---------------- */
var DEMO_LINES={
 '필름한장':['반가워요 :) 저는 창가 자리에서 필름 카메라 만지작거리고 있었어요.','여기 말차라떼 진짜 맛있어요. 다음엔 그거 드셔 보세요.','오늘 빛이 예뻐서 사진 몇 장 찍었는데, 보여드려도 돼요?','이 근처에 작은 독립서점도 있어요. 같이 한 바퀴 돌까요?'],
 '원두봉투':['안녕하세요 ㅎㅎ 저는 산미 도는 원두를 좋아해요.','여기 사장님이 내려주시는 커피가 참 좋더라고요.','혹시 재즈 좋아하세요? 요즘 밤마다 듣고 있어요.','다음엔 제가 내리는 커피 한 잔 대접할게요.'],
 '오후세시':['네 시의 카페는 또 다른 얼굴이더라고요 :)','요즘은 이어폰 끼고 글 쓰는 게 제일 좋아요.','혹시 산책 좋아하세요? 저는 서울숲까지 자주 걸어요.','여기 창가 자리, 제가 제일 좋아하는 자리예요.'],
 '모카포트':['필름이랑 디지털 둘 다 쓰는데, 요즘은 필름이 재밌어요.','근처에 작은 전시 하는 곳 있어요. 가 보셨어요?','주말엔 북한산 쪽으로 가끔 올라가요.','사진 취향이 비슷하면 좋겠네요 ㅎㅎ'],
 '책갈피':['시는 잘 몰라도 좋아하는 구절은 있어요 :)','여기 책장 한쪽이 통째로 시집이라 자주 와요.','주말엔 집에서 빵을 구워요. 다음엔 가져올게요.','조용한 대화가 참 좋네요.'],
 '샴페인한잔':['저도 처음이라 조금 떨렸어요 ㅎㅎ','샴페인보다는 화이트 와인을 좋아해요.','올해 본 뮤지컬 중에 제일 좋았던 거 있어요?','이런 자리에서 좋은 사람 만나면 좋겠네요.'],
 '재즈바':['빌 에반스 좋아하세요? 저는 요즘 그쪽만 들어요.','주말엔 한강에서 자전거 타요.','위스키는 스모키한 걸 좋아해요.','음악 얘기하면 저도 모르게 길어지네요 ㅎㅎ'],
 '겨울라떼':['떨림은 같이 나눠요 ㅎㅎ','겨울엔 따뜻한 라떼만 마셔요.','요즘 카페 도장 깨기 중이에요.','같이 가고 싶은 카페 있으면 알려 주세요.'],
 '등산화':['저는 백패킹까지는 아니고 당일 산행을 좋아해요.','캠핑은 은근 손이 많이 가요 ㅎㅎ','드라이브 좋아하세요? 저는 길에서 쉬는 걸 좋아해요.','한 번 같이 가요. 코스는 제가 알아봐 둘게요.'],
 '필름처럼':['저는 클래식 록을 좋아해요. 왕년 얘기지만 ㅎㅎ','동네 독립서점에 자주 가요.','요리는 해 먹는 재미가 있어요.','음악과 밥이 다 해결해 주네요.'],
 '킥보드':['정모는 처음이라 두근거려요 :)','보드게임 좋아하세요? 저는 협력형을 좋아해요.','커피는 아이스 아메리카노만 마셔요.','다음 정모 때도 보면 좋겠네요.'],
 '백패커':['저는 등산보다 캠핑 쪽이에요 ㅎㅎ','사진은 풍경만 찍어요.','산 끝나면 맥주 한 잔이 국룰이죠.','등산 코스 추천해 드릴게요.'],
 '라켓걸':['배드민턴은 한 번 치면 빠져요 ㅎㅎ','주말엔 필라테스 듣고 빵 구워요.','쿠키 굽는 걸 배우는 중인데, 나눠 드릴게요.','한 게임 쳐 주실 수 있어요?'],
 '주말농부':['상추는 진짜 잘 자라요 ㅎㅎ','바둑도 조금 두는데, 실력은 반반이죠.','산에서 내려와 위에서 먹는 라면이 최고예요.','주말에 잠깐 들르세요.'],
 '책수다':['요즘 읽고 있는 책 있어요?','영화는 조용한 것들을 좋아해요.','와인은 가볍게 한 잔 하는 편이에요.','책 얘기하다 보면 시간이 금방 가요.'],
 '창가자리':['반가워요 :) 저는 창가 자리를 좋아해요.','여기 시그니처 메뉴 드셔 보셨어요?','오늘 하루 어땠어요?','다음에 또 봐요!'],
 '오후의책':['안녕하세요 ㅎㅎ 여기 자주 오세요?','요즘 재밌게 본 책 있어요?','조용한 대화가 좋네요.','좋은 저녁 보내세요 :)'],
 '커피한잔':['저도 이 공간 처음이에요 :)','디저트도 괜찮더라고요.','주말엔 보통 뭐 하세요?','다음에 또 인사해요.']
};
var V_COLORS=['rgba(255,92,138,.30),rgba(180,155,255,.22)','rgba(180,155,255,.30),rgba(94,234,212,.18)',
  'rgba(255,196,107,.28),rgba(255,92,138,.18)','rgba(94,234,212,.24),rgba(120,170,255,.18)'];

var ERRMSG={
 'no-space':'그 공간을 찾지 못했어요',
 'need-checkin':'먼저 대기 등록을 해 주세요',
 'no-target':'상대 카드가 이미 내려갔어요',
 'already':'이미 첫인사를 보낸 상대예요',
 'already-responded':'이미 처리한 신청이에요',
 'forbidden':'이 권한이 없어요',
 'not-open':'지금은 열려 있지 않은 대화방이에요',
 'text-too-short':'내용을 조금 더 적어 주세요',
 'exists':'이미 쓰고 있는 공간 코드예요',
 'bad-code':'코드는 숫자·영문 4자리로 정해 주세요',
 'name-too-short':'공간 이름을 2자 이상 적어 주세요',
 'no-greeting':'신청을 찾지 못했어요',
 'self':'자기 자신에게는 첫인사를 보낼 수 없어요',
 'pref-mismatch':'서로의 선호가 지금은 맞지 않아요',
 'busy':'지금 다른 사람과 대화 중이에요',
 'sender-busy':'대화 중에는 첫인사를 보낼 수 없어요 — 대화를 정리한 뒤 다시 보내 주세요',
 'bad-pin':'운영자 PIN이 맞지 않아요',
 'place-too-short':'장소·주소를 2자 이상 적어 주세요',
 'dup-request':'같은 이름의 개설 신청이 이미 접수됐어요 — 운영자 확인을 기다려 주세요',
 'no-request':'신청을 찾지 못했어요 — 이미 처리됐을 수 있어요',
 'no-code':'공간 코드를 만들지 못했어요 — 다른 코드를 적어 주세요',
 'still-pending':'운영자 확인을 기다리는 신청이에요',
 'offline':'서버에 연결하지 못했어요'
};
function errMsg(code){ return ERRMSG[code]||'처리하지 못했어요 ('+esc(code)+')'; }

/* ---------------- 이 기기 구분값 ---------------- */
var CID_KEY='heremeet.cid.v1', LAST_KEY='heremeet.last.v1', DEMO_KEY='heremeet.demo.v1', PROFILE_KEY='heremeet.profile.v1';
var CID=(function(){
  try{ var v=localStorage.getItem(CID_KEY);
    if(!v){ v='c'+now().toString(36)+Math.random().toString(36).slice(2,8); localStorage.setItem(CID_KEY,v); }
    return v;
  }catch(e){ return 'c'+Math.random().toString(36).slice(2,12); }
})();

/* ---------------- 체험(로컬) 저장소 ---------------- */
var demoAll={};
try{ demoAll=JSON.parse(localStorage.getItem(DEMO_KEY)||'{}')||{}; }catch(e){ demoAll={}; }
function demoSave(){ try{ localStorage.setItem(DEMO_KEY,JSON.stringify(demoAll)); }catch(e){} }
function D(){
  var code=R.space?R.space.code:'';
  if(!code) return {sent:{},reqs:[],threads:{},dashAt:0};
  if(!demoAll[code]) demoAll[code]={sent:{},reqs:[],threads:{},dashAt:0};
  var d=demoAll[code];
  d.sent=d.sent||{}; d.reqs=d.reqs||[]; d.threads=d.threads||{};
  return d;
}

/* 마지막에 쓴 내 소개 — 다른 공간에서 다시 등록할 때 미리 채워 둔다 */
function savedProfile(){
  try{ var p=JSON.parse(localStorage.getItem(PROFILE_KEY)||'null'); return (p&&p.nick)?p:null; }catch(e){ return null; }
}
function saveProfile(p){ try{ localStorage.setItem(PROFILE_KEY,JSON.stringify(p)); }catch(e){} }
var PREF_KEY='heremeet.pref.v1';
function savedPref(){
  try{ var v=localStorage.getItem(PREF_KEY); if(v==='opp'||v==='same'||v==='any') return v; }catch(e){}
  var sp=savedProfile();
  if(sp && (sp.pref==='opp'||sp.pref==='same'||sp.pref==='any')) return sp.pref;
  return 'any';   /* 처음 오는 사람의 기본 선호 — 프리(🌈 자유 공간에서 모두에게 열려 있음) */
}
function savePref(p){ try{ localStorage.setItem(PREF_KEY,p); }catch(e){} }
var localPref=savedPref();
/* 입구(공간 코드 입력)에서 고른 내 성별 — 세션·기기에 기억해 두고, 보드 필터와 대기 등록에 미리 채운다 */
var GENDER_KEY='heremeet.gender.v1';
function savedGender(){
  try{ var v=localStorage.getItem(GENDER_KEY); if(v==='F'||v==='M') return v; }catch(e){}
  var sp=savedProfile();
  return (sp && (sp.gender==='F'||sp.gender==='M')) ? sp.gender : '';
}
function saveGender(g){ try{ localStorage.setItem(GENDER_KEY,g); }catch(e){} }
var localGender=savedGender();
/* 입구에서 적은 닉네임 — 대기 등록·첫인사에 미리 채운다 */
var NICK_KEY='heremeet.nick.v1';
function savedNick(){
  try{ var v=localStorage.getItem(NICK_KEY); if(v) return v; }catch(e){}
  var sp=savedProfile();
  return (sp && sp.nick) ? sp.nick : '';
}
function saveNick(n){ try{ localStorage.setItem(NICK_KEY,n); }catch(e){} }
var localNick=savedNick();
function profileOf(me){
  if(!me) return null;
  return {nick:me.nick,gender:me.gender,pref:normPref(me.pref),age:me.age,hint:me.hint,hi:me.hi,tags:String(me.tags||'').split(',').map(function(t){return t.trim();}).filter(Boolean)};
}

/* ---------------- 서버 통신 (JSONP: CORS 걱정 없이 어디서나) ---------------- */
var jsonpSeq=0;
function gasCall(action,payload,timeoutMs){
  payload=payload||{};
  return new Promise(function(resolve,reject){
    var cb='__hm'+(++jsonpSeq);
    var done=false, s=document.createElement('script');
    var timer=setTimeout(function(){
      if(done) return; done=true; cleanup(); reject(new Error('timeout'));
    }, timeoutMs||18000);
    function cleanup(){
      try{ delete window[cb]; }catch(e){ window[cb]=undefined; }
      if(s && s.parentNode) s.parentNode.removeChild(s);
      clearTimeout(timer);
    }
    window[cb]=function(data){ if(done) return; done=true; cleanup(); resolve(data); };
    var qs=['action='+encodeURIComponent(action),'callback='+cb,'_='+now()+rnd(100,999)];
    Object.keys(payload).forEach(function(k){
      if(k==='action') return;   /* RPC 동작 이름과 겹치지 않게 */
      if(payload[k]===undefined||payload[k]===null) return;
      qs.push(encodeURIComponent(k)+'='+encodeURIComponent(payload[k]));
    });
    s.src=GAS_URL+'?'+qs.join('&');
    s.onerror=function(){ if(done) return; done=true; cleanup(); reject(new Error('network')); };
    document.head.appendChild(s);
  });
}
var lastPing=0;
function api(action,payload){
  return gasCall(action,payload).then(function(r){
    if(r && r.ok){ lastPing=now(); if(R.status!=='ok'){ R.status='ok'; } return r; }
    if(r && r.error==='timeout'||r && r.error==='network') throw new Error('offline');
    return r||{ok:false,error:'empty'};
  });
}

/* ---------------- 원격 상태 ---------------- */
var R={status:'connecting', space:null, checkins:[], meId:null, me:null,
  outgoing:{}, incoming:[], history:[], threads:[], spaces:[], at:0};
var wantCode='';   /* 지금 화면이 보여야 하는 공간 코드 — 늦게 온 다른 공간 응답을 걸러냄 */
var spaceEnterStarted=false;   /* 입장 시도를 이미 시작했는지 — ?space= 링크 처리와 겹쳐 다시 입장하지 않게 */
var view='home', onlyAvail=false, curThread=null, typingFor=null;
var seen={incoming:0, threads:{}, space:''};
var prefHold=null;   /* 선호를 바꾼 직후, 늦게 도착한 예전 서버 응답이 되돌리지 않게 잠시 지켜 준다 */

function hasVirtual(){ return R.checkins.some(function(c){return c.virtual;}); }
function myThreads(){ return R.threads; }
function srvThread(gid){ for(var i=0;i<R.threads.length;i++){ if(R.threads[i].greetingId===gid) return R.threads[i]; } return null; }
function demoThreadsList(){
  var d=D(), out=[];
  Object.keys(d.threads).forEach(function(id){
    var t=d.threads[id]; var peer=checkinById(t.withId);
    out.push({kind:'demo', id:id, greetingId:id, peer:peer, msgs:t.msgs||[], openedAt:t.openedAt||now()});
  });
  return out;
}
function checkinById(id){
  for(var i=0;i<R.checkins.length;i++){ if(R.checkins[i].id===id) return R.checkins[i]; }
  if(R.me && R.me.id===id) return R.me;
  return null;
}
/* ---------------- 선호(이성·동성·프리) ---------------- */
function meGender(){
  if(R.me) return R.me.gender==='M'?'M':'F';
  if(localGender) return localGender;
  var sp=savedProfile();
  return (sp && sp.gender) ? (sp.gender==='M'?'M':'F') : null;
}
/* 입구 화면의 내 성별 버튼에 표시할 값 ('' 이면 아직 안 고름) */
function entryGender(){ return R.me ? (R.me.gender==='M'?'M':'F') : localGender; }
function entryNickValue(){
  var ni=$('#entryNick');
  if(ni && document.activeElement===ni && ni.value.trim()) return ni.value.trim();
  if(R.me && R.me.nick) return R.me.nick;
  return localNick || '';
}
function renderEntryPref(){
  var eg=$('#entryGender'); if(!eg) return;
  var g=entryGender();
  var ni=$('#entryNick');
  if(ni && document.activeElement!==ni){ var nv=entryNickValue(); if(nv) ni.value=nv; }
  $$('#entryGender button').forEach(function(b){ var on=b.getAttribute('data-g')===g; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on?'true':'false'); });
}
function myPref(){
  /* 이성 전용·동성 전용 공간(보드)에서는 찾는 사람이 그 공간 성격으로 고정된다 */
  if(R && R.space && view!=='home'){ var rm=normMode(R.space.mode); if(rm!=='free') return rm; }
  return R.me ? normPref(R.me.pref) : normPref(localPref);
}
/* 상대가 내 선호에 맞고, 내가 상대의 선호에도 맞는지 (서로 맞을 때만 보인다) */
function compatibleWithMe(m){
  var g=meGender(); if(!g) return true;
  var mg=(m.gender==='M'?'M':'F'), p=myPref();
  return prefAccepts(p, mg, g) && prefAccepts(normPref(m.pref), g, mg);
}
function prefBadge(pref){
  var k=normPref(pref);
  return '<span class="badge pref-'+k+'">'+PREF[k].em+' '+PREF[k].label+'</span>';
}
/* 이 사람과 이미 열린 대화방(서버/체험) */
function threadWith(cid_){
  for(var i=0;i<R.threads.length;i++){
    var t=R.threads[i];
    if(t.peer && t.peer.id===cid_) return {kind:'srv', id:t.greetingId, greetingId:t.greetingId, peer:t.peer, msgs:t.msgs||[]};
  }
  var dl=demoThreadsList();
  for(var j=0;j<dl.length;j++){ if(dl[j].peer && dl[j].peer.id===cid_) return dl[j]; }
  return null;
}
function currentThread(){
  if(!curThread) return null;
  if(curThread.kind==='srv'){
    var t=srvThread(curThread.id);
    return t?{kind:'srv', id:t.greetingId, greetingId:t.greetingId, peer:t.peer, msgs:t.msgs||[]}:null;
  }
  var d=D(), t2=d.threads[curThread.id];
  return t2?{kind:'demo', id:curThread.id, greetingId:curThread.id, peer:checkinById(t2.withId), msgs:t2.msgs||[]}:null;
}

/* ---------------- 토스트 ---------------- */
var tTimer;
function toast(msg){
  var t=$('#toast');
  t.classList.toggle('top', $('#sheet').classList.contains('open') || $('#chatOverlay').classList.contains('open'));
  t.textContent=msg; t.classList.add('on');
  clearTimeout(tTimer); tTimer=setTimeout(function(){ t.classList.remove('on'); },2700);
}

/* ---------------- 시트(바텀시트) ---------------- */
var sheetState={gender:'F'}, sheetCleanup=null;
function runSheetCleanup(){
  var f=sheetCleanup; sheetCleanup=null;
  if(f){ try{ f(); }catch(e){} }
}
function sheet(html,onClose){
  var w=$('#sheet');
  runSheetCleanup();
  sheetCleanup=onClose||null;
  w.innerHTML='<div class="sh-back"></div><div class="sh-panel"><div class="sh-grab"></div>'+html+'</div>';
  w.classList.add('open');
  w.querySelector('.sh-back').addEventListener('click',closeSheet);
  w.querySelector('.sh-panel').scrollTop=0;
}
function closeSheet(){
  var w=$('#sheet');
  w.classList.remove('open');
  runSheetCleanup();
  setTimeout(function(){ if(!w.classList.contains('open')) w.innerHTML=''; },240);
}

/* ---------------- 연결 상태 배너 ---------------- */
function statusHTML(){
  var s=R.status;
  if(s==='ok'){
    return '<span>🟢</span><div><b>실시간 서버 연결됨</b> — 같은 공간의 사람들과 3~4초 안에 자동으로 이어져요. 새로고침하지 않아도 첫인사·수락·대화가 바로 뜹니다.'+
      (R.at?' <span class="dim">· '+hhmm(R.at)+' 동기화</span>':'')+'</div>';
  }
  if(s==='error') return '<span>🟠</span><div><b>서버 응답이 잠시 늦어요</b> — 자동으로 다시 시도합니다. 계속되면 잠시 후 새로고침해 주세요.</div>';
  if(s==='offline') return '<span>🔴</span><div><b>실시간 서버에 연결하지 못했어요</b> — 인터넷 상태를 확인해 주세요. 연결되면 자동으로 이어집니다.</div>';
  return '<span>🟡</span><div><b>실시간 서버에 연결하는 중…</b> 잠시만 기다려 주세요.</div>';
}
function renderStatus(){
  $$('.srv-banner').forEach(function(el){
    el.innerHTML=statusHTML();
    el.classList.toggle('warn', R.status!=='ok');
    el.classList.toggle('ok', R.status==='ok');
  });
}

/* ---------------- 홈 ---------------- */
function loadSpaces(){
  return api('listSpaces').then(function(r){
    if(r&&r.ok){ R.spaces=r.spaces||[]; if(view==='home') renderHome(); }
  },function(){ R.status='offline'; renderStatus(); });
}
function renderHome(){
  renderStatus();
  renderEntryPref();
  var list=R.spaces||[];
  $('#spaceList').innerHTML=list.map(function(s){
    return '<button class="space-card" data-enter="'+esc(s.code)+'">'+
      '<span class="sp-em">'+esc(s.em||'📍')+'</span>'+
      '<span class="sp-txt"><b>'+esc(s.name)+'</b><i>'+modeBadge(s.mode)+' '+esc(s.place||'')+'</i></span>'+
      '<span class="sp-live"><b>'+(s.waiting||0)+'</b>명 대기</span>'+
      '<span class="chev">›</span></button>';
  }).join('') || '<div class="empty">'+(R.status==='ok'?'아직 열린 공간이 없어요. 아래 <b>＋ 공간 개설 신청하기</b>로 신청해 보세요.':'공간 목록을 불러오는 중이에요…')+'</div>';
}

/* ---------------- 보드 ---------------- */
function renderBoard(){
  if(!R.space){ go('home'); return; }
  $('#bName').textContent=R.space.name;
  $('#bPlace').textContent=(R.space.place||'')+' · 코드 '+R.space.code;
  renderStatus();
  renderMyPanel();
  renderPrefBar();
  renderList();
  var pend=incomingPending().length;
  var fab=$('#inboxFab');
  fab.classList.toggle('hidden', !R.me || pend===0);
  $('#inboxCount').textContent=pend;
}
function incomingPending(){
  var out=(R.incoming||[]).map(function(x){ return {kind:'srv', id:x.greetingId, text:x.text, at:x.at, peer:x.peer}; });
  D().reqs.filter(function(r){return r.status==='pending';}).forEach(function(r){
    out.push({kind:'demo', id:r.id, text:r.text, at:r.at, peer:checkinById(r.fromId)});
  });
  return out.sort(function(a,b){return b.at-a.at;});
}
function incomingHistory(){
  var out=(R.history||[]).map(function(x){ return {kind:'srv', id:x.greetingId, status:x.status, text:x.text, at:x.at, peer:x.peer}; });
  D().reqs.filter(function(r){return r.status!=='pending';}).forEach(function(r){
    out.push({kind:'demo', id:r.id, status:r.status, text:r.text, at:r.at, peer:checkinById(r.fromId)});
  });
  return out.sort(function(a,b){return b.at-a.at;});
}

function renderMyPanel(){
  var el=$('#myPanel'), me=R.me;
  if(!me){
    el.innerHTML='<div class="my-cta">'+
      '<div><b>🙋 대시 기다리는 중?</b><p>지금 이 공간에 대기 등록을 하면, 사람들이 당신의 힌트를 보고 첫인사를 보낼 수 있어요. 먼저 다가가지 않아도 됩니다. <b style="color:#ffd9e4">찾는 사람(💞 이성 · 🤝 동성 · 🌈 프리)</b>도 고를 수 있어요.</p></div>'+
      '<button class="btn primary wide" data-act="register">대기 등록하고 첫인사 받기</button></div>';
    return;
  }
  var waiting=D().dashAt && D().dashAt>now();
  var busy=me.status==='busy';
  el.innerHTML='<div class="my-card">'+
    '<div class="my-top"><div class="ava">'+(me.emoji||'🙋')+'</div><div style="flex:1;min-width:0">'+
      '<div class="mc-name">'+esc(me.nick)+' <span class="badge mine">내 카드</span> '+prefBadge(me.pref)+' '+
        (busy?'<span class="badge busy"><i class="dot"></i>대화 중</span>':'<span class="badge avail"><i class="dot"></i>대시 기다리는 중</span>')+
      '</div>'+
      '<div class="mc-meta">'+(me.gender==='F'?'여성':'남성')+' · '+esc(me.age)+' · '+prefEm(me.pref)+' 선호</div></div></div>'+
    '<div class="mc-hint">'+PIN+esc(me.hint)+'</div>'+
    '<p class="mc-hi">“'+esc(me.hi)+'”</p>'+
    '<div class="mc-tags">'+String(me.tags||'').split(',').filter(Boolean).map(function(t){return '<span class="tag">#'+esc(t.trim())+'</span>';}).join('')+'</div>'+
    '<div class="my-acts">'+
      (hasVirtual()?'<button class="btn sm primary" data-act="dash"'+(waiting?' disabled':'')+'>'+(waiting?'⏳ 누군가 인사를 준비 중…':'✨ 체험용 대시 받아보기')+'</button>':'')+
      '<button class="btn sm soft" data-act="edit">수정</button>'+
      '<button class="btn sm ghost" data-act="unreg">대기 취소</button>'+
    '</div></div>';
}

function filteredMembers(){
  return (R.checkins||[]).filter(function(m){
    if(!compatibleWithMe(m)) return false;
    if(onlyAvail && m.status!=='available') return false;
    return true;
  });
}
function renderPrefBar(){
  var box=$('#prefChips'); if(!box) return;
  var mode=roomMode(), locked=(mode!=='free');
  var p=locked?mode:myPref(), g=meGender();
  $$('#prefChips .pchip').forEach(function(b){
    var on=b.getAttribute('data-p')===p;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', on?'true':'false');
    b.disabled=locked;
    b.setAttribute('aria-disabled', locked?'true':'false');
  });
  var badge=$('#roomModeBadge');
  if(badge){
    if(locked){
      badge.innerHTML='<div class="roommode '+mode+'" role="status"><span class="rm-em">'+SPACE_MODE[mode].em+'</span><div>'+
        '<b>'+SPACE_MODE[mode].em+' '+SPACE_MODE[mode].label+' 공간</b>'+
        '<span class="rm-desc">'+SPACE_MODE[mode].desc+'. 찾는 사람은 「'+PREF[mode].em+' '+PREF[mode].label+'」으로 자동 고정되고 바꿀 수 없어요.</span></div></div>';
      badge.classList.remove('hidden');
    } else { badge.innerHTML=''; badge.classList.add('hidden'); }
  }
  var lbl=$('#prefLbl');
  if(lbl) lbl.textContent = locked ? ('내가 찾는 사람 · '+SPACE_MODE[mode].em+' '+SPACE_MODE[mode].label+' 고정 🔒') : '내가 찾는 사람';
  var hint=$('#prefHint'); if(!hint) return;
  if(locked){ hint.textContent=SPACE_MODE[mode].em+' '+SPACE_MODE[mode].label+' 공간 — '+PREF[mode].em+' '+PREF[mode].label+'에게만 첫인사가 오가요'; }
  else if(!g){ hint.textContent='대기 등록을 하면 내 성별에 맞춰 선호가 적용돼요'; }
  else if(R.me){ hint.textContent=PREF[p].hint+' · 바꾸면 내 카드에 바로 반영돼요'; }
  else { hint.textContent=PREF[p].hint; }
}
function setPref(p){
  p=normPref(p);
  if(R.space && roomMode()!=='free'){
    var rm=roomMode();
    toast(SPACE_MODE[rm].em+' '+SPACE_MODE[rm].label+' 공간이라 찾는 사람은 '+PREF[rm].em+' '+PREF[rm].label+'으로 고정돼 있어요');
    renderPrefBar(); return;
  }
  if(p===myPref()){ localPref=p; savePref(p); renderPrefBar(); renderList(); return; }
  localPref=p; savePref(p);
  if(!R.me){ renderPrefBar(); renderList(); return; }
  var prev=normPref(R.me.pref), me=R.me;
  prefHold={pref:p, until:now()+15000};
  me.pref=p; renderPrefBar(); renderList(); renderMyPanel();   /* 낙관적 반영 */
  api('registerCheckin',{code:R.space.code, clientId:CID, nick:me.nick, gender:me.gender, age:me.age,
    emoji:me.emoji||'🙋', hint:me.hint, hi:me.hi, tags:me.tags||'', pref:p}).then(function(r){
      if(!r||!r.ok){ if(prefHold && prefHold.pref===p) prefHold=null; me.pref=prev; toast(errMsg((r&&r.error)||'error')); renderBoard(); return; }
      prefHold={pref:p, until:now()+8000};
      toast('찾는 사람을 '+PREF[p].em+' '+PREF[p].label+(p==='any'?'로':'으로')+' 바꿨어요');
      syncSpace(R.space.code);
    },function(){
      if(prefHold && prefHold.pref===p) prefHold=null;
      me.pref=prev; toast('선호를 바꾸지 못했어요 — 연결을 확인해 주세요'); renderBoard();
    });
}
function renderList(){
  var arr=filteredMembers().sort(function(a,c){
    return (a.status==='available'?0:1)-(c.status==='available'?0:1) || (a.virtual?1:0)-(c.virtual?1:0);
  });
  var g=meGender(), mp=myPref();
  $('#listCount').textContent=g ? (PREF[mp].em+' '+PREF[mp].label+' · 서로 맞는 대기자 '+arr.length+'명') : ('대시 기다리는 중 · '+arr.length+'명');
  if(!arr.length){
    $('#memberList').innerHTML='<div class="empty">'+(g
      ? '지금은 내 선호( '+PREF[mp].em+' '+PREF[mp].label+' )와 서로 맞는 대기자가 없어요.<br>위에서 다른 선호를 골라 보거나, 맞는 사람이 들어오면 여기에 나타납니다.'
      : '아직 이 필터에 맞는 대기자가 없어요.<br>대화 가능한 사람이 들어오면 여기에 나타납니다.')+'</div>';
    return;
  }
  $('#memberList').innerHTML=arr.map(function(m,idx){
    var busy=m.status==='busy';
    var th=threadWith(m.id);
    var out=R.outgoing[m.id];
    var dSent=D().sent[m.id];
    var act='';
    if(th){ act='<button class="btn sm ok" data-chat="'+esc(th.kind)+':'+esc(th.id)+'">💬 대화 열기</button>'; }
    else if(out && (out.status==='matched_other' || (out.status==='pending' && busy))){ act='<button class="btn sm soft" disabled>다른 분과 매칭됨</button>'; }
    else if(out && out.status==='pending'){ act='<button class="btn sm soft" disabled>답을 기다리는 중…</button>'; }
    else if(out && out.status==='passed'){ act='<button class="btn sm soft" disabled>정중히 거절됨</button>'; }
    else if(out && out.status==='cleared'){ act='<button class="btn sm soft" disabled>기록을 비운 상대</button>'; }
    else if(dSent && dSent.status==='pending'){ act='<button class="btn sm soft" disabled>답을 기다리는 중…</button>'; }
    else if(dSent && dSent.status==='passed'){ act='<button class="btn sm soft" disabled>정중히 거절됨</button>'; }
    else if(busy || (R.me && R.me.status==='busy')){ act='<button class="btn sm soft" disabled>대화 중</button>'; }
    else { act='<button class="btn sm primary" data-ask="'+esc(m.id)+'">첫인사 신청</button>'; }
    var col=V_COLORS[idx%V_COLORS.length];
    var tags=String(m.tags||'').split(',').filter(function(t){return t.trim();}).slice(0,4);
    return '<article class="mcard'+(busy?' busy':'')+'">'+
      '<div class="mc-top">'+
        '<div class="ava" style="background:linear-gradient(150deg,'+col+')">'+esc(m.emoji||'🙂')+'</div>'+
        '<div style="flex:1;min-width:0">'+
          '<div class="mc-name">'+esc(m.nick)+' '+prefBadge(m.pref)+' '+
            (m.virtual?'<span class="badge wait">샘플</span>':'')+
            (busy?'<span class="badge busy"><i class="dot"></i>대화 중</span>':'<span class="badge avail"><i class="dot"></i>대화 가능</span>')+
          '</div>'+
          '<div class="mc-meta">'+(m.gender==='F'?'여성':'남성')+' · '+esc(m.age)+'</div>'+
        '</div></div>'+
      '<div class="mc-hint">'+PIN+esc(m.hint)+'</div>'+
      '<p class="mc-hi">“'+esc(m.hi)+'”</p>'+
      '<div class="mc-tags">'+tags.map(function(t){return '<span class="tag">#'+esc(t.trim())+'</span>';}).join('')+'</div>'+
      '<div class="mc-act">'+act+'</div></article>';
  }).join('');
}

/* ---------------- 받은 신청함 ---------------- */
function renderInbox(){
  $('#inboxSub').textContent=(R.space?R.space.name:'')+' · 나에게 온 첫인사';
  var pend=incomingPending(), hist=incomingHistory();
  var html='';
  if(!R.me){
    html='<div class="empty">먼저 보드에서 <b>대기 등록</b>을 해 주세요.<br>등록하면 이곳으로 첫인사가 도착합니다.</div>';
  }else if(!pend.length){
    html='<div class="empty">아직 도착한 첫인사가 없어요.<br>대기 중이면 상대가 인사를 보내는 순간 자동으로 여기에 뜹니다.</div>'+
      (hasVirtual()?'<div class="empty" style="margin-top:10px">혼자 흐름을 확인하려면 보드의 <b>✨ 체험용 대시 받아보기</b>를 눌러 보세요.</div>':'');
  }
  html+=pend.map(function(r){
    var m=r.peer||{nick:'알 수 없음',gender:'F',age:'',emoji:'🙂',hint:''};
    return '<div class="req-card">'+
      '<div class="mc-top"><div class="ava">'+esc(m.emoji||'🙂')+'</div>'+
        '<div style="flex:1;min-width:0"><div class="mc-name">'+esc(m.nick)+' '+prefBadge(m.pref)+' <span class="badge wait">첫인사 도착</span>'+
          (r.kind==='demo'?' <span class="badge">체험</span>':'')+'</div>'+
        '<div class="mc-meta">'+(m.gender==='F'?'여성':'남성')+' · '+esc(m.age||'')+' · '+hhmm(r.at)+'</div></div></div>'+
      (m.hint?'<div class="mc-hint">'+PIN+esc(m.hint)+'</div>':'')+
      '<p class="req-quote">“'+esc(r.text)+'”</p>'+
      '<div class="req-acts">'+
        '<button class="btn sm primary" data-accept="'+esc(r.kind)+':'+esc(r.id)+'">수락하고 대화 열기</button>'+
        '<button class="btn sm ghost" data-pass="'+esc(r.kind)+':'+esc(r.id)+'">정중히 패스</button>'+
      '</div></div>';
  }).join('');
  if(hist.length){
    html+='<div class="sec-head" style="margin-top:20px"><h2>지난 신청</h2><span>'+hist.length+'건</span></div>';
    html+=hist.map(function(r){
      var m=r.peer||{nick:'알 수 없음'};
      var label=r.status==='passed'?'정중히 패스함':(r.status==='accepted'?'수락함':(r.status==='matched_other'?'다른 분과 매칭':'종료'));
      return '<div class="hist"><span style="flex:1">'+esc(m.nick)+' · “'+esc(String(r.text).slice(0,22))+(String(r.text).length>22?'…':'')+'”</span><span>'+label+'</span></div>';
    }).join('');
  }
  $('#inboxBody').innerHTML=html;
}

/* ---------------- 대화방 ---------------- */
function openChat(kind,id){
  var t=null;
  if(kind==='srv'){ t=srvThread(id); }
  else { var d=D().threads[id]; if(d) t={kind:'demo', id:id}; }
  if(!t){ toast('대화방을 찾지 못했어요'); return; }
  curThread={kind:kind, id:id};
  $('#chatOverlay').classList.add('open');
  $('#chatOverlay').setAttribute('aria-hidden','false');
  renderChat(true);
}
function closeChat(){
  $('#chatOverlay').classList.remove('open');
  $('#chatOverlay').setAttribute('aria-hidden','true');
  curThread=null; typingFor=null;
  if(view==='board') renderBoard();
  if(view==='inbox') renderInbox();
}
function renderChat(forceBottom){
  var t=currentThread();
  var el=$('#chatBody');
  if(!t){ el.innerHTML=''; return; }
  var atBottom=forceBottom || (el.scrollHeight-el.scrollTop-el.clientHeight<50);
  var m=t.peer||{nick:'상대',gender:'F',age:'',emoji:'🙂',hint:''};
  $('#chatAva').textContent=m.emoji||'🙂';
  $('#chatName').textContent=m.nick;
  $('#chatMeta').textContent=(m.gender==='F'?'여성':'남성')+' · '+prefEm(m.pref)+' · '+(m.age||'')+' · '+(m.hint||'')+(t.kind==='demo'?' · 체험 대화':'');
  var body='<div class="chat-note">'+(t.kind==='demo'
      ? '체험용 샘플 상대와의 연습 대화예요. 실제 상대와의 대화는 서버로 실시간 전달됩니다.'
      : '상대가 수락해서 열린 1:1 대화예요.<br>새 메시지는 새로고침 없이 자동으로 도착해요. [기록 비우기]를 누르면 완전히 사라져요.')+'</div>';
  body+=t.msgs.map(function(msg){
    return '<div class="msg '+(msg.who==='me'?'me':'them')+'"><div class="bub">'+esc(msg.text)+'</div><time>'+hhmm(msg.at)+'</time></div>';
  }).join('');
  if(typingFor===t.id) body+='<div class="typing"><i></i><i></i><i></i></div>';
  el.innerHTML=body;
  var quick=['안녕하세요 :)','여기 분위기 좋네요','혹시 자주 오세요?','오늘 뭐 하세요?'];
  $('#chatQuick').innerHTML=quick.map(function(q){return '<button type="button" data-q="'+esc(q)+'">'+esc(q)+'</button>';}).join('');
  if(atBottom) el.scrollTop=el.scrollHeight;
}
function sendMsg(text){
  text=String(text||'').trim(); if(!text) return;
  var t=currentThread(); if(!t) return;
  if(t.kind==='srv'){
    var box=$('#chatInput'); if(box){ box.disabled=true; }
    api('sendMessage',{greetingId:t.greetingId, clientId:CID, text:text}).then(function(r){
      if(box) box.disabled=false;
      if(!r||!r.ok){ toast(errMsg((r&&r.error)||'error')); return; }
      syncSpace(R.space.code).then(function(){ renderChat(true); });
    },function(){
      if(box) box.disabled=false;
      toast('메시지를 보내지 못했어요 — 연결을 확인해 주세요');
    });
    return;
  }
  /* 체험 대화: 이 기기 안에서만 */
  var d=D(), th=d.threads[t.id];
  th.msgs.push({who:'me',text:text,at:now()});
  demoSave(); renderChat(true);
  var peer=checkinById(th.withId);
  if(peer && peer.virtual) scheduleDemoReply(t.id, peer);
}
function scheduleDemoReply(tid, peer){
  typingFor=tid; if(curThread&&curThread.id===tid) renderChat();
  setTimeout(function(){
    if(typingFor===tid) typingFor=null;
    var d=D(), th=d.threads[tid]; if(!th) return;
    var lines=DEMO_LINES[peer.nick]||['그쵸? ㅎㅎ','저도 그렇게 생각해요.','이 얘기 계속하고 싶네요 :)'];
    if(th.ridx==null) th.ridx=0;
    var line = th.ridx<lines.length ? lines[th.ridx] : ['그쵸? ㅎㅎ','저도 그렇게 생각해요.','조심스럽게 물어봐도 될까요? 오늘 몇 시까지 계세요?','이 얘기 계속하고 싶네요 :)'][rnd(0,3)];
    th.ridx++;
    th.msgs.push({who:'them',text:line,at:now()});
    demoSave();
    if(curThread && curThread.id===tid) renderChat(true);
  }, rnd(1100,2400));
}

/* ---------------- 동기화 ---------------- */
var lastSig='';
function applyRemote(r){
  R.status='ok'; R.at=now();
  var prevSpace=R.space?R.space.code:'';
  var prevIncoming=(R.incoming||[]).length;
  var prevThreads={};
  (R.threads||[]).forEach(function(t){ prevThreads[t.greetingId]=t.msgs.length; });
  R.space=r.space; R.checkins=r.checkins||[]; R.meId=r.meId||null; R.me=r.me||null;
  wantCode=r.space.code;
  if(prefHold && R.me){
    if(normPref(R.me.pref)===prefHold.pref) prefHold=null;      /* 서버가 새 선호를 확인해 줬다 */
    else if(now()<prefHold.until) R.me.pref=prefHold.pref;      /* 늦게 도착한 예전 응답은 무시 */
    else prefHold=null;
  }
  R.outgoing=r.outgoing||{}; R.incoming=r.incoming||[]; R.history=r.history||[]; R.threads=r.threads||[];
  renderStatus();

  /* 내용이 그대로면 다시 그리지 않는다 — 3.5초마다 화면을 갈아끼우면 누르던 버튼이 씹힐 수 있음 */
  var sig=JSON.stringify([
    R.meId,
    R.space?R.space.mode:'',
    R.me?[R.me.nick,R.me.status,R.me.gender,R.me.pref,R.me.age,R.me.hint,R.me.hi,R.me.tags].join('|'):'',
    R.checkins.map(function(c){ return [c.id,c.nick,c.status,c.gender,c.pref,c.hint,c.hi,c.tags,c.virtual?1:0].join('|'); }),
    R.incoming.map(function(x){ return x.greetingId+'/'+(x.peer?x.peer.id:''); }),
    R.outgoing,
    R.threads.map(function(t){ return t.greetingId+':'+t.msgs.length; })
  ]);
  var changed = (sig!==lastSig) || (prevSpace!==R.space.code);
  lastSig=sig;

  var first = (prevSpace!==R.space.code);
  /* 새 첫인사 알림 */
  if(!first && R.incoming.length>prevIncoming && view!=='inbox'){
    toast('💌 새로운 첫인사가 도착했어요');
  }
  /* 새로 열린 대화방 알림 */
  if(!first){
    R.threads.forEach(function(t){
      if(prevThreads[t.greetingId]===undefined && t.msgs.length){
        if(!(curThread && curThread.kind==='srv' && curThread.id===t.greetingId)){
          toast('💬 '+(t.peer?t.peer.nick:'상대')+'님과 대화가 열렸어요');
        }
      }
    });
  }
  if(changed){
    if(view==='board') renderBoard();
    else if(view==='inbox') renderInbox();
    else if(view==='home') renderHome();
  }
  /* 상대가 기록을 비워 대화방이 사라졌으면 화면도 닫아 준다 */
  if(curThread && curThread.kind==='srv' && !srvThread(curThread.id)){
    var wasOpen=$('#chatOverlay').classList.contains('open');
    closeChat();
    if(wasOpen) toast('상대가 대화 기록을 비웠어요 — 대화방이 닫혔어요');
    return;
  }
  if(curThread && curThread.kind==='srv'){
    if($('#chatOverlay').classList.contains('open')) renderChat();
  }
}
function syncSpace(code){
  if(!code) return Promise.resolve(null);
  return gasCall('getSpace',{code:code, clientId:CID}).then(function(r){
    if(!r || !r.ok){ R.status='error'; renderStatus(); return r; }
    if(wantCode && r.space && r.space.code!==wantCode) return r;  /* 늦게 도착한 예전 공간 응답은 버림 */
    applyRemote(r);
    return r;
  },function(){ R.status='offline'; renderStatus(); });
}

/* ---------------- 체험(로컬) 타이머 ---------------- */
function demoTick(){
  var d=D(), changed=false, code=R.space?R.space.code:'';
  if(!code) return;
  if(d.dashAt && now()>=d.dashAt){
    d.dashAt=0;
    var myG=meGender();
    /* 내 선호와 상대의 선호가 서로 맞는 샘플 대기자만 첫인사를 건넨다 */
    var pool=R.checkins.filter(function(m){
      if(!(m.virtual && m.status==='available')) return false;
      if(!myG) return true;
      var mg=(m.gender==='M'?'M':'F'), p=myPref();
      return prefAccepts(p, mg, myG) && prefAccepts(normPref(m.pref), myG, mg);
    });
    if(pool.length){
      var m=pool[rnd(0,pool.length-1)];
      d.reqs.unshift({id:uid('dr'),fromId:m.id,text:m.hi,at:now(),status:'pending'});
      if(view==='board'||view==='inbox') toast('💌 '+m.nick+'님이 첫인사를 보냈어요');
      changed=true;
    } else {
      toast('지금은 내 선호('+prefEm(myPref())+')에 맞는 샘플 대기자가 없어요');
    }
  }
  Object.keys(d.sent).forEach(function(id){
    var s=d.sent[id];
    if(s.status==='pending' && s.resolveAt && now()>=s.resolveAt){
      var m=checkinById(id);
      if(!m){ delete d.sent[id]; changed=true; return; }
      s.status='accepted'; s.resolveAt=0; changed=true;
      var lines=DEMO_LINES[m.nick]||['반가워요!'];
      var tid=uid('dt');
      d.threads[tid]={withId:id,ridx:1,openedAt:now(),
        msgs:[{who:'them',text:'첫인사 잘 받았어요 :) '+lines[0],at:now()}]};
      if(view==='board') toast('💌 '+m.nick+'님이 수락했어요 — 대화가 열렸어요');
    }
  });
  if(changed){
    demoSave();
    if(view==='board') renderBoard();
    if(view==='inbox') renderInbox();
    if(curThread && curThread.kind==='demo') renderChat();
  }
}

/* ---------------- 입력 폼 ---------------- */
function genderChips(sel){
  return '<div class="gchips" id="gChips">'+
    '<button type="button" data-g="F" class="'+(sel==='F'?'on':'')+'">여성</button>'+
    '<button type="button" data-g="M" class="'+(sel==='M'?'on':'')+'">남성</button></div>';
}
function prefChips(sel, locked){
  sel=normPref(sel);
  return '<div class="gchips pchips" id="pChips">'+
    PREF_KEYS.map(function(k){
      return '<button type="button" data-p="'+k+'" class="'+(sel===k?'on':'')+'"'+(locked?' disabled aria-disabled="true"':'')+'>'+PREF[k].em+' '+PREF[k].label+'</button>';
    }).join('')+'</div>';
}
function profileFields(p){
  p=p||{};
  var ages=['20대','30대','40대','50대 이상'];
  var rm=roomMode(), locked=(rm!=='free');
  return '<div class="form">'+
    '<label>닉네임<input id="fNick" maxlength="12" value="'+esc(p.nick||'')+'" placeholder="예: 창가의 모카"></label>'+
    '<label>성별'+genderChips(p.gender||'F')+'</label>'+
    '<label>찾는 사람 <span>(누구에게 첫인사를 주고받을지 — 서로 맞아야 보여요)</span>'+prefChips(locked?rm:(p.pref||'any'), locked)+
      (locked?'<span style="display:block;margin-top:7px;font-size:11px;line-height:1.55;color:#ffd9e4;font-weight:600">'+SPACE_MODE[rm].em+' '+SPACE_MODE[rm].label+' 공간 — 찾는 사람이 「'+PREF[rm].em+' '+PREF[rm].label+'」으로 고정되어 있어요.</span>':'')+'</label>'+
    '<label>연령대<select id="fAge">'+ages.map(function(a){
      return '<option value="'+a+'"'+(p.age===a?' selected':'')+'>'+a+'</option>';}).join('')+'</select></label>'+
    '<label>인상·착장 힌트 <em>가장 중요</em><input id="fHint" maxlength="40" value="'+esc(p.hint||'')+'" placeholder="예: 창가 쪽 베이지 가디건"></label>'+
    '<label>한 줄 인사<textarea id="fHi" maxlength="60" placeholder="예: 책 읽다가 고개 들었어요. 커피 한 잔 어때요?">'+esc(p.hi||'')+'</textarea></label>'+
    '<label>관심사 태그 <span>(쉼표로 구분, 최대 4개)</span><input id="fTags" value="'+esc((p.tags||[]).join? (p.tags||[]).join(', ') : (p.tags||'')) +'" placeholder="필름카메라, 소설, 말차"></label>'+
  '</div>';
}
function wireGender(sel){
  var g=sel||'F';
  $$('#sheet #gChips button').forEach(function(btn){
    btn.addEventListener('click',function(){
      g=btn.getAttribute('data-g');
      btn.parentNode.querySelectorAll('button').forEach(function(x){x.classList.remove('on');});
      btn.classList.add('on');
    });
  });
  return function(){ return g; };
}
function wirePref(sel){
  var pf=normPref(sel);
  $$('#sheet #pChips button').forEach(function(btn){
    btn.addEventListener('click',function(){
      pf=btn.getAttribute('data-p');
      btn.parentNode.querySelectorAll('button').forEach(function(x){x.classList.remove('on');});
      btn.classList.add('on');
    });
  });
  return function(){ return pf; };
}
function readProfile(getG,getP){
  var nick=($('#fNick')||{}).value||'';
  var hint=($('#fHint')||{}).value||'';
  var hi=($('#fHi')||{}).value||'';
  var tags=($('#fTags')||{}).value||'';
  return {
    nick:nick.trim(), hint:hint.trim(), hi:hi.trim(),
    gender:getG(), pref:(getP?getP():'any'), age:($('#fAge')||{}).value||'20대',
    tags:tags.split(/[,·\/]/).map(function(t){return t.trim();}).filter(Boolean).slice(0,4)
  };
}
function validProfile(p){
  if(p.nick.length<2){ toast('닉네임을 2자 이상 적어 주세요'); return false; }
  if(p.hint.length<4){ toast('인상·착장 힌트를 적어 주세요 — 서로 알아보는 유일한 단서예요'); return false; }
  if(p.hi.length<5){ toast('한 줄 인사를 적어 주세요'); return false; }
  return true;
}

/* ---------------- 동작: 대기 등록 ---------------- */
function openRegister(edit){
  if(!R.space){ toast('먼저 공간에 입장해 주세요'); return; }
  var me=R.me;
  var p=edit&&me?profileOf(me):(me?profileOf(me):(savedProfile()||{gender:'F'}));
  p=Object.assign({},p);
  if(!edit && !me){
    /* 입구에서 적은 닉네임·성별을 그대로 미리 채운다 (바꾸고 싶으면 여기서 바꾸면 됨) */
    var ev=entryNickValue(); if(ev) p.nick=ev;
    if(entryGender()) p.gender=entryGender();
    p.pref=myPref();
  }
  if(roomMode()!=='free') p.pref=roomMode();
  else if(!p.pref) p.pref=myPref();
  sheet('<div class="sh-head"><h3>'+(edit?'내 카드 수정':'🙋 대기 등록')+'</h3>'+
    '<p>지금 이 공간에서 나를 알아볼 수 있는 <b>힌트</b>가 가장 중요해요. 실명·연락처는 받지 않습니다.</p></div>'+
    profileFields(p)+
    '<button class="btn primary wide" id="fSave">'+(edit?'저장하기':'보드에 올리기')+'</button>'+
    '<p class="rule">🔒 적은 내용은 이 공간의 실시간 보드에 올라가 같은 공간의 사람들에게만 보입니다. 대기 취소를 누르면 보드에서 내려갑니다.<br>💞 이성은 반대 성별, 🤝 동성은 같은 성별, 🌈 프리는 남녀 모두 — <b>내 선호와 상대의 선호가 서로 맞을 때만</b> 보드에 나타나고 첫인사를 주고받을 수 있어요.</p>');
  var getG=wireGender(p.gender||'F');
  var getP=wirePref(p.pref);
  $('#fSave').addEventListener('click',function(){
    var np=readProfile(getG,getP);
    if(!validProfile(np)) return;
    var btn=$('#fSave'); btn.disabled=true; btn.textContent='올리는 중…';
    api('registerCheckin',{code:R.space.code, clientId:CID, nick:np.nick, gender:np.gender, pref:np.pref,
      age:np.age, emoji:(edit&&me&&me.emoji)?me.emoji:'🙋', hint:np.hint, hi:np.hi, tags:np.tags.join(',')}).then(function(r){
      if(!r||!r.ok){ btn.disabled=false; btn.textContent=edit?'저장하기':'보드에 올리기'; toast(errMsg((r&&r.error)||'error')); return; }
      saveProfile(np); localPref=np.pref; savePref(np.pref); localGender=np.gender; saveGender(np.gender);
      localNick=np.nick; saveNick(np.nick);
      renderEntryPref();
      closeSheet();
      toast(edit?'내 카드를 수정했어요':'보드에 올라갔어요 — 첫인사를 기다려 볼까요?');
      syncSpace(R.space.code);
    },function(){
      btn.disabled=false; btn.textContent=edit?'저장하기':'보드에 올리기';
      toast('서버에 올리지 못했어요 — 연결을 확인해 주세요');
    });
  });
}

/* ---------------- 동작: 첫인사 ---------------- */
function openAsk(target){
  if(!R.me){ toast('먼저 대기 등록을 해 주세요'); openRegister(false); return; }
  if(!compatibleWithMe(target)){ toast('서로의 선호가 지금은 맞지 않아요'); syncSpace(R.space.code); return; }
  var p={nick:R.me.nick,gender:R.me.gender,pref:R.me.pref,age:R.me.age,hint:R.me.hint};
  sheet('<div class="sh-head"><h3>첫인사 보내기</h3><p>첫인사는 <b>상대 한 사람당 딱 1통</b>만 전달돼요. 상대가 수락하면 1:1 대화가 열립니다.</p></div>'+
    '<div class="ask-who"><div class="ava">'+esc(target.emoji||'🙂')+'</div>'+
      '<div style="flex:1;min-width:0"><b>'+esc(target.nick)+'</b> '+prefBadge(target.pref)+'<span>'+(target.gender==='F'?'여성':'남성')+' · '+esc(target.age)+' · '+PIN+esc(target.hint)+'</span></div></div>'+
    '<div class="prof-chip">내 소개 · <b>'+esc(p.nick)+'</b> ('+(p.gender==='F'?'여성':'남성')+' '+esc(p.age)+' · '+prefEm(p.pref)+' 선호)<br>'+PIN+esc(p.hint||'-')+'</div>'+
    '<label style="display:block;font-size:11.5px;font-weight:700;color:#d9c8df">첫인사 1통'+
      '<textarea id="askGreet" maxlength="80" placeholder="예) 안녕하세요, 창가에서 책 읽고 계셨죠? 저도 그 책 좋아해요 :)" style="margin-top:6px"></textarea></label>'+
    '<div class="countline"><span id="askCount">0</span>/80</div>'+
    '<button class="btn primary wide" id="askSend" style="margin-top:12px">첫인사 1통 보내기</button>'+
    '<p class="rule">☝️ 먼저 다가가는 건 이 한 통이 전부예요. 도배는 되지 않고, 상대가 [수락하고 대화 열기]를 눌러야 대화방이 열립니다.</p>');
  var ta=$('#askGreet');
  ta.addEventListener('input',function(){ $('#askCount').textContent=ta.value.length; });
  $('#askSend').addEventListener('click',function(){
    var text=ta.value.trim();
    if(text.length<5){ toast('첫인사를 5자 이상 적어 주세요'); return; }
    var btn=$('#askSend'); btn.disabled=true; btn.textContent='보내는 중…';
    if(target.virtual){
      /* 체험: 이 기기에서만 흐르는 연습 신청 */
      var d=D();
      d.sent[target.id]={text:text,at:now(),status:'accepted',resolveAt:0};
      var lines=DEMO_LINES[target.nick]||['반가워요!'];
      var tid=uid('dt');
      d.threads[tid]={withId:target.id,ridx:1,openedAt:now(),msgs:[{who:'them',text:'첫인사 잘 받았어요 :) '+lines[0],at:now()}]};
      demoSave(); closeSheet(); renderBoard();
      toast('체험 상대라 이 기기 안에서 바로 대화가 열렸어요');
      openChat('demo',tid);
      return;
    }
    api('sendGreeting',{code:R.space.code, clientId:CID, toCheckinId:target.id, text:text}).then(function(r){
      if(!r||!r.ok){ btn.disabled=false; btn.textContent='첫인사 1통 보내기'; toast(errMsg((r&&r.error)||'error')); return; }
      closeSheet(); renderBoard();
      toast('💌 첫인사 1통을 전했어요. 답을 기다려 볼까요?');
      syncSpace(R.space.code);
    },function(){
      btn.disabled=false; btn.textContent='첫인사 1통 보내기';
      toast('첫인사를 보내지 못했어요 — 연결을 확인해 주세요');
    });
  });
}

/* ---------------- 동작: 대기 취소 ---------------- */
function openUnreg(){
  sheet('<div class="sh-head"><h3>대기 취소</h3><p>보드에서 내 카드가 내려가고, 받은 신청도 함께 정리됩니다. 언제든 다시 등록할 수 있어요.</p></div>'+
    '<div class="row2" style="margin-top:6px"><button class="btn ghost" id="cancelNo">그대로 두기</button>'+
    '<button class="btn primary" id="cancelYes">대기 취소</button></div>');
  $('#cancelNo').addEventListener('click',closeSheet);
  $('#cancelYes').addEventListener('click',function(){
    var btn=$('#cancelYes'); btn.disabled=true; btn.textContent='내리는 중…';
    api('leaveCheckin',{code:R.space.code, clientId:CID}).then(function(r){
      if(!r||!r.ok){ btn.disabled=false; btn.textContent='대기 취소'; toast(errMsg((r&&r.error)||'error')); return; }
      var d=D(); d.reqs=[]; d.dashAt=0; demoSave();
      closeSheet(); toast('대기를 취소했어요');
      syncSpace(R.space.code);
    },function(){
      btn.disabled=false; btn.textContent='대기 취소';
      toast('서버에 연결하지 못했어요');
    });
  });
}

/* ---------------- 동작: 수락/패스 ---------------- */
function acceptReq(kind,id){
  if(kind==='demo'){
    var d=D(), r=null;
    d.reqs.forEach(function(x){ if(x.id===id) r=x; });
    if(!r) return;
    r.status='accepted';
    var peer=checkinById(r.fromId);
    var existing=Object.keys(d.threads).filter(function(k){return d.threads[k].withId===r.fromId;})[0];
    var tid=existing;
    if(!tid){
      tid=uid('dt');
      d.threads[tid]={withId:r.fromId,ridx:0,openedAt:now(),msgs:[{who:'them',text:r.text,at:r.at}]};
    }
    demoSave(); view='inbox'; renderInbox(); renderBoard();
    toast('대화방이 열렸어요 💬');
    openChat('demo',tid);
    return;
  }
  api('respondGreeting',{greetingId:id, clientId:CID, decision:'accept'}).then(function(r){
    if(!r||!r.ok){ toast(errMsg((r&&r.error)||'error')); syncSpace(R.space.code); return; }
    syncSpace(R.space.code).then(function(){
      toast('대화방이 열렸어요 💬');
      view='inbox'; renderInbox();
      openChat('srv',id);
    });
  },function(){ toast('연결을 확인해 주세요'); });
}
function passReq(kind,id){
  if(kind==='demo'){
    var d=D(); d.reqs.forEach(function(x){ if(x.id===id) x.status='passed'; });
    demoSave(); renderInbox(); renderBoard();
    toast('정중히 패스했어요 — 상대에게는 알림이 가지 않아요');
    return;
  }
  api('respondGreeting',{greetingId:id, clientId:CID, decision:'pass'}).then(function(r){
    if(!r||!r.ok){ toast(errMsg((r&&r.error)||'error')); return; }
    toast('정중히 패스했어요 — 상대에게는 알림이 가지 않아요');
    syncSpace(R.space.code);
  },function(){ toast('연결을 확인해 주세요'); });
}

/* ---------------- 동작: 대화 메뉴/비우기 ---------------- */
function openChatMenu(){
  sheet('<div class="sh-head"><h3>대화방 메뉴</h3><p>대화를 잠시 닫거나, 흔적 없이 지울 수 있어요.</p></div>'+
    '<button class="btn soft wide" id="mLeave" style="margin-bottom:8px">보드로 나가기 (기록은 남겨 두기)</button>'+
    '<button class="btn ghost wide" id="mClear">🧹 기록 비우기 — 완전히 삭제</button>'+
    '<p class="rule">기록을 비우면 대화 내용과 신청 기록이 지워지고, 두 사람 모두 다시 [대화 가능] 상태로 돌아갑니다. 되돌릴 수 없어요.</p>');
  $('#mLeave').addEventListener('click',function(){ closeSheet(); closeChat(); });
  $('#mClear').addEventListener('click',function(){ closeSheet(); openClearConfirm(); });
}
function openClearConfirm(){
  sheet('<div class="sh-head"><h3>기록을 완전히 비울까요?</h3><p>대화 내용이 즉시 사라지고 되돌릴 수 없어요.</p></div>'+
    '<div class="row2"><button class="btn ghost" id="clrNo">취소</button><button class="btn primary" id="clrYes">기록 비우기</button></div>');
  $('#clrNo').addEventListener('click',closeSheet);
  $('#clrYes').addEventListener('click',function(){
    var t=currentThread(); if(!t){ closeSheet(); return; }
    var btn=$('#clrYes'); btn.disabled=true; btn.textContent='지우는 중…';
    if(t.kind==='demo'){
      var d=D(); delete d.threads[t.id];
      d.reqs=d.reqs.filter(function(x){return x.fromId!==(t.peer?t.peer.id:'');});
      demoSave(); closeSheet(); closeChat(); renderBoard();
      toast('대화 기록을 깨끗이 비웠어요');
      return;
    }
    api('clearThread',{greetingId:t.greetingId, clientId:CID}).then(function(r){
      if(!r||!r.ok){ toast(errMsg((r&&r.error)||'error')); return; }
      closeSheet(); closeChat();
      toast('대화 기록을 깨끗이 비웠어요');
      syncSpace(R.space.code);
    },function(){ btn.disabled=false; btn.textContent='기록 비우기'; toast('연결을 확인해 주세요'); });
  });
}

/* ---------------- QR ---------------- */
function spaceURL(code){
  return location.origin+location.pathname+'?space='+encodeURIComponent(code);
}
function qrDataURL(text,px){
  var q=qrcode(0,'M'); q.addData(text); q.make();
  var n=q.getModuleCount(), pad=4;
  var cell=Math.max(2,Math.floor(px/(n+pad*2)));
  var size=(n+pad*2)*cell;
  var cv=document.createElement('canvas'); cv.width=cv.height=size;
  var ctx=cv.getContext('2d');
  ctx.fillStyle='#ffffff'; ctx.fillRect(0,0,size,size);
  ctx.fillStyle='#170a1c';
  for(var r=0;r<n;r++){ for(var c=0;c<n;c++){ if(q.isDark(r,c)) ctx.fillRect((c+pad)*cell,(r+pad)*cell,cell,cell); } }
  return cv.toDataURL('image/png');
}
function roundRectPath(ctx,x,y,w,h,r){
  r=Math.min(r,w/2,h/2);
  ctx.beginPath();
  ctx.moveTo(x+r,y); ctx.lineTo(x+w-r,y); ctx.quadraticCurveTo(x+w,y,x+w,y+r);
  ctx.lineTo(x+w,y+h-r); ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  ctx.lineTo(x+r,y+h); ctx.quadraticCurveTo(x,y+h,x,y+h-r);
  ctx.lineTo(x,y+r); ctx.quadraticCurveTo(x,y,x+r,y); ctx.closePath();
}
function fitCanvasFont(ctx,text,maxW,size,weight,family){
  var s=size; ctx.font=weight+' '+s+'px '+family;
  while(s>14 && ctx.measureText(text).width>maxW){ s-=2; ctx.font=weight+' '+s+'px '+family; }
  return s;
}
function drawQRModules(ctx,text,x,y,size,color){
  var q=qrcode(0,'M'); q.addData(text); q.make();
  var n=q.getModuleCount(), pad=4, cell=size/(n+pad*2);
  ctx.fillStyle=color;
  for(var r=0;r<n;r++){
    for(var c=0;c<n;c++){
      if(q.isDark(r,c)) ctx.fillRect(Math.round(x+(c+pad)*cell),Math.round(y+(r+pad)*cell),Math.ceil(cell),Math.ceil(cell));
    }
  }
}
function loadImageAsset(src){
  return new Promise(function(res){
    var im=new Image();
    im.onload=function(){ res(im); };
    im.onerror=function(){ res(null); };
    im.src=src;
  });
}
function qrPosterCanvas(sp){
  if(!sp) return Promise.reject(new Error('no-space'));
  var url=spaceURL(sp.code), W=1080, H=1350;
  var FAM="'SpaceCode','Noto Sans KR',system-ui,-apple-system,'Apple SD Gothic Neo','Malgun Gothic',sans-serif";
  var cv=document.createElement('canvas'); cv.width=W; cv.height=H;
  var ctx=cv.getContext('2d');
  var ready=(document.fonts && document.fonts.ready) ? document.fonts.ready.catch(function(){}) : Promise.resolve();
  return Promise.all([ready,loadImageAsset('../jr-logo-circle.png')]).then(function(res){
    var logo=res[1];
    var g=ctx.createLinearGradient(0,0,0,H);
    g.addColorStop(0,'#1c0f22'); g.addColorStop(.55,'#150d1a'); g.addColorStop(1,'#0b0610');
    ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    var rg=ctx.createRadialGradient(W/2,-150,60,W/2,-150,780);
    rg.addColorStop(0,'rgba(255,92,138,.55)'); rg.addColorStop(1,'rgba(255,92,138,0)');
    ctx.fillStyle=rg; ctx.fillRect(0,0,W,760);
    var rg2=ctx.createRadialGradient(W-80,H-120,40,W-80,H-120,540);
    rg2.addColorStop(0,'rgba(180,155,255,.24)'); rg2.addColorStop(1,'rgba(180,155,255,0)');
    ctx.fillStyle=rg2; ctx.fillRect(0,0,W,H);
    roundRectPath(ctx,28,28,W-56,H-56,46);
    ctx.strokeStyle='rgba(255,255,255,.10)'; ctx.lineWidth=2; ctx.stroke();
    if(logo){
      ctx.save();
      ctx.beginPath(); ctx.arc(136,128,48,0,Math.PI*2); ctx.closePath(); ctx.clip();
      ctx.drawImage(logo,88,80,96,96);
      ctx.restore();
      ctx.beginPath(); ctx.arc(136,128,48,0,Math.PI*2);
      ctx.strokeStyle='rgba(255,255,255,.20)'; ctx.lineWidth=2; ctx.stroke();
    }
    ctx.textAlign='left'; ctx.textBaseline='alphabetic';
    ctx.fillStyle='#f8eff6'; ctx.font='800 50px '+FAM;
    ctx.fillText('공간 코드', 208, 130);
    ctx.fillStyle='#c2aec8'; ctx.font='500 19px '+FAM;
    ctx.fillText('SPACE CODE · SPACE CHECK-IN', 211, 166);
    ctx.textAlign='center';
    var nameSize=fitCanvasFont(ctx,sp.name,880,48,'800',FAM);
    ctx.fillStyle='#ffffff'; ctx.font='800 '+nameSize+'px '+FAM;
    ctx.fillText(sp.name,W/2,272);
    if(sp.place){
      var pSize=fitCanvasFont(ctx,sp.place,860,25,'400',FAM);
      ctx.fillStyle='#c2aec8'; ctx.font='400 '+pSize+'px '+FAM;
      ctx.fillText(sp.place,W/2,310);
    }
    ctx.save();
    ctx.shadowColor='rgba(255,92,138,.30)'; ctx.shadowBlur=70; ctx.shadowOffsetY=20;
    roundRectPath(ctx,150,372,W-300,748,44); ctx.fillStyle='#ffffff'; ctx.fill();
    ctx.restore();
    drawQRModules(ctx,url,305,420,470,'#170a1c');
    ctx.textAlign='center';
    ctx.fillStyle='#9a8aa1'; ctx.font='800 20px '+FAM;
    ctx.fillText('SPACE CODE',W/2,952);
    var digits=String(sp.code), codeSize=100, track=16;
    ctx.font='900 '+codeSize+'px '+FAM;
    var widths=digits.split('').map(function(ch){ return ctx.measureText(ch).width; });
    var total=widths.reduce(function(a,c){ return a+c; },0)+track*(digits.length-1);
    var cx=W/2-total/2;
    ctx.textAlign='left'; ctx.fillStyle='#c2245a';
    digits.split('').forEach(function(ch,i){ ctx.fillText(ch,cx,1044); cx+=widths[i]+track; });
    ctx.textAlign='center';
    ctx.fillStyle='#6b5a70'; ctx.font='800 27px '+FAM;
    ctx.fillText('QR을 스캔하면 바로 체크인돼요!',W/2,1094);
    ctx.fillStyle='#c2aec8'; ctx.font='400 23px '+FAM;
    ctx.fillText('공간 코드 '+sp.code+' — 직접 입력해도 입장할 수 있어요',W/2,1186);
    ctx.strokeStyle='rgba(255,255,255,.12)'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(170,1226); ctx.lineTo(W-170,1226); ctx.stroke();
    ctx.fillStyle='#ffd9e4'; ctx.font='700 23px '+FAM;
    ctx.fillText('공간 코드 · © 2026 JIMAROMA',W/2,1278);
    ctx.fillStyle='#8d7796'; ctx.font='400 18px '+FAM;
    ctx.fillText('jimaroma.github.io/mypage/here-meet/',W/2,1312);
    return cv;
  });
}
function qrPosterBlob(sp){
  return qrPosterCanvas(sp).then(function(cv){
    return new Promise(function(res){
      if(cv.toBlob){ cv.toBlob(function(b){ res(b); },'image/png'); return; }
      try{
        var d=cv.toDataURL('image/png').split(',')[1], bin=atob(d), arr=new Uint8Array(bin.length);
        for(var i=0;i<bin.length;i++) arr[i]=bin.charCodeAt(i);
        res(new Blob([arr],{type:'image/png'}));
      }catch(e){ res(null); }
    });
  });
}
function saveQRImage(sp){
  var btn=$('#qrSave');
  if(btn){ btn.disabled=true; btn.textContent='이미지를 만드는 중…'; }
  var reset=function(){ if(btn){ btn.disabled=false; btn.textContent='📥 QR 이미지 저장'; } };
  qrPosterBlob(sp).then(function(blob){
    if(!blob) throw new Error('blob');
    var name='공간코드-QR-'+sp.code+'.png';
    var a=document.createElement('a');
    if('download' in a){
      var objURL=URL.createObjectURL(blob);
      a.href=objURL; a.download=name; a.rel='noopener';
      document.body.appendChild(a); a.click();
      setTimeout(function(){ try{ a.remove(); }catch(e){} URL.revokeObjectURL(objURL); },4000);
      toast('QR 이미지를 저장했어요 · 다운로드/사진첩에서 확인');
    } else {
      var u=URL.createObjectURL(blob);
      var w=window.open(u,'_blank');
      toast(w ? '이미지가 열렸어요 · 길게 눌러 저장해 주세요' : '이미지를 길게 눌러 저장해 주세요');
    }
    try{
      var file=new File([blob],name,{type:'image/png'});
      if(navigator.canShare && navigator.canShare({files:[file]})){
        var sb=$('#qrShare');
        if(sb){
          sb.classList.remove('hidden');
          sb.onclick=function(){
            navigator.share({files:[file],title:'공간 코드 · 공간 '+sp.code,text:'QR을 스캔하면 바로 체크인돼요!'}).catch(function(){});
          };
        }
      }
    }catch(e){}
    reset();
  }).catch(function(){
    toast('QR 이미지를 만들지 못했어요');
    reset();
  });
}
function openQR(sp){
  if(!sp){ toast('공간 정보를 찾지 못했어요'); return; }
  var url=spaceURL(sp.code);
  var data;
  try{ data=qrDataURL(url,620); }
  catch(e){ toast('QR을 만들지 못했어요'); return; }
  sheet('<div class="sh-head"><h3>공간 QR · 공유</h3><p>매장 테이블이나 입구에 붙여 두면, 손님이 찍고 바로 입장할 수 있어요. 카톡·밴드에는 <b>이미지 저장</b>으로 바로 보내세요.</p></div>'+
    '<div class="qr-card"><img src="'+data+'" alt="공간 QR 코드" style="max-width:228px">'+
      '<div class="qname">'+esc(sp.name)+'</div><div class="qcode">'+esc(sp.code)+'</div>'+
      '<div class="qhelp">QR을 찍거나 <b>공간 코드</b>에서 코드 <b>'+esc(sp.code)+'</b>를 입력하세요</div></div>'+
    '<p class="qr-hint">'+esc(url)+'</p>'+
    '<button class="btn primary wide" id="qrSave" style="margin-top:12px">📥 QR 이미지 저장</button>'+
    '<div class="row2" style="margin-top:8px"><button class="btn soft" id="qrCopy">링크 복사</button>'+
    '<button class="btn ghost" id="qrPrint">프린트하기</button></div>'+
    '<button class="btn ghost wide hidden" id="qrShare" style="margin-top:8px">📤 이미지로 공유</button>'+
    '<p class="scan-tip" style="text-align:center">저장한 PNG 카드는 카톡·밴드·인스타에 그대로 올릴 수 있어요.</p>');
  $('#qrCopy').addEventListener('click',function(){
    var done=function(){ toast('링크를 복사했어요'); };
    if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(url).then(done,function(){ toast(url); }); }
    else { toast(url); }
  });
  $('#qrSave').addEventListener('click',function(){ saveQRImage(sp); });
  $('#qrPrint').addEventListener('click',function(){
    var pa=$('#printArea');
    pa.innerHTML='<h1>공간 코드</h1><div style="font-size:11pt;letter-spacing:.2em;color:#888">SPACE CODE · SPACE CHECK-IN</div>'+
      '<div class="pname">'+esc(sp.name)+'</div><img class="qr" src="'+data+'" alt="QR">'+
      '<div class="pcode">'+esc(sp.code)+'</div>'+
      '<div class="phelp">QR을 찍거나, <b>공간 코드</b>에서 위 코드를 입력하면<br>이 공간의 대기 보드로 들어옵니다.</div>'+
      '<div class="pmade">© 2026 JIMAROMA · jimaroma.github.io/mypage/here-meet/</div>';
    setTimeout(function(){ window.print(); },80);
  });
}

/* ---------------- QR 스캔 (카메라 · 사진 파일) ---------------- */
var scanStream=null, scanRAF=0, scanBusy=false, scanStopped=true, scanLastWarn=0,
    scanNative=null, scanNativeTried=false, scanRestartBlocked=false, scanFileTried=false;

function nativeDetector(){
  if(scanNativeTried) return scanNative;
  scanNativeTried=true;
  try{
    if(window.BarcodeDetector && window.BarcodeDetector.getSupportedFormats){
      scanNative=new window.BarcodeDetector({formats:['qr_code']});
    }
  }catch(e){ scanNative=null; }
  return scanNative;
}
function jsQRDecode(ctx,w,h,invert){
  if(!window.jsQR || !ctx || !w || !h) return null;
  try{
    var img=ctx.getImageData(0,0,w,h);
    var r=window.jsQR(img.data,w,h,{inversionAttempts:invert?'attemptBoth':'dontInvert'});
    return (r && r.data) ? r.data : null;
  }catch(e){ return null; }
}
function decodeCanvas(cv,ctx,invert){
  var nd=nativeDetector();
  var first = nd ? nd.detect(cv).then(function(list){
    return (list && list.length && list[0].rawValue) ? list[0].rawValue : null;
  },function(){ return null; }) : Promise.resolve(null);
  return first.then(function(val){
    return val || jsQRDecode(ctx,cv.width,cv.height,!!invert);
  });
}
function spaceCodeFromText(txt){
  var t=String(txt==null?'':txt).trim();
  if(!t) return null;
  try{
    var u=new URL(t,location.href);
    var p=u.searchParams.get('space');
    if(p && /^[0-9A-Za-z]{1,8}$/.test(p)) return p.toUpperCase();
  }catch(e){}
  var m=t.match(/[?&#]space=([0-9A-Za-z]{1,8})/i);
  if(m) return m[1].toUpperCase();
  if(/^[0-9]{4}$/.test(t)) return t;
  return null;
}
function setScanStatus(msg,err){
  var el=$('#scanStatus'); if(!el) return;
  el.textContent=msg; el.classList.toggle('err',!!err);
}
function showScanVeil(icon,html){
  var v=$('#scanVeil'); if(!v) return;
  v.innerHTML='<div class="big">'+icon+'</div><div>'+html+'</div>'+
    '<button class="btn soft sm" id="scanRetry" type="button" style="margin-top:8px">다시 시도</button>';
  v.classList.remove('hidden');
  if($('#scanRetry')) $('#scanRetry').addEventListener('click',function(){
    scanRestartBlocked=false; hideScanVeil(); startScanCamera();
  });
}
function hideScanVeil(){ var v=$('#scanVeil'); if(v) v.classList.add('hidden'); }
function stopScanCamera(){
  scanStopped=true;
  if(scanRAF){ cancelAnimationFrame(scanRAF); scanRAF=0; }
  if(scanStream){
    try{ scanStream.getTracks().forEach(function(tr){ tr.stop(); }); }catch(e){}
    scanStream=null;
  }
  var v=$('#scanVideo');
  if(v){ try{ v.pause(); }catch(e){} v.srcObject=null; }
}
function startScanCamera(){
  var v=$('#scanVideo'); if(!v) return;
  stopScanCamera();
  scanRestartBlocked=false;
  if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){
    scanRestartBlocked=true;
    showScanVeil('🖼','이 브라우저에서는 카메라 스캔을 쓸 수 없어요.<br><b>QR 사진 선택</b>으로 읽을 수 있어요.');
    setScanStatus('카메라를 쓸 수 없는 환경이에요 · QR 사진 선택 또는 코드 직접 입력을 이용해 주세요.',true);
    return;
  }
  setScanStatus('카메라를 준비하고 있어요…');
  navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}}}).then(function(st){
    if(!$('#scanVideo')){ try{ st.getTracks().forEach(function(tr){ tr.stop(); }); }catch(e){} return; }
    scanStream=st; scanStopped=false;
    v.srcObject=st;
    var p=v.play(); if(p && p.catch) p.catch(function(){});
    hideScanVeil();
    setScanStatus('카메라를 QR 코드에 맞춰 주세요.');
    startScanLoop();
  }).catch(function(err){
    var name=(err && err.name)||'';
    var msg;
    if(name==='NotAllowedError' || name==='PermissionDeniedError' || name==='SecurityError'){
      msg='카메라 권한이 꺼져 있어요. 주소창의 자물쇠(또는 카메라) 아이콘에서 <b>허용</b>으로 바꿔 주세요.<br>바로 입장하려면 <b>QR 사진 선택</b>을 눌러 찍어 둔 QR 사진을 골라도 돼요.';
    } else if(name==='NotFoundError' || name==='OverconstrainedError'){
      msg='이 기기에서 카메라를 찾지 못했어요.<br><b>QR 사진 선택</b>으로 읽을 수 있어요.';
    } else if(name==='NotReadableError' || name==='TrackStartError' || name==='AbortError'){
      msg='카메라를 다른 앱이 쓰고 있는 것 같아요.<br>그 앱을 닫고 <b>다시 시도</b>하거나, <b>QR 사진 선택</b>을 눌러 주세요.';
    } else {
      msg='카메라를 열지 못했어요.<br><b>QR 사진 선택</b>으로 읽을 수 있어요.';
    }
    scanRestartBlocked=true;
    showScanVeil('📷',msg);
    if(!scanFileTried){
      setScanStatus('카메라를 열지 못했어요 · QR 사진 선택 또는 코드 직접 입력을 이용해 주세요.',true);
    }
  });
}
function startScanLoop(){
  if(scanRAF) return;
  var cv=$('#scanCanvas');
  if(!cv) return;
  var ctx=cv.getContext('2d',{willReadFrequently:true});
  var last=0;
  function tick(ts){
    if(scanStopped){ scanRAF=0; return; }
    scanRAF=requestAnimationFrame(tick);
    if(!ts) ts=Date.now();
    if(scanBusy || (ts-last)<170) return;
    var v=$('#scanVideo');
    if(!v || !v.videoWidth || v.readyState<2) return;
    last=ts;
    var w=v.videoWidth, h=v.videoHeight;
    var k=Math.min(1,720/Math.max(w,h));
    var cw=Math.max(2,Math.round(w*k)), ch=Math.max(2,Math.round(h*k));
    if(cv.width!==cw || cv.height!==ch){ cv.width=cw; cv.height=ch; }
    try{ ctx.drawImage(v,0,0,cw,ch); }catch(e){ return; }
    scanBusy=true;
    decodeCanvas(cv,ctx,false).then(function(text){
      scanBusy=false;
      if(!scanStopped && text) onScanText(text);
    },function(){ scanBusy=false; });
  }
  scanRAF=requestAnimationFrame(tick);
}
function onScanText(text){
  var code=spaceCodeFromText(text);
  if(!code){
    if(now()-scanLastWarn>4000){
      scanLastWarn=now();
      setScanStatus('QR은 읽었지만 공간 코드가 아니에요. 매장·행사장에 붙은 QR을 비춰 주세요.',true);
    }
    return;
  }
  stopScanCamera();
  var inp=$('#codeInput'); if(inp) inp.value=code;
  closeSheet();
  enterOrFill(code);
}
function onScanFile(e){
  var f=e.target.files && e.target.files[0];
  try{ e.target.value=''; }catch(err){}
  if(!f) return;
  scanFileTried=true;
  if(f.type && !/^image\//.test(f.type)){
    setScanStatus('이미지 파일을 선택해 주세요.',true); return;
  }
  setScanStatus('사진에서 QR을 읽고 있어요…');
  var url=URL.createObjectURL(f);
  var img=new Image();
  img.onload=function(){
    try{
      var w=img.naturalWidth||img.width, h=img.naturalHeight||img.height;
      var k=Math.min(1,1400/Math.max(w,h));
      var cv=document.createElement('canvas');
      cv.width=Math.max(2,Math.round(w*k)); cv.height=Math.max(2,Math.round(h*k));
      var ctx=cv.getContext('2d',{willReadFrequently:true});
      ctx.drawImage(img,0,0,cv.width,cv.height);
      URL.revokeObjectURL(url);
      scanBusy=true;
      decodeCanvas(cv,ctx,true).then(function(text){
        scanBusy=false;
        if(text) onScanText(text);
        else setScanStatus('사진에서 QR을 찾지 못했어요. QR이 크게 나온 사진으로 다시 시도해 주세요.',true);
      },function(){
        scanBusy=false;
        setScanStatus('사진을 읽지 못했어요. 다른 사진으로 시도해 주세요.',true);
      });
    }catch(err){
      URL.revokeObjectURL(url);
      scanBusy=false;
      setScanStatus('사진을 읽지 못했어요. 다른 사진으로 시도해 주세요.',true);
    }
  };
  img.onerror=function(){
    URL.revokeObjectURL(url);
    setScanStatus('이미지를 열지 못했어요. 다른 사진으로 시도해 주세요.',true);
  };
  img.src=url;
}
function openScan(){
  scanFileTried=false;
  scanLastWarn=0;
  $('#toast').classList.remove('on');
  sheet('<div class="sh-head"><h3>📷 QR 코드 스캔</h3><p>매장·행사장에 붙은 QR을 비추면 공간 코드를 읽어 바로 입장해요.</p></div>'+
    '<div class="scan-stage">'+
      '<video id="scanVideo" playsinline autoplay muted></video>'+
      '<canvas id="scanCanvas"></canvas>'+
      '<div class="scan-frame"><div class="box"></div><span class="c tl"></span><span class="c tr"></span><span class="c bl"></span><span class="c br"></span></div>'+
      '<div class="scan-veil" id="scanVeil"><div class="big">📷</div><div>카메라를 준비하고 있어요…</div></div>'+
    '</div>'+
    '<div class="scan-status" id="scanStatus">카메라를 QR 코드에 맞춰 주세요.</div>'+
    '<div class="row2"><button class="btn soft" id="scanPick" type="button">🖼 QR 사진 선택</button>'+
    '<button class="btn ghost" id="scanManual" type="button">⌨ 코드 직접 입력</button></div>'+
    '<input type="file" id="scanFile" class="scan-file" accept="image/*">'+
    '<p class="scan-tip">카메라가 안 되면 QR을 찍어 둔 사진을 골라도 돼요. 사진은 기기 밖으로 전송하지 않고 이 브라우저 안에서만 분석합니다.</p>',
    stopScanCamera);
  $('#scanPick').addEventListener('click',function(){ $('#scanFile').click(); });
  $('#scanFile').addEventListener('change',onScanFile);
  $('#scanManual').addEventListener('click',function(){
    closeSheet();
    setTimeout(function(){ var i=$('#codeInput'); if(i) i.focus(); },280);
  });
  startScanCamera();
}

document.addEventListener('visibilitychange',function(){
  if(document.hidden){ stopScanCamera(); return; }
  if(!scanRestartBlocked && $('#sheet').classList.contains('open') && $('#scanVideo') && !scanStream){
    startScanCamera();
  }
  if(!document.hidden && R.space){ syncSpace(R.space.code); loadSpaces(); }
  if(!document.hidden && view==='admin' && adminPin){ adminRefresh(); }
});
window.addEventListener('pagehide',stopScanCamera);

/* ---------------- 공간 개설 신청 (일반 사용자 → 운영자 승인) ---------------- */
function openRequestSpace(){
  sheet('<div class="sh-head"><h3>＋ 공간 개설 신청</h3><p>카페 사장님·모임 주최자용이에요. 신청을 보내면 <b>운영자가 확인·승인</b>한 뒤 공간이 열리고 QR이 만들어집니다. 승인 전에는 공개 목록에 나타나지 않아요.</p></div>'+
    '<div class="form">'+
      '<label>공간 이름 <em>필수</em><input id="sName" maxlength="30" placeholder="예: 연남 골목 카페 「오후」"></label>'+
      '<label>장소·주소 <em>필수</em><input id="sPlace" maxlength="50" placeholder="예: 인천 연수구 · 인천중앙초 체육관"></label>'+
      '<label>공간 성격 <span>(이 공간에서 누구를 찾을 수 있는지 — 기본은 🌈 자유)</span>'+modeChips('free')+'</label>'+
      '<label>희망 공간 코드 <span>(4자리 · 비워 두면 운영자가 자동으로 정해요)</span><input id="sCode" maxlength="4" placeholder="예: 1234 (선택)" style="letter-spacing:.3em;font-weight:800"></label>'+
      '<label>신청자 이름 · 닉네임 <span>(선택)</span><input id="sApplicant" maxlength="30" placeholder="예: 연수피클볼클럽 운영진"></label>'+
      '<label>연락처 (전화번호 등) <span>(선택 — 승인되면 문자로 안내할 수 있어요)</span><input id="sPhone" maxlength="30" inputmode="tel" placeholder="예: 010-1234-5678"></label>'+
      '<label>메모 <span>(선택 — 운영자만 확인)</span><input id="sNote" maxlength="120" placeholder="예: 토요일 오전 위주로 운영해요"></label>'+
    '</div>'+
    '<button class="btn primary wide" id="sRequest">개설 신청 보내기</button>'+
    '<p class="rule">🔒 이름·연락처·메모는 <b>운영자 확인용</b>이며 다른 사용자에게 공개되지 않아요. 승인되면 운영자가 공간을 열고 QR을 만들어 드리며, 이 기기 첫 화면에 <b>승인 알림</b>이 떠요.<br>🌈 <b>자유</b>는 들어온 사람이 보드에서 찾는 사람(이성·동성·프리)을 직접 고르고, 💞 <b>이성 전용</b>·🤝 <b>동성 전용</b>은 공간의 모든 사람에게 그 성격으로 고정돼요.</p>');
  var getM=wireMode('free');
  $('#sRequest').addEventListener('click',function(){
    var name=($('#sName').value||'').trim();
    var place=($('#sPlace').value||'').trim();
    var cd=($('#sCode').value||'').trim().toUpperCase();
    var applicant=($('#sApplicant').value||'').trim();
    var phone=($('#sPhone').value||'').trim();
    var note=($('#sNote').value||'').trim();
    var mode=getM();
    if(name.length<2){ toast('공간 이름을 2자 이상 적어 주세요'); return; }
    if(place.length<2){ toast('장소·주소를 2자 이상 적어 주세요'); return; }
    if(cd && !/^[0-9A-Z]{4}$/.test(cd)){ toast('코드는 숫자·영문 4자리로 정해 주세요 (비워 두면 자동)'); return; }
    var btn=$('#sRequest'); btn.disabled=true; btn.textContent='신청을 보내는 중…';
    api('requestSpace',{name:name, place:place, code:cd, applicant:applicant, phone:phone, note:note, mode:mode}).then(function(r){
      if(!r||!r.ok){ btn.disabled=false; btn.textContent='개설 신청 보내기'; toast(errMsg((r&&r.error)||'error')); return; }
      var id=r.request&&r.request.id;
      if(id){
        var list=myRequests();
        list.push({id:id, name:name, at:now()});
        saveMyRequests(list);
        checkMyRequests();
      }
      closeSheet();
      toast('개설 신청을 보냈어요 — 운영자가 확인하면 첫 화면에서 알려 드릴게요');
      loadSpaces();
    },function(){
      btn.disabled=false; btn.textContent='개설 신청 보내기';
      toast('신청을 보내지 못했어요 — 연결을 확인해 주세요');
    });
  });
}

/* ---------------- 내 개설 신청 상태 (신청한 기기에서만) ---------------- */
var MYREQ_KEY='heremeet.myRequests.v1';
var myReqStatus=[];
function myRequests(){
  try{ var a=JSON.parse(localStorage.getItem(MYREQ_KEY)||'[]'); return Array.isArray(a)?a:[]; }catch(e){ return []; }
}
function saveMyRequests(a){ try{ localStorage.setItem(MYREQ_KEY, JSON.stringify((a||[]).slice(-10))); }catch(e){} }
function checkMyRequests(){
  var list=myRequests();
  if(!list.length){ myReqStatus=[]; renderMyReqBanner(); return Promise.resolve(); }
  var ids=list.map(function(x){ return x.id; }).filter(Boolean).join(',');
  return api('checkMyRequests',{ids:ids}).then(function(r){
    if(!r||!r.ok) return;
    myReqStatus=r.requests||[];
    if(view==='home') renderMyReqBanner();
  },function(){});
}
function renderMyReqBanner(){
  var el=$('#myReqBanner'); if(!el) return;
  var st=myReqStatus||[];
  if(!st.length){ el.innerHTML=''; return; }
  var html='';
  st.forEach(function(q){
    if(q.status==='approved'){
      html+='<div class="reqbanner ok" data-req-card="'+esc(q.id)+'">'+
        '<div class="rb-top"><span class="rb-em">🎉</span><div>'+
          '<b>신청하신 「'+esc(q.name)+'」 공간이 승인되었어요!</b> '+modeBadge(q.mode)+
          '<span>공간 코드 <b style="color:#9ff5e4">'+esc(q.code)+'</b> · 지금 바로 입장할 수 있어요.</span>'+
        '</div></div>'+
        '<div class="rb-acts">'+
          '<button class="btn sm primary" data-req-enter="'+esc(q.code)+'">바로 입장</button>'+
          '<button class="btn sm soft" data-req-qr="'+esc(q.id)+'">QR 보기</button>'+
          '<button class="btn sm ghost" data-req-dismiss="'+esc(q.id)+'">닫기</button>'+
        '</div></div>';
    } else if(q.status==='rejected'){
      html+='<div class="reqbanner no" data-req-card="'+esc(q.id)+'">'+
        '<div class="rb-top"><span class="rb-em">🙏</span><div>'+
          '<b>신청하신 「'+esc(q.name)+'」 개설 신청이 이번에는 어려웠어요</b>'+
          '<span>운영자가 확인 후 거절했어요. 다른 이름·코드로 다시 신청할 수 있어요.</span>'+
        '</div></div>'+
        '<div class="rb-acts"><button class="btn sm ghost" data-req-dismiss="'+esc(q.id)+'">확인 · 닫기</button></div></div>';
    } else if(q.status==='pending'){
      html+='<div class="reqbanner wait" data-req-card="'+esc(q.id)+'">'+
        '<div class="rb-top"><span class="rb-em">⏳</span><div>'+
          '<b>「'+esc(q.name)+'」 개설 신청을 운영자가 확인 중이에요</b>'+
          '<span>승인되면 이곳에서 바로 알려 드릴게요.</span>'+
        '</div></div></div>';
    }
  });
  el.innerHTML=html;
}
function dismissMyRequest(id){
  var list=myRequests().filter(function(x){ return x.id!==id; });
  saveMyRequests(list);
  myReqStatus=(myReqStatus||[]).filter(function(x){ return x.id!==id; });
  renderMyReqBanner();
  api('dismissRequest',{id:id}).then(function(){},function(){});
}

/* ---------------- 운영자 모드 (PIN 0000) ---------------- */
var adminPin='', adminData={spaces:[],requests:[]}, adminTab='inbox', adminAt=0;

function openAdminPin(){
  sheet('<div class="sh-head"><h3>🛡️ 운영자 모드</h3><p>운영자 PIN 4자리를 입력해 주세요. <b>개설 신청 승인·거절, 공간 삭제, 바로 개설</b>은 운영자만 할 수 있어요.</p></div>'+
    '<div class="form"><label>운영자 PIN<input id="adminPinInput" type="password" inputmode="numeric" maxlength="4" autocomplete="off" class="pin-input" placeholder="••••"></label></div>'+
    '<button class="btn primary wide" id="adminPinGo">운영자 모드 열기</button>'+
    '<p class="rule">🔒 PIN은 서버에서 확인해요. 틀리면 운영자 모드가 열리지 않아요.</p>');
  var inp=$('#adminPinInput'); setTimeout(function(){ try{ inp.focus(); }catch(e){} },260);
  var goPin=function(){ verifyAdminPin(inp.value); };
  inp.addEventListener('keydown',function(e){ if(e.key==='Enter') goPin(); });
  $('#adminPinGo').addEventListener('click',goPin);
}
function verifyAdminPin(pin){
  pin=String(pin||'').trim();
  if(!/^[0-9]{4}$/.test(pin)){ toast('운영자 PIN 4자리를 입력해 주세요'); return; }
  var btn=$('#adminPinGo'); if(btn){ btn.disabled=true; btn.textContent='확인하는 중…'; }
  api('adminSpaces',{pin:pin}).then(function(r){
    if(btn){ btn.disabled=false; btn.textContent='운영자 모드 열기'; }
    if(!r||!r.ok){ toast((r&&r.error==='bad-pin')?'운영자 PIN이 맞지 않아요':errMsg((r&&r.error)||'error')); return; }
    adminPin=pin; adminData={spaces:r.spaces||[], requests:r.requests||[]}; adminAt=now();
    closeSheet();
    $('#btnAdmin').classList.add('on');
    go('admin');
    toast('운영자 모드로 들어왔어요');
  },function(){
    if(btn){ btn.disabled=false; btn.textContent='운영자 모드 열기'; }
    toast('서버에 연결하지 못했어요 — 잠시 후 다시 시도해 주세요');
  });
}
function adminLogout(){
  adminPin=''; adminData={spaces:[],requests:[]}; adminAt=0;
  var b=$('#btnAdmin'); if(b) b.classList.remove('on');
  go('home'); toast('운영자 모드를 나왔어요');
}
function adminRefresh(){
  if(!adminPin) return Promise.resolve();
  return api('adminSpaces',{pin:adminPin}).then(function(r){
    if(!r||!r.ok){ if(r&&r.error==='bad-pin'){ adminLogout(); } return; }
    adminData={spaces:r.spaces||[], requests:r.requests||[]}; adminAt=now();
    if(view==='admin') renderAdmin();
  },function(){});
}
function renderAdmin(){
  if(!$('#v-admin')) return;
  var reqs=adminData.requests||[], sps=adminData.spaces||[];
  $('#aReqCount').textContent=reqs.length;
  $('#aSpCount').textContent=sps.length;
  $$('.admin-tab').forEach(function(b){ b.classList.toggle('on', b.getAttribute('data-atab')===adminTab); });
  $('#adminSub').textContent='개설 신청 '+reqs.length+'건 · 열린 공간 '+sps.length+'개'+(adminAt?' · '+hhmm(adminAt)+' 동기화':'');
  var html='<button class="btn primary wide" id="btnAdminNew" style="margin:2px 0 12px">＋ 운영자 바로 공간 개설</button>';
  html+='<p class="admin-note" style="margin:-4px 2px 12px">운영자는 신청을 기다리지 않고 <b>바로 공간을 개설</b>해 4자리 코드와 QR을 받을 수 있어요.</p>';
  if(adminTab==='inbox'){
    html+='<div class="sec-head" style="margin-top:4px"><h2>📥 개설 신청함</h2><span>'+reqs.length+'건 대기</span></div>';
    if(!reqs.length){
      html+='<div class="empty">대기 중인 개설 신청이 없어요.<br>손님이 <b>＋ 공간 개설 신청하기</b>로 보내면 여기에 바로 뜹니다.</div>';
    } else {
      html+=reqs.map(function(q){
        return '<div class="areq">'+
          '<div class="areq-top"><div class="ava">🆕</div><div style="flex:1;min-width:0">'+
            '<div class="areq-name">'+esc(q.name)+'</div>'+
            '<div class="areq-meta">'+esc(q.place)+'<br>희망 코드 · '+(q.code?'<b style="color:#ffd9e4">'+esc(q.code)+'</b>':'자동 (비워 둠)')+' · '+hhmm(q.createdAt)+' 접수</div>'+
            '<div class="areq-meta" style="margin-top:4px">공간 성격 · '+modeBadge(q.mode)+'</div>'+
          '</div></div>'+
          (q.applicant||q.phone?'<div class="areq-meta" style="margin-top:7px">👤 '+esc(q.applicant||'이름 미기재')+(q.phone?' · 📞 <b style="color:#ffd9e4">'+esc(q.phone)+'</b>':'')+'</div>':'')+
          (q.note?'<div class="areq-note">📝 '+esc(q.note)+'</div>':'')+
          '<div class="areq-acts">'+
            '<button class="btn sm primary" data-approve="'+esc(q.id)+'">✅ 승인 · 개설 + QR</button>'+
            '<button class="btn sm danger" data-reject="'+esc(q.id)+'">🗑 거절 · 삭제</button>'+
          '</div></div>';
      }).join('');
    }
  } else {
    html+='<div class="sec-head" style="margin-top:4px"><h2>🏛️ 열린 공간 관리</h2><span>'+sps.length+'개</span></div>';
    html+=sps.map(function(sp){
      return '<div class="aspace">'+
        '<span class="sp-em">'+esc(sp.em||'📍')+'</span>'+
        '<span class="sp-txt"><b>'+esc(sp.name)+'</b><i>'+modeBadge(sp.mode)+' '+esc(sp.place||'')+'<br>코드 '+esc(sp.code)+' · 대기 '+(sp.waiting||0)+' · 첫인사 '+(sp.greetings||0)+'</i></span>'+
        '<span class="aspace-btns">'+
          '<button class="btn soft" data-adminqr="'+esc(sp.code)+'">QR</button>'+
          '<button class="btn danger" data-delspace="'+esc(sp.code)+'">삭제</button>'+
        '</span></div>';
    }).join('') || '<div class="empty">열린 공간이 없어요.</div>';
    html+='<p class="admin-note">⚠️ 공간을 삭제하면 그 공간의 <b>대기 카드·첫인사·대화 기록</b>까지 함께 지워지고 되돌릴 수 없어요. 기본 샘플 공간(1024·2026·7777)과 실제 사용 중인 공간은 삭제하지 않도록 코드를 꼭 확인하세요.</p>';
  }
  $('#adminBody').innerHTML=html;
}
function adminFindSpace(code){ var sps=adminData.spaces||[]; for(var i=0;i<sps.length;i++){ if(sps[i].code===code) return sps[i]; } return null; }
function adminFindReq(id){ var qs=adminData.requests||[]; for(var i=0;i<qs.length;i++){ if(qs[i].id===id) return qs[i]; } return null; }

function adminApproveSheet(id){
  var q=adminFindReq(id); if(!q){ toast('신청을 찾지 못했어요 — 새로고침할게요'); adminRefresh(); return; }
  var sug=q.code||genCode();
  sheet('<div class="sh-head"><h3>✅ 개설 신청 승인</h3><p><b>'+esc(q.name)+'</b> · '+esc(q.place)+'<br>승인하면 공간이 만들어지고 QR이 바로 생성됩니다.</p></div>'+
    (q.note?'<div class="areq-note" style="margin:0 0 12px">📝 '+esc(q.note)+'</div>':'')+
    '<div class="form">'+
      '<label>공간 이름<input id="apName" maxlength="30" value="'+esc(q.name)+'"></label>'+
      '<label>장소·설명<input id="apPlace" maxlength="50" value="'+esc(q.place)+'"></label>'+
      '<label>공간 성격 <span>(신청에 적힌 성격이에요 — 승인하면서 바꿀 수 있어요)</span>'+modeChips(q.mode)+'</label>'+
      '<label>공간 코드 <span>(4자리 · 비워 두면 자동)</span><input id="apCode" maxlength="4" value="'+esc(sug)+'" style="letter-spacing:.3em;font-weight:800"></label>'+
      '<label>대표 이모지<input id="apEm" maxlength="4" value="✨" style="width:90px"></label>'+
      emojiChips('apEm','✨')+
    '</div>'+
    '<label class="only-avail" style="margin:0 0 12px;font-size:12px;gap:8px"><input type="checkbox" id="apDemo"> 체험용 샘플 대기자 3명 채우기 (데모)</label>'+
    '<div class="row2"><button class="btn ghost" id="apNo">취소</button><button class="btn primary" id="apYes">승인 · 개설 + QR</button></div>');
  var getM=wireMode(q.mode);
  wireEmojiChips('apEm');
  $('#apNo').addEventListener('click',closeSheet);
  $('#apYes').addEventListener('click',function(){
    var name=($('#apName').value||'').trim(), place=($('#apPlace').value||'').trim();
    var cd=($('#apCode').value||'').trim().toUpperCase(), em=($('#apEm').value||'✨').trim()||'✨';
    var mode=getM();
    if(name.length<2){ toast('공간 이름을 2자 이상 적어 주세요'); return; }
    if(cd && !/^[0-9A-Z]{4}$/.test(cd)){ toast('코드는 숫자·영문 4자리로 정해 주세요'); return; }
    var btn=$('#apYes'); btn.disabled=true; btn.textContent='개설하는 중…';
    api('approveRequest',{pin:adminPin, id:id, name:name, place:place, code:cd, em:em, mode:mode, demo:$('#apDemo').checked?1:''}).then(function(r){
      if(!r||!r.ok){ btn.disabled=false; btn.textContent='승인 · 개설 + QR'; toast(errMsg((r&&r.error)||'error')); return; }
      closeSheet();
      var sp=r.space;
      toast('공간을 열었어요 — 승인 안내를 보내 보세요');
      loadSpaces(); adminRefresh();
      setTimeout(function(){ adminApprovedSheet(sp, q); },220);
    },function(){
      btn.disabled=false; btn.textContent='승인 · 개설 + QR';
      toast('승인하지 못했어요 — 연결을 확인해 주세요');
    });
  });
}
function joinURL(code){
  return 'https://jimaroma.github.io/mypage/here-meet/?space='+encodeURIComponent(code);
}
function approvalMessage(sp){
  var mode=normMode(sp.mode);
  return '안녕하세요! 「공간 코드」 공간 개설 신청이 승인되어 공간이 열렸어요 🎉\n'+
    '· 공간명: '+sp.name+'\n'+
    '· 공간 코드: '+sp.code+'\n'+
    (mode!=='free' ? ('· 공간 성격: '+SPACE_MODE[mode].em+' '+SPACE_MODE[mode].label+' (이 공간에서는 '+(mode==='opp'?'이성':'동성')+'에게만 첫인사가 오가요)\n') : '')+
    '· 바로 입장 링크: '+joinURL(sp.code)+'\n\n'+
    'QR을 스캔하거나 위 링크를 누르면 바로 입장돼요. 매장·입구에 QR을 붙여 사용해 주세요!';
}
function copyText(txt,okMsg){
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(txt).then(function(){ toast(okMsg||'복사했어요'); },function(){ fallbackCopy(txt,okMsg); });
  } else { fallbackCopy(txt,okMsg); }
}
function fallbackCopy(txt,okMsg){
  try{
    var ta=document.createElement('textarea');
    ta.value=txt; ta.style.position='fixed'; ta.style.left='-9999px';
    document.body.appendChild(ta); ta.focus(); ta.select();
    var ok=document.execCommand('copy');
    document.body.removeChild(ta);
    toast(ok?(okMsg||'복사했어요'):'복사가 안 돼요 — 안내 문구를 길게 눌러 복사해 주세요');
  }catch(e){ toast('복사가 안 돼요 — 안내 문구를 길게 눌러 복사해 주세요'); }
}
function openApprovedInfo(sp, req){
  sp=sp||{}; req=req||{};
  var url=joinURL(sp.code);
  var msg=approvalMessage(sp);
  var data;
  try{ data=qrDataURL(url,620); }catch(e){ data=''; }
  var phone=String(req.phone||'').replace(/[^0-9+]/g,'');
  var smsHref=phone ? ('sms:'+phone+'?body='+encodeURIComponent(msg)) : '';
  sheet('<div class="sh-head"><h3>🎉 승인 완료 — 공간이 열렸어요</h3><p><b>'+esc(sp.name)+'</b> · 공간 코드 <b style="color:#9ff5e4">'+esc(sp.code)+'</b> '+modeBadge(sp.mode)+'<br>아래 안내 문구를 신청자에게 보내거나, QR을 저장·프린트해 붙여 주세요.</p></div>'+
    (data?'<div class="qr-card"><img src="'+data+'" alt="공간 QR 코드" style="max-width:188px">'+
      '<div class="qname">'+esc(sp.name)+'</div><div class="qcode">'+esc(sp.code)+'</div>'+
      '<div class="qhelp">QR을 찍거나 코드 <b>'+esc(sp.code)+'</b>를 입력하세요</div></div>':'')+
    '<p class="qr-hint" style="margin-top:10px">'+esc(url)+'</p>'+
    (req.applicant||req.phone?'<div class="req-info" style="margin-top:12px">신청자 · '+esc(req.applicant||'이름 미기재')+(req.phone?' · 📞 '+esc(req.phone):'')+'</div>':'')+
    '<div class="msg-box" id="apMsg">'+esc(msg)+'</div>'+
    '<button class="btn primary wide" id="apCopy">📋 안내 문구 복사</button>'+
    (smsHref?'<a class="btn ok wide" id="apSms" href="'+esc(smsHref)+'" style="margin-top:8px;text-decoration:none">📱 문자 보내기'+(req.phone?' · '+esc(req.phone):'')+'</a>':
      '<p class="rule" style="text-align:center">연락처가 없어 문자 보내기를 건너뛰었어요. [📋 안내 문구 복사]로 직접 보내 주세요.</p>')+
    '<div class="row2" style="margin-top:8px"><button class="btn soft" id="apQR">QR 저장 · 프린트</button>'+
    '<button class="btn ghost" id="apClose">닫기</button></div>');
  $('#apCopy').addEventListener('click',function(){ copyText(msg,'안내 문구를 복사했어요 — 문자·카톡에 붙여 넣어 보내세요'); });
  $('#apQR').addEventListener('click',function(){ closeSheet(); setTimeout(function(){ openQR(sp); },220); });
  $('#apClose').addEventListener('click',closeSheet);
}
function adminApprovedSheet(sp, req){ openApprovedInfo(sp, req); }

function adminRejectSheet(id){
  var q=adminFindReq(id); if(!q){ toast('신청을 찾지 못했어요'); adminRefresh(); return; }
  sheet('<div class="sh-head"><h3>🗑 신청을 거절할까요?</h3><p><b>'+esc(q.name)+'</b> · '+esc(q.place)+'<br>신청함에서 사라지고, 신청한 기기 첫 화면에 <b>거절 안내</b>가 조용히 표시돼요.</p></div>'+
    '<div class="row2"><button class="btn ghost" id="rjNo">취소</button><button class="btn danger" id="rjYes">거절 · 삭제</button></div>');
  $('#rjNo').addEventListener('click',closeSheet);
  $('#rjYes').addEventListener('click',function(){
    var btn=$('#rjYes'); btn.disabled=true; btn.textContent='지우는 중…';
    api('rejectRequest',{pin:adminPin, id:id}).then(function(r){
      if(!r||!r.ok){ btn.disabled=false; btn.textContent='거절 · 삭제'; toast(errMsg((r&&r.error)||'error')); return; }
      closeSheet(); toast('신청을 거절했어요 — 신청자 기기에 거절 안내가 표시돼요'); adminRefresh();
    },function(){
      btn.disabled=false; btn.textContent='거절 · 삭제';
      toast('연결을 확인해 주세요');
    });
  });
}
function adminDeleteSpaceSheet(code){
  var sp=adminFindSpace(code); if(!sp){ toast('공간을 찾지 못했어요'); adminRefresh(); return; }
  sheet('<div class="sh-head"><h3>🗑 공간을 삭제할까요?</h3><p><b>'+esc(sp.em||'📍')+' '+esc(sp.name)+'</b> (코드 <b>'+esc(sp.code)+'</b>)<br>대기 카드 '+(sp.checkins||0)+'장 · 첫인사 '+(sp.greetings||0)+'건이 대화 기록과 함께 지워지고, <b>되돌릴 수 없어요</b>.</p></div>'+
    '<div class="aspace" style="margin-bottom:12px"><span class="sp-em">'+esc(sp.em||'📍')+'</span><span class="sp-txt"><b>'+esc(sp.name)+'</b><i>'+esc(sp.place||'')+' · 코드 '+esc(sp.code)+'</i></span></div>'+
    '<div class="row2"><button class="btn ghost" id="dsNo">취소</button><button class="btn danger" id="dsYes">공간 삭제</button></div>');
  $('#dsNo').addEventListener('click',closeSheet);
  $('#dsYes').addEventListener('click',function(){
    var btn=$('#dsYes'); btn.disabled=true; btn.textContent='삭제하는 중…';
    api('deleteSpace',{pin:adminPin, code:code}).then(function(r){
      if(!r||!r.ok){ btn.disabled=false; btn.textContent='공간 삭제'; toast(errMsg((r&&r.error)||'error')); return; }
      closeSheet(); toast('공간을 삭제했어요 — 대기·첫인사·대화 기록도 함께 정리했어요');
      loadSpaces(); adminRefresh();
    },function(){
      btn.disabled=false; btn.textContent='공간 삭제';
      toast('연결을 확인해 주세요');
    });
  });
}
function adminNewSpaceSheet(){
  var code=genCode();
  sheet('<div class="sh-head"><h3>＋ 운영자 바로 공간 개설</h3><p>운영자가 직접 공간을 열고 QR을 받아요. 만든 공간은 모든 기기에서 함께 보입니다.</p></div>'+
    '<div class="form">'+
      '<label>공간 이름<input id="sName" maxlength="30" placeholder="예: 연수피클볼클럽"></label>'+
      '<label>장소·설명<input id="sPlace" maxlength="50" placeholder="예: 인천중앙초등학교 체육관"></label>'+
      '<label>공간 성격 <span>(기본은 🌈 자유 — 이성 전용·동성 전용도 고를 수 있어요)</span>'+modeChips('free')+'</label>'+
      '<label>공간 코드 <span>(4자리 · 비워 두면 자동)</span><input id="sCode" maxlength="4" value="'+code+'" style="letter-spacing:.3em;font-weight:800"></label>'+
      '<label>대표 이모지<input id="sEm" maxlength="4" value="✨" style="width:90px"></label>'+
      emojiChips('sEm','✨')+
    '</div>'+
    '<label class="only-avail" style="margin:0 0 12px;font-size:12px;gap:8px"><input type="checkbox" id="sDemo"> 체험용 샘플 대기자 3명 채우기 (데모)</label>'+
    '<button class="btn primary wide" id="sCreate">공간 바로 개설 + QR</button>');
  var getM=wireMode('free');
  wireEmojiChips('sEm');
  $('#sCreate').addEventListener('click',function(){
    var name=($('#sName').value||'').trim(), place=($('#sPlace').value||'').trim();
    var cd=($('#sCode').value||'').trim().toUpperCase(), em=($('#sEm').value||'✨').trim()||'✨';
    var mode=getM();
    if(name.length<2){ toast('공간 이름을 2자 이상 적어 주세요'); return; }
    if(cd && !/^[0-9A-Z]{4}$/.test(cd)){ toast('코드는 숫자·영문 4자리로 정해 주세요'); return; }
    var btn=$('#sCreate'); btn.disabled=true; btn.textContent='만드는 중…';
    api('adminCreateSpace',{pin:adminPin, name:name, place:place, code:cd, em:em, mode:mode, demo:$('#sDemo').checked?1:''}).then(function(r){
      if(!r||!r.ok){ btn.disabled=false; btn.textContent='바로 개설 + QR'; toast(errMsg((r&&r.error)||'error')); return; }
      var sp=r.space;
      closeSheet(); toast('공간이 열렸어요 — QR을 저장하거나 프린트해 붙여 보세요');
      loadSpaces(); adminRefresh();
      setTimeout(function(){ openQR(sp); },260);
    },function(){
      btn.disabled=false; btn.textContent='바로 개설 + QR';
      toast('공간을 만들지 못했어요 — 연결을 확인해 주세요');
    });
  });
}
function genCode(){
  var c;
  var used={};
  (R.spaces||[]).forEach(function(s){ used[s.code]=1; });
  do{ c=String(rnd(1000,9999)); }while(used[c]);
  return c;
}

/* ---------------- 화면 이동 ---------------- */
function go(v){
  if(v==='admin' && !adminPin){ openAdminPin(); return; }
  view=v;
  ['home','board','inbox','admin'].forEach(function(k){
    var el=$('#v-'+k);
    if(el) el.classList.toggle('hidden', k!==v);
  });
  window.scrollTo({top:0,behavior:'auto'});
  if(v==='home'){ renderEntryPref(); renderHome(); loadSpaces(); checkMyRequests(); }
  if(v==='board') renderBoard();
  if(v==='inbox') renderInbox();
  if(v==='admin') renderAdmin();
}
/* QR·?space=·공간 카드로 들어올 때: 닉네임·성별을 이미 아는 기기면 바로 입장, 아니면 코드를 채워 입구에서 한 번에 받는다 */
function enterOrFill(code){
  code=String(code||'').trim().toUpperCase();
  if(!code) return;
  if(entryGender() && entryNickValue().length>=2){ enterSpace(code,true); return; }
  var ci=$('#codeInput'); if(ci) ci.value=code;
  if(view!=='home') go('home'); else renderEntryPref();
  toast('공간 코드 '+code+' 를 불러왔어요 — 닉네임·내 성별을 고르고 [입장]을 눌러 주세요');
  var ni=$('#entryNick'); if(ni && !entryNickValue()){ try{ ni.focus(); }catch(e){} }
}
function enterSpace(code,fromScan){
  code=String(code||'').trim().toUpperCase();
  if(!code){ toast('공간 코드를 입력해 주세요'); return; }
  spaceEnterStarted=true;
  if(!fromScan){
    /* 입구에서 닉네임·성별을 함께 받는다 — 입장하자마자 선호에 맞는 사람만 보여주기 위해 */
    var ni=$('#entryNick'), nv=ni ? ni.value.trim() : '';
    if(nv.length<2){
      toast('닉네임을 2자 이상 적어 주세요');
      if(ni){ ni.classList.remove('need'); void ni.offsetWidth; ni.classList.add('need'); ni.focus(); }
      return;
    }
    localNick=nv; saveNick(nv);
    if(!entryGender()){
      toast('내 성별을 먼저 골라 주세요 — 여성 / 남성');
      var eg=$('#entryGender');
      if(eg){ eg.classList.remove('need'); void eg.offsetWidth; eg.classList.add('need'); }
      var gl=$('#entryGlbl'); if(gl){ gl.style.color='#ffd98c'; setTimeout(function(){ gl.style.color=''; },1800); }
      return;
    }
  }
  if(!fromScan) toast('공간을 확인하는 중…');
  wantCode=code;
  gasCall('getSpace',{code:code, clientId:CID}).then(function(r){
    if(!r || !r.ok){ wantCode=R.space?R.space.code:''; toast(errMsg((r&&r.error)||'no-space')); return; }
    if(r.space.code!==wantCode) return;
    try{ localStorage.setItem(LAST_KEY,code); }catch(e){}
    seen.space=code;
    applyRemote(r);
    go('board');
    if(fromScan) toast('QR 인식 완료 · 공간 코드 '+code);
  },function(){ toast('서버에 연결하지 못했어요 — 잠시 후 다시 시도해 주세요'); });
}

/* ---------------- 주기 동기화 ---------------- */
var pollTimer=null, polling=false;
function pollOnce(){
  if(document.hidden || polling) return;
  if(view==='admin' && adminPin){
    if(now()-adminAt>5000){ polling=true; adminRefresh().then(function(){polling=false;},function(){polling=false;}); }
    return;
  }
  if(!R.space){
    if(view==='home' && R.status==='ok'){
      polling=true;
      loadSpaces().then(function(){ return checkMyRequests(); }).then(function(){polling=false;},function(){polling=false;});
    }
    return;
  }
  polling=true;
  syncSpace(R.space.code).then(function(){ polling=false; },function(){ polling=false; });
}
function startPoll(){
  if(pollTimer) return;
  pollTimer=setInterval(pollOnce, 3500);
}
setInterval(demoTick, 1000);

/* ---------------- 이벤트 연결 ---------------- */
$('#brandHome').addEventListener('click',function(){ go('home'); });
$('#entryNick').addEventListener('input',function(){
  localNick=this.value.trim(); saveNick(localNick); this.classList.remove('need');
});
$('#entryGender').addEventListener('click',function(e){
  var b=e.target.closest('[data-g]'); if(!b) return;
  if(R.me){
    if((R.me.gender==='M'?'M':'F')!==b.getAttribute('data-g')) toast('성별은 보드의 [수정]에서 바꿀 수 있어요');
    return;
  }
  localGender=b.getAttribute('data-g'); saveGender(localGender);
  $('#entryGender').classList.remove('need');
  var gl=$('#entryGlbl'); if(gl) gl.style.color='';
  renderEntryPref();
});
$('#btnEnter').addEventListener('click',function(){ enterSpace($('#codeInput').value); });
$('#codeInput').addEventListener('keydown',function(e){ if(e.key==='Enter') enterSpace(this.value); });
$('#btnScan').addEventListener('click',openScan);
$('#spaceList').addEventListener('click',function(e){
  var el=e.target.closest('[data-enter]'); if(el) enterOrFill(el.getAttribute('data-enter'));
});
$('#btnNew').addEventListener('click',openRequestSpace);
$('#myReqBanner').addEventListener('click',function(e){
  var en=e.target.closest('[data-req-enter]');
  if(en){ enterOrFill(en.getAttribute('data-req-enter')); return; }
  var qr=e.target.closest('[data-req-qr]');
  if(qr){ var id=qr.getAttribute('data-req-qr'), q=null;
    (myReqStatus||[]).forEach(function(x){ if(x.id===id) q=x; });
    if(q) openQR({code:q.code, name:q.name, place:q.place||''}); return; }
  var ds=e.target.closest('[data-req-dismiss]');
  if(ds){ dismissMyRequest(ds.getAttribute('data-req-dismiss')); toast('신청 알림을 닫았어요'); return; }
});
$('#btnBack').addEventListener('click',function(){ go('home'); });
$('#btnAdmin').addEventListener('click',function(){
  if(adminPin){ go('admin'); adminRefresh(); } else openAdminPin();
});
$('#btnAdminBack').addEventListener('click',function(){ go('home'); });
$('#btnAdminOut').addEventListener('click',adminLogout);
$$('.admin-tab').forEach(function(b){
  b.addEventListener('click',function(){ adminTab=b.getAttribute('data-atab'); renderAdmin(); });
});
$('#adminBody').addEventListener('click',function(e){
  var ap=e.target.closest('[data-approve]'); if(ap){ adminApproveSheet(ap.getAttribute('data-approve')); return; }
  var rj=e.target.closest('[data-reject]'); if(rj){ adminRejectSheet(rj.getAttribute('data-reject')); return; }
  var ds=e.target.closest('[data-delspace]'); if(ds){ adminDeleteSpaceSheet(ds.getAttribute('data-delspace')); return; }
  var aq=e.target.closest('[data-adminqr]'); if(aq){ var sp=adminFindSpace(aq.getAttribute('data-adminqr')); if(sp) openQR({code:sp.code,name:sp.name,place:sp.place,em:sp.em}); return; }
  if(e.target.closest('#btnAdminNew')){ adminNewSpaceSheet(); return; }
});
$('#btnQR').addEventListener('click',function(){ if(R.space) openQR(R.space); else toast('공간 정보를 먼저 불러와 주세요'); });

$('#prefChips').addEventListener('click',function(e){
  var chip=e.target.closest('[data-p]'); if(!chip) return;
  setPref(chip.getAttribute('data-p'));
});
$('#onlyAvail').addEventListener('change',function(){ onlyAvail=this.checked; renderList(); });

$('#v-board').addEventListener('click',function(e){
  var el=e.target.closest('[data-act],[data-ask],[data-chat]'); if(!el) return;
  var act=el.getAttribute('data-act');
  if(act==='register'){ openRegister(false); return; }
  if(act==='edit'){ openRegister(true); return; }
  if(act==='unreg'){ openUnreg(); return; }
  if(act==='dash'){
    var d=D();
    if(d.dashAt && d.dashAt>now()) return;
    d.dashAt=now()+rnd(3500,5200); demoSave(); renderMyPanel();
    toast('잠시 후, 누군가 인사를 건넬지도 몰라요…');
    return;
  }
  var ask=el.getAttribute('data-ask');
  if(ask){ var m=checkinById(ask); if(m) openAsk(m); return; }
  var chat=el.getAttribute('data-chat');
  if(chat){ var parts=chat.split(':'); openChat(parts[0],parts.slice(1).join(':')); return; }
});

$('#inboxFab').addEventListener('click',function(){ go('inbox'); });
$('#btnInboxBack').addEventListener('click',function(){ go('board'); });
$('#inboxBody').addEventListener('click',function(e){
  var a=e.target.closest('[data-accept]'), p=e.target.closest('[data-pass]');
  if(a){ var pa=a.getAttribute('data-accept').split(':'); acceptReq(pa[0],pa.slice(1).join(':')); }
  if(p){ var pp=p.getAttribute('data-pass').split(':'); passReq(pp[0],pp.slice(1).join(':')); }
});

$('#chatBack').addEventListener('click',closeChat);
$('#chatMenu').addEventListener('click',openChatMenu);
$('#chatForm').addEventListener('submit',function(e){
  e.preventDefault();
  var inp=$('#chatInput'); var v=inp.value.trim();
  if(!v) return; inp.value=''; sendMsg(v);
});
$('#chatQuick').addEventListener('click',function(e){
  var q=e.target.closest('[data-q]'); if(q) sendMsg(q.getAttribute('data-q'));
});

$('#linkReset').addEventListener('click',function(e){
  e.preventDefault();
  sheet('<div class="sh-head"><h3>체험 기록 초기화</h3><p>이 기기에 저장된 체험용 대화·신청 기록을 지웁니다. 서버에 올린 대기 카드는 보드의 [대기 취소]로 내려 주세요.</p></div>'+
    '<div class="row2"><button class="btn ghost" id="rsNo">취소</button><button class="btn primary" id="rsYes">체험 기록 지우기</button></div>');
  $('#rsNo').addEventListener('click',closeSheet);
  $('#rsYes').addEventListener('click',function(){
    try{ localStorage.removeItem(DEMO_KEY); }catch(err){}
    demoAll={};
    closeSheet(); renderBoard(); toast('체험 기록을 지웠어요');
  });
});

/* ---------------- 시작 ---------------- */
renderStatus();
renderEntryPref();
/* QR·?space=XXXX 링크로 열면 listSpaces 응답을 기다리지 않고 공간 코드를 입력칸에 바로 띄운다 (0ms) */
var startSpace=(function(){
  try{
    var c=String(new URLSearchParams(location.search).get('space')||'').trim().toUpperCase();
    return /^[0-9A-Z]{1,8}$/.test(c) ? c : '';
  }catch(e){ return ''; }
})();
if(startSpace){ var sci=$('#codeInput'); if(sci) sci.value=startSpace; }
loadSpaces().then(function(){
  checkMyRequests();
  if(!startSpace){ renderHome(); return; }
  if(spaceEnterStarted || view!=='home' || R.space) return;   /* 그새 사용자가 직접 입장했으면 그대로 둔다 */
  var exists=(R.spaces||[]).some(function(s){ return String(s.code||'').toUpperCase()===startSpace; });
  if(R.status==='ok' && !exists){
    toast('공간 코드 '+startSpace+' 를 찾지 못했어요 — QR·주소를 다시 확인해 주세요');
    return;
  }
  enterOrFill(startSpace);
});
startPoll();
})();
