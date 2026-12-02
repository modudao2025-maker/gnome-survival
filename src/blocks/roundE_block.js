
/* ===== ROUND E BLOCK : 2:00 중간보스 · 몬스터 체형별 크기 · 무인 수송선과 보급품 8종 · 화면 일격 · 전투기 격납고 기체 · 모드 진입점 ===== */
/* --- 1) 본편 첫 중간보스 2:00 (기존 3:00 → 앞당김, 이후 간격 120초는 그대로). 새 본편 출격에만 적용 · 훈련(90초)·이어하기한 옛 저장은 그대로 --- */
{const base=launch;launch=function(training,...a){const res=base(training,...a);const r=R;if(r&&!training&&!drill&&r.dur===CAMPAIGN&&r.t<1){r.nextMini=120;r.miniPlan=2}if(r&&r.t<1)firstWaveMix(r);return res}}
/* 이어하기: 예전 돌파 비행(갤러그) 상태가 저장돼 있으면 안전하게 정리 */
{const base=resume;resume=function(...a){const r=P.run;if(r&&r.gal){r.gal=null;r.foes=(r.foes||[]).filter(e=>!e.fm)}if(r&&r.ev&&r.ev.met==null)r.ev.met=r.ev.gal||0;return base(...a)}}

/* --- 2) 스테이지별 몬스터 무리: 성계마다 색·체형 공통점이 있는 한 무리만 등장 (시트 전체가 섞여 쏟아지지 않음)
       크기: 처음엔 작은 개체만 → 시간이 갈수록 중형·대형 비중이 커짐 · 판정 반경 = 그림 몸통 · 프레임마다 흔들리는 확대·축소 없음 --- */
const FAMILY=[
  {ko:'주황 갑각 무리',en:'Amber shell swarm',s:['63','53','23'],m:['02','71','64'],l:['07','31','35']},
  {ko:'청록 심해 무리',en:'Teal deep-sea swarm',s:['72','73','67'],m:['09','10','58','18'],l:['08','44','68']},
  {ko:'보라 가시 무리',en:'Violet thorn swarm',s:['54','50','51','56'],m:['24','36','61','13'],l:['05','37','76']},
  {ko:'모래 뼈갑 무리',en:'Sand bone swarm',s:['65','66','74'],m:['25','40','47','28'],l:['75','70','43','49w']},
  {ko:'녹색 포자 무리',en:'Green spore swarm',s:['55','62','52'],m:['34','21'],l:['32','33']},
  {ko:'강철 남빛 무리',en:'Steel-blue swarm',s:['26','27','00'],m:['16','17','41','03'],l:['39','30','42','29']}];
const BODY={s:{r:10,hp:.8,sp:1.1},m:{r:15,hp:1.6,sp:.85},l:{r:22,hp:2.6,sp:.7}};
const ROLE_BODY={runner:'s',bomb:'s',ember:'m',mage:'m',plate:'l'};
const BODY_DRAW=2.7; /* 그림 크기 = 반경×2.7 → 몸통이 판정 원과 거의 일치 */
function famOf(r){return FAMILY[((r&&r.stage)||0)%FAMILY.length]}
/* 경과 분(훈련 90초는 진행도로 환산) → 체형 비율 */
function tierMix(r){const m=drill?prog(r.t)*14:r.t/60;return m<1?[1,0,0]:m<3?[.8,.2,0]:m<6?[.55,.35,.1]:m<10?[.4,.4,.2]:[.3,.4,.3]}
function setBody(e,cls,scale=true){const b=BODY[cls];if(!b)return;const r=R,grow=1+.15*prog(r?r.t:0);e.bc=cls;e.r=Math.round(b.r*grow);if(scale&&(e.role==='swarm'||!e.role)){e.hp*=b.hp;e.max=e.hp;e.s*=b.sp}
  const fam=famOf(r);e.a4=Math.floor(Math.random()*fam[cls].length)}
