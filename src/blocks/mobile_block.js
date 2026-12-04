/* ===== MOBILE MODE v3 : 양손 드래그 조이스틱 · 오른쪽 방향키 · 상단 ⏸ · 가로 화면(실제/대체 회전) · 확대 방지 ===== */
let mobileOn=false;try{mobileOn=localStorage.getItem('gnome.rift.mobile')==='on'}catch{}
const COARSE=matchMedia('(pointer:coarse)').matches;
const mk=(tag,id,html,parent)=>{const e=document.createElement(tag);e.id=id;if(html)e.innerHTML=html;(parent||document.body).append(e);return e};
const FL=$('flight');
const mbar=mk('div','mbar','<button id="mPause"></button><button id="mRot"></button><button id="mAtlas"></button><button id="mSound"></button><button id="mPC"></button>',FL);
const zone=mk('div','padzone','<div id="pad"><span data-k="ArrowUp" class="u">▲</span><span data-k="ArrowLeft" class="l">◀</span><span data-k="ArrowRight" class="r">▶</span><span data-k="ArrowDown" class="d">▼</span></div>',FL);
const pad=$('pad'),rot=mk('div','rotate','',FL),fsback=mk('div','fsback','<button id="fsbackB"></button>',FL),stick=mk('div','stick','<i></i>',FL);
const fsgo=mk('div','fsgo','<div><b id="fsgoT"></b><p id="fsgoM"></p><button id="fsgoB" class="go"></button> <button id="fsgoX"></button></div>');
if($('pause')&&$('space'))FL.insertBefore($('pause'),$('space')); // PC: 기존 일시정지 버튼을 전투 화면 위로 (중복 생성 없음)
let fsWanted=false,fsgoDismissed=false,fsMsg='',rotview=false,locked=false;
const isLand=()=>matchMedia('(orientation:landscape)').matches,inFS=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
function mobileLabel(){$('mobile').textContent=mobileOn?L('PC 화면','Desktop view'):L('📱 모바일 버전','📱 Mobile mode');$('mPause').textContent='⏸';$('mAtlas').textContent='📖';$('mAtlas').setAttribute('aria-label',L('설계도','Blueprints'));$('mPause').setAttribute('aria-label',L('일시정지','Pause'));$('mPause').title=L('일시정지','Pause');$('mRot').textContent=L('⟳ 가로 화면','⟳ Landscape');$('mAtlas').textContent='📖';$('mSound').textContent=(P.mute?'🔇':'🔊');$('mPC').textContent=L('PC 화면','Desktop');
  $('pause').textContent=L('⏸ 일시정지 [P]','⏸ Pause [P]');rot.textContent=L('휴대폰을 가로로 돌리거나 ⟳ 가로 화면을 누르세요','Rotate your phone or tap ⟳ Landscape');$('fsbackB').textContent=L('⛶ 전체화면 복귀','⛶ Back to fullscreen');
  $('fsgoT').textContent='GNOME SURVIVAL';$('fsgoM').textContent=fsMsg||L('가로 화면에서 가장 크게 보입니다.','Plays best in landscape.');$('fsgoB').textContent=L('가로 화면으로 플레이','Play in landscape');$('fsgoX').textContent=L('그대로 보기','Continue as is');layoutSync()}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function landscapeGo(){setMobile(true);const d=document.documentElement;
  if(isLand()){try{if(!inFS()){if(d.requestFullscreen)await d.requestFullscreen({navigationUI:'hide'});else if(d.webkitRequestFullscreen)d.webkitRequestFullscreen()}fsWanted=inFS()}catch{}rotview=false;layoutSync();return 'already'}
  try{if(!inFS()){if(d.requestFullscreen)await d.requestFullscreen({navigationUI:'hide'});else if(d.webkitRequestFullscreen)d.webkitRequestFullscreen()}}catch{}fsWanted=inFS();
  try{await screen.orientation.lock('landscape');locked=true}catch{}
  for(let i=0;i<12&&!isLand();i++)await wait(80); // 함수 성공 여부가 아니라 실제 화면이 가로가 됐는지 확인
  if(isLand()){rotview=false;layoutSync();return 'real'}
  rotview=true;locked=false;try{screen.orientation.unlock()}catch{}layoutSync();return 'fallback'}
