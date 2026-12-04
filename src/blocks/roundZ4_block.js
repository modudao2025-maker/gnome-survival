
/* ===== ROUND Z-4 : 20분 종료 · 종결자 · 보스 장사정 레이저 · 비콘 길잡이와 항로 가속 =====
   1) 20:00 종결자 출현: 방어·보호막·무적을 모두 무시하는 큰 피해 → 더 이어갈 수 없음 (보스를 잡았으면 클리어로 기록)
   2) 13:00 보스 강화(체력 +35%) + 장사정 레이저 포격 (예고선 → 굵은 광선)
   3) 비콘 길잡이: 기체 둘레에 늘 보이는 큰 화살표 + 거리 · 비콘 쪽으로 움직이면 항로 가속(+30%)과 앞길 밀어내기 */

/* ---- 공통: 방어 무시 피해 ---- */
function trueHit(n,src){const r=R,p=r.p;if(!r||p.hp<=0)return;p.hp=Math.max(0,p.hp-n);try{dmgLog(src,n)}catch{}try{sfx('hurt')}catch{}kick(.6,[60,30,90])}
function distSeg(px,py,x1,y1,x2,y2){const dx=x2-x1,dy=y2-y1,l=dx*dx+dy*dy||1,u=Math.max(0,Math.min(1,((px-x1)*dx+(py-y1)*dy)/l));return Math.hypot(px-(x1+dx*u),py-(y1+dy*u))}
const ZBEAM=[];

