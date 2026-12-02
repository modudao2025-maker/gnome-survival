
/* ===== ROUND G BLOCK : 초반 5분 완화 · 출격 특전 선택 · 피버 · 괴물 소리 · 운석 지대 보스(운석 군주) ===== */
/* --- 1) 초반 완화 (본편만): 적이 주는 피해 0:00~1:00 60% → 5:00에 100% · 첫 3분 경험치 +25% · 5분 안에 체력 35% 이하가 되면 긴급 수리 1회 --- */
const earlyEase=()=>{const r=R;if(!r||drill||r.dur!==CAMPAIGN)return 1;return r.t<=60?.6:r.t>=300?1:.6+.4*(r.t-60)/240};
{const base=foeDmg;foeDmg=function(...a){return Math.max(1,Math.round(base(...a)*earlyEase()))}}
{const base=xpAdd;xpAdd=function(n){const r=R;if(r&&!drill){if(r.t<180)n*=1.25;if(r.xpBoostT&&r.t<r.xpBoostT)n*=1.4}return base(n)}}
BODY.m.hp=1.3;BODY.l.hp=2;
tierMix=function(r){const m=drill?prog(r.t)*14:r.t/60;return m<1.5?[1,0,0]:m<4?[.8,.2,0]:m<7?[.55,.35,.1]:m<10?[.4,.4,.2]:[.3,.4,.3]};
function easeTick(dt){const r=R;if(!r||drill||r.ended)return;const p=r.p;
  if(!r.sosUsed&&r.t<300&&p.hp>0&&p.hp<=p.max*.35){r.sosUsed=true;r.rpBypass=true;try{drop(p.x+26,p.y,2)}finally{r.rpBypass=false}p.inv=Math.max(p.inv,2);r.notice=L('긴급 수리 보급 도착 (출격당 1회)','Emergency repair delivered (once per flight)');r.until=r.t+3}
  if(r.guard&&p.hp>0&&p.hp<=p.max*.3){r.guard=0;p.inv=Math.max(p.inv,6);effect(p.x,p.y,90,'#74bcff');r.notice=L('긴급 보호막 발동 · 6초 무적','Emergency aegis · 6 s invincible');r.until=r.t+3}
  /* 피버: 콤보 50마다 8초 — 연사 +50%, 주변 드롭 흡수 */
  if(r.fever>r.t){for(let i=0;i<13;i++)r.cd[i]-=dt*.5}}
{const base=battleTick;battleTick=function(dt){base(dt);easeTick(dt);monAmbient(dt)}}
{const base=comboAdd;comboAdd=function(r,e){base(r,e);if(r.combo>0&&r.combo%50===0&&r.t>=(r.feverCD||0)&&!(r.fever>r.t)){r.fever=r.t+8;r.feverCD=r.t+60;r.notice=L('🔥 피버 타임! 8초 동안 연사 +50% (다음 피버까지 최소 60초)','🔥 FEVER! 8 s fire rate +50% (next fever ≥60 s later)');r.until=r.t+3;monSfx('roar',.5)}}}
{const base=alertBanner;alertBanner=function(){base();const r=R;if(!r||!(r.fever>r.t)||mode!=='play')return;const mob=document.body.classList.contains('mobile');c.save();c.globalAlpha=.10+.05*Math.sin(r.t*12);c.fillStyle='#ff7a1a';c.fillRect(0,0,W,H);c.globalAlpha=1;c.textAlign='right';c.font=`900 ${mob?14:17}px system-ui`;c.fillStyle='#ffb347';c.fillText(L(`🔥 피버 ${Math.ceil(r.fever-r.t)}초`,`🔥 FEVER ${Math.ceil(r.fever-r.t)}s`),W-(mob?16:22),mob?104:100);c.restore()}}