function undoOrientation(){rotview=false;try{if(locked)screen.orientation.unlock()}catch{}locked=false;layoutSync()}
function setMobile(on,fs){mobileOn=on;try{localStorage.setItem('gnome.rift.mobile',on?'on':'off')}catch{}document.body.classList.toggle('mobile',on);inputsEnd();
  if(on&&fs)landscapeGo();if(!on){fsWanted=false;undoOrientation();try{if(inFS())(document.exitFullscreen||document.webkitExitFullscreen).call(document)}catch{}}mobileLabel()}
$('mobile').onclick=()=>setMobile(!mobileOn,true);$('mPC').onclick=()=>setMobile(false);$('mPause').onclick=()=>pause();$('mAtlas').onclick=()=>guide();$('mSound').onclick=()=>{$('sound').click();mobileLabel()};
$('mRot').onclick=()=>landscapeGo().then(()=>mobileLabel());$('fsgoB').onclick=()=>{fsgoDismissed=true;landscapeGo().then(()=>mobileLabel())};$('fsgoX').onclick=()=>{fsgoDismissed=true;layoutSync()};
$('fsbackB').onclick=()=>landscapeGo().then(()=>layoutSync());
/* 좌표: 화면(client) → 게임 영역 기준. 대체 회전(90°)일 때 보이는 방향과 손가락 방향을 일치 */
const toView=e=>rotview&&document.body.classList.contains('flying')?{x:e.clientY,y:innerWidth-e.clientX}:{x:e.clientX,y:e.clientY};
function viewCenter(el){const b=el.getBoundingClientRect();return toView({clientX:b.left+b.width/2,clientY:b.top+b.height/2})}
/* 오른쪽 방향키 (고정 중심) */
let padKeys=[],padId=-1,padC=null;
function padSet(ks){for(const k of padKeys)if(!ks.includes(k))keys.delete(k);if(mode==='play')for(const k of ks)keys.add(k);padKeys=ks;for(const s of pad.children)s.classList.toggle('on',ks.includes(s.dataset.k))}
function padAt(e){const v=toView(e),dx=v.x-padC.x,dy=v.y-padC.y,m=Math.hypot(dx,dy);if(m<padC.r*.22)return [];const x=dx/m,y=dy/m,ks=[];if(x>.38)ks.push('ArrowRight');if(x<-.38)ks.push('ArrowLeft');if(y>.38)ks.push('ArrowDown');if(y<-.38)ks.push('ArrowUp');return ks}
zone.addEventListener('pointerdown',e=>{if(mode!=='play')return;e.preventDefault();e.stopPropagation();stickEnd();const c=viewCenter(pad);padC={...c,r:pad.offsetWidth/2};padId=e.pointerId;try{zone.setPointerCapture(e.pointerId)}catch{}padSet(padAt(e))});
zone.addEventListener('pointermove',e=>{if(e.pointerId!==padId)return;e.preventDefault();padSet(padAt(e))});
const padEnd=e=>{if(!e||e.pointerId===padId){padId=-1;padSet([])}};for(const t of ['pointerup','pointercancel','lostpointercapture'])zone.addEventListener(t,padEnd);
/* 양손 드래그 조이스틱: 빈 곳을 처음 누른 위치가 중심. 왼쪽·오른쪽 어디서나. 손을 떼면 정지, 다른 손으로 다시 시작 */
let stickId=-1,sc=null;
const noMove=t=>!t||!t.closest||t.closest('button,input,select,label,a,dialog,#padzone,#mbar,#fsback');
FL.addEventListener('pointerdown',e=>{if(!document.body.classList.contains('mobile')||mode!=='play'||e.pointerType==='mouse'||noMove(e.target))return;e.preventDefault();padEnd();
  const v=toView(e);stickId=e.pointerId;sc={x:v.x,y:v.y};Object.assign(joy,{on:true,dom:true,x:0,y:0,m:0});try{FL.setPointerCapture(e.pointerId)}catch{}stick.style.left=v.x+'px';stick.style.top=v.y+'px';stick.firstChild.style.transform='';stick.classList.add('on')});
