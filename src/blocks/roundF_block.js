
/* ===== ROUND F BLOCK : 몬스터 이동 모션 · 출격 목표 사슬 · 일일 임무·출석·계급 · 한 판 더 ===== */
/* --- 1) 이동 모션: 실제로 움직인 거리만큼 걸음이 진행됨(끌려오는 느낌 제거). 소형=통통 튀며 좌우로 기우뚱 · 중형=몸을 오므렸다 펴며 헤엄 · 대형=묵직하게 뒤뚱
       무작위 떨림이 아니라 이동 거리에 맞춘 주기 동작이고, 판정 원은 그대로 --- */
function locoDraw(cv,e,size){const r=R,dx=e.x-(e.lx??e.x),dy=e.y-(e.ly??e.y),d=Math.hypot(dx,dy);e.lx=e.x;e.ly=e.y;const cls=e.bc||(e.m||e.cmd?'l':'m');
  if(e.ph==null)e.ph=Math.random()*6.28;if(d>.02&&d<40){e.ph+=d*(cls==='s'?.24:cls==='m'?.1:.075);e.hx=(e.hx||0)*.85+(dx/d)*.15}
  const ph=e.ph,lean=e.hx||0,br=Math.sin(r.t*2.4+ph)*.012;let sx=1,sy=1,oy=0,rot=0;
  if(cls==='s'){oy=-Math.abs(Math.sin(ph))*size*.11;sx=1+.08*Math.sin(ph*2);sy=1-.08*Math.sin(ph*2);rot=lean*.28+Math.sin(ph)*.12}
  else if(cls==='m'){sy=1+.11*Math.sin(ph);sx=1-.08*Math.sin(ph);oy=Math.sin(ph)*size*.05;rot=lean*.16}
  else{rot=Math.sin(ph)*.075+lean*.08;sx=1+.03*Math.sin(ph*2);sy=1-.03*Math.sin(ph*2);oy=-Math.abs(Math.sin(ph))*size*.035}
  if(e.born==null)e.born=r.t;const k=Math.min(1,.35+(r.t-e.born)/.22*.65);
  c.save();c.translate(e.x,e.y+oy);c.rotate(rot);c.scale((sx+br)*k,(sy-br)*k);fitDraw(cv,0,0,size);c.restore()}
drawCreatureStill=function(cv,e,size){locoDraw(cv,e,size)};drawCreature=function(cv,e,size){locoDraw(cv,e,size)};
{const base=endChest;endChest=function(...a){if(R)R.chestRerolled=false;return base(...a)}}

/* --- 2) 출격 목표 사슬: 화면에 항상 '다음 목표'가 하나 보임 → 달성 즉시 보상 → 다음 목표 (짧은 목표가 끊기지 않게) --- */
const OBJ=[['kills',30,'xp'],['combo',15,'gold'],['kills',120,'heal'],['mini',1,'chest'],['combo',40,'xp'],['frt',1,'gold'],['kills',400,'heal'],['mini',3,'chest'],['combo',80,'xp'],['kills',900,'gold'],['frt',3,'heal'],['mini',5,'chest']];
const OBJ_TXT={kills:n=>L(`적 ${n}마리 처치`,`Defeat ${n} enemies`),combo:n=>L(`콤보 ${n} 달성`,`Reach combo ${n}`),mini:n=>L(`중간보스 ${n}마리 격파`,`Defeat ${n} sentinel${n>1?'s':''}`),frt:n=>L(`무인 수송선 ${n}척 격파`,`Destroy ${n} freighter${n>1?'s':''}`)};
const OBJ_RW={xp:['경험치','XP burst'],gold:['골드 +15','Gold +15'],heal:['수리 캡슐','Repair capsule'],chest:['보물상자','Vault']};
function objVal(r,k){return k==='kills'?r.kills:k==='combo'?(r.comboBest||0):k==='mini'?r.miniCount:(r.frtKills||0)}
function objTick(dt){const r=R;if(!r||drill||r.ended)return;r.obj??={i:0,wait:0,flash:0};const o=r.obj;if(o.flash>0)o.flash-=dt;if(o.i>=OBJ.length)return;if(o.wait>0){o.wait-=dt;return}
  const [k,n,rw]=OBJ[o.i];if(objVal(r,k)<n)return;const p=r.p;o.i++;o.wait=1.2;o.flash=2.2;o.last=L(OBJ_RW[rw][0],OBJ_RW[rw][1]);
  if(rw==='xp')xpAdd(Math.max(6,needs()*.5));else if(rw==='gold')gain(15);else if(rw==='heal'){r.rpBypass=true;try{drop(p.x+30,p.y-30,2)}finally{r.rpBypass=false}}else drop(p.x,p.y-60,5);
  play('Rare_Reward',.35,.3)||sfx('pick')}
{const base=battleTick;battleTick=function(dt){base(dt);objTick(dt)}}
{const base=alertBanner;alertBanner=function(){base();const r=R;if(!r||drill||!r.obj||mode!=='play'&&mode!=='pause')return;const o=r.obj,mob=document.body.classList.contains('mobile'),x=14,y=H-(mob?30:34);c.save();c.textAlign='left';c.font=`bold ${mob?11:13}px system-ui`;
  let t;if(o.flash>0&&o.last)t=L(`✔ 목표 달성! 보상: ${o.last}`,`✔ Goal done! Reward: ${o.last}`);else if(o.i>=OBJ.length)t=L('🎯 이번 출격 목표 모두 달성','🎯 All flight goals done');else{const [k,n,rw]=OBJ[o.i];t=`🎯 ${o.i+1}/${OBJ.length} · ${OBJ_TXT[k](n)} (${Math.min(n,Math.floor(objVal(r,k)))}/${n}) → ${L(OBJ_RW[rw][0],OBJ_RW[rw][1])}`}
  const w=c.measureText(t).width+14;c.fillStyle=o.flash>0?'#1d5a3acc':'#06101fcc';c.fillRect(x-6,y-13,w,19);c.fillStyle=o.flash>0?'#b6ffd6':'#ffe9b0';c.fillText(t,x,y);c.restore()}}