/* ---- 1) 종결자 ---- */
const TERM_T=1200;
function termSpawn(r,n){const p=r.p;for(let k=0;k<n;k++){const n0=r.foes.length;spawn3(1);const e=r.foes.length>n0?r.foes[n0]:null;if(!e)continue;const a=rand(T),d=isMob()?480:620;e.x=p.x+Math.cos(a)*d;e.y=p.y+Math.sin(a)*d;e.term=true;e.hp=e.max=9e6;e.armor=.95;e.r=Math.max(e.r||20,30);e.s=Math.max(e.s||60,spd(r.ship)*1.12);e.tBeam=1.5+rand(2);EVX.push({k:'warp',x:e.x,y:e.y,t:0,life:1.2})}}
function termTick(r,dt){if(drill||runDur()!==CAMPAIGN)return;const p=r.p;
  if(!r.termWarn&&r.t>=TERM_T-60){r.termWarn=true;qBanner(L('⚠ 1분 뒤 종결자 출현','⚠ Terminators in 1 minute'),L('20:00에 방어를 무시하는 종결자가 옵니다 · 이번 출격의 끝입니다','At 20:00 armor-piercing Terminators arrive · this sortie ends there'),'#ff5a5a',4)}
  if(r.t<TERM_T)return;
  if(!r.term){r.term=true;r.termNext=r.t+12;termSpawn(r,3);kick(1.5,[500,150,500,150,900]);play('Boss_Alert',.8,1);qBanner(L('☠ 종결자 출현','☠ TERMINATORS'),L('방어·보호막·무적 무시 · 더는 버틸 수 없습니다','They ignore armor, shields and invincibility'),'#ff3a3a',5)}
  if(r.t>=r.termNext){r.termNext=r.t+12;if(r.foes.filter(e=>e.term).length<10)termSpawn(r,2)}
  for(const e of r.foes){if(!e.term||e.hp<=0)continue;e.hp=e.max;const d=Math.hypot(e.x-p.x,e.y-p.y);
    if(d<e.r+18&&(e.tHit||0)<=r.t){e.tHit=r.t+.6;trueHit(p.max*.4,L('종결자','Terminator'))}
    e.tBeam-=dt;if(e.tBeam<=0){e.tBeam=3.2+rand(1.5);const a=Math.atan2(p.y-e.y,p.x-e.x);ZBEAM.push({x1:e.x,y1:e.y,x2:e.x+Math.cos(a)*1400,y2:e.y+Math.sin(a)*1400,w:22,warn:.9,fire:.35,t:0,dmg:p.max*.35,src:L('종결 광선','Terminator beam'),col:'255,60,60'})}}}
{const base=reviveOffer;reviveOffer=function(){if(R&&R.term)return false;return base()}}
{const base=finish;finish=function(win,...a){try{if(R&&R.term&&!win&&R.cleared)return base(true,...a)}catch{}return base(win,...a)}}
function termDraw(r){c.save();for(const e of r.foes){if(!e.term||e.hp<=0)continue;c.globalCompositeOperation='source-over';const g=c.createRadialGradient(e.x,e.y,e.r*.5,e.x,e.y,e.r*2.4);g.addColorStop(0,'rgba(20,0,0,.0)');g.addColorStop(.6,'rgba(120,0,10,.35)');g.addColorStop(1,'rgba(255,40,40,0)');c.fillStyle=g;c.beginPath();c.arc(e.x,e.y,e.r*2.4,0,T);c.fill();
  c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(255,60,60,${.6+.3*Math.sin(r.t*10)})`;c.lineWidth=2;for(let j=0;j<3;j++){c.beginPath();c.arc(e.x,e.y,e.r*1.4+j*6,r.t*2+j,r.t*2+j+1.6);c.stroke()}
  c.globalCompositeOperation='source-over';c.font='900 12px system-ui';c.textAlign='center';c.fillStyle='#1a0000d0';const s=L('☠ 종결자','☠ TERMINATOR'),w=c.measureText(s).width+14;c.beginPath();c.roundRect(e.x-w/2,e.y-e.r-30,w,18,9);c.fill();c.fillStyle='#ff8080';c.fillText(s,e.x,e.y-e.r-17)}c.restore()}

/* ---- 2) 보스 강화 + 장사정 레이저 ---- */
function bossTick2(r,dt){if(drill)return;const p=r.p,bs=r.foes.filter(e=>e.b&&e.hp>0&&!e.term);for(const e of bs){if(!e.zBuff2){e.zBuff2=true;e.hp=Math.round(e.hp*1.35);e.max=Math.round(e.max*1.35)}
    e.zLz=(e.zLz??4)-dt;if(e.zLz<=0){e.zLz=5.2+rand(1.5);const hard=e.hp<e.max*.5,pat=(e.zLzN=(e.zLzN|0)+1)%3;const dmg=p.max*(hard?.26:.2),src=L('보스 장사정 레이저','Boss long-range laser');
      const beam=(ax,ay,a,delay=0)=>ZBEAM.push({x1:ax-Math.cos(a)*1300,y1:ay-Math.sin(a)*1300,x2:ax+Math.cos(a)*1300,y2:ay+Math.sin(a)*1300,w:30,warn:1.3+delay,fire:.55,t:0,dmg,src,col:'255,90,70'});
      if(pat===0){const a=Math.atan2(p.y-e.y,p.x-e.x);for(const o of [-170,0,170])beam(p.x+Math.cos(a+Math.PI/2)*o,p.y+Math.sin(a+Math.PI/2)*o,a)}
      else if(pat===1){for(let k=0;k<4;k++)beam(p.x,p.y,k*Math.PI/4+rand(.3),k*.15)}
      else{const a0=Math.atan2(p.y-e.y,p.x-e.x);for(let k=-2;k<=2;k++)ZBEAM.push({x1:e.x,y1:e.y,x2:e.x+Math.cos(a0+k*.16)*1600,y2:e.y+Math.sin(a0+k*.16)*1600,w:26,warn:1.2+Math.abs(k)*.12,fire:.5,t:0,dmg,src,col:'255,90,70'})}
      if(hard&&pat!==1)for(let k=0;k<2;k++){const a=rand(T);beam(p.x+Math.cos(a)*120,p.y+Math.sin(a)*120,rand(Math.PI),.5)}
      play('Boss_Alert',.4,.8);r.notice=L('⚠ 보스 장사정 레이저 — 붉은 선에서 벗어나세요','⚠ Boss laser — get off the red lines');r.until=r.t+2}}}
function beamTick(r,dt){const p=r.p;for(const b of ZBEAM){b.t+=dt;if(b.t>=b.warn&&!b.hit&&b.t<b.warn+b.fire){if(distSeg(p.x,p.y,b.x1,b.y1,b.x2,b.y2)<b.w/2+10){b.hit=true;if(b.col==='255,60,60')trueHit(b.dmg,b.src);else pHit(b.dmg,b.src,true,.6)}}}
  for(let i=ZBEAM.length-1;i>=0;i--)if(ZBEAM[i].t>ZBEAM[i].warn+ZBEAM[i].fire)ZBEAM.splice(i,1)}
function beamDraw(r){if(!ZBEAM.length)return;c.save();for(const b of ZBEAM){const a=Math.atan2(b.y2-b.y1,b.x2-b.x1),len=Math.hypot(b.x2-b.x1,b.y2-b.y1);c.save();c.translate(b.x1,b.y1);c.rotate(a);
  if(b.t<b.warn){const k=b.t/b.warn;c.globalCompositeOperation='source-over';c.fillStyle=`rgba(${b.col},${.06+.12*k})`;c.fillRect(0,-b.w/2,len,b.w);c.strokeStyle=`rgba(${b.col},${.5+.4*k})`;c.lineWidth=1.2;c.beginPath();c.moveTo(0,-b.w/2);c.lineTo(len,-b.w/2);c.moveTo(0,b.w/2);c.lineTo(len,b.w/2);c.stroke();
    c.fillStyle=`rgba(255,230,220,${.5+.5*k})`;c.fillRect(0,-1,len*k,2)}
  else{const k=(b.t-b.warn)/b.fire,al=1-k;c.globalCompositeOperation='lighter';const g=c.createLinearGradient(0,-b.w,0,b.w);g.addColorStop(0,`rgba(${b.col},0)`);g.addColorStop(.5,`rgba(${b.col},${.9*al})`);g.addColorStop(1,`rgba(${b.col},0)`);c.fillStyle=g;c.fillRect(0,-b.w*1.2,len,b.w*2.4);c.fillStyle=`rgba(255,250,240,${al})`;c.fillRect(0,-b.w*.18,len,b.w*.36)}
  c.restore()}c.restore()}

/* ---- 3) 비콘 길잡이 · 항로 가속 ---- */
function rtGuide(r,dt){const b=rtNext(r),p=r.p;if(!b||b.q||drill){r.rtBoost=0;r.rtPrev={x:p.x,y:p.y};return}const dx=b.x-p.x,dy=b.y-p.y,d=Math.hypot(dx,dy)||1,pv=r.rtPrev||{x:p.x,y:p.y},mx=p.x-pv.x,my=p.y-pv.y,ml=Math.hypot(mx,my);
  r.rtBoost=0;if(d>RT_R*2&&ml>.5&&(mx*dx+my*dy)/(ml*d)>.72&&mode==='play'){r.rtBoost=1;p.x+=mx*.3;p.y+=my*.3;const ux=dx/d,uy=dy/d;for(const e of r.foes){if(e.b||e.term||e.hp<=0)continue;const ex=e.x-p.x,ey=e.y-p.y,along=ex*ux+ey*uy;if(along>0&&along<150){const side=ex*-uy+ey*ux,sg=side>=0?1:-1;if(Math.abs(side)<70){e.x+=-uy*sg*260*dt;e.y+=ux*sg*260*dt}}}}
  r.rtPrev={x:p.x,y:p.y}}
function rtGuideHud(r){const b=rtNext(r);if(!b||drill)return;const p=r.p,d=Math.hypot(b.x-p.x,b.y-p.y);if(d<260)return;const a=Math.atan2(b.y-p.y,b.x-p.x),mob=isMob(),cx=W/2,cy=H/2,R0=mob?66:78,x=cx+Math.cos(a)*R0,y=cy+Math.sin(a)*R0,pulse=.6+.4*Math.sin(r.t*5);c.save();
  c.translate(x,y);c.rotate(a);c.globalCompositeOperation='lighter';c.fillStyle=`rgba(125,255,230,${.25*pulse})`;c.beginPath();c.arc(0,0,20,0,T);c.fill();c.globalCompositeOperation='source-over';
  c.fillStyle=b.q?'#ffd27a':'#7dffe6';c.strokeStyle='#03201b';c.lineWidth=2;c.beginPath();c.moveTo(16,0);c.lineTo(-8,-11);c.lineTo(-3,0);c.lineTo(-8,11);c.closePath();c.fill();c.stroke();c.restore();
  const s=`◆ ${Math.round(d/10)}m${r.rtBoost?L(' · 항로 가속',' · route boost'):''}`;c.save();c.font=`900 ${mob?10:11}px system-ui`;c.textAlign='center';const w=c.measureText(s).width+12,lx=cx+Math.cos(a)*(R0+30),ly=cy+Math.sin(a)*(R0+30);c.fillStyle='#04141cd0';c.beginPath();c.roundRect(lx-w/2,ly-9,w,17,8);c.fill();c.fillStyle=r.rtBoost?'#bffff3':'#7dffe6';c.fillText(s,lx,ly+3.5);c.restore();
  if(r.rtBoost){c.save();c.globalAlpha=.35;c.strokeStyle='#bffff3';c.lineWidth=2;for(let k=0;k<6;k++){const aa=a+Math.PI+(k-2.5)*.18,r1=40+((r.t*400+k*37)%60);c.beginPath();c.moveTo(cx+Math.cos(aa)*r1,cy+Math.sin(aa)*r1);c.lineTo(cx+Math.cos(aa)*(r1+24),cy+Math.sin(aa)*(r1+24));c.stroke()}c.restore()}}

/* ---- 연결 ---- */
{const base=battleTick;battleTick=function(dt,...a){const res=base(dt,...a);try{const r=R;if(r&&!drill&&mode==='play'){termTick(r,dt);bossTick2(r,dt);beamTick(r,dt);if(r.route)rtGuide(r,dt)}}catch(err){console.error(err)}return res}}
{const base=warningArt;warningArt=function(...a){const res=base(...a);try{const r=R;if(r){beamDraw(r);termDraw(r)}}catch(err){console.error(err)}return res}}
{const base=alertBanner;alertBanner=function(...a){const res=base(...a);try{const r=R;if(r&&mode==='play'&&r.route)rtGuideHud(r)}catch(err){console.error(err)}return res}}
/* ===== END ROUND Z-4 ===== */

/* ===== 아이폰 전체 화면 =====
   아이폰 Safari는 웹페이지 전체 화면 기능(Fullscreen API)을 막아 둠 → 버튼을 눌러도 아무 일도 없던 문제.
   · 아이폰에서 전체 화면 버튼: 화면 꽉 채우기 모드(머리말·여백 숨김, 안전 영역 맞춤)로 바꾸고, 진짜 전체 화면 방법(홈 화면에 추가)을 그림으로 안내
   · 홈 화면 앱으로 열면(주소창 없음) 이미 전체 화면으로 취급 · 아이패드는 webkit 전체 화면을 씀 */
const IOS_DEV=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),IOS_NOFS=IOS_DEV&&!document.documentElement.requestFullscreen&&!document.documentElement.webkitRequestFullscreen,
  IOS_APP=()=>!!(navigator.standalone||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches);
if(IOS_DEV)document.documentElement.classList.add('ios');if(IOS_APP())document.documentElement.classList.add('iosapp');
const iosFS=()=>document.documentElement.classList.contains('ifs')||(IOS_DEV&&IOS_APP());
function iosGuide(force){if(!force){try{if(sessionStorage.getItem('gnome.iosfs'))return}catch{}}try{sessionStorage.setItem('gnome.iosfs','1')}catch{}if($('iosfs'))return;
  const wasPlay=mode==='play';if(wasPlay){mode='pause';try{keys.clear()}catch{}}
  const el=document.createElement('div');el.id='iosfs';if(document.body.classList.contains('rotview'))el.classList.add('rot');
  el.innerHTML=`<div class="ib"><div class="hd"><span class="big">📱</span><div><b>${L('주소창 없이 꽉 차게','Play without the address bar')}</b><small>${L('아이폰은 홈 화면 앱으로 열어야 진짜 전체 화면','On iPhone, true full screen needs the Home Screen app')}</small></div></div>
    <div class="steps"><div class="st"><i class="ic"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg></i><span>${L('공유','Share')}</span></div><em>›</em>
    <div class="st"><i class="ic"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/></svg></i><span>${L('홈 화면에 추가','Add to Home')}</span></div><em>›</em>
    <div class="st"><i class="ic app"><img src="./icon-192.png" alt="" onerror="this.replaceWith('🚀')"></i><span>${L('아이콘으로 실행','Open the icon')}</span></div></div>
    <div class="bt"><button type="button" class="go ok">${L('지금은 꽉 채우기로 계속','Keep playing (fill mode)')}</button></div></div>`;
  const shut=()=>{el.remove();if(wasPlay&&mode==='pause')try{resumePlay()}catch{mode='play'}};el.querySelector('.ok').onclick=shut;el.addEventListener('pointerdown',e=>{if(e.target===el)shut()});document.body.append(el)}
{const base=fsToggle;fsToggle=async function(...a){if(!IOS_NOFS)return base(...a);const h=document.documentElement;
  if(IOS_APP()){r_toast(L('이미 전체 화면(홈 화면 앱)입니다','Already full screen (Home Screen app)'));return}
  const on=!h.classList.contains('ifs');h.classList.toggle('ifs',on);try{if(on){fsgoDismissed=true;if(!mobileOn)setMobile(true);if(!isLand())await landscapeGo();scrollTo(0,0)}}catch{}try{layoutSync()}catch{}fsBtnSync();if(on)iosGuide(false)}}
function r_toast(s){const t=document.createElement('div');t.className='iostoast';t.textContent=s;document.body.append(t);setTimeout(()=>t.remove(),2200)}
{const base=fsBtnSync;fsBtnSync=function(){base();if(!IOS_DEV)return;const b=$('fsbtn');if(!b)return;const on=iosFS();if(b.dataset.ic!==String(on)){b.innerHTML=on?ICO.fsx:ICO.fs;b.dataset.ic=String(on)}b.classList.toggle('need',!on);b.title=on?L('꽉 채우기 끄기','Exit fill mode'):L('전체 화면','Full screen')}}
{const st=document.createElement('style');st.textContent=`
html.ifs,html.ifs body{height:100%;overflow:hidden;overscroll-behavior:none}
html.ifs body.flying>header,html.ifs body.flying #gnotpx,html.ifs body.flying .buildtag,html.ifs body.flying #hud,html.ifs body.flying #stat{display:none!important}
html.ifs body.mobile.flying:not(.rotview) #flight:not([hidden]){position:fixed!important;inset:0!important;width:100vw;height:100dvh;margin:0!important;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)!important;background:#000;display:grid;place-items:center;z-index:50}
html.ifs body.mobile:not(.rotview) #space{width:min(calc(100vw - env(safe-area-inset-left) - env(safe-area-inset-right)),calc((100dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom))*var(--ar,1.8261)))!important;height:auto!important}
html.ifs body.rotview.mobile.flying{background:#000}
html.iosapp body{padding-top:env(safe-area-inset-top)}
#iosfs{position:fixed;inset:0;z-index:99990;display:grid;place-items:center;background:rgba(2,6,16,.66);padding:12px}
#iosfs.rot .ib{transform:rotate(90deg)}
#iosfs .ib{width:min(380px,92vw);border-radius:20px;border:1px solid #2c4a7a;background:linear-gradient(180deg,#0f1a38,#070c1e);padding:14px;color:#e8f2ff;box-shadow:0 20px 60px #000a,0 0 0 1px #7dffe61a inset}
#iosfs .hd{display:flex;align-items:center;gap:10px;margin-bottom:12px}#iosfs .big{font-size:28px}#iosfs .hd b{display:block;font-size:15px;color:#fff}#iosfs .hd small{display:block;font-size:11px;color:#8fb0d8;margin-top:2px}
#iosfs .steps{display:flex;align-items:center;justify-content:space-between;gap:4px;margin-bottom:12px}#iosfs .st{flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;font:700 11px system-ui;color:#dfefff}
#iosfs .ic{width:46px;height:46px;border-radius:14px;display:grid;place-items:center;background:#16284f;color:#8fd8ff;box-shadow:inset 0 0 0 1px #2c4a7a;font-style:normal;font-size:20px;animation:iosPulse 1.8s ease-in-out infinite}
#iosfs .st:nth-of-type(2) .ic{animation-delay:.6s}#iosfs .st:nth-of-type(3) .ic{animation-delay:1.2s}#iosfs .ic.app img{width:34px;height:34px;border-radius:9px}
#iosfs .steps em{font-style:normal;color:#7dffe6;font-size:22px;opacity:.7}#iosfs .go{width:100%;padding:10px}
@keyframes iosPulse{0%,60%,100%{box-shadow:inset 0 0 0 1px #2c4a7a}30%{box-shadow:inset 0 0 0 2px #7dffe6,0 0 14px #7dffe688}}
.iostoast{position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:99991;padding:8px 14px;border-radius:999px;background:#061226ee;border:1px solid #7dffe6aa;color:#dffff9;font:700 13px system-ui}`;document.head.append(st)}
/* 설정·일시정지의 전체 화면 줄에서도 아이폰 안내를 다시 볼 수 있게 */
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('.fsrow');if(t&&IOS_NOFS){e.preventDefault();e.stopPropagation();fsToggle();iosGuide(true)}},true);
/* ===== 기체를 고르면 그 카드에 바로 '출격' 버튼 ===== */
{const base=homeLayout;homeLayout=function(...a){const res=base(...a);try{const box=$('ships');if(box){box.querySelectorAll('.shipgo').forEach(x=>x.remove());const sel=[...box.querySelectorAll('button')].find(b=>b.querySelector('.selok'));const go=document.querySelector('#golaunch button.go');
    if(sel&&go&&!sel.disabled){const chip=document.createElement('span');chip.className='shipgo';chip.setAttribute('role','button');chip.tabIndex=0;chip.innerHTML=`<i>▶</i>${L('출격','Launch')}`;const fire=e=>{e.preventDefault();e.stopPropagation();go.click()};chip.addEventListener('click',fire);chip.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')fire(e)});sel.classList.add('hasgo');sel.append(chip)}}}catch(err){console.error(err)}return res}}
{const st=document.createElement('style');st.textContent=`#ships button.hasgo{position:relative;padding-bottom:40px!important}
#ships .shipgo{position:absolute;left:8px;right:8px;bottom:7px;height:28px;display:flex;align-items:center;justify-content:center;gap:6px;border-radius:9px;border:1px solid #5ff3d6;background:linear-gradient(100deg,#0e4a46,#137062);color:#eafffb;font:900 13px system-ui;letter-spacing:1px;box-shadow:0 0 12px #5ff3d655;animation:shipGo 1.6s ease-in-out infinite;cursor:pointer}
#ships .shipgo i{font-style:normal;font-size:11px}#ships .shipgo:hover{filter:brightness(1.15)}
@keyframes shipGo{50%{box-shadow:0 0 20px #5ff3d6aa}}`;document.head.append(st)}
/* ===== 모바일 버튼 정리: 전체화면·지도 버튼을 게임 화면 안(회전 화면에서도 같이 돎)으로, 글자 표시 · 방향키를 안쪽으로 ===== */
setInterval(()=>{try{const fl=$('flight'),fly=document.body.classList.contains('flying')&&fl&&!fl.hidden;let box=$('fbtns');if(fl&&!box){box=document.createElement('div');box.id='fbtns';fl.append(box)}for(const id of ['fsbtn','mapbtn']){const b=$(id);if(!b)continue;const top=$('music')&&$('music').parentElement,want=id==='fsbtn'?(fly?(document.body.classList.contains('mobile')&&$('mbar')||box):(top||document.body)):(fly?box:document.body);if(b.parentElement!==want)want.append(b);b.classList.toggle('inbar',id==='fsbtn'&&fly&&want.id==='mbar');b.classList.toggle('intop',id==='fsbtn'&&!fly&&want===top);
    const lab=id==='fsbtn'?(iosFS()||inFS()?L('복귀','Exit'):L('전체','Full')):L('지도','Map');let sm=b.querySelector('small');if(!sm){sm=document.createElement('small');b.append(sm)}if(sm.textContent!==lab)sm.textContent=lab;if(id==='mapbtn'&&!b.querySelector('svg')){b.innerHTML=ICO.map+'<small>'+lab+'</small>'}}}catch{}},500);
{const st=document.createElement('style');st.textContent=`
#fsbtn,#mapbtn{width:46px!important;height:50px!important;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;opacity:.8!important}
#fsbtn small,#mapbtn small{font:800 10px/1 system-ui;color:#bfefff;letter-spacing:.5px}
#fsbtn{top:38%!important}#fsbtn.inbar,#fsbtn.intop{position:static!important;inset:auto!important;transform:none!important;margin:0!important;width:auto!important;min-width:44px;height:40px!important;flex-direction:column;padding:2px 10px!important;background:#0c183099;border:1px solid #3d5a8a;border-radius:10px;color:#dff4ff}#fsbtn.intop{flex-direction:row;gap:6px;height:auto!important;padding:8px 14px!important;font-size:15px;opacity:1!important}#fsbtn.intop small{font-size:14px;color:#dff4ff}#mapbtn{top:calc(38% + 58px)!important}
@media (pointer:fine){#mapbtn{top:auto!important;bottom:12px}}
body.mobile #pad{right:calc(env(safe-area-inset-right) + 64px)!important}
body.mobile #padzone{width:calc(min(46vmin,190px) + 110px)!important}`;document.head.append(st)}
/* ===== 몬스터 둥지: 내가 찾아가서 쓸어 담는 몬스터 밭 =====
   · 20초부터 약 45초마다 하나씩, 동시에 최대 3곳 · 다음 비콘으로 가는 길 근처(옆으로 비켜서)에 생김
   · 가까이 가면(900) 둥지가 깨어나 몬스터 무리가 우르르 나옴 · 한가운데 '둥지 핵'(정예)을 부수면 소탕
   · 소탕 보상: 보물상자 1 · 경험치 결정 다수 · 골드 · 화면 흔들림 · 지도·가장자리 화살표에 표시 */
function nestSpawn(r){const p=r.p,b=rtNext(r);let a=rand(T);if(b)a=Math.atan2(b.y-p.y,b.x-p.x)+(Math.random()<.5?1:-1)*(.5+rand(.6));const d=750+rand(450);
  const n={id:(r.nestN=(r.nestN|0)+1),x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d,rad:240,pop:Math.round(26+Math.min(40,r.t*.04)),out:0,awake:false,core:null,kills:0,t0:r.t,seed:rand(1000)};(r.nests??=[]).push(n)}
function nestTick(r,dt){if(drill||runDur()!==CAMPAIGN&&!r.route)return;const p=r.p;r.nests??=[];r.nestNext??=20;const bossOn=r.boss&&!r.bossDown;
  if(!bossOn&&!r.term&&r.t>=r.nestNext&&r.nests.length<3){nestSpawn(r);r.nestNext=r.t+42+rand(10)}
  for(const n of r.nests){const d=Math.hypot(n.x-p.x,n.y-p.y);
    if(!n.awake&&d<900){n.awake=true;try{play('Mon_Growl',.6,.5);qBanner(L('☣ 몬스터 둥지','☣ Monster nest'),L('가운데 둥지 핵을 부수면 보물상자!','Break the nest core for a vault!'),'#ff8a6a',2.2)}catch{}
      const n0=r.foes.length;spawn3(1);const c=r.foes.length>n0?r.foes[n0]:null;if(c){c.x=n.x;c.y=n.y;c.hp=c.max=Math.round(c.max*(2+r.t*.0015));c.s=0;c.armor=Math.max(c.armor||0,.25);c.nestCore=n.id;n.core=c}}
    if(n.awake&&n.out<n.pop&&r.foes.length<(isMob()?150:230)){n.sp=(n.sp||0)-dt;if(n.sp<=0){n.sp=.25;for(let k=0;k<5&&n.out<n.pop;k++){const n0=r.foes.length;spawn3(0);const e=r.foes.length>n0?r.foes[n0]:null;if(!e)break;const a=rand(T),rr=rand(n.rad);e.x=n.x+Math.cos(a)*rr;e.y=n.y+Math.sin(a)*rr;e.nest=n.id;n.out++}}}
    if(n.core&&(n.core.hp<=0||!r.foes.includes(n.core))&&!n.done){n.done=true;drop(n.x,n.y,5);for(let k=0;k<18;k++)drop(n.x+rand(160)-80,n.y+rand(160)-80,1);const g=Math.round(40+r.t*.08);r.earned=(r.earned||0)+g;r.nestClear=(r.nestClear|0)+1;
      effect(n.x,n.y,180,'#ff8a6a');kick(.9,[80,40,160]);try{play('Rare_Reward',.5,.4)}catch{}r.notice=L(`☣ 둥지 소탕! 보물상자 · 경험치 결정 · 골드 +${g} ₿`,`☣ Nest cleared! Vault · XP · +${g} ₿`);r.until=r.t+3}
    if(!n.awake&&r.t-n.t0>120)n.done=true}
  r.nests=r.nests.filter(n=>!n.done)}
function nestDraw(r){for(const n of r.nests||[]){const t=r.t;c.save();const pulse=.5+.5*Math.sin(t*2+n.seed);
  for(let k=0;k<7;k++){const a=n.seed+k*.9,rr=n.rad*(.45+.35*((k*37)%10)/10),x=n.x+Math.cos(a)*rr*.6,y=n.y+Math.sin(a*1.3)*rr*.5,g=c.createRadialGradient(x,y,4,x,y,rr);g.addColorStop(0,n.awake?'rgba(170,30,60,.32)':'rgba(120,40,140,.28)');g.addColorStop(1,'rgba(60,0,40,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,rr,0,T);c.fill()}
  c.strokeStyle=`rgba(255,120,110,${.25+.25*pulse})`;c.lineWidth=2;c.setLineDash([3,9]);c.lineDashOffset=-t*10;c.beginPath();c.arc(n.x,n.y,n.rad,0,T);c.stroke();c.setLineDash([]);
  if(!n.awake){for(let k=0;k<9;k++){const a=n.seed*3+k*.7,rr=40+((k*53)%9)*18,x=n.x+Math.cos(a)*rr,y=n.y+Math.sin(a)*rr;c.fillStyle='rgba(255,140,120,.55)';c.beginPath();c.arc(x,y,3+pulse*1.5,0,T);c.fill()}}
  const left=Math.max(0,n.pop-n.out)+r.foes.filter(e=>e.nest===n.id&&e.hp>0).length,s=n.awake?L(`☣ 둥지 · 남은 몬스터 ${left}`,`☣ Nest · ${left} left`):L(`☣ 몬스터 둥지 · ${n.pop}마리`,`☣ Monster nest · ${n.pop}`);c.font='900 12px system-ui';c.textAlign='center';const w=c.measureText(s).width+16;c.fillStyle='#1a0608d8';c.beginPath();c.roundRect(n.x-w/2,n.y-n.rad-26,w,20,10);c.fill();c.fillStyle='#ffb0a0';c.fillText(s,n.x,n.y-n.rad-12);
  if(n.core&&n.core.hp>0){const e=n.core;c.strokeStyle='#ff8a6a';c.lineWidth=2;c.beginPath();c.arc(e.x,e.y,e.r+14+3*pulse,0,T);c.stroke()}c.restore()}}
function nestHud(r){for(const n of r.nests||[]){const d=Math.hypot(n.x-r.p.x,n.y-r.p.y);if(d<1600)try{edgeMark(n.core&&n.core.hp>0?n.core:n,'#ff8a6a','☣')}catch{}}}
{const base=battleTick;battleTick=function(dt,...a){const res=base(dt,...a);try{const r=R;if(r&&!drill&&mode==='play')nestTick(r,dt)}catch(err){console.error(err)}return res}}
{const base=routeDraw;routeDraw=function(...a){try{const r=R;if(r&&(mode==='play'||mode==='pause'))nestDraw(r)}catch(err){console.error(err)}return base(...a)}}
{const base=alertBanner;alertBanner=function(...a){const res=base(...a);try{const r=R;if(r&&mode==='play')nestHud(r)}catch{}return res}}
/* ===== 오른쪽 위 모바일 버튼에 이름 붙이기: ⏸ 일시정지 · 📖 설계도(무기·액세서리 조합표) ===== */
{const base=mobileLabel;mobileLabel=function(...a){const res=base(...a);try{const p=$('mPause'),m=$('mAtlas');
  if(p)p.innerHTML=`<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg><small>${L('일시정지','Pause')}</small>`;
  if(m)m.innerHTML=`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 5.5C6.5 4 9.5 4 12 6c2.5-2 5.5-2 8-.5V19c-2.5-1.5-5.5-1.5-8 .5-2.5-2-5.5-2-8-.5z"/><path d="M12 6v13.5"/></svg><small>${L('설계도','Recipes')}</small>`;}catch{}return res}}
{const st=document.createElement('style');st.textContent=`#mPause,#mAtlas{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;color:#dff4ff}#mPause small,#mAtlas small{font:800 9px/1 system-ui;letter-spacing:.3px;color:#bfe3ff;white-space:nowrap}`;document.head.append(st)}
setTimeout(()=>{try{mobileLabel()}catch{}},800);

/* ===== 긴장감 4종: 대군 몰아치기 · 경험치 결정 강화 · 처치 손맛 · 5분마다 단계 고조 ===== */
/* ---- 단계: 0~5분 1단계 · 5~10분 2단계 · 10~15분 3단계 · 15분~ 4단계 ---- */
const PH_INFO=[['1단계 · 정찰','Phase 1 · Scouts'],['2단계 · 공허 침공','Phase 2 · Void invasion'],['3단계 · 심연 군단','Phase 3 · Abyss legion'],['4단계 · 종말 직전','Phase 4 · Last stand']],PH_TINT=['', '#6a3cff','#c0305a','#ff2a2a'];
const phaseOf=t=>t<300?0:t<600?1:t<900?2:3;
/* 몬스터 종류: 단계마다 나오는 생김새(skin) 범위를 옮김 → 5분마다 새 얼굴들 */
{const base=spawn3;spawn3=function(type=0,...a){const r=R,n0=r?r.foes.length:0;const res=base(type,...a);try{if(r&&type===0&&!drill&&runDur()===CAMPAIGN){const ph=phaseOf(r.t),e=r.foes[n0];if(e&&!e.b&&!e.m){const lo=[0,2,4,5][ph],span=[4,4,4,3][ph],sk=lo+Math.floor(rand(span));e.skin=Math.min(7,sk);e.r=7+e.skin;if(ph>=1)e.s*=1+.06*ph}}}catch{}return res}}
/* 음악: 단계마다 다른 곡 + 조금씩 빨라짐 */
{const base=musicWant;musicWant=function(...a){const k=base(...a);try{const r=R;if(r&&!drill&&runDur()===CAMPAIGN&&/^bgm\d$/.test(k)&&!bossFightNow()){const ph=phaseOf(r.t);if(ph>0){const n=((+k.slice(3)-1+ph*2)%6)+1;if(mOK('bgm'+n))return 'bgm'+n}}}catch{}return k}}
function phaseTick(r){const ph=phaseOf(r.t);if(r.zPh===undefined)r.zPh=ph;if(ph!==r.zPh){r.zPh=ph;kick(1,[200,80,300]);try{play('Boss_Alert',.5,1)}catch{}qBanner(L(`⚡ ${PH_INFO[ph][0]}`,`⚡ ${PH_INFO[ph][1]}`),L('새로운 적 무리가 몰려옵니다','A new swarm is coming'),PH_TINT[ph]||'#7dffe6',3.2);try{musicSync()}catch{}}
  try{if(music&&!music.paused){const want=1+.035*ph;if(Math.abs(music.playbackRate-want)>.01){music.preservesPitch=true;music.playbackRate=want}}}catch{}}
function phaseHud(r){const ph=phaseOf(r.t);if(!ph||OPTS.calm)return;c.save();c.globalCompositeOperation='soft-light';c.globalAlpha=.10+.05*ph;c.fillStyle=PH_TINT[ph];c.fillRect(0,0,W,H);c.restore();
  if(ph>=2){c.save();const g=c.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.75);const a=(ph===3?.32:.18)*(.75+.25*Math.sin(r.t*(ph===3?4:2)));g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(${ph===3?'120,0,10':'60,0,40'},${a})`);c.fillStyle=g;c.fillRect(0,0,W,H);c.restore()}}
/* ---- 대군 몰아치기: 1:00부터 1분마다 10초 동안 화면 가장자리를 둘러싸고 밀려옴 ---- */
function hordeTick(r,dt){if(drill||runDur()!==CAMPAIGN)return;const busy=(!r.boss&&r.t>=bossT()-65)||(r.boss&&!r.bossDown)||r.term||(r.cmdId&&cmdFoe(r))||r.met||r.hid&&r.hid.open!=null;
  if(!r.horde){r.hordeNext??=60;if(r.t>=r.hordeNext){if(busy){r.hordeNext=r.t+8;return}r.horde={t0:r.t,n:0,sp:0};r.hordeNext=r.t+60;kick(.8,[120,60,120]);try{play('Roar_Elite',.6,.5)}catch{}qBanner(L('🌊 대군 몰아치기','🌊 HORDE INCOMING'),L('10초 동안 사방에서 밀려옵니다 · 쓸어 담으세요!','10 seconds of swarms from every side · mow them down!'),'#ff6a5a',2.4)}return}
  const h=r.horde,el=r.t-h.t0;if(el>10){r.horde=null;r.notice=L(`🌊 대군 격퇴 · ${h.n}마리 돌파`,`🌊 Horde repelled · ${h.n} foes`);r.until=r.t+2.5;return}
  h.sp-=dt;if(h.sp<=0&&r.foes.length<(isMob()?170:260)){h.sp=1;const ph=phaseOf(r.t),N=(isMob()?12:16)+ph*4,a0=rand(T),p=r.p,ra=Math.hypot(W,H)/2/(VZ||1)+30;
    for(let k=0;k<N;k++){const n0=r.foes.length;spawn3(0);const e=r.foes[n0];if(!e)break;const a=a0+k*T/N;e.x=p.x+Math.cos(a)*ra;e.y=p.y+Math.sin(a)*ra;e.hp=e.max=Math.max(1,Math.round(e.max*.7));e.s*=1.15;e.horde=true;h.n++}}}
function hordeHud(r){const h=r.horde;if(!h||OPTS.calm)return;const el=r.t-h.t0,a=(.22+.12*Math.sin(r.t*10))*Math.min(1,el*2,(10-el)*2);c.save();const g=c.createRadialGradient(W/2,H/2,Math.min(W,H)*.42,W/2,H/2,Math.max(W,H)*.7);g.addColorStop(0,'rgba(255,40,40,0)');g.addColorStop(1,`rgba(255,40,40,${a})`);c.fillStyle=g;c.fillRect(0,0,W,H);
  const s=L(`🌊 대군 몰아치기 · ${Math.max(0,Math.ceil(10-el))}초`,`🌊 Horde · ${Math.max(0,Math.ceil(10-el))}s`);c.font=`900 ${isMob()?13:15}px system-ui`;c.textAlign='center';const w=c.measureText(s).width+20;c.fillStyle='#2a0606d8';c.beginPath();c.roundRect(W/2-w/2,isMob()?52:58,w,24,12);c.fill();c.fillStyle='#ffb0a0';c.fillText(s,W/2,(isMob()?52:58)+17);c.restore()}
/* ---- 경험치 결정: 더 크게 보이고, 더 멀리서 빨려 오며, 시간이 갈수록 더 많이 줌 (레벨업 간격이 후반에도 30초 안팎) ---- */
{const base=drawLoot;drawLoot=function(k,x,y,sz){if(k===0||k===1){const s2=sz*1.4,d=(s2-sz)/2;try{const r=R;if(r&&!OPTS.calm){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.45+.2*Math.sin(r.t*6+x*.05);const g=c.createRadialGradient(x+sz/2,y+sz/2,1,x+sz/2,y+sz/2,s2*.7);g.addColorStop(0,k?'rgba(120,200,255,.8)':'rgba(120,255,200,.7)');g.addColorStop(1,'rgba(120,255,200,0)');c.fillStyle=g;c.beginPath();c.arc(x+sz/2,y+sz/2,s2*.7,0,T);c.fill();c.restore()}}catch{}return base(k,x-d,y-d,s2)}return base(k,x,y,sz)}}
{const base=xpAdd;xpAdd=function(n,...a){try{const r=R;if(r&&!drill&&n<needs()){const v=n*(1+r.t/650)+(r.xpFr||0);n=Math.floor(v);r.xpFr=v-n;if(!n)return}}catch{}return base(n,...a)}}
function gemPull(r,dt){const p=r.p,R2=150*(1+(r.lv[16]||0)*.08);for(const v of r.loot){if(v.k>1)continue;const dx=p.x-v.x,dy=p.y-v.y,d=Math.hypot(dx,dy);if(d<R2&&d>6){const sp=260+(R2-d)*3;v.x+=dx/d*sp*dt;v.y+=dy/d*sp*dt}}}
/* ---- 처치 손맛: 짧은 '팍' 소리(음 높이 무작위) + 흰 섬광 링 + 파편 ---- */
const POPS=[];let popGapT=0;
function killPop(e){const r=R;if(!r)return;if(!OPTS.calm&&POPS.length<140){POPS.push({x:e.x,y:e.y,t:0,r:(e.r||8),m:!!(e.m||e.cmd)});const n=e.m?10:4;for(let k=0;k<n;k++){const a=rand(T),s=90+rand(160);POPS.push({x:e.x,y:e.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,t:0,sp:1})}}
  try{const now=ac&&ac.currentTime;if(!ac||P.mute||audioHold||document.hidden||now-popGapT<.035||voices>=9)return;popGapT=now;const o=ac.createOscillator(),g=ac.createGain(),f=e.m?220:520+rand(380);o.type='triangle';o.frequency.setValueAtTime(f,now);o.frequency.exponentialRampToValueAtTime(f*.35,now+.07);g.gain.setValueAtTime(e.m?.22:.09,now);g.gain.exponentialRampToValueAtTime(.001,now+.08);o.connect(g);g.connect(sfxBus);o.start(now);o.stop(now+.09)}catch{}}
{const base=comboAdd;comboAdd=function(r,e,...a){const res=base(r,e,...a);try{if(r&&e&&!drill)killPop(e)}catch{}return res}}
function popTick(dt){for(const q of POPS){q.t+=dt;if(q.sp){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=1-4*dt;q.vy*=1-4*dt}}for(let i=POPS.length-1;i>=0;i--)if(POPS[i].t>(POPS[i].sp?.35:.22))POPS.splice(i,1)}
function popDraw(){if(!POPS.length)return;c.save();c.globalCompositeOperation='lighter';for(const q of POPS){if(q.sp){const a=1-q.t/.35;c.globalAlpha=a;c.fillStyle='#fff3d0';c.fillRect(q.x-1.5,q.y-1.5,3,3)}else{const k=q.t/.22,a=1-k;c.globalAlpha=a*.9;c.strokeStyle=q.m?'#ffd27a':'#ffffff';c.lineWidth=2.5*a+.5;c.beginPath();c.arc(q.x,q.y,q.r*(1+k*2.2),0,T);c.stroke()}}c.restore()}
/* 연결 */
{const base=battleTick;battleTick=function(dt,...a){const res=base(dt,...a);try{const r=R;if(r&&!drill&&mode==='play'){phaseTick(r);hordeTick(r,dt);gemPull(r,dt)}popTick(dt)}catch(err){console.error(err)}return res}}
{const base=warningArt;warningArt=function(...a){const res=base(...a);try{popDraw()}catch{}return res}}
{const base=alertBanner;alertBanner=function(...a){try{const r=R;if(r&&mode==='play'&&!drill){phaseHud(r)}}catch{}const res=base(...a);try{const r=R;if(r&&mode==='play')hordeHud(r)}catch{}return res}}