function bodyRoll(e){const r=R,mix=tierMix(r);let cls=ROLE_BODY[e.role];if(cls){if(cls==='l'&&!mix[2])cls='m';if(cls==='m'&&!mix[1]&&!mix[2])cls='s';setBody(e,cls,false);return}
  const u=Math.random();setBody(e,u<mix[0]?'s':u<mix[0]+mix[1]?'m':'l')}
{const base=spawn3;spawn3=function(type=0,...a){const e=base(type,...a);if(e&&type===0&&!e.nk&&!e.cmd&&!e.legend&&!e.b&&!e.m)bodyRoll(e);return e}}
function firstWaveMix(r){/* 첫 웨이브: 이 성계 무리의 작은 개체만 */const w=famOf(r);r.notice=L(`${stages[r.stage||0][0]} · 출현: ${w.ko}`,`${stages[r.stage||0][1]} · Enemy: ${w.en}`);r.until=r.t+4}
function drawCreatureStill(cv,e,size){c.save();c.translate(e.x,e.y);fitDraw(cv,0,0,size);c.restore()}
drawCreature=function(cv,e,size){drawCreatureStill(cv,e,size)};
{const base=drawFoeArt;drawFoeArt=function(e,p){if(e.frt){frtDraw(e);return true}
  if(e.bc&&!e.nk&&!e.cmd&&!e.m&&!e.b&&!e.legend&&!e.carrier&&!e.escort){const list=famOf(R)[e.bc]||[],cv=A4('foe4')['u9_'+list[(e.a4??0)%list.length]];
    if(cv){drawCreatureStill(cv,e,e.r*BODY_DRAW);if(window.__hitDbg){c.save();c.strokeStyle='#0f0';c.lineWidth=1;c.beginPath();c.arc(e.x,e.y,e.r,0,T);c.stroke();c.restore()}return true}}
  return base(e,p)}}
/* --- 2b) 손맛: 연속 처치 콤보(25마다 보너스) · 대형·중간보스·수송선 격파 때 화면 흔들림 --- */
{const base=hit;hit=function(e,n,...a){const alive=e.hp>0;const res=base(e,n,...a);const r=R;if(r&&alive&&e.hp<=0&&!e.kc){e.kc=1;comboAdd(r,e)}return res}}
function comboAdd(r,e){r.combo=(r.comboT>r.t?(r.combo||0):0)+1;r.comboT=r.t+2.6;r.comboBest=Math.max(r.comboBest||0,r.combo);
  if(e.bc==='l'||e.m||e.frt||e.cmd)r.shake=Math.max(r.shake||0,e.m||e.cmd?.35:.18);
  if(r.combo%25===0){xpAdd(Math.min(30,4+r.combo/10));if(r.combo%50===0)gain(1);r.comboPop=1.2;sfx('pick')}}
{const base=viewBegin;viewBegin=function(...a){const res=base(...a);const r=R;if(r&&r.shake>0&&mode==='play'){const k=r.shake*14;c.translate((Math.random()-.5)*k,(Math.random()-.5)*k)}return res}}
{const base=battleTick;battleTick=function(dt){base(dt);const r=R;if(!r)return;if(r.shake>0)r.shake-=dt;if(r.comboPop>0)r.comboPop-=dt;if(r.combo&&r.t>r.comboT)r.combo=0}}
{const base=alertBanner;alertBanner=function(){base();const r=R;if(!r||!(r.combo>=5)||mode!=='play'&&mode!=='pause')return;const mob=document.body.classList.contains('mobile'),x=W-(mob?16:22),y=mob?72:64,left=Math.max(0,(r.comboT-r.t)/2.6);
  c.save();c.textAlign='right';const big=r.comboPop>0?1+.25*r.comboPop:1;c.font=`900 ${Math.round((mob?18:22)*big)}px system-ui`;c.fillStyle=r.combo>=50?'#ff9ad5':r.combo>=25?'#ffd27a':'#bfe8ff';c.strokeStyle='#0008';c.lineWidth=4;
  const t=L(`콤보 ×${r.combo}`,`COMBO ×${r.combo}`);c.strokeText(t,x,y);c.fillText(t,x,y);c.fillStyle='#0006';c.fillRect(x-90,y+6,90,4);c.fillStyle='#ffd27a';c.fillRect(x-90*left,y+6,90*left,4);
  if(r.comboPop>0){c.font=`bold ${mob?11:13}px system-ui`;c.fillStyle='#fff3c4';c.fillText(L('콤보 보너스 경험치!','Combo bonus XP!'),x,y+22)}c.restore()}}
