/* ===== ROUND N : 새 무기 3종(+진화 3종) · 새 액세서리 6종 · 무기 5칸/액세서리 7칸 · 몬스터 기체 새 그림 · 미니게임 음악/효과음 ===== */
/* ── 1) 새 장비 (번호 37~48) ──
   37 유성 박격포  + 40 탄도 계산기 → 43 성운 폭격
   38 플라즈마 부메랑 + 41 자이로 코어 → 44 쌍성 부메랑
   39 추적 벌떼   + 42 표적 렌즈   → 45 군단 미사일
   46 흡혈 회로 · 47 행운 부적 · 48 반발 방패 (단독 액세서리) */
if(names.length!==37)console.warn('item table size',names.length);
const NEWI=[
 [['유성 박격포','Meteor mortar'],['적이 몰린 곳에 불타는 포탄을 떨어뜨려 범위 폭발','Lobs burning shells onto packed foes · area blast'],'#ff9a3c','M8 36l8-10M14 32l6-8M26 8a7 7 0 1 0 .1 0M30 14l6-6'],
 [['플라즈마 부메랑','Plasma boomerang'],['멀리 던졌다가 돌아오며 두 번 관통','Flies out and back, piercing both ways'],'#ff5fc8','M6 30L22 8l16 22-8-4-8-10-8 10z'],
 [['추적 벌떼','Homing swarm'],['작은 유도 미사일을 여러 발 발사','Fires small homing micro missiles'],'#9dff5a','M8 36l10-10M14 36l10-10M20 36l10-10M24 10l10-2-2 10z'],
 [['탄도 계산기','Ballistic calculator'],['보스·정예·지휘관에게 주는 피해 +8%/Lv','Damage to bosses/elites/commanders +8%/Lv'],'#ffc46b','M6 34Q22 2 38 34M10 34h28M22 18v4'],
 [['자이로 코어','Gyro core'],['이동 속도 +5%/Lv','Move speed +5%/Lv'],'#ff9bdd','M22 6a16 8 0 1 0 .1 0M6 22a8 16 0 1 0 .1 0M22 18a4 4 0 1 0 .1 0'],
 [['표적 렌즈','Target lens'],['치명타 확률 +4%/Lv','Crit chance +4%/Lv'],'#7dffa1','M22 8a14 14 0 1 0 .1 0M22 2v12M22 30v12M2 22h12M30 22h12'],
 [['성운 폭격','Nebula barrage'],['포탄 3발 · 더 큰 폭발','3 shells · bigger blasts'],'#ff7a3a','M6 36l8-10M14 36l8-10M22 36l8-10M30 8a6 6 0 1 0 .1 0'],
 [['쌍성 부메랑','Binary boomerang'],['부메랑 2개가 양쪽으로 · 크고 강하게','Two boomerangs, both ways · bigger and stronger'],'#ff4fb0','M6 22L22 6l16 16-16 16zM14 22h16'],
 [['군단 미사일','Legion missiles'],['유도 미사일 7발 일제 사격','7-missile homing volley'],'#c6ff3a','M6 36l8-8M12 36l8-8M18 36l8-8M24 36l8-8M30 36l8-8M24 8l12-2-2 12z'],
 [['흡혈 회로','Siphon circuit'],['적을 처치하면 확률로 HP 회복 (Lv당 확률 증가)','Kills may heal you (chance rises per Lv)'],'#ff5a6a','M22 38S6 26 6 16a8 8 0 0 1 16-2a8 8 0 0 1 16 2c0 10-16 22-16 22z'],
 [['행운 부적','Lucky charm'],['얻는 경험치 +6%/Lv','XP gained +6%/Lv'],'#ffe36a','M22 22a7 7 0 1 1 0-14a7 7 0 1 1 14 0a7 7 0 1 1-14 14a7 7 0 1 1-14-14zM22 22v18'],
 [['반발 방패','Repulsor shield'],['몇 초마다 주변 적을 밀쳐내며 피해','Periodically blasts nearby foes away'],'#8fd8ff','M22 4a18 18 0 1 0 .1 0M22 12a10 10 0 1 0 .1 0']];