/* --- 2) 출격 특전: 출격할 때 3장 중 1장 선택 (그 출격에만 적용, 저장·기체·장비 기록은 그대로) --- */
const BOONS=[['hull','🛡','선체 강화','최대 HP +40','Reinforced hull','Max HP +40'],['arms','⚔','무기 숙련','시작 무기 Lv2로 출격','Weapon drill','Start weapon at Lv2'],['study','📡','전투 분석기','3분 동안 경험치 +40%','Combat analyzer','XP +40% for 3 min'],['guard','◇','긴급 보호막','체력 30% 이하가 되면 6초 무적 (1회)','Emergency aegis','6 s invincible at 30% HP (once)'],['fever','🔥','점화 장치','출격 직후 피버 12초','Igniter','12 s fever at launch']];
function boonApply(k){const r=R,p=r.p;if(k==='hull'){p.max+=40;p.hp+=40}else if(k==='arms'){const w=fixed[r.ship];if(r.lv[w]>0&&r.lv[w]<2)r.lv[w]=2}else if(k==='study')r.xpBoostT=180;else if(k==='guard')r.guard=1;else if(k==='fever')r.fever=r.t+12;r.boon=k}
function boonMenu(){const r=R;if(!r||r.boon||drill)return;mode='boon';keys.clear();const d=modal(L('출격 특전 · 하나를 고르세요','Launch perk · pick one'),L('이번 출격에만 적용됩니다.','Applies to this flight only.'));const st=document.createElement('div');st.className='vertical';d.append(st);
  const pool=BOONS.slice().sort(()=>Math.random()-.5).slice(0,3);for(const b of pool)button(st,`<span class="sicon">${b[1]}</span><span><b>${L(b[2],b[4])}</b><small>${L(b[3],b[5])}</small></span>`,()=>{if(mode!=='boon'||R!==r)return;boonApply(b[0]);close();mode='play';r.notice=L('특전: ','Perk: ')+L(b[2],b[4]);r.until=r.t+3;stamp();ui()},'card')}
{const base=launch;launch=function(training,...a){const res=base(training,...a);if(R&&!training&&!drill&&R.t<1&&mode==='play')boonMenu();return res}}
$('dlg').addEventListener('close',()=>{if(mode==='boon'&&R){mode='play'}});

/* --- 3) 괴물 소리 (합성음 · 음소거 설정을 따름): 대형 등장 으르렁 · 중간보스/지휘관/보스 포효 · 군집 울음 · 대형 처치 단말마 --- */
const monLast={};
function monSfx(kind,vol=1){try{if(typeof ac==='undefined'||!ac||P.mute||document.hidden)return;const t=ac.currentTime,gap={growl:1.6,roar:1.2,screech:2.5,die:.35}[kind]||1;if(t-(monLast[kind]??-9)<gap)return;monLast[kind]=t;
  const out=ac.createGain();out.connect(ac.destination);const lp=ac.createBiquadFilter();lp.type='lowpass';lp.connect(out);
  const noise=(dur,f0,q)=>{const n=Math.floor(ac.sampleRate*dur),b=ac.createBuffer(1,n,ac.sampleRate),ch=b.getChannelData(0);for(let i=0;i<n;i++)ch[i]=(Math.random()*2-1)*(1-i/n);const s=ac.createBufferSource();s.buffer=b;const bp=ac.createBiquadFilter();bp.type='bandpass';bp.frequency.value=f0;bp.Q.value=q;s.connect(bp);return [s,bp]};
  const voice=(type,f0,f1,dur,am,amDepth,g)=>{const o=ac.createOscillator(),vg=ac.createGain(),l=ac.createOscillator(),lg=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);l.frequency.value=am;lg.gain.value=amDepth*g;vg.gain.value=g;l.connect(lg);lg.connect(vg.gain);o.connect(vg);vg.connect(lp);o.start(t);l.start(t);o.stop(t+dur);l.stop(t+dur)};
  if(kind==='growl'){lp.frequency.value=520;out.gain.setValueAtTime(.0001,t);out.gain.exponentialRampToValueAtTime(.16*vol,t+.06);out.gain.exponentialRampToValueAtTime(.0001,t+.55);voice('sawtooth',82,48,.55,31,.7,.8);const [s,bp]=noise(.5,300,1.2);const ng=ac.createGain();ng.gain.value=.35;bp.connect(ng);ng.connect(lp);s.start(t)}
  else if(kind==='roar'){lp.frequency.setValueAtTime(900,t);lp.frequency.exponentialRampToValueAtTime(260,t+1.1);out.gain.setValueAtTime(.0001,t);out.gain.exponentialRampToValueAtTime(.26*vol,t+.12);out.gain.exponentialRampToValueAtTime(.0001,t+1.15);voice('sawtooth',128,46,1.15,24,.75,.8);voice('square',64,31,1.15,17,.6,.35);const [s,bp]=noise(1.1,420,.8);const ng=ac.createGain();ng.gain.value=.5;bp.connect(ng);ng.connect(lp);s.start(t)}
  else if(kind==='screech'){lp.frequency.value=3600;out.gain.setValueAtTime(.0001,t);out.gain.exponentialRampToValueAtTime(.05*vol,t+.03);out.gain.exponentialRampToValueAtTime(.0001,t+.32);voice('square',720+Math.random()*300,1500,.16,55,.5,.6);voice('sawtooth',1500,620,.32,70,.5,.4)}
  else{lp.frequency.value=700;out.gain.setValueAtTime(.0001,t);out.gain.exponentialRampToValueAtTime(.13*vol,t+.02);out.gain.exponentialRampToValueAtTime(.0001,t+.3);voice('sawtooth',190,55,.3,38,.6,.8);const [s,bp]=noise(.25,800,1);const ng=ac.createGain();ng.gain.value=.4;bp.connect(ng);ng.connect(lp);s.start(t)}}catch{}}