FL.addEventListener('pointermove',e=>{if(e.pointerId!==stickId)return;e.preventDefault();const v=toView(e);let dx=v.x-sc.x,dy=v.y-sc.y,m=Math.hypot(dx,dy);
  if(m>60){sc.x=v.x-dx/m*60;sc.y=v.y-dy/m*60;dx=v.x-sc.x;dy=v.y-sc.y;m=60;stick.style.left=sc.x+'px';stick.style.top=sc.y+'px'}
  joy.x=dx;joy.y=dy;joy.m=m;stick.firstChild.style.transform=`translate(${dx}px,${dy}px)`});
function stickEnd(e){if(e&&e.pointerId!==stickId)return;stickId=-1;joy.on=false;joy.m=0;joy.x=joy.y=0;stick.classList.remove('on')}
for(const t of ['pointerup','pointercancel','lostpointercapture'])FL.addEventListener(t,stickEnd);
function inputsEnd(){padEnd();stickEnd();keys.clear()}
for(const [o,t] of [[window,'blur'],[document,'visibilitychange'],[window,'orientationchange'],[window,'pagehide']])o.addEventListener(t,()=>inputsEnd());
function resumePlay(){inputsEnd();mode='play';audioRelease()} // 재개할 때 저절로 움직이지 않도록 모든 입력 초기화
function pauseExtras(d){const vb=button(d,L('전투 화면 크기: ','Battle view: ')+viewName(viewPref()),()=>{viewCycle();vb.textContent=L('전투 화면 크기: ','Battle view: ')+viewName(viewPref())});
  if(document.body.classList.contains('mobile')){button(d,L('설계도','Blueprints'),()=>{close();guide()});const sb=button(d,P.mute?L('🔇 소리 꺼짐','🔇 Sound off'):L('🔊 소리 켜짐','🔊 Sound on'),()=>{$('sound').click();sb.textContent=P.mute?L('🔇 소리 꺼짐','🔇 Sound off'):L('🔊 소리 켜짐','🔊 Sound on');mobileLabel()});button(d,L('PC 화면으로','Desktop view'),()=>{setMobile(false);mobileLabel()})}
  if(document.body.classList.contains('mobile')&&(rotview||locked))button(d,L('화면 방향 되돌리기','Restore screen orientation'),()=>{undoOrientation();mobileLabel()})}
/* 게임 영역에서만 확대·스크롤·선택 차단 */
const inGame=t=>t&&t.closest&&t.closest('#flight');
for(const ev of ['gesturestart','gesturechange','dblclick'])document.addEventListener(ev,e=>{if(document.body.classList.contains('mobile')&&inGame(e.target))e.preventDefault()},{passive:false});
document.addEventListener('touchmove',e=>{if(document.body.classList.contains('mobile')&&document.body.classList.contains('flying')&&inGame(e.target))e.preventDefault()},{passive:false});
/* 전체화면 이탈·앱 전환 → 자동 일시정지 (강제 재진입 없음) */
function onFS(){inputsEnd();if(!inFS()&&fsWanted&&mode==='play'){pause();if($('dlg').open)button($('pop'),L('⛶ 전체화면으로 계속','⛶ Continue in fullscreen'),()=>landscapeGo().then(()=>{if(mode==='pause'){close();resumePlay()}layoutSync()}),'go')}layoutSync()}
document.addEventListener('fullscreenchange',onFS);document.addEventListener('webkitfullscreenchange',onFS);
function layoutSync(){const b=document.body.classList,land=isLand();if(land&&rotview){rotview=false} // 사용자가 직접 돌리면 대체 회전 해제 (두 번 회전 방지)
  if(land)fsMsg='';b.toggle('rotview',rotview);b.toggle('fsgo',COARSE&&!land&&!rotview&&!fsgoDismissed);b.toggle('fsback',mobileOn&&fsWanted&&!inFS());b.toggle('needrot',mobileOn&&!land&&!rotview);padC=null}
addEventListener('resize',layoutSync);if(window.visualViewport)visualViewport.addEventListener('resize',layoutSync);matchMedia('(orientation:landscape)').addEventListener?.('change',()=>{inputsEnd();layoutSync()});
function mobileSync(){const f=!FL.hidden;if(document.body.classList.contains('flying')!==f){document.body.classList.toggle('flying',f);inputsEnd()}if(mode!=='play'&&(padKeys.length||joy.on))inputsEnd()}
document.body.classList.toggle('mobile',mobileOn);
/* ===== END MOBILE MODE v3 ===== */