for(const [n,d,col,pt] of NEWI){names.push(n);desc.push(d);colors.push(col);paths.push(pt)}
const NW=[37,38,39],NA=[40,41,42],NE=[43,44,45],NSOLO=[46,47,48];
for(let k=0;k<3;k++){WPN.push(NW[k]);EVO.push(NE[k]);ACC.push(NA[k]);formula.push([NW[k],NA[k],NE[k]])}
for(const i of NSOLO)ACC.push(i);
lvFix=function(r){if(r&&Array.isArray(r.lv))while(r.lv.length<49)r.lv.push(0)};
{const base=resume;resume=function(...a){lvFix(P.run);const o=base(...a);lvFix(R);return o}}
{const base=launch;launch=function(...a){base(...a);lvFix(R);if(R)R.nw={}}}
/* 공격력 표시(장비 카드·교체 창) */
const NW_BASE={37:[3,1.1],38:[2.4,.9],39:[1.8,.7]};
{const base=wKind;wKind=function(id){const j=NW.indexOf(id);if(j>=0)return {k:'n',j,ev:false};const e=NE.indexOf(id);if(e>=0)return {k:'n',j:e,ev:true};return base(id)}}
{const base=wDmg;wDmg=function(id,lv){const w=wKind(id);if(!w||w.k!=='n')return base(id,lv);if(!lv)return 0;const r=R,pr=r?r.lv[3]||0:0,bd=r&&r.bDmg?1+r.bDmg:1,v=w.ev?lv+9:lv,[a,b]=NW_BASE[NW[w.j]];return (a+b*v)*(1+.15*pr)*(w.ev?2.2:1)*bd}}
/* ── 무기 동작 ── */
function nwCdMul(){const r=R;return (1-.09*r.lv[5])*(1-.06*r.lv[15])*(r.fever>r.t?.67:1)}
function nwPick(range){const r=R,p=r.p;let best=null,bd=1e9;for(const e of r.foes){if(e.hp<=0||e.legend&&e.role==='hole')continue;const d=Math.hypot(e.x-p.x,e.y-p.y);if(d<range&&d<bd){bd=d;best=e}}return best}
function nwHit(e,n){const w=wid;wid=99;try{hit(e,n)}finally{wid=w}}
function nwFire(dt){const r=R,p=r.p,cd=r.nw??={};const S=r.nwS??=[];
  for(let k=0;k<3;k++){const wi=NW[k],ei=NE[k],ev=r.lv[ei]>0,lv=ev?r.lv[ei]:r.lv[wi];if(!lv)continue;cd[wi]=(cd[wi]??.5)-dt;if(cd[wi]>0||!r.foes.length)continue;const dmg=wDmg(ev?ei:wi,lv);
    if(k===0){/* 박격포: 적 밀집 지점 찾기 */const shells=ev?3:1+(lv>=6?1:0);for(let s=0;s<shells;s++){let best=null,bn=-1;for(let t=0;t<7;t++){const e=r.foes[Math.floor(Math.random()*r.foes.length)];if(!e||Math.hypot(e.x-p.x,e.y-p.y)>560)continue;let n=0;for(const o of r.foes)if(Math.abs(o.x-e.x)<70&&Math.abs(o.y-e.y)<70)n++;if(n>bn){bn=n;best=e}}
        if(best)S.push({k:'mortar',x:p.x,y:p.y,tx:best.x+(Math.random()-.5)*20,ty:best.y+(Math.random()-.5)*20,t:0,dur:.6+s*.08,rad:(ev?105:62)+lv*4,dmg})}cd[wi]=1.7*nwCdMul();try{play('Corona_Burst',.07,.3)}catch{}}
    else if(k===1){/* 부메랑 */const tg=nwPick(520);const a0=tg?Math.atan2(tg.y-p.y,tg.x-p.x):Math.random()*T;for(const off of ev?[0,Math.PI]:[0])S.push({k:'boom',a:a0+off,t:0,dur:1.15,reach:240+lv*8+(ev?60:0),dmg,size:ev?30:20,hitA:new Set(),hitB:new Set()});cd[wi]=2.1*nwCdMul();try{play('Orbital_Scythe',.08,.3)}catch{}}
    else{/* 추적 미사일 */const n=ev?7:1+Math.floor(lv/3);for(let s=0;s<n;s++){const a=Math.random()*T;S.push({k:'hm',x:p.x,y:p.y,vx:Math.cos(a)*220,vy:Math.sin(a)*220,t:0,tg:null,dmg})}cd[wi]=1.35*nwCdMul();try{play('Photon_Drone',.07,.3)}catch{}}}
  for(const o of S){o.t+=dt;
    if(o.k==='mortar'){if(o.t>=o.dur){o.done=true;effect(o.tx,o.ty,o.rad,'#ff9a3c','ring');effect(o.tx,o.ty,o.rad*.55,'#ffe08a','ring');for(const e of r.foes)if(Math.hypot(e.x-o.tx,e.y-o.ty)<o.rad+e.r)nwHit(e,o.dmg);r.shake=Math.max(r.shake||0,.12)}}
    else if(o.k==='boom'){const u=o.t/o.dur,out=u<.5,f=out?Math.sin(u*Math.PI):Math.sin(u*Math.PI),d=o.reach*f;o.x=p.x+Math.cos(o.a)*d;o.y=p.y+Math.sin(o.a)*d;const set=out?o.hitA:o.hitB;
      for(const e of r.foes)if(!set.has(e)&&Math.abs(e.x-o.x)<o.size+e.r&&Math.hypot(e.x-o.x,e.y-o.y)<o.size+e.r){set.add(e);nwHit(e,o.dmg)}if(o.t>=o.dur)o.done=true}
    else{if(!o.tg||o.tg.hp<=0||!r.foes.includes(o.tg)){o.tg=null;let bd=1e9;for(const e of r.foes){const d=Math.hypot(e.x-o.x,e.y-o.y);if(d<bd&&d<650&&Math.random()<.6){bd=d;o.tg=e}}}
      if(o.tg){const a=Math.atan2(o.tg.y-o.y,o.tg.x-o.x),sp=420,tvx=Math.cos(a)*sp,tvy=Math.sin(a)*sp,k=Math.min(1,dt*5);o.vx+=(tvx-o.vx)*k;o.vy+=(tvy-o.vy)*k;if(Math.hypot(o.tg.x-o.x,o.tg.y-o.y)<o.tg.r+8){o.done=true;effect(o.x,o.y,24,'#c6ff5a','ring');for(const e of r.foes)if(Math.hypot(e.x-o.x,e.y-o.y)<26+e.r)nwHit(e,o.dmg)}}
      o.x+=o.vx*dt;o.y+=o.vy*dt;if(o.t>2.6)o.done=true}}
  r.nwS=S.filter(o=>!o.done)}