function monAmbient(dt){const r=R;if(!r||r.ended)return;r.scrT=(r.scrT??4)-dt;if(r.scrT<=0){r.scrT=4+Math.random()*5;if(r.foes.length>=10)monSfx('screech')}}
{const base=spawn3;spawn3=function(type=0,...a){const e=base(type,...a);if(type===1||type===2||type===3||type===4)monSfx('roar');else if(e&&e.bc==='l'&&Math.random()<.35)monSfx('growl');return e}}
{const base=comboAdd;comboAdd=function(r,e){base(r,e);if(e.bc==='l'||e.m||e.cmd||e.metBoss)monSfx('die')}}

/* --- 4) 운석 지대 중반: 운석 군주 등장 — 유도 미사일 일제 사격 + 부채꼴 탄. 피하면서 버티거나 격파(보물상자 추가). 등장 중에는 운석 벽이 느려짐 --- */
function metBossSpawn(m){const r=R,p=r.p,v=metView(),e=spawn3();if(!e)return;const sp=metSpan(m,v);Object.assign(e,{metBoss:true,role:'metboss',bc:null,nk:undefined,s:0,armor:.2,r:28,vol:1.5,shot:2.4,x:p.x-m.dir.x*(sp+90),y:p.y-m.dir.y*(sp+90)});e.hp=e.max=Math.round(260+900*prog(r.t));m.bossOn=true;
  warn('운석 군주 출현 — 미사일을 피하세요!','Meteor lord — dodge the missiles!');monSfx('roar');play('Boss_Alert',.45,1)}
function metBossTick(dt,m0){const r=R;if(!r)return;const m=r.met,e=r.foes.find(x=>x.metBoss);
  if(!m){if(e){effect(e.x,e.y,50,'#ffb36b');r.foes=r.foes.filter(x=>!x.metBoss)}return}
  if(!m.bossOn&&m.t>=10&&m.t<MET_DUR-10)metBossSpawn(m);if(!e)return;const p=r.p,v=metView(),sp=metSpan(m,v),hf=metHalf(m,v);
  if(m.t>MET_DUR-4){effect(e.x,e.y,50,'#ffb36b');r.foes=r.foes.filter(x=>!x.metBoss);r.notice=L('운석 군주가 물러갑니다','The meteor lord withdraws');r.until=r.t+2.5;return}
  m.next+=dt*.45;m.bigNext=Math.max(m.bigNext,2.5);
  const sway=Math.sin(m.t*.9)*hf*.5,tx=p.x-m.dir.x*sp*.62+m.perp.x*sway,ty=p.y-m.dir.y*sp*.62+m.perp.y*sway;e.x+=(tx-e.x)*Math.min(1,dt*2.2);e.y+=(ty-e.y)*Math.min(1,dt*2.2);
  const a=Math.atan2(p.y-e.y,p.x-e.x);r.mis??=[];
  e.vol-=dt;if(e.vol<=0){e.vol=3.8;for(const off of [-1.1,1.1]){const a0=a+off;r.mis.push({x:e.x+Math.cos(a0)*e.r,y:e.y+Math.sin(a0)*e.r,a:a0,life:3.4,age:0,v:70,vmax:185,dmg:12,tr:[],trT:0});misPuff(e.x+Math.cos(a0)*e.r,e.y+Math.sin(a0)*e.r,a0,1)}monSfx('growl')}
  e.shot-=dt;if(e.shot<=0){e.shot=3.2;for(let i=-1;i<=1;i++)ball(e,a+i*.3,135,'metb')}}
{const base=metTick;metTick=function(dt){const m0=R&&R.met;base(dt);metBossTick(dt,m0)}}
BUL_DMG.metb=7;
function metBossDie(e){const r=R;if(!r.practice)drop(e.x,e.y,5);r.metBossKills=(r.metBossKills||0)+1;effect(e.x,e.y,80,'#ffd27a');r.notice=L('운석 군주 격파 · 보물상자 추가!','Meteor lord destroyed · bonus vault!');r.until=r.t+3}
{const base=drawFoeArt;drawFoeArt=function(e,p){if(!e.metBoss)return base(e,p);const cv=A4('elite4')['u7_05']||A4('elite4')['u1_05'];if(cv)locoDraw(cv,e,e.r*3.6);
  const w=80,f=Math.max(0,e.hp/e.max);c.save();c.fillStyle='#0b1220';c.fillRect(e.x-w/2-1,e.y-e.r-26,w+2,8);c.fillStyle='#ff6b3a';c.fillRect(e.x-w/2,e.y-e.r-25,w*f,6);c.fillStyle='#ffd9c2';c.font='bold 11px system-ui';c.textAlign='center';c.fillText(L('운석 군주','METEOR LORD'),e.x,e.y-e.r-30);c.restore();return true}}
/* ===== END ROUND G BLOCK ===== */
