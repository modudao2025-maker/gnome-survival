
/* ===== ROUND Z : 같은 화풍으로 정리 · 전투 손맛 · 메인 화면 =====
   1) 배경 구조물(옛 도트 그림) → 고해상도 그림으로 · 군집 드론 크게
   2) 적 범위 공격 표시 · 중력 포위망 새 디자인
   3) 화면 흔들림 + 모바일 진동 (수류탄 · 보스 등장 · 지휘관 격파)
   4) 지휘관 강화 · 진화 무기 화력 +45% · 화물선 호위 때 약탈자 적극 공격
   5) 수류탄: 마우스로 아이콘 클릭 / 오른쪽 클릭으로도 사용
   6) 무인 수송선 그림 교체 · 비밀 통로 = 블랙홀 · 숨겨진 구역 몬스터 증원
   7) 메인 화면: 지갑 연결 · GNOT 표시와 실시간 가격 · 출격 버튼 연출 · 메뉴 타일 · 스크롤바 */

/* ---- 1) 배경 구조물: 옛 도트 그림을 고해상도 그림으로 바꿔 그림 ---- */
const SCN_HF={ast1:'scn_ast1',ast2:'scn_ast2',ast3:'scn_ast3',astpurple:'scn_astpurple',astfield:'scn_astfield',astfield2:'scn_astfield2',crystal:'scn_crystal',gem:'scn_crystal',wreck1:'scn_wreck1',wreck2:'scn_wreck2',wreck3:'scn_wreck3',sat1:'scn_sat1',sat2:'scn_sat2',sat3:'scn_sat3',sat4:'scn_sat4',
  cargo:'scn_cargo',cargo2:'scn_cargo',cargo3:'scn_cargo',cargo4:'scn_cargo',earth:'pl0',earth2:'pl0',mars:'pl1',ringed:'pl2',ringed2:'pl2',giant:'pl3',star:'pl4',violet:'pl5',pmoon:'pl5',moon:'pl6',moon2:'pl6'};
const SCN_WA={st_ring:'dock',st_hub:'dock',st_ring2:'sat',st_cross:'dock',st_core:'dock',st_cube:'dock',st_spire:'sat',st_tower:'sat',st_spire2:'sat'};
const SCN_SKIP=new Set(['fighter','fighter2','fighter3']);
drawScn=function(k,x,y,size,alpha,rot=0){if(SCN_SKIP.has(k))return;let im=null,sz=size;
  if(SCN_WA[k]){im=WA.get(SCN_WA[k]);sz=size*1.25;if(!im)return}
  else if(SCN_HF[k])im=HF(SCN_HF[k]);
  if(!im){if(/^(nebula|galaxy|galaxy2|galaxy3|bhole)$/.test(k)){im=A4('scn4')[k];alpha*=.55}else return}
  if(window.__scnLog)window.__scnLog.push([k,Math.round(x),Math.round(y)]);c.save();c.globalAlpha=alpha;c.translate(x,y);if(rot&&!/^pl/.test(SCN_HF[k]||''))c.rotate(rot);fitDraw(im,0,0,sz);c.restore()};
