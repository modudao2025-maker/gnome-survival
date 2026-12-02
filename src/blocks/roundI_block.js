
/* ===== ROUND I BLOCK : 지휘관 약화+번개 2개 · 운석 지대 경쟁(몬스터 라이벌) · 숨겨진 구역 개편+영구 결정 · 비명 돌진 몬스터 · 강적 도발 · 회전 칼날 방패 · 12:00 레이스 게이트 ===== */
/* --- 1) 지휘관(5:00)·중간보스: 체력 감소 · 등장할 때 번개 아이템 2개 --- */
{const base=cmdSpawn;cmdSpawn=function(...a){R.inCmd=true;let res;try{res=base(...a)}finally{R.inCmd=false}const r=R,e=cmdFoe(r);if(e){e.hp=e.max=Math.round(e.max*((r.cmdTotal||1)<=1?.42:.55));e.armor=.3;bossGift(e)}return res}}
soakCap=function(e){return e.b?e.max*.014*(e.weak>0?1.6:1):e.role==='warden'?e.max*.03:e.cmd?e.max*.06:0};
{const base=spawn3;spawn3=function(type=0,...a){const e=base(type,...a);if(e&&type===1&&e.m&&!R.inCmd&&!e.escort&&!e.cmd){e.hp=e.max=Math.round(e.max*.75);bossGift(e)}return e}}
function bossGift(e){const r=R;if(!r||drill)return;const p=r.p;for(const s of [-1,1])drop(p.x+s*70,p.y-40,9);r.notice=L('⚡ 강적 출현 · 번개 2개 투하!','⚡ Strong foe · 2 lightning drops!');r.until=r.t+3;tauntStart(e,true)}

/* --- 2) 강적 도발: 중간보스·지휘관이 멈춰 서서 웃음·도발 말풍선 (가끔 반복) --- */
const TAUNTS=[['하하하!','HAHAHA!'],['덤벼라!','Come on!'],['겁나냐?','Scared?'],['그게 다냐?','Is that all?'],['크하하하!','MWAHAHA!'],['따라와 봐!','Catch me!']];
function tauntStart(e,stop){const r=R;e.taunt={t:stop?1.6:1.2,txt:TAUNTS[Math.floor(Math.random()*TAUNTS.length)],stop:!!stop,s0:e.s};if(stop&&!e.cmd)e.s=0;e.tauntNext=r.t+9+Math.random()*7;monVoice('laugh')}
function tauntTick(dt){const r=R;for(const e of r.foes){if(!e.m&&!e.cmd)continue;if(e.taunt){e.taunt.t-=dt;if(e.taunt.t<=0){if(e.taunt.stop&&!e.cmd)e.s=e.taunt.s0;e.taunt=null}}else if(e.tauntNext&&r.t>=e.tauntNext&&distance(e,r.p)<520)tauntStart(e,false)}}
function bubble(x,y,txt,col){c.save();c.font='900 15px system-ui';const w=c.measureText(txt).width+16;c.fillStyle='#fff8e6';c.strokeStyle=col;c.lineWidth=2.5;c.beginPath();if(c.roundRect)c.roundRect(x-w/2,y-26,w,24,10);else c.rect(x-w/2,y-26,w,24);c.fill();c.stroke();c.beginPath();c.moveTo(x-6,y-2);c.lineTo(x,y+8);c.lineTo(x+6,y-2);c.fill();c.fillStyle=col;c.textAlign='center';c.fillText(txt,x,y-9);c.restore()}