function nwDraw(){const r=R;if(!r||!r.nwS)return;const p=r.p,mis=A4('vfx5').mis_fly,spin=HF('vfx_h_spin')||A4('vfx4').h_spin;
  for(const o of r.nwS){c.save();
    if(o.k==='mortar'){const u=o.t/o.dur,x=o.x+(o.tx-o.x)*u,y=o.y+(o.ty-o.y)*u-Math.sin(u*Math.PI)*120;c.globalAlpha=.35;c.strokeStyle='#ff9a3c';c.setLineDash([6,6]);c.beginPath();c.arc(o.tx,o.ty,o.rad*.35*(1-u)+6,0,T);c.stroke();c.setLineDash([]);c.globalAlpha=1;
      const g=c.createRadialGradient(x,y,1,x,y,12);g.addColorStop(0,'#fff6c0');g.addColorStop(.5,'#ff9a3c');g.addColorStop(1,'#ff3a1a00');c.fillStyle=g;c.beginPath();c.arc(x,y,12,0,T);c.fill()}
    else if(o.k==='boom'){c.translate(o.x,o.y);c.rotate(r.t*18);if(spin){c.globalCompositeOperation='lighter';fitDraw(spin,0,0,o.size*2.4)}else{c.strokeStyle='#ff5fc8';c.lineWidth=5;c.beginPath();c.arc(0,0,o.size,0,4);c.stroke()}}
    else{c.translate(o.x,o.y);c.rotate(Math.atan2(o.vy,o.vx));if(mis)fitDraw(mis,0,0,26);else{c.fillStyle='#c6ff5a';c.fillRect(-7,-2,14,4)}}
    c.restore()}}
{const base=battleTick;battleTick=function(dt){base(dt);const r=R;if(!r||r.ended)return;try{nwFire(dt);nwAcc(dt)}catch(err){}}}
{const base=warningArt;warningArt=function(){base();try{nwDraw()}catch{}}}
/* ── 액세서리 효과 ── */
{const base=hit;hit=function(e,n,raw,...a){const r=R;if(!raw&&r&&r.lv[40]&&e&&(e.m||e.b||e.cmd||e.legend))n*=1+.08*r.lv[40];return base(e,n,raw,...a)}}
{const base=xpAdd;xpAdd=function(n){const r=R;if(r&&r.lv[47])n*=1+.06*r.lv[47];return base(n)}}
{const base=comboAdd;comboAdd=function(r,e){base(r,e);if(r&&r.lv[46]&&!drill&&Math.random()<.02*r.lv[46]){const p=r.p,h0=p.hp;if((r.sipW||0)<r.t){r.sipW=r.t+1;r.sipU=0}/* 초당 회복 상한: Lv당 최대 체력 0.4% */const h=Math.min(2+r.lv[46],p.max*.004*r.lv[46]-r.sipU);if(h>0){r.sipU+=h;p.hp=Math.min(p.max,p.hp+h)}if(p.hp>h0){try{healLog(L('흡혈 회로','Siphon circuit'),p.hp-h0)}catch{}}}}}
function nwAcc(dt){const r=R,p=r.p,lv=r.lv[48];if(!lv)return;r.repT=(r.repT??3)-dt;if(r.repT>0)return;r.repT=Math.max(3,7.5-.8*lv);const rad=110+lv*10;effect(p.x,p.y,rad,'#8fd8ff','ring');
  for(const e of r.foes){const d=Math.hypot(e.x-p.x,e.y-p.y);if(d<rad+e.r&&d>1){if(!e.b&&!e.legend){const k=(e.m||e.cmd?40:95)/d;e.x+=(e.x-p.x)*k;e.y+=(e.y-p.y)*k}nwHit(e,3+2.5*lv)}}}
