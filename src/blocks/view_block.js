const MUSIC_MAP_RAW='__MUSIC_MAP__',MUSIC_MAP=MUSIC_MAP_RAW.startsWith('__')?{}:JSON.parse(MUSIC_MAP_RAW),MUSIC_BAD={};
/* ===== VIEW & FOCUS PATCH : 전투 카메라 확대 · 모바일 고해상도 · 화면 밖 위협 표시 · 모바일 HUD · 화면 이탈 시 소리/타이머 정지 =====
   - 카메라만 확대: 판정·적 생성 거리·사거리·이동 속도는 그대로 (월드 좌표 불변, 그리기 변환만 변경)
   - 설정값은 세이브(JSON)가 아닌 별도 localStorage 키에 PC/모바일 따로 저장 */
const VIEW_Z={base:1,big:1.5,bigger:1.7},VIEW_ORDER=['base','big','bigger'];
const isMob=()=>document.body.classList.contains('mobile');
const viewKey=()=>'gnome.rift.view.'+(isMob()?'mobile':'pc');
let viewCache={};
function viewPref(){const k=viewKey();if(!(k in viewCache)){let v=null;try{v=localStorage.getItem(k)}catch{}viewCache[k]=VIEW_Z[v]?v:(isMob()?'big':'base')}return viewCache[k]}
function setViewPref(v){if(!VIEW_Z[v])return;viewCache[viewKey()]=v;try{localStorage.setItem(viewKey(),v)}catch{}}
const viewName=v=>({base:L('기본','Normal'),big:L('크게','Large'),bigger:L('더 크게','Larger')})[v];
function viewSizeUI(d,redraw){const h=document.createElement('h3');h.textContent=L('전투 화면 크기','Battle view size');d.append(h);
  const p=document.createElement('p');p.style.fontSize='13px';p.textContent=(isMob()?L('모바일','Mobile'):L('PC','Desktop'))+L(' 화면에 저장 · 카메라만 가까워지며 피격 범위·사거리·이동 속도는 같습니다.',' setting · only the camera moves closer; hitboxes, range and speed stay the same.');d.append(p);
  const row=document.createElement('div');d.append(row);
  for(const v of VIEW_ORDER)button(row,(viewPref()===v?'✓ ':'')+viewName(v)+(v===(isMob()?'big':'base')?L(' (기본값)',' (default)'):''),()=>{setViewPref(v);redraw()},viewPref()===v?'go':'')}
/* 고해상도: 모바일에서만 캔버스 내부 해상도를 화면 픽셀에 맞춤(최대 2배). 논리 좌표 840×460은 그대로 */
const cvs=$('space');let dprK=1,viewTick=0,VZ=1;
function viewRes(){let k=1;if(isMob()){const w=cvs.getBoundingClientRect().width||W;k=Math.max(1,Math.min(2,Math.round((window.devicePixelRatio||1)*w/W*4)/4))}
  if(k!==dprK||cvs.width!==Math.round(W*k)){dprK=k;cvs.width=Math.round(W*k);cvs.height=Math.round(H*k)}}
addEventListener('resize',()=>viewTick=0);
function viewBegin(){if(viewTick++%30===0)viewRes();c.setTransform(dprK,0,0,dprK,0,0);VZ=VIEW_Z[viewPref()]||1;c.save();
  if(VZ!==1){c.translate(W/2,H/2);c.scale(VZ,VZ);c.translate(-W/2,-H/2)}}
function viewEnd(){c.restore();edgeWarn();collapseDraw()}
/* 확대로 화면 밖이 된 위협을 가장자리 화살표로 표시: 보스·중간보스·특이점, 그리고 예전(기본 크기) 화면이라면 보였을 접근 중인 적 탄·지면 경고 */
function edgeWarn(){const r=R,p=r.p,z=VZ;if(z===1||!r)return;const hw=W/2/z-8,hh=H/2/z-8,ow=W/2+40,oh=H/2+40;let n=0;
  const mark=(x,y,col,size,al=.92)=>{const sx=x-p.x,sy=y-p.y;if(Math.abs(sx)<hw&&Math.abs(sy)<hh)return false;
    const k=Math.min(hw/Math.max(.001,Math.abs(sx)),hh/Math.max(.001,Math.abs(sy))),X=W/2+sx*k*z,Y=H/2+sy*k*z;
    c.save();c.translate(X,Y);c.rotate(Math.atan2(sy,sx));c.globalAlpha=al;c.fillStyle=col;c.strokeStyle='#1a0b12';c.lineWidth=2;c.beginPath();c.moveTo(size,0);c.lineTo(-size*.75,size*.8);c.lineTo(-size*.75,-size*.8);c.closePath();c.stroke();c.fill();c.restore();return true};
  for(const e of r.foes)if((e.b||e.m||e.role==='hole')&&e.hp>0&&distance(e,p)<1200)mark(e.x,e.y,e.b||e.role==='hole'?'#ff527d':'#ffd36c',12);
  for(const v of r.haz){if(n>=60)break;const sx=v.x-p.x,sy=v.y-p.y;if(Math.abs(sx)>ow||Math.abs(sy)>oh)continue;const near=v.dx*sx+v.dy*sy<0;if(mark(v.x,v.y,'#ff8a5c',near?7:5,near?.92:.55))n++} // 예전 화면이었다면 보였을 탄은 모두 표시(다가오는 탄은 진하게)
  for(const m of r.marks||[]){const sx=m.x-p.x,sy=m.y-p.y;if(Math.abs(sx)<ow+m.rad&&Math.abs(sy)<oh+m.rad)mark(m.x,m.y,'#ff785c',9)}}