/* 군집 드론: 작게 그려 점처럼 보이던 문제 → 날개 달린 드론을 크게, 공전 방향으로 기울임 */
droneOrbitDraw=function(){const r=R;if(!r||!r.lv)return;const ev=r.lv[26]>0,lv=r.lv[14]||0;if(!ev&&!lv)return;const n=ev?6:Math.min(5,2+Math.ceil(lv/2)),p=r.p,im=HF('vfx_drone0')||A4('vfx4').drone0;
  c.save();for(let k=0;k<n;k++){const a=r.t*1.1+k*T/n,x=p.x+Math.cos(a)*(ev?58:50),y=p.y+Math.sin(a)*(ev?58:50);
    c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(x,y,1,x,y,ev?22:16);g.addColorStop(0,ev?'rgba(255,210,122,.55)':'rgba(95,243,214,.45)');g.addColorStop(1,'rgba(95,243,214,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,ev?22:16,0,T);c.fill();c.restore();
    if(im){c.save();c.translate(x,y);c.rotate(a+Math.PI);if(ev){c.filter='hue-rotate(-140deg) saturate(1.4) brightness(1.15)'}fitDraw(im,0,0,ev?40:32);c.restore()}else{c.fillStyle='#6ff';c.beginPath();c.arc(x,y,5,0,T);c.fill()}}c.restore()};

/* ---- 2) 적 범위 공격 표시: 가는 이중 테 + 눈금 + 차오르는 부채꼴 (붉은 경고를 세련되게) ---- */
{const base=hazTop;hazTop=function(){const r=R;if(!r)return base();const mk=r.marks;r.marks=[];try{base()}finally{r.marks=mk}const t=r.t;
  for(const m of mk||[]){const k=Math.max(0,Math.min(1,1-m.t/1.45)),R0=m.rad;c.save();
    c.globalAlpha=.9;const g=c.createRadialGradient(m.x,m.y,R0*.2,m.x,m.y,R0);g.addColorStop(0,'rgba(255,80,90,0)');g.addColorStop(.85,`rgba(255,80,90,${.05+.12*k})`);g.addColorStop(1,`rgba(255,120,110,${.18+.2*k})`);c.fillStyle=g;c.beginPath();c.arc(m.x,m.y,R0,0,T);c.fill();
    c.globalAlpha=.22+.25*k;c.fillStyle='#ff5a64';c.beginPath();c.moveTo(m.x,m.y);c.arc(m.x,m.y,R0,-Math.PI/2,-Math.PI/2+T*k);c.closePath();c.fill();
    c.globalAlpha=.95;c.shadowColor='#ff4a5a';c.shadowBlur=10;c.strokeStyle='#ffd6d2';c.lineWidth=1.6;c.beginPath();c.arc(m.x,m.y,R0,0,T);c.stroke();c.shadowBlur=0;
    c.globalAlpha=.55;c.strokeStyle='#ff7a80';c.lineWidth=1;c.beginPath();c.arc(m.x,m.y,R0*.62,0,T);c.stroke();
    c.save();c.translate(m.x,m.y);c.rotate(t*.6);c.globalAlpha=.8;c.strokeStyle='#ffe2de';c.lineWidth=1.4;for(let q=0;q<24;q++){const a=q/24*T,l=q%6===0?9:4;c.beginPath();c.moveTo(Math.cos(a)*(R0+3),Math.sin(a)*(R0+3));c.lineTo(Math.cos(a)*(R0+3+l),Math.sin(a)*(R0+3+l));c.stroke()}c.restore();
    c.globalAlpha=.9;c.fillStyle='#fff';c.save();c.translate(m.x,m.y);c.rotate(Math.PI/4);c.fillRect(-3.5,-3.5,7,7);c.restore();c.restore()}}}
/* 중력 포위망: 보랏빛 중력 고리 + 흐르는 입자 + 바깥 어둠 · 탈출구는 청록 관문 두 개와 바깥쪽 화살표 */
ringDraw=function(){const r=R;if(!r||!r.gsnare||r.gsnare.rad==null)return;const g=r.gsnare,t=r.t,a0=g.ga+g.spin-g.gap/2,a1=g.ga+g.spin+g.gap/2,R0=g.rad;c.save();
  const vg=c.createRadialGradient(g.x,g.y,R0*.9,g.x,g.y,R0*1.6);vg.addColorStop(0,'rgba(20,6,40,0)');vg.addColorStop(1,'rgba(20,6,40,.38)');c.fillStyle=vg;c.beginPath();c.arc(g.x,g.y,R0*1.6,0,T);c.arc(g.x,g.y,R0*.9,0,T,true);c.fill();
  c.globalCompositeOperation='lighter';for(const [w,al,col] of [[14,.10,'#8a4dff'],[6,.28,'#b07aff'],[2,.85,'#efe2ff']]){c.globalAlpha=al;c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(g.x,g.y,R0,a1,a0+T);c.stroke()}
  c.globalAlpha=.5;c.strokeStyle='#c9a6ff';c.lineWidth=1;c.setLineDash([2,14]);c.lineDashOffset=-t*60*g.rot;c.beginPath();c.arc(g.x,g.y,R0*.9,a1,a0+T);c.stroke();c.setLineDash([]);
  for(let k=0;k<26;k++){const u=(k/26+t*.08*g.rot)%1,a=a1+((u+1)%1)*(T-g.gap);c.globalAlpha=.6;c.fillStyle=k%3?'#d9c2ff':'#ff9ae0';c.beginPath();c.arc(g.x+Math.cos(a)*R0,g.y+Math.sin(a)*R0,1.8+(k%4===0?1.4:0),0,T);c.fill()}
  for(const a of [a0,a1]){const x=g.x+Math.cos(a)*R0,y=g.y+Math.sin(a)*R0;c.globalAlpha=.9;const gg=c.createRadialGradient(x,y,1,x,y,18);gg.addColorStop(0,'rgba(125,255,200,.95)');gg.addColorStop(1,'rgba(125,255,200,0)');c.fillStyle=gg;c.beginPath();c.arc(x,y,18,0,T);c.fill();c.fillStyle='#eafff5';c.beginPath();c.arc(x,y,3.5,0,T);c.fill()}
  c.globalAlpha=.4+.25*Math.sin(t*6);c.strokeStyle='#7dffb0';c.lineWidth=3;c.beginPath();c.arc(g.x,g.y,R0,a0,a1);c.stroke();
  const am=(a0+a1)/2;c.globalCompositeOperation='source-over';for(let j=0;j<3;j++){const u=((t*1.3+j/3)%1),d=R0-30+u*70,x=g.x+Math.cos(am)*d,y=g.y+Math.sin(am)*d;c.save();c.translate(x,y);c.rotate(am);c.globalAlpha=Math.sin(u*Math.PI)*.95;c.strokeStyle='#9dffc9';c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(-6,-8);c.lineTo(4,0);c.lineTo(-6,8);c.stroke();c.restore()}
  const lx=g.x+Math.cos(am)*(R0+34),ly=g.y+Math.sin(am)*(R0+34),s=L('탈출','EXIT');c.font='900 12px system-ui';c.textAlign='center';const w=c.measureText(s).width+16;c.globalAlpha=.92;c.fillStyle='#04140ecc';c.beginPath();c.roundRect(lx-w/2,ly-10,w,20,10);c.fill();c.fillStyle='#9dffc9';c.fillText(s,lx,ly+4);c.restore()};

/* ---- 3) 화면 흔들림 + 진동 ---- */
const vib=p=>{try{if(OPTS.calm||OPTS.vib===false||!(isMob()||COARSE))return;navigator.vibrate&&navigator.vibrate(p)}catch{}};
const kick=(s,p)=>{const r=R;if(!r||OPTS.calm)return;r.shake=Math.max(r.shake||0,s);if(p)vib(p)};
{const base=grenThrow;grenThrow=function(...a){const ok=base(...a);if(ok!==false&&R)kick(.9,[70,40,110]);return ok}}
{const base=battleTick;battleTick=function(dt,...a){const res=base(dt,...a);try{const r=R;if(r&&!drill){const bossOn=r.foes.some(e=>e.b&&e.hp>0);if(bossOn&&!r.zBoss){r.zBoss=true;kick(1.4,[450,120,450,120,900])}}}catch{}return res}}
/* ---- 4) 지휘관 강화 · 진화 무기 화력 · 지휘관 격파 연출 ---- */
{const base=cmdSpawn;cmdSpawn=function(...a){const res=base(...a);try{const r=R,e=cmdFoe(r);if(e&&!e.zBuff){e.zBuff=true;e.hp=e.max=Math.round(e.max*1.85);e.armor=Math.max(e.armor||0,.45)}}catch{}return res}}
const EVO_MUL=1.45;
function evoActive(r){if(typeof cbGas!=='undefined'&&cbGas)return (r.lv[51]||0)>0;const b=wid<9?WPN[wid]:wid<13?28+(wid-9):null;if(b==null)return false;if(EVO_OF[b]==null)return EVO.includes(b)||[32,33,34,35].includes(b);return (r.lv[EVO_OF[b]]||0)>0}
{const base=hit;hit=function(e,n,raw,...a){const r=R;const alive=e&&e.hp>0;try{if(r&&!raw&&wid!==99&&evoActive(r))n*=EVO_MUL}catch{}const res=base(e,n,raw,...a);try{if(r&&alive&&e.hp<=0&&e.cmd&&!e.zDead){e.zDead=true;kick(1,[90,50,140]);efxAdd({t:'nova',x:e.x,y:e.y,r:260,life:1,col:'#ffd27a'})}}catch{}return res}}
/* 화물선 호위: 약탈자가 더 자주·많이 오고, 근처 적도 화물선으로 몰려듦 · 붙지 않은 약탈자는 산탄을 쏨 */
{const base=escortTick;escortTick=function(dt,...a){const r=R,s=r&&r.esc;if(s){s.raid=Math.min(s.raid,3.2)}const res=base(dt,...a);try{const s2=r&&r.esc;if(s2){s2.zt=(s2.zt||0)-dt;
    if(s2.zt<=0){s2.zt=1.1;let n=r.foes.filter(e=>e.raid).length;for(const e of r.foes){if(n>=11)break;if(e.raid||e.b||e.m||e.cmd||e.frt||e.legend||e.hp<=0)continue;if(Math.hypot(e.x-s2.x,e.y-s2.y)<420){e.raid=true;e.s=0;e.role='swarm';n++}}}
    for(const e of r.foes){if(!e.raid||e.hp<=0)continue;const dx=s2.x-e.x,dy=s2.y-e.y,d=Math.hypot(dx,dy)||1;if(d>30){e.x+=dx/d*34*dt;e.y+=dy/d*34*dt}
      else{s2.hp-=.9*dt}
      if(d<230&&d>60){e.zSh=(e.zSh??rand(2))-dt;if(e.zSh<=0){e.zSh=2.4+rand(1.2);s2.hp-=1.2;(r.zBolt??=[]).push({x:e.x,y:e.y,tx:s2.x+rand(30)-15,ty:s2.y+rand(30)-15,t:.25})}}}
    if(r.zBolt)for(const b of r.zBolt)b.t-=dt;if(r.zBolt)r.zBolt=r.zBolt.filter(b=>b.t>0)}}catch(err){console.error(err)}return res}}
{const base=escortDraw;escortDraw=function(...a){const res=base(...a);try{const r=R;if(r&&r.zBolt&&r.zBolt.length){c.save();c.globalCompositeOperation='lighter';for(const b of r.zBolt){c.globalAlpha=b.t*3.5;c.strokeStyle='#ff6a5a';c.lineWidth=2.5;c.beginPath();c.moveTo(b.x,b.y);c.lineTo(b.tx,b.ty);c.stroke();c.fillStyle='#ffd2c8';c.beginPath();c.arc(b.tx,b.ty,5,0,T);c.fill()}c.restore()}
  const s=r&&r.esc;if(s){const raid=r.foes.filter(e=>e.raid&&e.hp>0).length;if(raid){c.save();c.font='900 11px system-ui';c.textAlign='center';c.fillStyle='#ffb0a0';c.fillText(L(`⚠ 약탈자 ${raid}`,`⚠ Raiders ${raid}`),s.x,s.y+62);c.restore()}}}catch{}return res}}

/* ---- 5) 수류탄: PC에서도 마우스로 — 오른쪽 아래 💣 상자를 클릭하거나, 화면에서 오른쪽 클릭 ---- */
{const cv=$('space');if(cv){const inBox=ev=>{const b=cv.getBoundingClientRect(),x=(ev.clientX-b.left)/b.width*W,y=(ev.clientY-b.top)/b.height*H;return x>W-84&&y>H-92};
  cv.addEventListener('pointerdown',ev=>{const r=R;if(!r||mode!=='play'||!(r.gren>0)||mmMobile())return;if(ev.button===0&&inBox(ev)){ev.preventDefault();ev.stopPropagation();grenThrow()}},true);
  cv.addEventListener('contextmenu',ev=>{const r=R;if(!r||mode!=='play')return;ev.preventDefault();if(r.gren>0)grenThrow()});
  cv.addEventListener('pointermove',ev=>{const r=R;cv.style.cursor=r&&mode==='play'&&r.gren>0&&!mmMobile()&&inBox(ev)?'pointer':''})}}

/* ---- 6) 무인 수송선: 같은 화풍의 화물 운반선 그림 ---- */
{const base=frtDraw;frtDraw=function(e){const im=RS.get('hauler');if(!im)return base(e);const r=R;c.save();c.translate(e.x,e.y);c.save();c.rotate(e.dir+Math.PI/2);
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.7+.3*Math.sin(r.t*30);const g=c.createLinearGradient(0,50,0,100);g.addColorStop(0,'rgba(125,240,255,.9)');g.addColorStop(1,'rgba(125,240,255,0)');c.fillStyle=g;for(const dx of [-12,0,12]){c.beginPath();c.moveTo(dx-5,52);c.lineTo(dx,92+rand(10));c.lineTo(dx+5,52);c.fill()}c.restore();
  const s=118/Math.max(im.width,im.height);c.drawImage(im,-im.width*s/2,-im.height*s/2,im.width*s,im.height*s);if(e.flash>0){c.globalCompositeOperation='lighter';c.globalAlpha=Math.min(1,e.flash*6);c.drawImage(im,-im.width*s/2,-im.height*s/2,im.width*s,im.height*s)}c.restore();
  const w=70,f=Math.max(0,e.hp/e.max);c.fillStyle='#0b1220';c.fillRect(-w/2-1,-72,w+2,8);c.fillStyle=f>.4?'#ffd27a':'#ff8a5a';c.fillRect(-w/2,-71,w*f,6);
  c.fillStyle='#ffe9b0';c.font='bold 11px system-ui';c.textAlign='center';c.fillText(L('📦 무인 수송선 · 격파하면 보급품','📦 Drone freighter · destroy for supplies'),0,-77);c.restore()}}
/* 비밀 통로 = 음울한 블랙홀: 검은 중심 · 기울어진 강착원반 · 빨려 드는 먼지 · 출구는 흰빛 소용돌이 */
portalDraw=function(x,y,col,label){const r=R,t=r?r.t:0,exit=col==='#5ff3d6';c.save();
  const fog=c.createRadialGradient(x,y,10,x,y,190);fog.addColorStop(0,exit?'rgba(200,230,255,.10)':'rgba(40,0,20,.35)');fog.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=fog;c.beginPath();c.arc(x,y,190,0,T);c.fill();
  c.save();c.translate(x,y);c.rotate(-.35);c.scale(1,.34);c.globalCompositeOperation='lighter';
  for(let k=0;k<3;k++){const rr=74+k*16,g=c.createRadialGradient(0,0,rr-14,0,0,rr+10);const cA=exit?['rgba(180,230,255,','rgba(120,180,255,']:['rgba(255,110,60,','rgba(160,40,90,'];g.addColorStop(0,cA[0]+'0)');g.addColorStop(.5,cA[k%2]+(.38-k*.09)+')');g.addColorStop(1,cA[1]+'0)');c.fillStyle=g;c.beginPath();c.arc(0,0,rr+10,0,T);c.arc(0,0,rr-14,0,T,true);c.fill()}
  c.rotate(t*(exit?.9:.5));c.strokeStyle=exit?'rgba(220,240,255,.5)':'rgba(255,170,120,.45)';c.lineWidth=2;for(let k=0;k<5;k++){c.beginPath();c.arc(0,0,62+k*9,k,k+1.4);c.stroke()}c.restore();
  c.save();c.globalCompositeOperation='lighter';c.strokeStyle=exit?'rgba(220,240,255,.6)':'rgba(255,140,90,.55)';c.lineWidth=2.2;c.beginPath();c.arc(x,y,44+2*Math.sin(t*3),0,T);c.stroke();c.restore();
  const core=c.createRadialGradient(x,y,4,x,y,46);core.addColorStop(0,'#000');core.addColorStop(.78,'#000');core.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=core;c.beginPath();c.arc(x,y,46,0,T);c.fill();
  for(let k=0;k<22;k++){const u=((t*.35+k/22)%1),a=k*2.39+t*(1.2-u),d=160*(1-u)+44;c.globalAlpha=u*.8;c.fillStyle=exit?'#dceeff':k%2?'#ffb08a':'#b06090';c.beginPath();c.arc(x+Math.cos(a)*d,y+Math.sin(a)*d*.6,1.6+u*1.6,0,T);c.fill()}
  c.globalAlpha=1;if(label){c.font='900 12px system-ui';c.textAlign='center';const w=c.measureText(label).width+18;c.fillStyle='#0a0408d0';c.beginPath();c.roundRect(x-w/2,y-112,w,22,11);c.fill();c.fillStyle=exit?'#dceeff':'#ffb6a0';c.fillText(label,x,y-97)}c.restore()};
/* 숨겨진 구역: 몬스터 증원 · 포탈 지배자의 원형 탄 고리(몸에 붙은 구슬처럼 보임) 없앰 → 대신 짧은 순간이동 돌진 */
const HID_EXTRA=16;
{const base=hidEnter;hidEnter=function(...a){const res=base(...a);try{const r=R,h=r&&r.hid;if(h&&h.open!=null){const p=r.p;for(let k=0;k<HID_EXTRA;k++){const e=spawn3();if(!e)continue;const aa=rand(T),dd=260+rand(380);e.x=p.x+Math.cos(aa)*dd;e.y=p.y+Math.sin(aa)*dd;e.hidW=true;e.hp*=1.3;e.max=e.hp;(h.wave??=[]).push(e)}h.waveN=h.wave.length;r.spawn=Math.max(r.spawn||0,.6)}
  for(const e of r.foes)if(e.portalLord)e.plRing=1e9}catch(err){console.error(err)}return res}}

/* ---- 7) 메인 화면 ---- */
const GNOT_CHART='https://www.coingecko.com/en/coins/gno-land';
const GP={usd:null,ch:null,at:0,busy:false};
async function gnotPrice(){if(GP.busy||Date.now()-GP.at<60000)return;GP.busy=true;try{let ok=false;
    try{const j=await (await fetch('https://api.coingecko.com/api/v3/simple/price?ids=gno-land&vs_currencies=usd&include_24hr_change=true',{cache:'no-store'})).json();const v=j&&j['gno-land'];if(v&&v.usd>0){GP.usd=v.usd;GP.ch=v.usd_24h_change??null;ok=true}}catch{}
    if(!ok){const j=await (await fetch('https://coins.llama.fi/prices/current/coingecko:gno-land',{cache:'no-store'})).json();const v=j&&j.coins&&j.coins['coingecko:gno-land'];if(v&&v.price>0){GP.usd=v.price;ok=true}}
    if(ok)GP.at=Date.now();try{if(ok)localStorage.setItem('gnome.gnot.px',JSON.stringify({usd:GP.usd,ch:GP.ch,at:GP.at}))}catch{}}catch{}finally{GP.busy=false;gnotPaint()}}
try{const o=JSON.parse(localStorage.getItem('gnome.gnot.px')||'null');if(o&&o.usd){GP.usd=o.usd;GP.ch=o.ch;GP.old=true}}catch{}
function gnotPaint(){const el=$('gnotpx');if(!el)return;if(GP.usd==null){el.innerHTML=`<i class="gcoin">G</i><span>GNOT</span><b>${L('가격 불러오는 중…','loading price…')}</b>`;return}
  const ch=GP.ch,up=ch!=null&&ch>=0;el.innerHTML=`<i class="gcoin">G</i><span>1 GNOT</span><b>= $${GP.usd<1?GP.usd.toFixed(4):GP.usd.toFixed(2)}</b>${ch!=null?`<em class="${up?'up':'dn'}">${up?'▲':'▼'}${Math.abs(ch).toFixed(1)}%</em>`:''}<small>${L('차트 ↗','chart ↗')}</small>`;el.title=L('CoinGecko 실시간 시세 · 누르면 차트로 이동','Live price from CoinGecko · click for the chart')+(GP.at?'':L(' (지난 값)',' (last known)'))}
function walletTopPaint(){const b=$('wtop');if(!b)return;const a=acct.addr;b.classList.toggle('on',!!a);b.innerHTML=a?`<i></i>${a.slice(0,6)}…${a.slice(-4)}`:`<i></i>${L('지갑 연결','Connect wallet')}`;b.title=a?L('Adena 지갑 연결됨 · 테스트넷','Adena wallet connected · testnet'):L('Adena 지갑 연결 (PC 크롬)','Connect Adena wallet (desktop Chrome)')}
function topBarSetup(){const hd=document.querySelector('header');if(!hd)return;const h1=hd.querySelector('h1');
  if(h1&&!h1.querySelector('.gnotb')){h1.insertAdjacentHTML('beforeend',`<a class="gnotb" href="${GNOT_CHART}" target="_blank" rel="noopener" title="Gno.land · GNOT"><i class="gcoin">G</i><span>on Gno.land</span></a>`)}
  if(!$('wtop')){const b=document.createElement('button');b.id='wtop';b.type='button';const mu=$('music');(mu||hd.lastChild).after(b);
    b.onclick=async()=>{if(acct.addr){try{if(mode==='home'){UIS.tab='chain';UIS.open=true;uiSave();home()}}catch{}return}
      if(!window.adena){if(confirm(L('Adena 지갑이 필요합니다 (PC 크롬 확장 프로그램). 설치 페이지를 열까요?','You need the Adena wallet (desktop Chrome extension). Open the install page?')))open('https://www.adena.app/','_blank','noopener');return}
      b.disabled=true;b.innerHTML='<i></i>'+L('연결 중…','Connecting…');try{await walletConnect(false)}finally{b.disabled=false;walletTopPaint();if(mode==='home')home()}}}
  {let g=hd.querySelector('.hctl');if(!g){g=document.createElement('div');g.className='hctl';hd.append(g)}for(const el of [...hd.children])if(el!==h1&&el!==g)g.append(el)}
  if(!$('gnotpx')){const a=document.createElement('a');a.id='gnotpx';a.href=GNOT_CHART;a.target='_blank';a.rel='noopener';const sm=hd.nextElementSibling;hd.after(a)}
  walletTopPaint();gnotPaint();gnotPrice()}
setInterval(()=>{try{const hd=document.querySelector('header'),g=hd&&hd.querySelector('.hctl');if(g)for(const el of [...hd.children])if(el.tagName!=='H1'&&el!==g)g.append(el);walletTopPaint();if(mode==='home')gnotPrice()}catch{}},5000);
const MENU_IC=[[/정비 상점|Fleet|Upgrades|Refit/i,'🛠'],[/설계도|Blueprint/i,'📐'],[/내보내기|Export/i,'📤'],[/불러오기|Import/i,'📥'],[/이어하기|Resume|Continue/i,'⏯'],[/훈련|Training/i,'🎯'],[/앱으로 설치|Install/i,'📲']];
{const base=homeLayout;homeLayout=function(...a){const res=base(...a);try{topBarSetup();const hero=$('hero'),gl=$('golaunch');
    if(gl){const go=gl.querySelector('button.go');if(go&&!go.querySelector('.lship')){const t=go.textContent.replace(/^▶\s*/,'');go.classList.add('lgo');go.innerHTML=`<span class="lship">${icon(P.ship,true)}<i class="flame"></i></span><span class="ltxt"><small>${L('출격 준비 완료','READY FOR SORTIE')}</small><b>${t}</b></span><span class="larr">▶</span><span class="shine"></span>`;
        const fire=go.onclick;go.onclick=ev=>{if(navigator.webdriver||go.classList.contains('firing')){return fire&&fire.call(go,ev)}go.classList.add('firing');vib([30,40,60]);try{play('Boss_Alert',.2,1.6)}catch{}document.body.classList.add('lflash');setTimeout(()=>{document.body.classList.remove('lflash');go.classList.remove('firing');fire&&fire.call(go,ev)},620)}}}
    const nav=hero&&hero.querySelector('#launch');if(nav){nav.classList.add('tiles');for(const b of [...nav.querySelectorAll('button'),...hero.querySelectorAll('button.pwa')]){if(b.querySelector('.tic'))continue;const m=MENU_IC.find(([re])=>re.test(b.textContent));let txt=b.textContent.trim();if(/저장된 출격 이어하기/.test(txt))txt='이어서 출격 · 저장된 기록';else if(/^Resume saved/i.test(txt))txt='Resume · saved run';const parts=txt.split(/\s*·\s*/);b.innerHTML=`<span class="tic">${m?m[1]:'•'}</span><span class="tt"><b>${parts[0]}</b>${parts[1]?`<small><i class="sep"> · </i>${parts.slice(1).join(' · ')}</small>`:''}</span>`;if(b.classList.contains('pwa'))nav.append(b)}}}catch(err){console.error(err)}return res}}
{const st=document.createElement('style');st.textContent=`
header{flex-wrap:wrap;row-gap:8px;justify-content:space-between!important}
header .hctl{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:flex-end;margin-left:auto}
header .hctl>button{padding:7px 12px;min-height:36px;border-radius:10px;font-size:13px;margin:0}
header h1{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.gcoin{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;font:900 12px/1 system-ui;font-style:normal;color:#0a1020;background:radial-gradient(circle at 35% 30%,#fff 0,#e9eefc 30%,#9fb0d8 100%);box-shadow:0 0 0 2px #0b1226,0 0 0 3px #b9c7ee,0 0 12px #9fb7ff88}
.gnotb{display:inline-flex;align-items:center;gap:6px;padding:4px 10px 4px 5px;border-radius:999px;border:1px solid #3c4f86;background:linear-gradient(180deg,#121c3c,#0a1128);color:#cfdaf7;font:700 11px system-ui;letter-spacing:.5px;text-decoration:none;vertical-align:middle}
.gnotb:hover{border-color:#8fa6e6}
#wtop{display:inline-flex;align-items:center;gap:8px;border:1px solid #6a5acd;background:linear-gradient(180deg,#2a1f5a,#16103a);color:#efe9ff;font-weight:800}
#wtop i{width:9px;height:9px;border-radius:50%;background:#7d6cff;box-shadow:0 0 8px #7d6cff}
#wtop.on{border-color:#3fd8a8;background:linear-gradient(180deg,#0f3a30,#082018)}#wtop.on i{background:#3fffb0;box-shadow:0 0 8px #3fffb0}
#gnotpx{display:flex;align-items:center;gap:8px;margin:2px 0 6px;padding:5px 12px 5px 6px;border-radius:999px;border:1px solid #2c3d6c;background:#0a1228cc;color:#c9d6f5;font:600 12px system-ui;text-decoration:none;width:max-content;max-width:100%}
#gnotpx b{color:#fff;font-weight:900}#gnotpx em{font-style:normal;font-weight:800}#gnotpx em.up{color:#3fe6a0}#gnotpx em.dn{color:#ff7a8a}#gnotpx small{color:#8fb4ff;margin-left:2px}#gnotpx:hover{border-color:#6f8ee0}
#golaunch button.lgo{position:relative;overflow:hidden;display:flex;align-items:center;gap:16px;justify-content:flex-start;text-align:left;min-height:84px;padding:10px 22px 10px 14px;border-radius:18px;border:1px solid #5ff3d6;background:linear-gradient(100deg,#0b3a3a 0%,#11524c 45%,#0d3d4a 100%);box-shadow:0 0 0 1px #0b2a2a inset,0 8px 30px #2fe0c033,0 0 24px #5ff3d633;animation:lgoPulse 2.4s ease-in-out infinite}
#golaunch button.lgo:hover{filter:brightness(1.12);transform:translateY(-1px)}
.lgo .lship{position:relative;width:64px;height:64px;flex:none;display:grid;place-items:center;animation:lgoBob 1.6s ease-in-out infinite}
.lgo .lship img{width:60px!important;height:60px!important;background:none!important;padding:0!important;filter:drop-shadow(0 0 8px #5ff3d688)}
.lgo .flame{position:absolute;left:50%;bottom:-6px;width:14px;height:22px;margin-left:-7px;border-radius:50% 50% 60% 60%;background:radial-gradient(circle at 50% 20%,#fff,#7ff5ff 40%,#2f8cff00 75%);filter:blur(.5px);animation:lgoFlame .12s linear infinite alternate}
.lgo .ltxt{display:flex;flex-direction:column;align-items:flex-start;gap:2px;flex:1}.lgo .ltxt small{color:#7dffe6;font:800 11px system-ui;letter-spacing:2px}.lgo .ltxt b{font-size:22px;color:#fff;text-shadow:0 0 12px #5ff3d6aa}
.lgo .larr{font-size:22px;color:#bffff3;animation:lgoArr 1s ease-in-out infinite}
.lgo .shine{position:absolute;inset:0;background:linear-gradient(115deg,transparent 30%,#ffffff2e 45%,transparent 60%);transform:translateX(-100%);animation:lgoShine 3.2s ease-in-out infinite;pointer-events:none}
.lgo.firing .lship{animation:lgoLaunch .6s cubic-bezier(.5,0,.9,.4) forwards}.lgo.firing{animation:lgoShake .08s linear infinite}
body.lflash::after{content:'';position:fixed;inset:0;z-index:99999;pointer-events:none;background:radial-gradient(circle at 50% 40%,#ffffffd0,#7ff5ff55 40%,transparent 70%);animation:lgoFlash .62s ease-out forwards}
@keyframes lgoPulse{50%{box-shadow:0 0 0 1px #0b2a2a inset,0 8px 34px #2fe0c055,0 0 38px #5ff3d655}}
@keyframes lgoBob{50%{transform:translateY(-4px)}}@keyframes lgoFlame{to{height:30px;opacity:.75}}@keyframes lgoArr{50%{transform:translateX(5px)}}
@keyframes lgoShine{0%,55%{transform:translateX(-100%)}85%,100%{transform:translateX(100%)}}
@keyframes lgoLaunch{0%{transform:translateY(0) scale(1)}25%{transform:translateY(4px) scale(.96)}100%{transform:translateY(-140px) scale(1.25);opacity:0}}
@keyframes lgoShake{0%{transform:translate(1px,0)}50%{transform:translate(-1px,1px)}100%{transform:translate(0,-1px)}}
@keyframes lgoFlash{0%{opacity:0}35%{opacity:1}100%{opacity:0}}
#hero #launch.tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:8px;margin-top:10px;min-width:0;max-width:100%}
#hero #launch.tiles button{display:flex;align-items:center;gap:10px;text-align:left;min-height:54px;padding:8px 12px;border-radius:14px;border:1px solid #2a3d66;background:linear-gradient(180deg,#111c3a,#0b1430);color:#e6eeff;margin:0}
#hero #launch.tiles button:hover{border-color:#5ff3d6aa;background:linear-gradient(180deg,#14244a,#0c1838)}
#hero #launch.tiles .tic{flex:none;width:34px;height:34px;border-radius:10px;display:block;text-align:center;font-size:18px;line-height:34px;font-family:'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif;font-variant-emoji:emoji;background:#1a2a52;box-shadow:inset 0 0 0 1px #33497a}
#hero #launch.tiles .tt{display:flex;flex-direction:column;line-height:1.2;min-width:0}#hero #launch.tiles .tt b{font-size:14px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#hero #launch.tiles .sep{position:absolute;opacity:0;width:1px;overflow:hidden;font-size:1px}#hero #launch.tiles .tt small{font-size:11px;color:#9fb4d8;white-space:nowrap}
#hero #launch.tiles button.on,#hero #launch.tiles button.go2{border-color:#5ff3d6}
@media (max-width:560px){#hero #launch.tiles{grid-template-columns:repeat(2,minmax(0,1fr))}#hero #launch.tiles button{padding:8px;gap:8px}#hero #launch.tiles .tt b{font-size:13px;white-space:normal;word-break:keep-all}#hero #launch.tiles .tt small{white-space:normal}.lgo .ltxt b{font-size:18px}#golaunch button.lgo{min-height:72px}}
html{scrollbar-width:thin;scrollbar-color:#3b5aa0 #070c1c}
::-webkit-scrollbar{width:10px;height:10px}::-webkit-scrollbar-track{background:#070c1c}
::-webkit-scrollbar-thumb{border-radius:10px;border:2px solid #070c1c;background:linear-gradient(180deg,#5ff3d6,#6a7dff 55%,#b07aff)}
::-webkit-scrollbar-thumb:hover{background:linear-gradient(180deg,#8ffbe6,#8a9bff 55%,#c79aff)}::-webkit-scrollbar-corner{background:#070c1c}`;document.head.append(st)}
addEventListener('load',()=>setTimeout(()=>{try{topBarSetup()}catch(e){console.error(e)}},300));
/* ===== END ROUND Z ===== */

/* ===== ROUND Z-2 : 운석 지대 — 대각선 돌진 운석 · 제멋대로 움직이는 운석 · 같은 화풍의 운석 연출 ===== */
{const base=metTick;metTick=function(dt){const r=R,m=r&&r.met;try{if(m){const p=r.p,v=metView(),hp=metHalf(m,v),pu=mdot(p,m.perp),sF=mdot(p,m.dir)-metSpan(m,v)-60,da=Math.atan2(m.dir.y,m.dir.x);
    if(m.t>=3&&m.t<MET_DUR-5){m.zN=(m.zN??1.5)-dt;if(m.zN<=0){m.zN=1.5+rand(1.1)-Math.min(.4,m.t*.01);m.zK=(m.zK|0)+1;
      if(m.zK%2){/* 대각선 돌진: 화면 앞쪽 모서리 근처에서 비스듬히 가로질러 빠르게 — 0.8초 예고선 */
        const side=Math.random()<.5?1:-1,u=pu-side*hp*(.55+rand(.4)),a=da+side*(.6+rand(.25)),sp=MET_V*(2.3+rand(.5)),x=m.dir.x*sF+m.perp.x*u,y=m.dir.y*sF+m.perp.y*u;(m.dw??=[]).push({t:.8,t0:.8,x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp})}
      else{/* 떠돌이: 방향을 수시로 바꾸며 흔들리듯 다가옴 */
        const u=pu+(rand(2)-1)*hp*.9,x=m.dir.x*sF+m.perp.x*u,y=m.dir.y*sF+m.perp.y*u;m.rocks.push({x,y,r:17+rand(5),k:'ast'+(1+Math.floor(rand(3))),rot:rand(T),spin:rand(3)-1.5,big:false,st:'wander',vx:m.dir.x*MET_V,vy:m.dir.y*MET_V,age:0,jt:0,tx:m.dir.x*MET_V,ty:m.dir.y*MET_V})}}}
    for(const s of m.dw||[]){s.t-=dt;if(s.t<=0){m.rocks.push({x:s.x,y:s.y,r:16,k:'ast3',rot:0,spin:3,big:false,st:'dash',vx:s.vx,vy:s.vy,age:0});s.done=true}}if(m.dw)m.dw=m.dw.filter(s=>!s.done);
    for(const k of m.rocks){if(k.st!=='wander')continue;k.jt-=dt;if(k.jt<=0){k.jt=.35+rand(.5);const a=da+(rand(2)-1)*1.15,sp=MET_V*(.9+rand(.7));k.tx=Math.cos(a)*sp;k.ty=Math.sin(a)*sp}const f=Math.min(1,dt*5);k.vx+=(k.tx-k.vx)*f;k.vy+=(k.ty-k.vy)*f}}}catch(err){console.error(err)}return base(dt)}}
/* 운석 그리기: 고해상도 운석 + 진행 반대쪽으로 가늘어지는 꼬리 + 불씨 · 종류별 색 (보통 주황, 돌진 청백, 떠돌이 보라) */
fireball=function(k,m,cv){const t=R.t,r=k.r,im=HF('scn_'+(k.k==='ast2'&&k.big?'ast4':k.k))||cv,ang=k.vx!=null?Math.atan2(k.vy,k.vx):Math.atan2(m.dir.y,m.dir.x),sp=k.vx!=null?Math.hypot(k.vx,k.vy):MET_V*(k.big?1.75:1);
  const pal=k.st==='dash'?['rgba(200,240,255,','rgba(90,190,255,','#e8f8ff']:k.st==='wander'?['rgba(230,180,255,','rgba(160,90,255,','#f2dcff']:['rgba(255,220,150,','rgba(255,110,40,','#fff0c8'];
  c.save();c.rotate(ang);c.globalCompositeOperation='lighter';const len=r*(1.5+sp/MET_V*.9)*(k.big?1.15:1)*(1+.08*Math.sin(t*18+k.rot*5));
  for(const [w,al] of [[.78,.42],[.42,.75]]){const g=c.createLinearGradient(0,0,-len,0);g.addColorStop(0,pal[1]+al+')');g.addColorStop(.4,pal[1]+al*.45+')');g.addColorStop(1,pal[1]+'0)');c.fillStyle=g;c.beginPath();c.moveTo(r*.2,-r*w*.95);c.quadraticCurveTo(-len*.3,-r*w*.9,-len,Math.sin(t*11+k.rot)*r*.18);c.quadraticCurveTo(-len*.3,r*w*.9,r*.2,r*w*.95);c.closePath();c.fill()}
  for(let j=0;j<5;j++){const u=((t*2.2+j/5+k.rot)%1),x=-len*u*.9,y=Math.sin(j*7.3+t*9)*r*.5*u;c.globalAlpha=(1-u)*.9;c.fillStyle=pal[2];c.beginPath();c.arc(x,y,Math.max(.6,(1-u)*2.2),0,T);c.fill()}
  c.globalAlpha=1;const gl2=c.createRadialGradient(0,0,r*.5,0,0,r*1.7);gl2.addColorStop(0,pal[0]+'.35)');gl2.addColorStop(1,pal[0]+'0)');c.fillStyle=gl2;c.beginPath();c.arc(0,0,r*1.7,0,T);c.fill();c.restore();
  c.save();c.rotate(k.rot);if(im)fitDraw(im,0,0,r*2.35);else{c.fillStyle='#5a4a44';c.beginPath();c.arc(0,0,r,0,T);c.fill()}c.restore();
  c.save();c.rotate(ang);c.globalCompositeOperation='lighter';c.strokeStyle=pal[0]+'.38)';c.lineWidth=1.2;c.beginPath();c.arc(0,0,r*.9,-.8,.8);c.stroke();c.restore()};
{const base=metDraw;metDraw=function(){const r=R,m=r&&r.met;if(!m)return base();const p=r.p,v=metView(),big=m.big,sw=m.sw;
  try{c.save();const L2=metSpan(m,v)+60,ra=Math.atan2(m.dir.y,m.dir.x);
    for(const b of big){const k=Math.max(0,Math.min(1,1-b.warn/2)),cx=m.perp.x*b.u+m.dir.x*mdot(p,m.dir),cy=m.perp.y*b.u+m.dir.y*mdot(p,m.dir),W2=MET_BIGR*1.05;c.save();c.translate(cx,cy);c.rotate(ra);
      const g=c.createLinearGradient(0,-W2,0,W2);g.addColorStop(0,'rgba(255,90,80,.0)');g.addColorStop(.5,`rgba(255,90,80,${.10+.14*k})`);g.addColorStop(1,'rgba(255,90,80,0)');c.fillStyle=g;c.fillRect(-L2,-W2,L2*2,W2*2);
      c.strokeStyle='rgba(255,200,190,.75)';c.lineWidth=1.3;for(const s of [-1,1]){c.beginPath();c.moveTo(-L2,s*W2);c.lineTo(L2,s*W2);c.stroke()}
      c.globalAlpha=.85;c.strokeStyle='#ffd6d0';c.lineWidth=2.4;c.lineCap='round';for(let j=0;j<7;j++){const x=-L2+((j/7+r.t*.9)%1)*L2*2;c.beginPath();c.moveTo(x-8,-10);c.lineTo(x+2,0);c.lineTo(x-8,10);c.stroke()}
      c.globalAlpha=1;c.fillStyle='#ff6a5a';c.fillRect(-L2,-W2,L2*2*k,2);c.restore()}
    for(const s of [...(sw||[]),...(m.dw||[])]){const tt=s.t0||.65,k=1-s.t/tt,a=Math.atan2(s.vy,s.vx),len=Math.hypot(s.vx,s.vy)*2.4,dash=!!s.t0;c.save();c.translate(s.x,s.y);c.rotate(a);
      const g=c.createLinearGradient(0,0,len,0);const col=dash?'140,210,255':'255,220,120';g.addColorStop(0,`rgba(${col},.85)`);g.addColorStop(1,`rgba(${col},0)`);c.strokeStyle=g;c.lineWidth=2+3*k;c.beginPath();c.moveTo(0,0);c.lineTo(len,0);c.stroke();
      c.fillStyle=`rgba(${col},.9)`;for(let j=0;j<4;j++){const x=((j/4+r.t*1.8)%1)*len*.8+20;c.globalAlpha=(1-x/len);c.beginPath();c.moveTo(x+8,0);c.lineTo(x-4,-6);c.lineTo(x-1,0);c.lineTo(x-4,6);c.closePath();c.fill()}
      c.globalAlpha=.9;c.strokeStyle=`rgba(${col},1)`;c.lineWidth=1.5;c.beginPath();c.arc(0,0,10+6*(1-k),0,T);c.stroke();c.restore()}
    c.restore()}catch(err){console.error(err)}
  m.big=[];m.sw=[];try{base()}finally{m.big=big;m.sw=sw}}}
/* 미니게임 시작 진동: 열릴 때 · 카운트다운 숫자마다 짧게 · 출발(GO)은 길게 */
{const base=play;play=function(n,...a){try{if(n==='Mm_Count')vib(90);else if(n==='Mm_Go')vib([500,80,250])}catch{}return base(n,...a)}}
{const base=mmOpen;mmOpen=function(kind,...a){const res=base(kind,...a);try{if(kind==='race'||kind==='tetris')vib([250,100,250,100,400])}catch{}return res}}
/* ===== END ROUND Z-2 ===== */