/* --- 3) 비명 돌진 몬스터: 2분부터 중형·대형 일부가 멈춰서 비명 → 일직선 돌진 (붉은 경고선) --- */
const SCREAMS=[['끼에에엑!','SKREEE!'],['크아아아!','RAAAH!'],['캬아악!','KYAAAK!']];
{const base=spawn3;spawn3=function(type=0,...a){const e=base(type,...a);const r=R;if(e&&type===0&&(e.bc==='m'||e.bc==='l')&&r&&r.t>120&&Math.random()<.14)e.chg={st:'walk',cd:1.5+Math.random()*3};return e}}
function chargeTick(dt){const r=R,p=r.p;for(const e of r.foes){const c2=e.chg;if(!c2||e.hp<=0)continue;c2.cd-=dt;const d=distance(e,p);
  if(c2.st==='walk'){if(c2.cd<=0&&d<330&&d>90){c2.st='wind';c2.t=.75;c2.s0=e.s;e.s=0;c2.a=Math.atan2(p.y-e.y,p.x-e.x);c2.txt=SCREAMS[Math.floor(Math.random()*SCREAMS.length)];monVoice('scream')}}
  else if(c2.st==='wind'){c2.t-=dt;c2.a=Math.atan2(p.y-e.y,p.x-e.x);if(c2.t<=0){c2.st='dash';c2.t=.6}}
  else if(c2.st==='dash'){c2.t-=dt;e.x+=Math.cos(c2.a)*430*dt;e.y+=Math.sin(c2.a)*430*dt;if(c2.t<=0){c2.st='rest';c2.t=.7}}
  else if(c2.st==='rest'){c2.t-=dt;if(c2.t<=0){c2.st='walk';e.s=c2.s0;c2.cd=3+Math.random()*3}}}}
function chargeDraw(){const r=R;for(const e of r.foes){const c2=e.chg;if(c2&&(c2.st==='wind'||c2.st==='dash')){if(c2.st==='wind'){c.save();c.globalAlpha=.35+.35*Math.sin(r.t*30);c.strokeStyle='#ff3b30';c.lineWidth=e.r*1.6;c.lineCap='round';c.beginPath();c.moveTo(e.x,e.y);c.lineTo(e.x+Math.cos(c2.a)*260,e.y+Math.sin(c2.a)*260);c.stroke();c.restore()}bubble(e.x,e.y-e.r*1.5,nm(c2.txt),'#d0102a')}
  if(e.taunt)bubble(e.x,e.y-e.r*1.8-8,nm(e.taunt.txt),'#7a2ad0')}}

/* --- 4) 몬스터 목소리 합성: 비명(높게 치솟는 찢어지는 소리) · 웃음(하-하-하 끊어지는 저음) --- */
function monVoice(kind){try{if(typeof ac==='undefined'||!ac||P.mute||document.hidden)return;const t=ac.currentTime;monLast['v'+kind]??=-9;if(t-monLast['v'+kind]<(kind==='laugh'?1.5:.9))return;monLast['v'+kind]=t;
  const out=ac.createGain();out.connect(ac.destination);const bp=ac.createBiquadFilter();bp.type='bandpass';bp.connect(out);
  if(kind==='scream'){bp.frequency.setValueAtTime(900,t);bp.frequency.exponentialRampToValueAtTime(2600,t+.5);bp.Q.value=2;out.gain.setValueAtTime(.0001,t);out.gain.exponentialRampToValueAtTime(.22,t+.05);out.gain.exponentialRampToValueAtTime(.0001,t+.7);
    for(const [ty,f0,f1] of [['sawtooth',420,1300],['square',640,1900]]){const o=ac.createOscillator(),l=ac.createOscillator(),lg=ac.createGain();o.type=ty;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+.45);o.frequency.exponentialRampToValueAtTime(f1*.7,t+.7);l.frequency.value=38;lg.gain.value=60;l.connect(lg);lg.connect(o.frequency);o.connect(bp);o.start(t);l.start(t);o.stop(t+.72);l.stop(t+.72)}
    const n=Math.floor(ac.sampleRate*.6),b=ac.createBuffer(1,n,ac.sampleRate),ch=b.getChannelData(0);for(let i=0;i<n;i++)ch[i]=(Math.random()*2-1)*.5;const s=ac.createBufferSource();s.buffer=b;s.connect(bp);s.start(t)}
  else{bp.frequency.value=700;bp.Q.value=1.4;out.gain.value=.0001;for(let k=0;k<4;k++){const t0=t+k*.17;out.gain.setValueAtTime(.0001,t0);out.gain.exponentialRampToValueAtTime(.2,t0+.03);out.gain.exponentialRampToValueAtTime(.0001,t0+.14)}
    const o=ac.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(170,t);o.frequency.linearRampToValueAtTime(120,t+.7);o.connect(bp);o.start(t);o.stop(t+.72)}}catch{}}

/* --- 5) 회전 칼날 방패 (보급품 11): 15초 동안 칼날 3개가 기체 주위를 빠르게 회전 · 닿는 적 공격 · 일반 탄·유도미사일은 막음
       막지 못함: 몸통 충돌, 마법탄(마도체·특이점 탄), 관통 광선·레이저 — 무적 보호막과 다름 --- */