/* --- 3) 무인 수송선: 불투명한 중립 화물선이 전투 공간을 가로지름 · 먼저 공격하지 않음 · 체력 높음 · 피격 번쩍임·체력 막대 · 놓치면 보상 없이 떠남 · 격파 시 보급품 8종 중 정확히 1개 --- */
const FRT_KEYS=['cargo','cargo2','cargo3','cargo4'],FRT_NOSE={cargo:2.75,cargo2:2.75,cargo3:2.3,cargo4:Math.PI};
/* 보급품 8종 (가중치): 번개·무적(드묾)·회수 블랙홀·화면 일격·수리·보물상자·G 코인(게임 내 G)·₿ 골드(게임 내 골드) — 실제 GNOT·비트코인 아님 */
const FRT_DROPS=[[9,16],[3,6],[10,14],[4,15],[2,17],[5,10],[7,8],[6,14]];
function frtPick(r){let pool=FRT_DROPS.filter(([k])=>!(k===3&&r.t<(r.shDropT||0)));const tot=pool.reduce((a,b)=>a+b[1],0);let u=Math.random()*tot;for(const [k,w] of pool){if((u-=w)<0)return k}return pool[pool.length-1][0]}
function frtView(){const z=typeof VZ!=='undefined'&&VZ>0?VZ:1;return {hw:W/2/z,hh:H/2/z}}
function frtSpawn(){const r=R,p=r.p,v=frtView(),a=rand(T),far=Math.max(v.hw,v.hh)+140,off=rand(200)-100;
  const e=spawn3();if(!e)return null;Object.assign(e,{frt:true,role:'frt',nk:undefined,bc:null,s:0,armor:0,r:30,key:FRT_KEYS[Math.floor(rand(FRT_KEYS.length))],dir:a,v:58,
    x:p.x-Math.cos(a)*far-Math.sin(a)*off,y:p.y-Math.sin(a)*far+Math.cos(a)*off});e.hp=e.max=Math.round(110+760*prog(r.t));r.frtSeen=(r.frtSeen||0)+1;
  r.notice=L('📦 무인 수송선 통과 중 · 격파하면 보급품 1개 (놓치면 그냥 떠남)','📦 Drone freighter passing · destroy it for one supply (miss it and it leaves)');r.until=r.t+3.5;return e}
function frtTick(dt){const r=R;if(!r||r.ended)return;const p=r.p,v=frtView();
  for(const e of r.foes){if(!e.frt)continue;e.x+=Math.cos(e.dir)*e.v*dt;e.y+=Math.sin(e.dir)*e.v*dt;e.age=(e.age||0)+dt;
    const ahead=(e.x-p.x)*Math.cos(e.dir)+(e.y-p.y)*Math.sin(e.dir);if(e.age>4&&ahead>Math.max(v.hw,v.hh)+260){e.gone=true;r.frtMiss=(r.frtMiss||0)+1;r.notice=L('수송선이 떠났습니다 · 보상 없음','The freighter left · no reward');r.until=r.t+2.5}}
  if(r.foes.some(e=>e.gone))r.foes=r.foes.filter(e=>!e.gone);
  if(drill)return;r.frtNext??=70;
  const busy=r.met||r.hid||r.boss&&!r.bossDown||r.bossWarned&&!r.bossDown||r.foes.some(e=>e.frt);
  if(r.t>=r.frtNext){if(!busy)frtSpawn();r.frtNext=r.t+(busy?12:85+rand(35))}}
/* 격파: 같은 프레임에 여러 무기로 동시에 쓰러져도 보상은 한 번 */
function frtDie(e){const r=R;if(e.paid)return;e.paid=true;const k=frtPick(r);r.rpBypass=true;try{drop(e.x,e.y,k)}finally{r.rpBypass=false}
  r.frtKills=(r.frtKills||0)+1;r.frtLog??=[];r.frtLog.push(k);effect(e.x,e.y,70,'#ffd27a');effect(e.x,e.y,40,'#ffffff');
  r.notice=L('수송선 격파 · 보급품: ','Freighter down · supply: ')+lootName(k);r.until=r.t+3}