/* ── 2) 몬스터 기체 새 그림(알록달록) · 이름 변경 ── */
ships[27]=['무지개 가시고래','Rainbow spine-whale'];ships[29]=['프리즘 나방 여왕','Prism moth queen'];palette[27]='#ffd24a';palette[29]='#9ff0ff';
try{CMD_NAMES[1]=['역병 둥지선 비에라','Plague nestship Viera']}catch{}
{const base=shipArt;shipArt=function(i){return (i>=25&&i<=29&&HF('mon'+(i-25)))||base(i)}}
{const base=icon2;icon2=function(i,ship){if(ship&&i>=25&&i<=29&&HFS('mon'+(i-25)))return hfImg(HFS('mon'+(i-25)),'#1a0b23');return base(i,ship)}}
try{const base=monArt;monArt=function(i){return (i>=25&&i<=29&&HF('mon'+(i-25)))||base(i)}}catch{}
/* ── 3) 미니게임 배경음악 · 효과음 ── */
const MINI_MUS={race:'./assets/music/mini_race.mp3',tetris:'./assets/music/mini_tetris.mp3'},MINI_AU={};
function miniMusic(on){try{for(const k in MINI_AU)MINI_AU[k].pause();if(!on||musicOff||P.mute||!MM.kind||!MINI_MUS[MM.kind])return;try{music.pause()}catch{}const a=MINI_AU[MM.kind]??=(()=>{const x=new Audio(MINI_MUS[MM.kind]);x.loop=true;x.volume=.45;return x})();a.currentTime=0;const pr=a.play();if(pr&&pr.catch)pr.catch(()=>{})}catch{}}
{const base=mmOpen;mmOpen=function(...a){const o=base(...a);miniMusic(true);return o}}
{const base=mmClose;mmClose=function(...a){miniMusic(false);const o=base(...a);try{musicSync()}catch{}return o}}
const mmS=(k,v=.5,g=.04)=>{try{play(k,v,g)}catch{}};
{const base=ttMove;ttMove=function(b,dx){const x0=b.p&&b.p.x;const r=base(b,dx);if(MM.st&&b===MM.st.me&&b.p&&b.p.x!==x0)mmS('Tt_Move',.25,.04);return r}}
{const base=ttTurn;ttTurn=function(b){const m0=b.p&&b.p.m;const r=base(b);if(MM.st&&b===MM.st.me&&b.p&&b.p.m!==m0)mmS('Tt_Rotate',.3,.04);return r}}
{const base=ttHold;ttHold=function(b){const h0=b.hold;const r=base(b);if(MM.st&&b===MM.st.me&&b.hold!==h0)mmS('Tt_Rotate',.3,.1);return r}}
{const base=ttHard;ttHard=function(st,b,...a){const r=base(st,b,...a);if(b===st.me)mmS('Tt_Drop',.45,.05);return r}}
{const base=ttSummon;ttSummon=function(st,b,...a){const g0=b.gauge;const r=base(st,b,...a);if(b===st.me&&g0>=8&&b.gauge<g0)mmS('Roar_Elite',.6,.5);return r}}
{const base=ttStep;ttStep=function(st,dt,...a){const me=st.me,l0=me.lines,g0=me.garbage||0,t0=st.t,ov=st.over;const r=base(st,dt,...a);const d=me.lines-l0;
  if(d>=4)mmS('Tt_Tetris',.6,.2);else if(d>0)mmS('Tt_Clear',.5,.1);if((me.garbage||0)>g0)mmS('Tt_Garbage',.5,.4);
  if(t0<0&&Math.ceil(-t0)!==Math.ceil(-st.t))mmS(st.t>=0?'Mm_Go':'Mm_Count',.5,.2);if(!ov&&st.over)mmS(st.result&&st.result.win?'Mm_Win':'Mm_Lose',.6,1);return r}}
{const base=raceStep;raceStep=function(st,dt,...a){const q=st.me,s0={item:q.item,boost:q.boost>0,spin:q.spin>0,web:q.web>0,lap:q.lap,drift:q.drift,fin:q.fin},t0=st.t,ov=st.over;const r=base(st,dt,...a);
  if(!s0.item&&q.item)mmS('Rc_Item',.5,.3);if(!s0.boost&&q.boost>0)mmS('Rc_Boost',.5,.4);if(!s0.spin&&q.spin>0)mmS('Rc_Hit',.55,.4);if(!s0.web&&q.web>0)mmS('Rc_Web',.5,.4);
  if(!s0.drift&&q.drift)mmS('Rc_Drift',.3,.8);if(q.lap>s0.lap&&s0.lap>=0&&q.lap>0)mmS('Rc_Lap',.5,.5);
  if(t0!=null&&t0<0&&st.t!=null&&Math.ceil(-t0)!==Math.ceil(-st.t))mmS(st.t>=0?'Mm_Go':'Mm_Count',.5,.2);if(!ov&&st.over)mmS(st.result&&st.result.rank===1?'Mm_Win':'Mm_Lose',.6,1);return r}}
{const base=rcUse;rcUse=function(st,q,...a){const it=q.item;const r=base(st,q,...a);if(q.me&&it==='missile')mmS('Comet_Harpoon',.4,.3);return r}}
MINI.tetris.step=ttStep;MINI.race.step=raceStep;
/* ── 4) 격납고: 잠긴/미구매 기체를 누르면 조용히 원래 기체로 남는 대신, 이유와 구매 방법을 창으로 바로 알려줌 ── */
function hullBuyDone(i){P.bought.push(i);P.ship=i;hullView=i;flashLaunch=true;save();close();home()}
function hullLockModal(i){const s=hullState(i),name=nm(ships[i]),cur=nm(ships[P.ship]),mon=isMonHull(i);
  const why=String(s.txt||'').replace(/<[^>]+>/g,'').replace(/^🔒\s*/,'');
  const d=modal(`🔒 ${name}`,mon||s.buy?L(`아직 구매하지 않은 기체입니다. 구매하면 바로 ${name}(으)로 출격합니다.`,`You don't own ${name} yet. Buy it to fly it right away.`):L(`아직 열리지 않은 기체입니다. 열리는 조건: ${why}`,`${name} is still locked. Unlock: ${why}`));
  const p=document.createElement('p');p.className='why';p.innerHTML=L(`지금 출격하면 <b>${cur}</b>(으)로 나갑니다.`,`If you sortie now you fly <b>${cur}</b>.`);d.append(p);
  const row=document.createElement('div');row.className='minirow';d.append(row);
  if(mon){const u=MON_G[i],have=gLocal(),b=button(row,L(`G로 구매 · ${fmtG(u)}`,`Buy with G · ${fmtG(u)}`),()=>{if(gLocal()<u||P.bought.includes(i)||!payG(u))return;hullBuyDone(i)},'go');b.disabled=have<u;
    if(have<u)d.insertAdjacentHTML('beforeend',`<p class="why">${L(`G가 부족합니다 (보유 ${fmtG(have)}) · G 코인은 전투 중 드롭으로 모읍니다 (게임 내 재화, 현금 가치 없음)`,`Not enough G (you have ${fmtG(have)}) · collect G coins in battle (in-game only, no cash value)`)}</p>`)}
  else if(s.buy){const b=button(row,L(`구매 · ${s.buy} ₿`,`Buy · ${s.buy} ₿`),()=>{if(P.cash<s.buy)return;P.cash-=s.buy;hullBuyDone(i)},'go');b.disabled=P.cash<s.buy;
    try{const u=gPrice(s.buy),bal=gLocal(),g=button(row,L(`G로 구매 · ${fmtG(u)}`,`Buy with G · ${fmtG(u)}`),()=>{if(gLocal()<u||!payG(u))return;hullBuyDone(i)});g.disabled=bal<u}catch{}
    if(P.cash<s.buy)d.insertAdjacentHTML('beforeend',`<p class="why">${L(`골드가 부족합니다 (보유 ${P.cash} ₿ / 필요 ${s.buy} ₿)`,`Not enough gold (${P.cash} ₿ / ${s.buy} ₿)`)}</p>`)}
  else if(i===VAULT&&typeof vaultPreview==='function')button(row,L('자세히 보기 · 구매 방법','Details · how to buy'),()=>{close();vaultPreview()},'go');
  button(row,L(`닫기 · ${cur} 유지`,`Close · keep ${cur}`),()=>{close();hullView=P.ship;home()})}
{const base=deck;deck=function(...a){const res=base(...a);try{const box=$('ships');[...box.children].forEach((b,i)=>{const s=hullState(i);if(s.ok)return;const old=b.onclick;b.onclick=()=>{hullView=i;home();hullLockModal(i)}})}catch(err){console.error(err)}return res}}
/* 출격 버튼 아래: 보고 있는 기체가 잠겨 있으면 실제로 어떤 기체로 나가는지 분명히 */
{const base=home;home=function(...a){const res=base(...a);try{if(mode!=='home')return res;const i=hullView;if(i>=0&&i!==P.ship&&!hullState(i).ok){const bar=$('golaunch');if(bar)bar.insertAdjacentHTML('beforeend',`<small class="why" style="display:block;color:#ffd27a">🔒 ${L(`${nm(ships[i])}은(는) 아직 쓸 수 없어 ${nm(ships[P.ship])}(으)로 출격합니다`,`${nm(ships[i])} is locked — you will fly ${nm(ships[P.ship])}`)}</small>`)}}catch{}return res}}