/* 모바일 HUD: 큰 체력 막대 + 상단 중앙 타이머 (모바일에서는 위쪽 글자 줄이 숨겨져 타이머가 없었음) */
function hudMobile(){if(!isMob()||!R)return;const r=R,p=r.p,f=cl(p.hp/p.max,0,1);c.save();
  c.fillStyle='#07152bee';c.fillRect(66,12,232,21);c.fillStyle=f>.32?'#1fa37f':'#c94a43';c.fillRect(68,14,228*f,17);
  c.textAlign='left';c.font='bold 15px system-ui';c.lineWidth=3;c.strokeStyle='#05101e';const hp='HP '+p.hp+' / '+p.max;c.strokeText(hp,74,28);c.fillStyle='#fff';c.fillText(hp,74,28);
  const tt=clock(r.t)+' / '+clock(drill?108:endT());c.font='bold 19px system-ui';c.textAlign='center';const w=c.measureText(tt).width+22;
  c.fillStyle='#07152bee';c.fillRect(W/2-w/2,13,w,27);c.fillStyle='#f4fcff';c.fillText(tt,W/2,33);
  const b=r.foes.find(e=>e.b&&e.hp>0);if(b){c.font='bold 13px system-ui';c.fillStyle='#ff8fa8';c.fillText('BOSS '+Math.ceil(100*b.hp/b.max)+'%',W/2,55)}
  c.restore()}
const noticeY=()=>isMob()?74:34;
/* ===== 화면 이탈: 모든 배경음 트랙·재생 중 효과음·합성음 즉시 정지, 새 소리 차단, 전투는 일시정지 =====
   최초 오디오 활성화(첫 터치로 AudioContext 생성)와 '복귀 후 재개'는 분리:
   audioHold는 화면 터치·키 입력·설정 열기로는 풀리지 않고, 실제 전투(mode==='play')로 돌아갈 때만 풀림
   (일시정지 → ▶ 계속하기, 또는 열려 있던 상자/레벨업에서 고른 뒤 전투 복귀) */
let audioHold=false,audioHoldSince=0;const liveNodes=new Set(),mediaEls=new Set();
(()=>{const proto=window.AudioScheduledSourceNode&&AudioScheduledSourceNode.prototype;if(!proto||!proto.start)return;const st=proto.start;
  proto.start=function(...a){const out=st.apply(this,a);liveNodes.add(this);this.addEventListener('ended',()=>liveNodes.delete(this));
    if(audioHold||document.hidden){try{this.stop()}catch{}}return out}})(); // 효과음·합성음 모두: 잠금 중이면 시작 즉시 정지(onended는 정상 호출)
(()=>{const MP=HTMLMediaElement.prototype,pl=MP.play;
  MP.play=function(...a){mediaEls.add(this);if(audioHold||document.hidden)return Promise.reject(new DOMException('audio hold','NotAllowedError'));
    const pr=pl.apply(this,a);Promise.resolve(pr).then(()=>{if(audioHold||document.hidden){try{this.pause()}catch{}}},()=>{});return pr}})(); // 늦게 끝난 재생 요청도 잠금 중이면 즉시 정지
function stopAllAudio(){for(const n of liveNodes){try{n.stop()}catch{}}liveNodes.clear();
  const els=new Set([...mediaEls,...Object.values(typeof TRACKS==='object'?TRACKS:{}),...document.querySelectorAll('audio,video')]);for(const a of els){try{a.pause()}catch{}}
  try{musicWait=false;musicRetry=performance.now()+1500}catch{}
  try{if(ac&&ac.state==='running')ac.suspend().catch(()=>{})}catch{}}
function bgStop(){if(!audioHold)audioHoldSince=performance.now();audioHold=true;keys.clear();if(mode==='play')pause();stopAllAudio()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)bgStop()});
for(const [o,t] of [[window,'pagehide'],[window,'blur'],[document,'freeze']])o.addEventListener(t,bgStop);
/* 잠금 중에는 터치가 AudioContext를 다시 깨워도 곧바로 재중단 (원래의 첫 터치 활성화 리스너보다 나중에 실행) */
document.addEventListener('pointerdown',()=>{if(audioHold){try{if(ac)ac.suspend().catch(()=>{})}catch{}}},{capture:true}); // 상태값과 무관하게 항상: resume 요청 뒤에 순서대로 처리되어 최종 상태는 중단
function audioRelease(){if(!audioHold||document.hidden||mode!=='play')return;audioHold=false;try{if(ac&&ac.state==='suspended')ac.resume().catch(()=>{})}catch{}}
/* 전투로 돌아온 클릭(▶ 계속하기·상자 선택 등) 직후 같은 사용자 동작 안에서 해제 + 매 프레임 확인(보조) */
document.addEventListener('click',()=>audioRelease());
/* 일시정지 창: 화면 크기 바꾸기 (PC·모바일 공통) */
function viewCycle(){const v=VIEW_ORDER[(VIEW_ORDER.indexOf(viewPref())+1)%3];setViewPref(v);return v}
/* ===== END VIEW & FOCUS PATCH ===== */