/* --- 3) 일일 임무 3개 · 출석 보상 · 파일럿 계급 (기기 저장 P.meta — 게임 내 골드만 지급, 실제 가치 없음) --- */
const RANKS=[['훈련병','Cadet'],['정찰병','Scout'],['요격수','Interceptor'],['편대원','Wingman'],['편대장','Flight lead'],['에이스','Ace'],['함장','Captain'],['제독','Admiral'],['성계 수호자','Sector guardian'],['균열의 전설','Rift legend']];
const rankNeed=n=>Math.round(150*Math.pow(n+1,1.4)),rankName=n=>nm(RANKS[Math.min(n,RANKS.length-1)])+(n>=RANKS.length?` ★${n-RANKS.length+1}`:'');
const MDEF={kills:{t:'max',ko:n=>`한 판에 적 ${n}마리 처치`,en:n=>`Defeat ${n} enemies in one flight`,tiers:[[150,40],[300,70],[500,110]]},
  time:{t:'max',ko:n=>`한 판에서 ${n}분 생존`,en:n=>`Survive ${n} min in one flight`,tiers:[[3,40],[5,70],[8,110]]},
  combo:{t:'max',ko:n=>`콤보 ${n} 달성`,en:n=>`Reach combo ${n}`,tiers:[[30,40],[60,70],[100,110]]},
  mini:{t:'sum',ko:n=>`중간보스 ${n}마리 격파`,en:n=>`Defeat ${n} sentinels`,tiers:[[2,50],[4,80]]},
  frt:{t:'sum',ko:n=>`무인 수송선 ${n}척 격파`,en:n=>`Destroy ${n} freighters`,tiers:[[2,50],[3,80]]},
  chest:{t:'sum',ko:n=>`보물상자 ${n}개 열기`,en:n=>`Open ${n} vaults`,tiers:[[3,40],[6,70]]},
  met:{t:'max',ko:()=>'운석 지대를 충돌 2회 이하로 통과 (본편 7:00 또는 연습)',en:()=>'Clear a meteor field with 2 hits or fewer',tiers:[[1,60]]},
  race:{t:'max',ko:()=>'장애물 경주 3위 안에 들기',en:()=>'Finish the obstacle race in the top 3',tiers:[[1,50]]},
  racewin:{t:'max',ko:()=>'장애물 경주 1위',en:()=>'Win the obstacle race',tiers:[[1,90]]}};