function frtDraw(e){const r=R,cv=A4('scn4')[e.key];c.save();c.translate(e.x,e.y);
  c.save();c.rotate(e.dir-(FRT_NOSE[e.key]??0));if(cv){fitDraw(cv,0,0,104);if(e.flash>0){c.globalCompositeOperation='lighter';c.globalAlpha=Math.min(1,e.flash*6);fitDraw(cv,0,0,104)}}
  else{c.fillStyle='#8a95a8';c.fillRect(-40,-16,80,32)}c.restore();
  /* 엔진 불꽃 (진행 반대쪽) */
  c.save();c.rotate(e.dir);c.globalAlpha=.7+.3*Math.sin(r.t*30);c.fillStyle='#7fe8ff';c.beginPath();c.moveTo(-44,-6);c.lineTo(-62-rand(8),0);c.lineTo(-44,6);c.fill();c.restore();
  /* 체력 막대 + 중립 표시 */
  const w=70,f=Math.max(0,e.hp/e.max);c.fillStyle='#0b1220';c.fillRect(-w/2-1,-50,w+2,8);c.fillStyle=f>.4?'#ffd27a':'#ff8a5a';c.fillRect(-w/2,-49,w*f,6);
  c.fillStyle='#ffe9b0';c.font='bold 11px system-ui';c.textAlign='center';c.fillText(L('📦 무인 수송선','📦 FREIGHTER'),0,-55);c.restore()}

/* --- 4) 화면 일격(보급품 ④): 번개(사슬)와 다른 연출 — 화면 위에서 내려오는 포격 표식 → 모든 적 위치에 수직 낙뢰 기둥.
       기체·드롭·배경에는 피해 없음 · 보스·중간보스·특이점에는 최대 체력의 12%(최대 22)까지만, 강제 처치 없음 (기존 규칙 유지) --- */
lootInfo[4]=['✹','#ffad55','화면 일격','Screen strike'];
{const base=collect;collect=function(k){if(k===4&&R){const r=R,p=r.p,v=frtView();r.strikeFx=[];for(const e of r.foes)if(Math.abs(e.x-p.x)<W/2+e.r&&Math.abs(e.y-p.y)<H/2+e.r&&r.strikeFx.length<60)r.strikeFx.push({x:e.x,y:e.y,d:rand(.25)});r.strikeT=.7;r.strikeHw=v.hw}return base(k)}}
function strikeDraw(){const r=R;if(!r||!(r.strikeT>0))return;const p=r.p,u=r.strikeT/.7,v=frtView();c.save();
  c.globalAlpha=.18*u;c.fillStyle='#ffd27a';c.fillRect(p.x-v.hw,p.y-v.hh,v.hw*2,v.hh*2);
  /* 위→아래로 훑는 주사선 */
  const y=p.y-v.hh+(1-u)*v.hh*2;c.globalAlpha=.8*u;c.fillStyle='#fff1c4';c.fillRect(p.x-v.hw,y-3,v.hw*2,6);
  for(const s of r.strikeFx){const k=cl((1-u-s.d)*3,0,1);if(k<=0)continue;c.globalAlpha=(1-k*.6)*u;c.strokeStyle='#ffe28a';c.lineWidth=6*(1-k)+2;c.beginPath();c.moveTo(s.x,s.y-v.hh*1.2);c.lineTo(s.x,s.y);c.stroke();
    c.strokeStyle='#ff9a3a';c.lineWidth=3;c.beginPath();c.arc(s.x,s.y,10+26*k,0,T);c.stroke();c.beginPath();c.moveTo(s.x-14,s.y);c.lineTo(s.x+14,s.y);c.moveTo(s.x,s.y-14);c.lineTo(s.x,s.y+14);c.stroke()}
  c.restore()}
{const base=battleTick;battleTick=function(dt){base(dt);frtTick(dt);const r=R;if(r&&r.strikeT>0)r.strikeT-=dt}}
{const base=warningArt;warningArt=function(){base();strikeDraw()}}

