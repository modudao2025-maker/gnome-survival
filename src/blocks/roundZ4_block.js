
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