lootInfo[11]=['⟳','#9fe8ff','회전 칼날 방패','Orbit blade shield'];
try{FIELD[11]=['15초 동안 칼날이 회전하며 일반 탄·미사일을 막고 닿는 적을 벱니다. 몸통 충돌·마법·관통 광선은 못 막음','For 15 s spinning blades block normal shots and missiles and cut foes. Does not stop contact, magic or piercing beams']}catch{}
const ORBIT_R=50,ORBIT_MAGIC=new Set(['mage','hole']);
let orbitIcon=null;function orbitArt(){if(orbitIcon)return orbitIcon;const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d');g.translate(32,32);g.strokeStyle='#9fe8ff';g.lineWidth=3;g.beginPath();g.arc(0,0,20,0,T);g.stroke();
  for(let k=0;k<3;k++){g.save();g.rotate(k*T/3);g.translate(20,0);g.fillStyle='#e8fbff';g.beginPath();g.moveTo(10,0);g.lineTo(-6,-6);g.lineTo(-2,0);g.lineTo(-6,6);g.closePath();g.fill();g.restore()}g.fillStyle='#3fb6ff';g.beginPath();g.arc(0,0,8,0,T);g.fill();orbitIcon=cv;return cv}
{const base=lootArt;lootArt=function(k){return k===11?orbitArt():base(k)}}
{const base=collect;collect=function(k){if(k===11&&R){const r=R;r.orbit=Math.max(r.orbit||0,r.t)+15;r.notice=L('⟳ 회전 칼날 방패 15초','⟳ Orbit blades 15 s');r.until=r.t+2.5;sfx('pick');return}return base(k)}}
function orbitTick(dt){const r=R,p=r.p;if(!(r.orbit>r.t))return;const ang=r.t*7.5;
  for(const e of r.foes){if(e.frt||e.carrier)continue;for(let k=0;k<3;k++){const a=ang+k*T/3,bx=p.x+Math.cos(a)*ORBIT_R,by=p.y+Math.sin(a)*ORBIT_R;if(Math.hypot(e.x-bx,e.y-by)<e.r+12&&(e.bladeT||0)<r.t){e.bladeT=r.t+.28;hit(e,5+10*prog(r.t));effect(bx,by,10,'#9fe8ff');break}}}
  const keep=b=>{if(ORBIT_MAGIC.has(b.kind)||b.pierce)return true;const d=Math.hypot(b.x-p.x,b.y-p.y);if(Math.abs(d-ORBIT_R)<14){effect(b.x,b.y,12,'#bfefff');r.orbitBlocks=(r.orbitBlocks||0)+1;return false}return true};
  r.haz=r.haz.filter(keep);if(r.mis)for(const m of r.mis){const d=Math.hypot(m.x-p.x,m.y-p.y);if(m.life>0&&Math.abs(d-ORBIT_R)<16){m.life=0;misBoom(m.x,m.y,m.a,.6);r.orbitBlocks=(r.orbitBlocks||0)+1}}}
function orbitDraw(){const r=R;if(!r||!(r.orbit>r.t))return;const p=r.p,ang=r.t*7.5,left=r.orbit-r.t;c.save();c.globalAlpha=left<3?.5+.5*Math.sin(r.t*20):1;c.strokeStyle='#9fe8ff55';c.lineWidth=2;c.beginPath();c.arc(p.x,p.y,ORBIT_R,0,T);c.stroke();
  for(let k=0;k<3;k++){const a=ang+k*T/3;c.save();c.translate(p.x+Math.cos(a)*ORBIT_R,p.y+Math.sin(a)*ORBIT_R);c.rotate(a+Math.PI/2);c.fillStyle='#e8fbff';c.strokeStyle='#3fb6ff';c.lineWidth=2;c.beginPath();c.moveTo(0,-13);c.lineTo(7,4);c.lineTo(0,1);c.lineTo(-7,4);c.closePath();c.fill();c.stroke();c.restore()}c.restore()}