const MGROUP=[['kills','time','combo'],['mini','frt','chest'],['met','race','racewin']];
function dayKey(off=0){const d=new Date(Date.now()+off*864e5);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function metaGet(){let m=P.meta;if(!m||typeof m!=='object'||Array.isArray(m))m=P.meta={};m.rank=Number.isInteger(m.rank)&&m.rank>=0?m.rank:0;m.xp=Number.isFinite(m.xp)&&m.xp>=0?m.xp:0;m.streak=Number.isInteger(m.streak)&&m.streak>=0?m.streak:0;m.bestCombo=Number.isFinite(m.bestCombo)?m.bestCombo:0;
  const day=dayKey();if(m.day!==day||!Array.isArray(m.ms)||m.ms.length!==3||m.ms.some(x=>!x||!MDEF[x.id])){let h=0;for(const ch of day)h=(h*31+ch.charCodeAt(0))>>>0;
    m.ms=MGROUP.map((g,i)=>{const id=g[(h>>>(i*5))%g.length],ts=MDEF[id].tiers,[n,rw]=ts[(h>>>(i*3+7))%ts.length];return {id,n,rw,prog:0,done:false,claimed:false}});m.day=day}
  return m}
function metaXp(n){const m=metaGet(),ups=[];m.xp+=Math.max(0,Math.round(n));while(m.xp>=rankNeed(m.rank)){m.xp-=rankNeed(m.rank);m.rank++;const g=40+20*m.rank;P.cash+=g;ups.push([m.rank,g])}return ups}
function metaEvent(id,v){const m=metaGet();let hit=false;for(const x of m.ms){if(x.id!==id||x.done)continue;x.prog=MDEF[id].t==='sum'?x.prog+v:Math.max(x.prog,v);if(x.prog>=x.n){x.prog=x.n;x.done=true}hit=true}if(hit)save();return hit}
function metaRun(d){const r=R;if(!r||drill)return;const m=metaGet();let ups=[],gainXp=0,newBest=false;
  if(!r.metaDone){r.metaDone=true;gainXp=Math.round(r.kills/4+r.t/6+r.miniCount*15);ups=metaXp(gainXp);if((r.comboBest||0)>m.bestCombo){newBest=m.bestCombo>0;m.bestCombo=r.comboBest}
    metaEvent('kills',r.kills);metaEvent('time',Math.floor(r.t/60));metaEvent('combo',r.comboBest||0);metaEvent('mini',r.miniCount);metaEvent('frt',r.frtKills||0);metaEvent('chest',r.stats[5]||0);if(r.metHits!=null&&r.metHits<=2)metaEvent('met',1);save()}
  const box=document.createElement('div');box.className='metabox';
  box.innerHTML=`<b>${L('파일럿 계급','Pilot rank')}: ${rankName(m.rank)}</b> · ${L('경험치','XP')} +${gainXp} <span class="mbar"><i style="width:${Math.round(100*m.xp/rankNeed(m.rank))}%"></i></span> <small>${L(`다음 계급까지 ${rankNeed(m.rank)-m.xp}`,`${rankNeed(m.rank)-m.xp} to next rank`)}</small>`+
    ups.map(([k,g])=>`<p class="up">▲ ${L('승급','Rank up')}: ${rankName(k)} · +${g} ₿</p>`).join('')+
    `<p>${L('최고 콤보','Best combo')} ×${r.comboBest||0}${newBest?` <em>${L('신기록!','new record!')}</em>`:''} · ${L('출격 목표','Flight goals')} ${Math.min(OBJ.length,(r.obj&&r.obj.i)||0)}/${OBJ.length}</p>`+
    `<p class="mh">${L('오늘의 임무','Daily missions')}</p>`+m.ms.map(x=>`<p class="ml ${x.done?'ok':''}">${x.done?'✔':'○'} ${MDEF[x.id][P.lang==='ko'?'ko':'en'](x.n)} (${x.prog}/${x.n}) · ${x.rw} ₿${x.done&&!x.claimed?L(' — 격납고에서 받기',' — claim in hangar'):''}</p>`).join('');
  d.append(box);button(d,L('▶ 한 판 더','▶ One more flight'),()=>{close();R=null;home();launch(false)},'go')}
{const base=resultExtra;resultExtra=function(d){base(d);try{metaRun(d)}catch(err){console.error(err)}}}
{const base=mmResult;mmResult=function(win,lines){let hit=false;try{if(MM.kind==='race'){const st=MM.st,rank=st.me.fin?st.order.indexOf(st.me)+1:5;if(rank<=3)hit=metaEvent('race',1)||hit;if(rank===1)hit=metaEvent('racewin',1)||hit;metaXp(rank===1?40:15)}else{if(win)hit=metaEvent('duel',1);metaXp(win?40:15)}save()}catch(err){console.error(err)}
  return base(win,hit?[...lines,L('✔ 오늘의 임무 진행 — 격납고에서 확인','✔ Daily mission progress — check the hangar')]:lines)}}
{const base=metPracticeEnd;metPracticeEnd=function(m){try{if(m.hits<=2)metaEvent('met',1)}catch{}return base(m)}}
function metaDeck(){const h=$('home');if(!h||h.querySelector('#meta'))return;const sec=h.querySelector('section'),h2=sec&&sec.querySelector('h2');if(!h2)return;const m=metaGet(),box=document.createElement('div');box.id='meta';box.className='metabox';
  const canLogin=m.lastClaim!==dayKey(),nextStreak=m.lastClaim===dayKey(-1)?m.streak+1:1,loginG=20*Math.min(7,nextStreak);
  box.innerHTML=`<div class="mrow"><b>🎖 ${rankName(m.rank)}</b><span class="mbar"><i style="width:${Math.round(100*m.xp/rankNeed(m.rank))}%"></i></span><small>${m.xp}/${rankNeed(m.rank)} · ${L('승급 시 골드 보상','gold on rank up')}</small></div><p class="mh">${L('오늘의 임무 (매일 바뀜)','Daily missions (new every day)')} · ${L(`연속 출석 ${m.lastClaim===dayKey()||m.lastClaim===dayKey(-1)?m.streak:0}일`,`${m.lastClaim===dayKey()||m.lastClaim===dayKey(-1)?m.streak:0}-day streak`)}</p>`;
  const row=document.createElement('div');row.className='mlist';box.append(row);
  {const b=button(row,canLogin?L(`🎁 오늘의 출석 보상 받기 · +${loginG} ₿ (${nextStreak}일째)`,`🎁 Claim daily bonus · +${loginG} ₿ (day ${nextStreak})`):L('🎁 출석 보상 수령 완료 · 내일 더 커집니다 (최대 7일)','🎁 Daily bonus claimed · bigger tomorrow (up to 7 days)'),()=>{const mm=metaGet();if(mm.lastClaim===dayKey())return;mm.streak=mm.lastClaim===dayKey(-1)?mm.streak+1:1;mm.lastClaim=dayKey();P.cash+=20*Math.min(7,mm.streak);save();sfx('coin');home()},'mbtn'+(canLogin?' can':''));b.disabled=!canLogin}
  for(const x of m.ms){const b=button(row,`${x.done?(x.claimed?'✔':'🎁'):'○'} ${MDEF[x.id][P.lang==='ko'?'ko':'en'](x.n)} <small>(${x.prog}/${x.n}) · ${x.claimed?L('수령 완료','claimed'):x.done?L(`보상 받기 +${x.rw} ₿`,`claim +${x.rw} ₿`):x.rw+' ₿'}</small>`,()=>{if(!x.done||x.claimed)return;x.claimed=true;P.cash+=x.rw;metaXp(x.rw);save();sfx('coin');home()},'mbtn'+(x.done&&!x.claimed?' can':''));b.disabled=!x.done||x.claimed}
  h2.after(box)}
{const base=home;home=function(...a){const res=base(...a);try{metaDeck()}catch(err){console.error(err)}return res}}
{const st=document.createElement('style');st.textContent=`.metabox{border:1px solid #2c4a6a;border-radius:12px;padding:10px 12px;margin:8px 0;background:#0a1730;text-align:left;font-size:13px}.metabox p{margin:4px 0}.metabox .mh{opacity:.8;font-weight:700;margin-top:8px}.metabox .up{color:#ffd27a;font-weight:700}.metabox em{color:#ff9ad5;font-style:normal;font-weight:700}.metabox .ml.ok{color:#9dffc9}
.mbar{display:inline-block;vertical-align:middle;width:120px;height:8px;border-radius:4px;background:#14294a;margin:0 8px;overflow:hidden}.mbar i{display:block;height:100%;background:linear-gradient(90deg,#3fd0ff,#9dffc9)}.mrow{display:flex;align-items:center;flex-wrap:wrap;gap:2px}
.mlist{display:flex;flex-direction:column;gap:6px}.mbtn{text-align:left;padding:8px 10px;border-radius:10px;border:1px solid #23395a;background:#0b1830;color:#c9d8ee}.mbtn small{opacity:.8}.mbtn.can{border-color:#ffd27a;background:#2a2410;color:#ffe9b0;font-weight:700}.mbtn:disabled{opacity:.75}`;document.head.append(st)}
/* ===== END ROUND F BLOCK ===== */