/* --- 5) 전투기 그림 → 격납고 기체 3종 (기존 기체 번호 0~21·구매 기록·전용 외형은 그대로, 22~24 새 번호) --- */
const NEW_HULLS=[[22,'fighter',['은빛 요격기','Silver interceptor'],9,260],[23,'fighter2',['금빛 쌍익기','Golden twin-wing'],13,420],[24,'fighter3',['골각 추격기','Bonewing chaser'],10,560]];
for(const [i,key,nmv,wp,cost] of NEW_HULLS){if(ships.length!==i)continue;ships.push(nmv);spec.push(['기본 HP 120 · 속도 '+spd(i),'Base HP 120 · speed '+spd(i)]);palette.push(['#cfe3ff','#ffcf6a','#e8d2b8'][i-22]);shipPath.push(shipPath[0]);fixed.push(wp);costHull[i]=cost}
const HULL_ART={22:'fighter',23:'fighter2',24:'fighter3'};
{const base=shipArt;shipArt=function(i){return base(i)||(HULL_ART[i]&&ART2_IMG.scn4[HULL_ART[i]])}}
{const base=icon2;icon2=function(i,ship){if(ship&&HULL_ART[i]&&ART2.scn4&&ART2.scn4[HULL_ART[i]])return `<img class="icon" alt="" src="${ART2.scn4[HULL_ART[i]].src}" style="object-fit:contain;background:#081123;border-radius:10px;padding:5px">`;return base(i,ship)}}

/* --- 6) 격납고: 언제든 해볼 수 있는 모드 3종 (기체·장비·저장은 바뀌지 않음) --- */
function metPractice(){launch(true);const r=R;if(!r)return;r.practice='met';metStart(true)}
function metPracticeEnd(m){const r=R;r.ended=true;mode='end';const d=modal(L('운석 지대 연습 종료','Meteor practice over'),L(`충돌 ${m.hits}회 · 통과한 운석 벽 ${m.walls}개`,`${m.hits} hits · ${m.walls} meteor walls passed`));
  button(d,L('다시 하기','Again'),()=>{close();R=null;metPractice()});button(d,L('격납고로','Hangar'),()=>{close();R=null;home()})}
{const base=home;home=function(...a){const res=base(...a);try{modeDeck()}catch(err){console.error(err)}return res}}
function modeDeck(){const h=$('home');if(!h||h.querySelector('#modes'))return;const nav=h.querySelector('#launch');if(!nav)return;const box=document.createElement('div');box.id='modes';
  box.innerHTML=`<h3>04 · ${L('특별 모드','Special modes')} <small>${L('기체·장비·저장은 그대로','hull, gear and saves unchanged')}</small></h3>`;
  const row=document.createElement('div');row.className='modes-row';box.append(row);
  button(row,`☄ <b>${L('운석 지대 연습','Meteor practice')}</b><small>${L('몬스터 4마리와 회피 경쟁 · 34초','dodge contest vs 4 monsters · 34 s')}</small>`,()=>metPractice(),'mode-btn');
  button(row,`🏁 <b>${L('몬스터 레이스','Monster race')}</b><small>${L('2바퀴 · 드리프트 · 아이템전 · 거미줄','2 laps · drift · items · webs')}</small>`,()=>mmOpen('race'),'mode-btn');
  nav.after(box)}
{const st=document.createElement('style');st.textContent=`#modes h3 small{font-weight:400;opacity:.7;margin-left:6px;font-size:.75em}.modes-row{display:flex;gap:8px;flex-wrap:wrap}.mode-btn{flex:1 1 150px;display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:10px 12px;border-radius:12px;border:1px solid #2c4a6a;background:#0b1830;color:#e8f3ff;text-align:left;cursor:pointer}.mode-btn b{font-size:15px}.mode-btn small{opacity:.75;font-size:12px}`;document.head.append(st)}
/* ===== END ROUND E BLOCK ===== */