FRT_DROPS.push([11,10]);
CHEST_SUPPLY.push(['orbit','⟳','회전 칼날 방패 15초','Orbit blades 15 s']);
{const base=supplyTake;supplyTake=function(k){if(k==='orbit'){collect(11);return L('회전 칼날 방패','Orbit blades')}return base(k)}}
{const base=comboAdd;comboAdd=function(r,e){base(r,e);if(e.bc==='l'&&Math.random()<.05)drop(e.x,e.y,11)}}

/* --- 6) 운석 지대 = 회피 경쟁: 몬스터 라이벌 4마리도 같은 운석 벽을 피함 · 가장 적게 부딪힌 쪽이 우승 (내가 1위면 보물상자 추가) --- */
const MET_RIVALS=[['집게 질주자','Claw sprinter','u9_06',.72],['해파리 유령','Jelly wraith','u9_08',.6],['뼈갑 돌격자','Bone rammer','u9_17',.8],['촉수 방랑자','Tentacle rover','u9_45',.66]];
{const base=metStart;metStart=function(practice,...a){const res=base(practice,...a);const r=R,m=r&&r.met;if(m){const pu=mdot(r.p,m.perp),pd=mdot(r.p,m.dir);
  const hf=metHalf(m,metView());m.rivals=MET_RIVALS.map((x,i)=>({name:L(x[0],x[1]),art:x[2],skill:x[3],u:pu+[-.8,.8,-.4,.4][i]*hf,a:pd+[-40,90,140,-110][i],sp:150+x[3]*70,hits:0,flash:0,tgt:null,react:0}));m.cmp=true}return res}}
function metRivalTick(dt){const r=R,m=r&&r.met;if(!m||!m.rivals)return;const p=r.p,pd=mdot(p,m.dir),hf=metHalf(m,metView());
  for(const q of m.rivals){if(q.flash>0)q.flash-=dt;q.react-=dt;
    /* 진행축 위치는 각자 천천히 표류(플레이어와 붙어 다니지 않음) · 화면 폭 안에서만 */q.a0off??=q.a-pd;q.a+=cl(pd+q.a0off-q.a,-30*dt,30*dt);
    if(q.react<=0){q.react=.3+(1-q.skill)*.8;/* 자기 앞에 오는 가장 가까운 벽을 찾고, 그 벽의 빈 항로 2곳 중 자기에게 가까운 쪽으로 (실력만큼 정확) */
      const walls=(m.wl||[]).map(w=>({w,at:w.s0+MET_V*(m.t-w.born)})).filter(o=>o.at<q.a+10).sort((a,b)=>b.at-a.at);const nw=walls[0];
      let tg=q.u;if(nw){const gs=nw.w.gaps.slice().sort((a,b)=>Math.abs(a-q.u)-Math.abs(b-q.u));tg=gs[0]}tg+=(Math.random()-.5)*(1.1-q.skill)*MET_GAP*1.8;
      for(const b of m.big)if(Math.abs(tg-b.u)<MET_BIGR+30&&Math.random()<q.skill)tg=b.u+(tg<b.u?-1:1)*(MET_BIGR+46);q.tgt=tg}
    q.u+=cl((q.tgt??q.u)-q.u,-q.sp*dt,q.sp*dt);const pu=mdot(p,m.perp);q.u=cl(q.u,pu-hf-80,pu+hf+80);
    const x=m.dir.x*q.a+m.perp.x*q.u,y=m.dir.y*q.a+m.perp.y*q.u;q.x=x;q.y=y;
    for(const k of m.rocks){if((k.hitR??=new Set()).has(q))continue;if(Math.hypot(k.x-x,k.y-y)<k.r*.82+12){k.hitR.add(q);q.hits++;q.flash=.4}}}}
function metRivalDraw(){const r=R,m=r&&r.met;if(!m||!m.rivals)return;for(const q of m.rivals){if(q.x==null)continue;const cv=A4('foe4')[q.art];c.save();if(q.flash>0)c.globalAlpha=.4+.6*Math.abs(Math.sin(r.t*30));if(cv)fitDraw(cv,q.x,q.y,40);c.restore();c.save();c.fillStyle='#ffd0e8';c.font='bold 11px system-ui';c.textAlign='center';c.fillText(q.name,q.x,q.y-26);c.restore()}}
function metBoard(){const r=R,m=r&&r.met;if(!m||!m.rivals||mode!=='play'&&mode!=='pause')return;const mob=document.body.classList.contains('mobile');const rows=[{name:L('나','YOU'),hits:m.hits,me:true},...m.rivals].sort((a,b)=>a.hits-b.hits||(b.me?1:0)-(a.me?1:0));
  const x=W-(mob?150:180),y=mob?130:120;c.save();c.fillStyle='#06101fcc';c.fillRect(x-8,y-16,mob?146:172,18+rows.length*16);c.font=`bold ${mob?11:12}px system-ui`;c.fillStyle='#ffe9b0';c.textAlign='left';c.fillText(L('회피 경쟁 · 충돌 적을수록 상위','Dodge contest · fewest hits wins'),x,y-3);
  rows.forEach((q,i)=>{c.fillStyle=q.me?'#7ff5ff':'#ffd0e8';c.fillText(`${i+1}. ${q.name} · ${L('충돌','hits')} ${q.hits}`,x,y+14+i*16)});c.restore()}
{const base=metTick;metTick=function(dt){const m=R&&R.met;metRivalTick(dt);base(dt);if(m&&!R.met&&m.rivals)metContestEnd(m)}}
function metContestEnd(m){const r=R,rows=[{me:true,hits:m.hits},...m.rivals].sort((a,b)=>a.hits-b.hits||(b.me?1:0)-(a.me?1:0)),rank=rows.findIndex(x=>x.me)+1;m.rank=rank;r.metRank=rank;
  if(m.practice)return;const p=r.p;if(rank===1){drop(p.x+60,p.y,5);gain(30);r.notice=L(`🏆 회피 경쟁 1위! 충돌 ${m.hits}회 · 보물상자 추가 + 30 ₿`,`🏆 Dodge contest winner! ${m.hits} hits · bonus vault + 30 ₿`)}else{gain(10);r.notice=L(`회피 경쟁 ${rank}위 · 충돌 ${m.hits}회 · +10 ₿`,`Dodge contest #${rank} · ${m.hits} hits · +10 ₿`)}r.until=r.t+4}
{const base=metPracticeEnd;metPracticeEnd=function(m){const res=base(m);try{const pop=$('pop'),p=pop&&pop.querySelector('p');if(p&&m.rivals){const rows=[{me:true,hits:m.hits,name:L('나','You')},...m.rivals].sort((a,b)=>a.hits-b.hits||(b.me?1:0)-(a.me?1:0)),rank=rows.findIndex(x=>x.me)+1;
  p.insertAdjacentHTML('afterend',`<p><b>${rank===1?L('🏆 회피 경쟁 1위!','🏆 Dodge contest winner!'):L(`회피 경쟁 ${rank}위`,`Dodge contest #${rank}`)}</b><br><small>${rows.map((q,i)=>`${i+1}. ${q.name} ${q.hits}`).join(' · ')}</small></p>`)}}catch{}return res}}

/* --- 7) 숨겨진 구역 개편: 출구는 35초 뒤 멀리(700) 열림 · 그동안 버티기 · 구역 몬스터 전부 소탕 시 '성계 결정'(영구 강화) 획득 --- */
const HID_EXIT_T=35,HID_WAVE=26;
{const base=hidEnter;hidEnter=function(...a){const res=base(...a);const r=R,h=r.hid;if(!h)return res;const p=r.p;h.until=r.t+80;h.open=r.t+HID_EXIT_T;const a0=rand(T);h.exitReal={x:p.x+Math.cos(a0)*700,y:p.y+Math.sin(a0)*700};h.exit={x:p.x+HID_OFF,y:p.y+HID_OFF};
  /* 상자 2개도 멀리 떨어뜨림 */r.loot=r.loot.filter(v=>!(v.k===5&&Math.abs(v.x-p.x)<400&&Math.abs(v.y-p.y)<400));for(const s of [-1,1])drop(p.x+s*420,p.y+260*s,5);
  h.wave=[];for(let k=0;k<HID_WAVE;k++){const e=spawn3();if(!e)continue;const aa=rand(T),dd=300+rand(260);e.x=p.x+Math.cos(aa)*dd;e.y=p.y+Math.sin(aa)*dd;e.hidW=true;e.hp*=1.4;e.max=e.hp;h.wave.push(e)}h.waveN=h.wave.length;
  warn(`숨겨진 구역 · 출구는 ${HID_EXIT_T}초 뒤 열림 · 몬스터 ${h.waveN}마리 전부 소탕 시 영구 강화 결정`,`Hidden sector · exit opens in ${HID_EXIT_T}s · clear all ${h.waveN} foes for a permanent crystal`);return res}}
function hidTick2(dt){const r=R,h=r&&r.hid;if(!h||h.open==null)return;r.spawn=Math.max(r.spawn,1);const left=r.foes.filter(e=>e.hidW&&e.hp>0).length;h.left=left;
  if(!h.cleared&&left===0){h.cleared=true;const p=r.p;drop(p.x+50,p.y-50,12);r.notice=L('🌟 숨겨진 구역 소탕! 성계 결정 획득 (영구 강화)','🌟 Hidden sector cleared! Star crystal (permanent boost)');r.until=r.t+4;play('Rare_Reward',.5,.3)}
  if(r.t>=h.open&&h.exitReal){h.exit=h.exitReal;h.exitReal=null;warn('출구 포탈 열림 · 화면 가장자리 표시를 따라가세요','Exit portal open · follow the edge marker')}}
function hidHud(){const r=R,h=r&&r.hid;if(!h||h.open==null||mode!=='play'&&mode!=='pause')return;const mob=document.body.classList.contains('mobile');c.save();c.textAlign='center';c.font=`bold ${mob?12:14}px system-ui`;c.fillStyle='#e6ccff';
  const t=r.t<h.open?L(`출구까지 ${Math.ceil(h.open-r.t)}초 버티기`,`Exit opens in ${Math.ceil(h.open-r.t)}s`):L('출구 열림!','Exit open!');c.fillText(`${t} · ${h.cleared?L('소탕 완료 ✔','Cleared ✔'):L(`남은 몬스터 ${h.left??h.waveN}/${h.waveN}`,`Foes left ${h.left??h.waveN}/${h.waveN}`)}`,W/2,mob?128:112);
  if(r.t>=h.open){const p=r.p,dx=h.exit.x-p.x,dy=h.exit.y-p.y,d=Math.hypot(dx,dy);if(d>200)edgeMark(dx/d,dy/d,'#5ff3d6',L('출구','Exit'))}c.restore()}
/* 성계 결정(보급품 12): 영구 강화 1종 무작위 — 최대 체력 +5(최대 +40) · 이동 속도 +2%(최대 +12%) · 공격력 +2%(최대 +16%). 이 기기 저장(P.meta)에 기록 */
lootInfo[12]=['✦','#d8a8ff','성계 결정','Star crystal'];try{FIELD[12]=['숨겨진 구역 소탕 보상 · 체력·속도·공격력 중 하나가 영구히 오름','Hidden-sector reward · permanently raises HP, speed or attack']}catch{}
let crystalIcon=null;function crystalArt(){if(crystalIcon)return crystalIcon;const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d');g.translate(32,32);const gr=g.createLinearGradient(0,-26,0,26);gr.addColorStop(0,'#fff');gr.addColorStop(.5,'#d8a8ff');gr.addColorStop(1,'#7a2ad0');g.fillStyle=gr;g.beginPath();g.moveTo(0,-28);g.lineTo(16,-6);g.lineTo(0,28);g.lineTo(-16,-6);g.closePath();g.fill();g.strokeStyle='#fff';g.lineWidth=2;g.stroke();crystalIcon=cv;return cv}
{const base=lootArt;lootArt=function(k){return k===12?crystalArt():base(k)}}
function permGet(){const m=metaGet();m.perm??={hp:0,spd:0,atk:0};return m.perm}
{const base=collect;collect=function(k){if(k===12&&R){const pm=permGet(),opts=[];if(pm.hp<40)opts.push('hp');if(pm.spd<6)opts.push('spd');if(pm.atk<8)opts.push('atk');const r=R;
  if(!opts.length){gain(60);r.notice=L('성계 결정 · 영구 강화 최대 → +60 ₿','Star crystal · boosts maxed → +60 ₿')}else{const o=opts[Math.floor(Math.random()*opts.length)];pm[o]++;if(o==='hp'){pm.hp+=4;r.p.max+=5;r.p.hp+=5}
    r.notice=o==='hp'?L(`✦ 영구 강화: 최대 체력 +5 (누적 +${pm.hp})`,`✦ Permanent: max HP +5 (total +${pm.hp})`):o==='spd'?L(`✦ 영구 강화: 이동 속도 +2% (누적 +${pm.spd*2}%)`,`✦ Permanent: speed +2% (total +${pm.spd*2}%)`):L(`✦ 영구 강화: 공격력 +2% (누적 +${pm.atk*2}%)`,`✦ Permanent: attack +2% (total +${pm.atk*2}%)`)}
  r.until=r.t+4;save();play('Rare_Reward',.5,.3);return}return base(k)}}
{const base=launch;launch=function(training,...a){const res=base(training,...a);const r=R;if(r&&r.t<1){const pm=permGet();if(pm.hp){r.p.max+=pm.hp;r.p.hp+=pm.hp}r.permAtk=pm.atk*.02;r.permSpd=pm.spd*.02}return res}}
{const base=hit;hit=function(e,n,raw=false,...a){const r=R;if(r&&!raw&&r.permAtk)n*=1+r.permAtk;return base(e,n,raw,...a)}}

/* --- 8) 12:00 레이스 게이트: 본편 중 장애물 레이스 한 판 (전투 시간 정지) → 순위 보상 --- */
const RACE_AT=720;
function raceGateTick(dt){const r=R;if(!r||drill||r.ended||r.dur!==CAMPAIGN)return;r.ev.race??=0;if(r.ev.race)return;
  if(r.t<(r.raceDue??RACE_AT))return;const busy=r.met||r.hid||r.cmdId||r.boss&&!r.bossDown||r.bossWarned&&!r.bossDown;
  if(busy){if(r.raceDue==null)warn('레이스 게이트 접근 · 전투가 끝나면 열림','Race gate ahead · opens after this fight');r.raceDue=r.t+3;if(r.t>RACE_AT+240)r.ev.race=1;return}
  if(!r.raceGate){r.raceGate={t:4};warn('🏁 레이스 게이트! 4초 뒤 몬스터 레이스 시작 (전투 시간 정지)','🏁 Race gate! Monster race in 4 s (battle clock paused)');return}
  r.raceGate.t-=dt;if(r.raceGate.t<=0){r.raceGate=null;r.ev.race=1;stamp();mode='race';keys.clear();mmOpen('race',{campaign:true,onEnd:raceReward})}}
function raceReward(rank){const r=R;if(!r)return;const p=r.p;let t;if(rank===1){drop(p.x-60,p.y,5);drop(p.x+60,p.y,5);drop(p.x,p.y-60,9);gain(40);t=L('🏆 레이스 1위! 보물상자 2개 + 번개 + 40 ₿','🏆 Race winner! 2 vaults + lightning + 40 ₿')}
  else if(rank<=3){drop(p.x,p.y-60,5);gain(20);t=L(`레이스 ${rank}위 · 보물상자 + 20 ₿`,`Race #${rank} · vault + 20 ₿`)}else{gain(10);t=L(`레이스 ${rank}위 · +10 ₿`,`Race #${rank} · +10 ₿`)}
  r.notice=t;r.until=r.t+4;p.inv=Math.max(p.inv,2);mode='play';keys.clear();stamp();ui()}
function raceGateHud(){const r=R;if(!r||!r.raceGate||mode!=='play')return;const mob=document.body.classList.contains('mobile');c.save();c.textAlign='center';c.font=`900 ${mob?22:30}px system-ui`;c.fillStyle='#ffe28a';c.strokeStyle='#000a';c.lineWidth=5;const t=L(`🏁 레이스 ${Math.ceil(r.raceGate.t)}`,`🏁 RACE ${Math.ceil(r.raceGate.t)}`);c.strokeText(t,W/2,H*.32);c.fillText(t,W/2,H*.32);c.restore()}

/* --- 공통 틱·그리기 연결 --- */
{const base=battleTick;battleTick=function(dt){base(dt);const r=R;if(!r)return;tauntTick(dt);chargeTick(dt);orbitTick(dt);hidTick2(dt);raceGateTick(dt)}}
{const base=warningArt;warningArt=function(){base();chargeDraw();orbitDraw();metRivalDraw()}}
{const base=alertBanner;alertBanner=function(){base();metBoard();hidHud();raceGateHud()}}
/* 모드 'race'(본편 중 레이스)일 때는 본편 화면을 그리지 않음 */
/* ===== END ROUND I BLOCK ===== */
