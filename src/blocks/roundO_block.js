/* ===== ROUND O : 성계 이미지 카드 · 상점 아이콘 · 오늘의 임무 카드 · 수류탄 · 운석 샌드위치 · 최종 진화 이펙트 ===== */
const HFok=k=>{try{return HFS(k)||''}catch{return ''}};
/* ── 1) 성계 선택: 배경 + 보스 실루엣 카드 ── */
function stageCards(){const box=$('stages');if(!box)return;box.classList.add('sgrid');
  [...box.children].forEach((b,i)=>{if(b.classList.contains('scard'))return;const locked=i>P.open,bg=(()=>{try{return ART2.bg3['hfbg'+Math.min(5,i)].src}catch{return ''}})(),boss=HFok('boss'+Math.min(5,i)),bt=BOSS_TITLE[Math.min(BOSS_TITLE.length-1,i)];
    b.classList.add('scard');
    b.innerHTML=`<i class="sbg"${bg?` style="background-image:url('${bg}')"`:''}></i>${boss?`<img class="sboss" alt="" src="${boss}">`:''}<span class="sname">${locked?'<em class="slock">🔒</em>':''}<b>${i+1}. ${nm(stages[i])}</b><small>${locked?L('이전 성계 보스를 쓰러뜨리면 열림','Beat the previous boss to open'):L('보스','Boss')+' · '+nm(bt)}</small></span>`})}
{const base=home;home=function(...a){const res=base(...a);try{if(mode==='home')stageCards()}catch(err){console.error(err)}return res}}
/* ── 2) 정비 상점: 이미지 아이콘 + 수류탄 (G 1개) ── */
const GREN_MAX=3,GREN_U=1000000;let grenSel=false;
const grenStock=()=>Math.max(0,Math.min(GREN_MAX,P.gren|0));
{const base=shop;shop=function(...a){if(shopView>=0||drainSel)grenSel=false;const res=base(...a);try{const d=$('pop'),grid=d&&d.querySelector('.cards.hulls');if(!grid)return res;
  if(grenSel){const inf=d.querySelector('#hullInfo');if(inf)inf.remove()}
  const n=grenStock(),gb=button(grid,`<span class="sicon">💣</span><span><b>${L('수류탄','Grenade')}</b><small>${L(`보유 ${n}/${GREN_MAX} · G 키로 폭발`,`Owned ${n}/${GREN_MAX} · press G`)}</small><small class="st">${n>=GREN_MAX?'MAX':fmtG(GREN_U)}</small></span>`,()=>{shopView=-1;drainSel=false;grenSel=true;shop()},'card'+(grenSel?' sel':''));
  const ic=[...grid.children];ic.forEach((b,i)=>{const s=b.querySelector('.sicon');if(!s)return;const k=i<20?'shop'+i:b===gb?'item_grenade':'shop20',src=HFok(k);if(src)s.innerHTML=`<img alt="" src="${src}">`});
  if(grenSel){const info=document.createElement('div');info.id='hullInfo';info.innerHTML=`<b>💣 ${L('수류탄','Grenade')} · ${L('보유','Owned')} ${n}/${GREN_MAX}</b><br><small>${L('위급할 때 G 키(모바일은 💣 버튼)를 누르면 맵 위의 모든 적에게 큰 피해를 줍니다. 보스·중간보스는 조금만 피해를 받습니다. 한 판에 최대 3개까지 들고 갈 수 있고, 전투 중 아주 드물게 떨어지기도 합니다(3개 보유 중에는 떨어지지 않음). 남은 수류탄은 귀환 후 다시 보관됩니다.','Press G in battle (💣 button on mobile) to hit every foe on the map hard; bosses and mini-bosses take only a little. Carry up to 3 per run; they also drop very rarely (not while holding 3). Unused ones return to storage.')}</small>`;grid.after(info);
    const bb=button(info,n>=GREN_MAX?L('최대 보유','Max owned'):L(`G로 구매 · ${fmtG(GREN_U)}`,`Buy with G · ${fmtG(GREN_U)}`),()=>{if(grenStock()>=GREN_MAX||!payG(GREN_U))return;P.gren=grenStock()+1;save();sfx('coin');shop()},'go');bb.disabled=n>=GREN_MAX||gLocal()<GREN_U;
    info.insertAdjacentHTML('beforeend',`<small> ${L('이 기기 G','Device G')} ${fmtG(gLocal())} · ${L('해커톤 데모 전용 · 현금 가치 없음','Hackathon demo only · no cash value')}</small>`)}
 }catch(err){console.error(err)}return res}}
/* ── 3) 오늘의 임무: 카드 그리드 + 미션성공 도장 + 받기 ── */
const MIS_EMO={kills:'⚔️',time:'⏱️',combo:'🔥',mini:'🎮',frt:'🛰️',chest:'🎁',met:'☄️',race:'🏁',racewin:'🏆',duel:'🤖'};
function misIcon(k,emo){const s=HFok('mis_'+k);return s?`<img alt="" src="${s}">`:`<span class="memo">${emo||'★'}</span>`}
metaDeck=function(){const h=$('home');if(!h||h.querySelector('#meta'))return;const sec=h.querySelector('section'),h2=sec&&sec.querySelector('h2');if(!h2)return;const m=metaGet(),box=document.createElement('div');box.id='meta';box.className='metabox';
  const canLogin=m.lastClaim!==dayKey(),nextStreak=m.lastClaim===dayKey(-1)?m.streak+1:1,loginG=20*Math.min(7,nextStreak),streak=m.lastClaim===dayKey()||m.lastClaim===dayKey(-1)?m.streak:0;
  const done=m.ms.filter(x=>x.claimed).length;
  box.innerHTML=`<div class="mrow"><b>🎖 ${rankName(m.rank)}</b><span class="mbar"><i style="width:${Math.round(100*m.xp/rankNeed(m.rank))}%"></i></span><small>${m.xp}/${rankNeed(m.rank)} · ${L('승급 시 골드 보상','gold on rank up')}</small></div>
  <div class="mhead"><b>${L('오늘의 임무','Daily missions')}</b><small>${L('매일 바뀜','new every day')} · ${L(`완료 ${done}/${m.ms.length}`,`${done}/${m.ms.length} done`)} · ${L(`연속 출석 ${streak}일`,`${streak}-day streak`)}</small></div>`;
  const grid=document.createElement('div');grid.className='mgrid';box.append(grid);
  const cardOf=(icon,title,pct,progTxt,rw,state,onClaim)=>{const el=document.createElement('div');el.className='mcard '+state;
    el.innerHTML=`<div class="mic">${icon}</div><b class="mt">${title}</b><div class="mpb"><i style="width:${Math.round(pct*100)}%"></i></div><small class="mpt">${progTxt}</small><div class="mrw">💰 ${rw}</div>`+(state==='claimed'?`<span class="mstamp">${L('미션성공','CLEAR')}</span>`:'');
    const b=button(el,state==='claimed'?L('수령 완료','Claimed'):state==='can'?L('받기','Claim'):L('진행 중','In progress'),onClaim,'mget'+(state==='can'?' can':''));b.disabled=state!=='can';grid.append(el);return el};
  cardOf(misIcon('gift','🎁'),canLogin?L(`출석 보상 (${nextStreak}일째)`,`Daily bonus (day ${nextStreak})`):L('출석 보상','Daily bonus'),canLogin?1:1,canLogin?L('오늘 받을 수 있어요','Ready today'):L('내일 더 커집니다 (최대 7일)','Bigger tomorrow (up to 7 days)'),`+${canLogin?loginG:20*Math.min(7,Math.max(1,m.streak))} ₿`,canLogin?'can':'claimed',
    ()=>{const mm=metaGet();if(mm.lastClaim===dayKey())return;mm.streak=mm.lastClaim===dayKey(-1)?mm.streak+1:1;mm.lastClaim=dayKey();P.cash+=20*Math.min(7,mm.streak);save();sfx('coin');home()});
  for(const x of m.ms){const st=x.claimed?'claimed':x.done?'can':'run';
    cardOf(misIcon(x.id,MIS_EMO[x.id]),MDEF[x.id][P.lang==='ko'?'ko':'en'](x.n),Math.min(1,x.prog/Math.max(1,x.n)),`${Math.min(x.prog,x.n)} / ${x.n}`,`+${x.rw} ₿`,st,
      ()=>{if(!x.done||x.claimed)return;x.claimed=true;P.cash+=x.rw;metaXp(x.rw);save();sfx('coin');home()})}
  h2.after(box)};
/* ── 4) 수류탄: 전투 ── */
let grenFlash=0;
function grenPickUp(r){r.gren=Math.min(GREN_MAX,(r.gren|0)+1);r.notice=L(`💣 수류탄 획득 (${r.gren}/${GREN_MAX}) · ${mmMobile()?'💣 버튼':'G 키'}로 사용`,`💣 Grenade (${r.gren}/${GREN_MAX}) · ${mmMobile()?'tap 💣':'press G'}`);r.until=r.t+3;try{play('Rare_Reward',.35,.3)}catch{}sfx('pick')}
function grenBig(e){return !!(e.b||e.m||e.legend||e.cmd||e.frt||e.carrier||e.escort||e.portalLord)}
function grenThrow(){const r=R;if(!r||mode!=='play'||r.ended||!(r.gren>0)||$('dlg')&&$('dlg').open)return false;r.gren--;const p=r.p,dmg=90+r.t*.3,w=wid;wid=99;
  /* 맵 위 모든 적: 일반 적은 큰 피해, 보스·중간보스·지휘관 등은 최대 체력의 5%(최대 400)만 */
  try{for(const e of r.foes.slice()){if(e.hp<=0)continue;const big=grenBig(e);hit(e,big?Math.min(400,(e.max||e.hp)*.05):dmg,true);const d=Math.hypot(e.x-p.x,e.y-p.y)||1;if(!big&&e.hp>0&&d<420){const k=(420-d)/420*110/d;e.x+=(e.x-p.x)*k;e.y+=(e.y-p.y)*k}}
    r.haz=[]}finally{wid=w}
  r.shake=Math.max(r.shake||0,.7);grenFlash=.4;efxAdd({t:'gren',x:p.x,y:p.y,r:Math.max(W,H)*.75,life:1.2,col:'#ffb04a'});
  r.notice=L(`💣 수류탄 폭발! 남은 수류탄 ${r.gren}/${GREN_MAX}`,`💣 Grenade! ${r.gren}/${GREN_MAX} left`);r.until=r.t+2;
  try{play('Tt_Bomb',.55,.05)||play('Corona_Burst',.5,.05)}catch{}try{play('Corona_Burst',.35,.05)}catch{}return true}
addEventListener('keydown',e=>{if(e.code==='KeyG'&&!e.repeat&&mode==='play'&&!['INPUT','TEXTAREA'].includes(e.target.tagName)){e.preventDefault();grenThrow()}});
const grenBtn=(()=>{const b=document.createElement('button');b.id='grenB';b.type='button';b.hidden=true;b.addEventListener('pointerdown',ev=>{ev.preventDefault();ev.stopPropagation();grenThrow();grenUi()});const w=document.createElement('div');w.id='grenW';w.append(b);$('flight').append(w);return b})();
function grenUi(){const r=R,show=!!(r&&mode==='play'&&r.gren>0&&mmMobile());grenBtn.hidden=!show;if(show){const t='💣×'+r.gren;if(grenBtn.textContent!==t)grenBtn.textContent=t}}
/* 드롭: 처치 시 아주 드물게 (보유 3개면 안 나옴) */
{const base=hit;hit=function(e,n,...a){const alive=e.hp>0;const res=base(e,n,...a);const r=R;if(r&&alive&&e.hp<=0&&!e.grk&&!drill){e.grk=1;if((r.gren|0)<GREN_MAX&&!(r.grPick&&r.grPick.length>=1)&&Math.random()<(e.b||e.m||e.cmd?.12:.004))(r.grPick??=[]).push({x:e.x,y:e.y,ttl:25})}return res}}
/* 출격 때 보관함에서 꺼내고, 끝나면 남은 것 반납 */
{const base=launch;launch=function(...a){const old=R;const res=base(...a);try{if(R&&R!==old){R.gren=0;R.grPick=[];if(!drill){const n=grenStock();R.gren=n;P.gren=0;save()}}}catch(err){console.error(err)}return res}}
{const base=finish;finish=function(...a){const res=base(...a);try{const r=R;if(r&&r.ended&&!drill&&r.gren>0){P.gren=Math.min(GREN_MAX,grenStock()+r.gren);r.gren=0;save()}}catch(err){console.error(err)}grenUi();return res}}
/* ── 5) 운석 침공: 위·아래 동시 협공(샌드위치) — 두 벽이 같은 빈 항로를 공유 ── */
{const base=metWall;metWall=function(m){const res=base(m);try{const w=m.wl&&m.wl[m.wl.length-1];m.swc=(m.swc||0)+1;
  if(w&&m.walls>=3&&m.swc>=3&&!m.practice||w&&m.practice&&m.walls>=2&&m.swc>=3){m.swc=0;metSandwich(m,w)}}catch(err){console.error(err)}return res}}
function metSandwich(m,w){const r=R,p=r.p,v=metView(),hp=metHalf(m,v),pu=mdot(p,m.perp),s1=mdot(p,m.dir)+metSpan(m,v)+70,gaps=w.gaps.slice();
  const lo=pu-hp-160,hi=pu+hp+160;let u=lo;while(u<hi){const rr=20+rand(9);if(gaps.every(g=>Math.abs(u-g)>MET_GAP/2+rr*.8)){const sj=s1+rand(26);m.rocks.push({x:m.dir.x*sj+m.perp.x*u,y:m.dir.y*sj+m.perp.y*u,r:rr,k:'ast'+(1+Math.floor(rand(3))),rot:rand(T),spin:rand(1.4)-.7,big:false,rev:true})}u+=rr*2+6+rand(10)}
  (m.sws??=[]).push({born:m.t,gaps});if(m.sws.length>4)m.sws.shift();
  warn('⚠ 위·아래 협공! 양쪽 벽이 비운 같은 틈으로!','⚠ Pincer! Hide in a gap both walls share!');try{play('Boss_Alert',.3,1)}catch{}}
{const base=metTick;metTick=function(dt){const m=R&&R.met;const res=base(dt);try{const mm=R&&R.met;if(mm&&mm===m){const far=metSpan(mm,metView())+260,p=R.p;for(const k of mm.rocks)if(k.rev){const sp=k.big?MET_V*1.75:MET_V;k.x-=mm.dir.x*sp*dt*2;k.y-=mm.dir.y*sp*dt*2;if(mdot({x:k.x-p.x,y:k.y-p.y},mm.dir)<-far)k.gone=true}mm.rocks=mm.rocks.filter(k=>!k.gone)}}catch(err){console.error(err)}return res}}
function metSandwichDraw(){const r=R,m=r&&r.met;if(!m||!m.sws||!m.sws.length)return;const p=r.p,v=metView(),L2=metSpan(m,v)+40;c.save();
  for(const s of m.sws){const age=m.t-s.born;if(age>4.5)continue;const a=Math.max(0,1-age/4.5);
    for(const g of s.gaps){const cx=m.perp.x*g+m.dir.x*mdot(p,m.dir),cy=m.perp.y*g+m.dir.y*mdot(p,m.dir);c.save();c.translate(cx,cy);c.rotate(Math.atan2(m.dir.y,m.dir.x));
      c.globalAlpha=.16*a;c.fillStyle='#5dffb0';c.fillRect(-L2,-MET_GAP/2,L2*2,MET_GAP);c.globalAlpha=.75*a;c.strokeStyle='#7dffc0';c.lineWidth=2;c.setLineDash([10,10]);c.lineDashOffset=-r.t*60;c.beginPath();c.moveTo(-L2,-MET_GAP/2);c.lineTo(L2,-MET_GAP/2);c.moveTo(-L2,MET_GAP/2);c.lineTo(L2,MET_GAP/2);c.stroke();c.setLineDash([]);c.restore()}
    /* 양쪽 가장자리 경고 화살표 */
    if(age<2.2){const bl=.5+.5*Math.sin(r.t*18);for(const sg of [-1,1]){const ex=p.x+m.dir.x*sg*(metSpan(m,v)-26),ey=p.y+m.dir.y*sg*(metSpan(m,v)-26);c.save();c.translate(ex,ey);c.rotate(Math.atan2(-m.dir.y*sg,-m.dir.x*sg));c.globalAlpha=.55+.45*bl;c.fillStyle='#ff4a3a';c.beginPath();c.moveTo(16,0);c.lineTo(-10,-13);c.lineTo(-4,0);c.lineTo(-10,13);c.closePath();c.fill();c.restore()}}}
  c.restore()}
/* ── 6) 최종 진화 무기 이펙트 ── */
const EVO_OF={0:6,1:7,2:8,9:21,10:22,11:23,12:24,13:25,14:26,28:32,29:33,30:34,31:35,37:43,38:44,39:45};
const EVO_THEME={6:'beam',7:'bh',8:'nova',21:'zap',22:'pierce',23:'halo',24:'ice',25:'solar',26:'spark',32:'flame',33:'mag',34:'clock',35:'bh2',43:'nova',44:'spark',45:'nova'};
const EVO_COLX={43:['#ff9a3c'],44:['#ffe08a'],45:['#c6ff5a']};
const EFX=[];let efxClock=0;const efxLast={};let bhLast=null;
function efxAdd(o){o.age=0;o.seed=Math.random()*1000;EFX.push(o);if(EFX.length>220)EFX.splice(0,EFX.length-220);return o}
function evoOwned(ev){const r=R;return !!(r&&r.lv&&r.lv[ev]>0)}
function evoColor(ev){return colors[ev]||'#fff'}
function efxGate(key,gap){if(efxClock-(efxLast[key]??-9)<gap)return false;efxLast[key]=efxClock;return true}
{const base=effect;effect=function(x,y,r,col,kind='ring',x2=0,y2=0){const res=base(x,y,r,col,kind,x2,y2);try{const R0=R;if(!R0||!R0.lv||mode!=='play')return res;
  for(const ev in EVO_THEME){const e=+ev;if(!R0.lv[e])continue;if(col!==colors[e]&&!(EVO_COLX[e]||[]).includes(col))continue;
    const th=EVO_THEME[e],line=kind==='line'||kind==='evoline';
    if(th==='bh'||th==='bh2'){if(!line&&r>20){const o=efxAdd({t:'bh',x,y,r:th==='bh2'?r*.8:r,life:1.05,col,pur:th==='bh2'});if(bhLast&&efxClock-bhLast.at<.03&&Math.hypot(bhLast.o.x-x,bhLast.o.y-y)<220)o.link=bhLast.o;bhLast={o,at:efxClock}}}
    else if(line){if(efxGate('l'+e+'_'+Math.round(Math.atan2(y2-y,x2-x)*8),.04))efxAdd({t:th==='solar'?'solar':th==='zap'?'zapline':'beam',x,y,x2,y2,r,life:th==='beam'?.42:.5,col})}
    else if(th==='nova'){if(efxGate('n'+e,.05))efxAdd({t:'nova',x,y,r:Math.max(30,r),life:.75,col})}
    else if(th==='ice'){if(efxGate('r'+e,.05))efxAdd({t:'icefield',x,y,r:Math.max(40,r),life:.95,col})}
    else if(efxGate('r'+e,.05))efxAdd({t:th,x,y,r:Math.max(24,r),life:.6,col});
    break}}catch(err){console.error(err)}return res}}
{const base=hit;hit=function(e,n,...a){const res=base(e,n,...a);try{const r=R;if(r&&r.lv&&wid>=0&&wid<13){const ev=EVO_OF[WPN[wid]];if(ev&&r.lv[ev]&&EFX.length<200&&efxGate('h'+ev,ev===24?.06:.045)){const th=EVO_THEME[ev];
  efxAdd({t:th==='ice'?'ice':th==='zap'?'zap':th==='flame'?'ember':th==='clock'?'clockhit':th==='mag'?'maghit':'hitspark',x:e.x,y:e.y,r:Math.max(14,e.r||14),life:th==='ice'?.9:.5,col:evoColor(ev)})}}}catch(err){console.error(err)}return res}}
{const base=step;step=function(dt){const res=base(dt);try{const d=Math.min(.06,Math.max(0,+dt||0));efxClock+=d;for(const o of EFX)o.age+=d;for(let i=EFX.length-1;i>=0;i--)if(EFX[i].age>=EFX[i].life)EFX.splice(i,1);
  if(grenFlash>0)grenFlash=Math.max(0,grenFlash-d);
  const r=R;if(r&&r.grPick&&r.grPick.length){const p=r.p;for(const g of r.grPick){g.ttl-=d;if(Math.hypot(g.x-p.x,g.y-p.y)<34+(r.lv[4]||0)*6){g.ttl=-1;if((r.gren|0)<GREN_MAX)grenPickUp(r)}}r.grPick=r.grPick.filter(g=>g.ttl>0)}
  if(r&&r.lv&&r.lv[24]&&efxGate('az',2.6))efxAdd({t:'frostwave',x:r.p.x,y:r.p.y,r:190,life:1.1,col:'#bff4ff'});
  if((efxClock*5|0)!==(step.__g||0)){step.__g=efxClock*5|0;grenUi()}}catch(err){console.error(err)}return res}}
/* 그리기 도구 */
function gl(cx,cy,rad,col,a){const g=c.createRadialGradient(cx,cy,0,cx,cy,rad);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');c.globalAlpha=a;c.fillStyle=g;c.beginPath();c.arc(cx,cy,rad,0,T);c.fill()}
function jag(x1,y1,x2,y2,seg,amp,seed){c.beginPath();c.moveTo(x1,y1);const dx=x2-x1,dy=y2-y1,L0=Math.hypot(dx,dy)||1,nx=-dy/L0,ny=dx/L0;for(let i=1;i<seg;i++){const t=i/seg,o=Math.sin(seed*13.1+i*7.3+efxClock*40)*amp;c.lineTo(x1+dx*t+nx*o,y1+dy*t+ny*o)}c.lineTo(x2,y2);c.stroke()}
function hsh(i,s){const v=Math.sin(i*127.1+s*311.7)*43758.5453;return v-Math.floor(v)}
function efxDraw(){if(!EFX.length)return;c.save();
  for(const o of EFX){const k=o.age/o.life,a=Math.max(0,1-k),x=o.x,y=o.y,R0=o.r,s=o.seed;c.save();
    switch(o.t){
    case 'bh':{/* 쌍성 특이점: 강착원반 + 중력렌즈 + 빨려드는 입자 + 두 블랙홀 사이 플라즈마 다리 */
      const grow=Math.min(1,o.age/.18),rr=R0*(.9+.1*grow),fade=k<.75?1:a*4;c.globalCompositeOperation='source-over';
      const dk=c.createRadialGradient(x,y,0,x,y,rr*.62);dk.addColorStop(0,'rgba(0,0,0,.95)');dk.addColorStop(.45,'rgba(12,0,30,.75)');dk.addColorStop(1,'rgba(0,0,0,0)');c.globalAlpha=fade;c.fillStyle=dk;c.beginPath();c.arc(x,y,rr*.62,0,T);c.fill();
      c.globalCompositeOperation='lighter';const cA=o.pur?['#c48bff','#7d5bff','#ff6ad5']:['#ffd27a','#ff6ad5','#9a6bff'];
      for(let j=0;j<7;j++){const rot=o.age*(3.2+j*.35)+s+j*.9,ex=rr*(.42+j*.05),ey=ex*.36;c.globalAlpha=fade*(.55-j*.05);c.strokeStyle=cA[j%3];c.lineWidth=6-j*.6;c.shadowColor=cA[j%3];c.shadowBlur=14;c.beginPath();c.ellipse(x,y,ex,ey,s*.3+.4,rot,rot+2.2+j*.25);c.stroke()}
      c.shadowBlur=0;c.globalAlpha=fade*.9;c.strokeStyle='#fff';c.lineWidth=2.2;c.beginPath();c.arc(x,y,rr*.2,0,T);c.stroke();gl(x,y,rr*.32,cA[0],fade*.35);
      for(let j=0;j<22;j++){const u=(hsh(j,s)+o.age*1.3)%1,an=hsh(j+50,s)*T+u*4.5,d=rr*(1.05-u);c.globalAlpha=fade*u*.9;c.fillStyle=cA[j%3];c.beginPath();c.arc(x+Math.cos(an)*d,y+Math.sin(an)*d*.7,1.4+u*2.4,0,T);c.fill()}
      if(o.age<.35){c.globalAlpha=(1-o.age/.35)*.8;c.strokeStyle=cA[2];c.lineWidth=4;c.beginPath();c.arc(x,y,rr*(.3+o.age*2.4),0,T);c.stroke()}
      if(o.link){c.globalAlpha=fade*.85;c.strokeStyle='#fff';c.lineWidth=2.5;c.shadowColor=cA[1];c.shadowBlur=18;jag(o.link.x,o.link.y,x,y,9,10,s);c.strokeStyle=cA[1];c.lineWidth=6;c.globalAlpha=fade*.35;jag(o.link.x,o.link.y,x,y,9,14,s+3);c.shadowBlur=0}
      break}
    case 'nova':{c.globalCompositeOperation='lighter';const rr=R0*(.35+.75*Math.pow(k,.45));gl(x,y,rr*.8,'#ffffff',a*.55);gl(x,y,rr,o.col,a*.5);
      for(let j=0;j<18;j++){const an=j/18*T+s,len=rr*(.7+.5*hsh(j,s));c.globalAlpha=a*.7;c.strokeStyle=j%2?o.col:'#fff6c8';c.lineWidth=3*a+1;c.beginPath();c.moveTo(x+Math.cos(an)*rr*.2,y+Math.sin(an)*rr*.2);c.lineTo(x+Math.cos(an)*len,y+Math.sin(an)*len);c.stroke()}
      for(let q=0;q<3;q++){const kk=Math.min(1,k*1.4+q*.12);c.globalAlpha=Math.max(0,1-kk)*.9;c.strokeStyle=q?o.col:'#fff';c.lineWidth=5-q;c.beginPath();c.arc(x,y,R0*(.3+kk*.95),0,T);c.stroke()}
      for(let j=0;j<16;j++){const an=hsh(j+9,s)*T,d=R0*(.2+k*1.1*(.6+.4*hsh(j+3,s)));c.globalAlpha=a;c.fillStyle=j%3?o.col:'#fff';c.beginPath();c.arc(x+Math.cos(an)*d,y+Math.sin(an)*d,2.6*a+.6,0,T);c.fill()}break}
    case 'gren':{c.globalCompositeOperation='lighter';const rr=R0*Math.min(1,o.age/.25);gl(x,y,rr,'#fff2c0',a*.7);gl(x,y,rr*.6,'#ff8a2a',a*.8);
      for(let q=0;q<3;q++){const kk=Math.min(1,o.age/.6+q*.15);c.globalAlpha=(1-kk)*.9;c.strokeStyle=['#fff','#ffcf6b','#ff5a2a'][q];c.lineWidth=10-q*3;c.beginPath();c.arc(x,y,R0*kk,0,T);c.stroke()}
      for(let j=0;j<30;j++){const an=hsh(j,s)*T,d=R0*Math.min(1.1,k*1.6)*(.5+.5*hsh(j+7,s));c.globalAlpha=a;c.fillStyle=j%2?'#ffb04a':'#fff1b0';c.beginPath();c.arc(x+Math.cos(an)*d,y+Math.sin(an)*d,3*a+1,0,T);c.fill()}
      c.globalCompositeOperation='source-over';for(let j=0;j<10;j++){const an=hsh(j+31,s)*T,d=R0*.5*k*(.6+hsh(j+2,s));c.globalAlpha=a*.35;c.fillStyle='#3a2a2a';c.beginPath();c.arc(x+Math.cos(an)*d,y+Math.sin(an)*d,18+30*k,0,T);c.fill()}break}
    case 'beam':case 'solar':case 'zapline':{c.globalCompositeOperation='lighter';const w=Math.max(4,R0);c.lineCap='round';
      c.globalAlpha=a*.3;c.strokeStyle=o.col;c.lineWidth=Math.min(46,w*1.5);c.beginPath();c.moveTo(x,y);c.lineTo(o.x2,o.y2);c.stroke();c.globalAlpha=a*.95;c.strokeStyle='#fff';c.lineWidth=Math.max(2,w*.55);c.beginPath();c.moveTo(x,y);c.lineTo(o.x2,o.y2);c.stroke();
      c.strokeStyle=o.t==='solar'?'#fff3a0':o.col;c.lineWidth=2;c.globalAlpha=a*.9;c.shadowColor=o.col;c.shadowBlur=12;for(let q=0;q<(o.t==='zapline'?3:2);q++)jag(x,y,o.x2,o.y2,18,w*(.8+q*.5),s+q*5);c.shadowBlur=0;
      const dx=o.x2-x,dy=o.y2-y;for(let j=0;j<20;j++){const u=hsh(j,s),px=x+dx*u,py=y+dy*u,off=(hsh(j+4,s)-.5)*w*3*(1+k*2);c.globalAlpha=a;c.fillStyle=j%2?o.col:'#fff';c.beginPath();c.arc(px-dy/Math.hypot(dx,dy||1)*off,py+dx/Math.hypot(dx,dy||1)*off,1.5+2*a,0,T);c.fill()}
      gl(x,y,w*4,'#ffffff',a*.6);break}
    case 'ice':{/* 절대영도: 얼음 결정 파편 + 눈꽃 + 빙결 블록 */c.globalCompositeOperation='lighter';const rr=R0;
      c.globalAlpha=a*.5;c.fillStyle='rgba(160,230,255,.35)';c.strokeStyle='#dff8ff';c.lineWidth=2;c.beginPath();for(let j=0;j<6;j++){const an=j/6*T+.5;c.lineTo(x+Math.cos(an)*rr*1.25,y+Math.sin(an)*rr*1.25)}c.closePath();c.fill();c.stroke();
      c.save();c.translate(x,y);c.rotate(s+o.age*1.5);c.globalAlpha=a;c.strokeStyle='#e9fbff';c.shadowColor='#7fe0ff';c.shadowBlur=10;c.lineWidth=2;const sf=rr*(.6+k*.7);for(let j=0;j<6;j++){c.rotate(T/6);c.beginPath();c.moveTo(0,0);c.lineTo(sf,0);c.moveTo(sf*.55,0);c.lineTo(sf*.75,-sf*.18);c.moveTo(sf*.55,0);c.lineTo(sf*.75,sf*.18);c.stroke()}c.restore();
      for(let j=0;j<9;j++){const an=hsh(j,s)*T,d=rr*(.4+k*2.2*(.5+hsh(j+1,s))),sz=4+6*hsh(j+2,s);c.save();c.translate(x+Math.cos(an)*d,y+Math.sin(an)*d);c.rotate(an);c.globalAlpha=a;c.fillStyle=j%2?'#bdf3ff':'#ffffff';c.beginPath();c.moveTo(sz,0);c.lineTo(0,-sz*.35);c.lineTo(-sz*.6,0);c.lineTo(0,sz*.35);c.closePath();c.fill();c.restore()}
      gl(x,y,rr*1.6,'#9fe8ff',a*.4);break}
    case 'icefield':{c.globalCompositeOperation='lighter';const rr=R0*(.55+.45*Math.pow(Math.min(1,k*2.2),.5));gl(x,y,rr*1.1,'#8fe6ff',a*.38);gl(x,y,rr*.4,'#ffffff',a*.45);
      c.strokeStyle='#dff8ff';c.shadowColor='#6fd8ff';c.shadowBlur=18;c.lineWidth=3;c.globalAlpha=a*.9;c.beginPath();for(let j=0;j<=36;j++){const an=j/36*T+s,sp=j%2?.86:1.06+.06*hsh(j,s);c.lineTo(x+Math.cos(an)*rr*sp,y+Math.sin(an)*rr*sp)}c.stroke();
      const gr=Math.min(1,o.age/.2);for(let j=0;j<14;j++){const an=j/14*T+s*.7,ln=rr*(.45+.35*hsh(j,s))*gr,w=5+4*hsh(j+3,s);c.save();c.translate(x,y);c.rotate(an);c.globalAlpha=a*.85;const g2=c.createLinearGradient(0,0,ln,0);g2.addColorStop(0,'rgba(255,255,255,.95)');g2.addColorStop(1,'rgba(120,220,255,.25)');c.fillStyle=g2;c.beginPath();c.moveTo(rr*.12,0);c.lineTo(rr*.12+ln*.35,-w);c.lineTo(rr*.12+ln,0);c.lineTo(rr*.12+ln*.35,w);c.closePath();c.fill();c.restore()}
      c.save();c.translate(x,y);c.rotate(s+o.age*.8);c.globalAlpha=a;c.strokeStyle='#ffffff';c.lineWidth=3;const sf=rr*.36;for(let j=0;j<6;j++){c.rotate(T/6);c.beginPath();c.moveTo(0,0);c.lineTo(sf,0);for(const q of [.45,.72]){c.moveTo(sf*q,0);c.lineTo(sf*(q+.18),-sf*.16);c.moveTo(sf*q,0);c.lineTo(sf*(q+.18),sf*.16)}c.stroke()}c.restore();c.shadowBlur=0;
      for(let j=0;j<24;j++){const an=hsh(j+40,s)*T,d=rr*(.2+1.1*k*(.4+.6*hsh(j+41,s)));c.globalAlpha=a;c.fillStyle=j%3?'#cdf6ff':'#ffffff';c.beginPath();c.arc(x+Math.cos(an)*d,y+Math.sin(an)*d,1.5+2.5*a,0,T);c.fill()}break}
    case 'frostwave':{c.globalCompositeOperation='lighter';const rr=R0*Math.pow(k,.6);c.globalAlpha=a*.6;c.strokeStyle='#cff6ff';c.lineWidth=3;c.shadowColor='#6fd8ff';c.shadowBlur=16;c.beginPath();for(let j=0;j<=48;j++){const an=j/48*T,sp=j%2?.9:1.08;c.lineTo(x+Math.cos(an)*rr*sp,y+Math.sin(an)*rr*sp)}c.stroke();c.shadowBlur=0;
      for(let j=0;j<16;j++){const an=j/16*T+s;c.globalAlpha=a*.8;c.fillStyle='#eafcff';c.save();c.translate(x+Math.cos(an)*rr,y+Math.sin(an)*rr);c.rotate(an);c.beginPath();c.moveTo(12,0);c.lineTo(0,-4);c.lineTo(-6,0);c.lineTo(0,4);c.closePath();c.fill();c.restore()}gl(x,y,rr,'#7fdcff',a*.12);break}
    case 'zap':{c.globalCompositeOperation='lighter';c.strokeStyle='#e8f7ff';c.shadowColor=o.col;c.shadowBlur=14;c.lineWidth=2;c.globalAlpha=a;for(let j=0;j<4;j++){const an=hsh(j,s)*T,d=R0*(2+2*hsh(j+3,s));jag(x,y,x+Math.cos(an)*d,y+Math.sin(an)*d,6,6,s+j)}c.shadowBlur=0;gl(x,y,R0*1.8,o.col,a*.6);break}
    case 'ember':{c.globalCompositeOperation='lighter';for(let j=0;j<12;j++){const an=hsh(j,s)*T,d=R0*k*2.2*(.4+hsh(j+1,s));c.globalAlpha=a;c.fillStyle=['#fff1a0','#ff9a3a','#ff4a2a'][j%3];c.beginPath();c.arc(x+Math.cos(an)*d,y+Math.sin(an)*d-k*20,3*a+1,0,T);c.fill()}gl(x,y,R0*1.6,'#ff7a2a',a*.55);break}
    case 'clockhit':case 'clock':{c.globalCompositeOperation='lighter';const rr=R0*1.4;c.globalAlpha=a;c.strokeStyle='#fff2c4';c.lineWidth=5*a+1;c.shadowColor=o.col;c.shadowBlur=14;const st=s+k*4;c.beginPath();c.arc(x,y,rr,st,st+2.4);c.stroke();c.lineWidth=2;for(let j=0;j<12;j++){const an=j/12*T;c.beginPath();c.moveTo(x+Math.cos(an)*rr*.82,y+Math.sin(an)*rr*.82);c.lineTo(x+Math.cos(an)*rr*.98,y+Math.sin(an)*rr*.98);c.stroke()}c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(st*3)*rr*.7,y+Math.sin(st*3)*rr*.7);c.stroke();c.shadowBlur=0;gl(x,y,rr,o.col,a*.35);break}
    case 'maghit':case 'mag':{c.globalCompositeOperation='lighter';c.strokeStyle=o.col;c.lineWidth=2.4;c.shadowColor=o.col;c.shadowBlur=12;for(let j=0;j<3;j++){c.globalAlpha=a*(.9-j*.2);const rr=R0*(.8+j*.5+k);c.beginPath();c.ellipse(x,y,rr,rr*.45,s+j*1.05+k*2,0,T);c.stroke()}c.shadowBlur=0;gl(x,y,R0*1.6,'#bcd6ff',a*.5);break}
    case 'halo':{c.globalCompositeOperation='lighter';const rr=R0*(.8+.3*k);c.globalAlpha=a*.8;c.strokeStyle='#fff1c8';c.lineWidth=3;c.beginPath();c.ellipse(x,y,rr*1.3,rr*.45,-.35,0,T);c.stroke();c.strokeStyle=o.col;c.lineWidth=7;c.globalAlpha=a*.35;c.stroke();for(let j=0;j<10;j++){const an=j/10*T+o.age*3;c.globalAlpha=a;c.fillStyle='#fff';c.beginPath();c.arc(x+Math.cos(an)*rr*1.3*Math.cos(-.35)-Math.sin(an)*rr*.45*Math.sin(-.35),y+Math.cos(an)*rr*1.3*Math.sin(-.35)+Math.sin(an)*rr*.45*Math.cos(-.35),2,0,T);c.fill()}break}
    case 'pierce':case 'spark':case 'hitspark':default:{c.globalCompositeOperation='lighter';const n=o.t==='hitspark'?8:12;for(let j=0;j<n;j++){const an=hsh(j,s)*T,d=R0*(.3+k*1.8*(.5+hsh(j+1,s)));c.globalAlpha=a;c.strokeStyle=j%2?o.col:'#ffffff';c.lineWidth=2;c.beginPath();c.moveTo(x+Math.cos(an)*d*.6,y+Math.sin(an)*d*.6);c.lineTo(x+Math.cos(an)*d,y+Math.sin(an)*d);c.stroke()}
      c.globalAlpha=a*.8;c.strokeStyle=o.col;c.lineWidth=2.5;c.beginPath();c.arc(x,y,R0*(.4+k),0,T);c.stroke();gl(x,y,R0*1.2,o.col,a*.5)}}
    c.restore()}
  c.restore()}
/* 보유 중인 최종 진화 무기의 오라 (기체 주변) */
function evoAura(){const r=R;if(!r||!r.lv)return;const p=r.p,t=efxClock;c.save();c.globalCompositeOperation='lighter';
  if(r.lv[7]){for(const sg of [0,Math.PI]){const an=t*2.2+sg,x=p.x+Math.cos(an)*34,y=p.y+Math.sin(an)*34*.6;c.globalCompositeOperation='source-over';c.globalAlpha=.85;c.fillStyle='#05000c';c.beginPath();c.arc(x,y,5,0,T);c.fill();c.globalCompositeOperation='lighter';c.globalAlpha=.8;c.strokeStyle=sg?'#ff6ad5':'#ffd27a';c.lineWidth=2;c.beginPath();c.ellipse(x,y,10,4,an,0,T);c.stroke();gl(x,y,14,'#b07bff',.35)}}
  if(r.lv[24]){for(let j=0;j<6;j++){const an=j/6*T+t*.9,x=p.x+Math.cos(an)*40,y=p.y+Math.sin(an)*40;c.save();c.translate(x,y);c.rotate(an+t*2);c.globalAlpha=.75;c.fillStyle='#e6fbff';c.beginPath();c.moveTo(7,0);c.lineTo(0,-3);c.lineTo(-4,0);c.lineTo(0,3);c.closePath();c.fill();c.restore()}gl(p.x,p.y,52,'#7fdcff',.12)}
  if(r.lv[8]){for(let j=0;j<10;j++){const an=j/10*T+t*1.4,ln=8+4*Math.sin(t*6+j);c.globalAlpha=.55;c.strokeStyle=j%2?'#fff39e':'#ffb956';c.lineWidth=2;c.beginPath();c.moveTo(p.x+Math.cos(an)*30,p.y+Math.sin(an)*30);c.lineTo(p.x+Math.cos(an)*(30+ln),p.y+Math.sin(an)*(30+ln));c.stroke()}}
  c.restore()}
/* 수류탄 줍기 아이템 */
function grenPickDraw(){const r=R;if(!r||!r.grPick||!r.grPick.length)return;const im=HF('item_grenade');for(const g of r.grPick){const b=Math.sin(r.t*5)*3,bl=g.ttl<5&&Math.sin(r.t*14)<0;if(bl)continue;c.save();c.globalCompositeOperation='lighter';gl(g.x,g.y,30,'#ff9a3a',.5+.2*Math.sin(r.t*6));c.restore();
  if(im){c.drawImage(im,g.x-18,g.y-18+b,36,36)}else{c.save();c.font='26px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('💣',g.x,g.y+b);c.restore()}}}
{const base=evWorldDraw;evWorldDraw=function(...a){const res=base(...a);try{if(R){metSandwichDraw();grenPickDraw();evoAura();efxDraw()}}catch(err){console.error(err)}return res}}
/* 화면 HUD: 수류탄 개수 + 폭발 섬광 */
{const base=viewEnd;viewEnd=function(...a){const res=base(...a);try{const r=R;if(r&&mode==='play'){if(grenFlash>0){c.save();c.globalAlpha=grenFlash*1.6;c.fillStyle='#fff3d6';c.fillRect(0,0,W,H);c.restore()}
  if(r.gren>0&&!mmMobile()){c.save();const S=54,x=W-14-S,y=H-14-S,im=HF('item_grenade'),pulse=.5+.5*Math.sin(r.t*3);
    const g=c.createLinearGradient(0,y,0,y+S);g.addColorStop(0,'rgba(28,36,70,.92)');g.addColorStop(1,'rgba(10,14,32,.92)');c.fillStyle=g;c.beginPath();c.roundRect(x,y,S,S,14);c.fill();
    c.shadowColor='#ffb04a';c.shadowBlur=8+6*pulse;c.strokeStyle='rgba(255,196,110,.9)';c.lineWidth=1.6;c.beginPath();c.roundRect(x+.5,y+.5,S-1,S-1,14);c.stroke();c.shadowBlur=0;
    c.strokeStyle='rgba(255,255,255,.08)';c.beginPath();c.roundRect(x+4,y+4,S-8,S-8,10);c.stroke();
    c.save();c.globalCompositeOperation='lighter';const rg=c.createRadialGradient(x+S/2,y+S/2,2,x+S/2,y+S/2,S*.45);rg.addColorStop(0,`rgba(255,170,80,${.25+.15*pulse})`);rg.addColorStop(1,'rgba(255,170,80,0)');c.fillStyle=rg;c.fillRect(x,y,S,S);c.restore();
    if(im)fitDraw(im,x+S/2,y+S/2-2,S*.72);else{c.font='26px system-ui';c.textAlign='center';c.fillText('💣',x+S/2,y+S/2+9)}
    c.fillStyle='#ffb04a';c.beginPath();c.arc(x+S-6,y+6,10,0,T);c.fill();c.fillStyle='#1a0f00';c.font='900 12px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(r.gren,x+S-6,y+6.5);
    c.font='800 10px system-ui';c.textBaseline='alphabetic';const hint=L('G · 우클릭','G · R-click'),hw=c.measureText(hint).width+12;c.fillStyle='rgba(6,12,28,.85)';c.beginPath();c.roundRect(x+S/2-hw/2,y-17,hw,15,7);c.fill();c.fillStyle='#ffe2b0';c.fillText(hint,x+S/2,y-6);c.restore()}}}catch(err){console.error(err)}return res}}
{const st=document.createElement('style');st.textContent=`
#stages.sgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px}
#stages .scard{position:relative;height:96px;padding:0;margin:0;overflow:hidden;border-radius:12px;border:2px solid #23395a;background:#08121f;text-align:left;display:block;width:100%}
#stages .scard .sbg{position:absolute;inset:0;background-size:cover;background-position:center;filter:saturate(1.15) brightness(.72);transition:transform .4s}
#stages .scard:hover .sbg{transform:scale(1.06)}
#stages .scard .sboss{position:absolute;right:2px;bottom:2px;height:84px;max-width:55%;object-fit:contain;filter:drop-shadow(0 0 8px rgba(0,0,0,.9)) drop-shadow(0 0 6px #ff4a5a88)}
#stages .scard .sname{position:absolute;left:0;right:0;bottom:0;padding:18px 9px 6px;background:linear-gradient(transparent,rgba(3,8,20,.92));display:block}
#stages .scard .sname b{display:block;color:#fff;font-size:14px;text-shadow:0 1px 3px #000;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#stages .scard .sname small{display:block;color:#ffb3b8;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#stages .scard.sel{border-color:#ffd27a;box-shadow:0 0 14px #ffd27a99}
#stages .scard.locked{opacity:1}#stages .scard.locked .sbg{filter:grayscale(1) brightness(.32)}#stages .scard.locked .sboss{filter:brightness(0) drop-shadow(0 0 3px #7ab8ff)}#stages .scard.locked small{color:#9fb3cc}
#stages .scard .slock{font-style:normal;position:absolute;right:8px;top:-62px;font-size:20px}
.sicon img{width:40px;height:40px;object-fit:contain;display:block;filter:drop-shadow(0 0 4px rgba(120,200,255,.35))}
.metabox .mhead{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin:10px 0 6px}.metabox .mhead b{font-size:15px;color:#ffe9b0}.metabox .mhead small{opacity:.75}
.mgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:8px}
.mcard{position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 7px 7px;border-radius:12px;background:linear-gradient(180deg,#13264a,#0a1630);border:1px solid #2a4570;overflow:hidden;text-align:center}
.mcard .mic{width:46px;height:46px;display:flex;align-items:center;justify-content:center}.mcard .mic img{width:46px;height:46px;object-fit:contain}.mcard .memo{font-size:30px}
.mcard .mt{font-size:12px;line-height:1.25;min-height:30px;color:#e3ecff;display:flex;align-items:center}
.mcard .mpb{width:100%;height:6px;border-radius:3px;background:#0c1a33;overflow:hidden}.mcard .mpb i{display:block;height:100%;background:linear-gradient(90deg,#3fd0ff,#9dffc9)}
.mcard .mpt{font-size:11px;opacity:.75}.mcard .mrw{font-size:12px;font-weight:700;color:#ffd27a}
.mcard .mget{width:100%;margin-top:3px;padding:5px 0;border-radius:8px;border:1px solid #2a4570;background:#0c1a33;color:#8aa0c0;font-weight:700;font-size:12px}
.mcard .mget.can{background:linear-gradient(180deg,#ffd86b,#ff9f2a);color:#3a1a00;border-color:#ffe39a;box-shadow:0 0 10px #ffb44a88;animation:mpulse 1.2s infinite}
@keyframes mpulse{50%{transform:scale(1.05)}}
.mcard.can{border-color:#ffd27a;box-shadow:0 0 10px #ffd27a44 inset}
.mcard.claimed .mic,.mcard.claimed .mt,.mcard.claimed .mpb,.mcard.claimed .mpt,.mcard.claimed .mrw{opacity:.45}
.mcard .mstamp{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%) rotate(-16deg);border:3px double #ff3b4a;color:#ff3b4a;border-radius:10px;padding:2px 8px;font-weight:900;font-size:18px;letter-spacing:1px;background:rgba(40,6,10,.72);text-shadow:0 0 6px #ff3b4a66;white-space:nowrap;pointer-events:none}
#grenW{position:absolute;right:0;bottom:0;width:0;height:0;z-index:30}body.mobile #grenW{position:fixed}#grenB{position:absolute;right:14px;bottom:150px;width:62px;height:62px;border-radius:50%;border:2px solid #ffb04a;background:radial-gradient(circle at 35% 30%,#5a3410,#1a0e04);color:#ffe2b0;font-size:16px;font-weight:800;box-shadow:0 0 14px #ff9a3a88;touch-action:none}
#grenB[hidden]{display:none}`;document.head.append(st)}
/* ── 7) 숨겨진 통로: 몬스터 전멸 시 출구 즉시 개방 + 중간보스 '포탈 지배자' ── */
{const base=hidEnter;hidEnter=function(...a){const res=base(...a);try{const r=R,h=r&&r.hid;if(!h||h.open==null)return res;const p=r.p,e=spawn3(1);
  if(e){const a0=rand(T);e.x=p.x+Math.cos(a0)*380;e.y=p.y+Math.sin(a0)*380;e.hidW=true;e.portalLord=true;e.r=30;e.hp=e.max=Math.round(e.max*4.5);e.armor=.25;e.plT=2.5;e.plRing=3.5;h.lord=true;(h.wave??=[]).push(e);h.waveN=(h.waveN||0)+1}
  warn(`숨겨진 구역 · 포탈 지배자 출현! 몬스터 ${h.waveN}마리를 모두 처치하면 출구가 바로 열림 (늦어도 ${HID_EXIT_T}초 뒤)`,`Hidden sector · the Portal Lord appears! Defeat all ${h.waveN} foes to open the exit at once (or wait ${HID_EXIT_T}s)`);try{play('Boss_Alert',.45,1)}catch{}}catch(err){console.error(err)}return res}}
{const base=hidTick2;hidTick2=function(dt){try{const r=R,h=r&&r.hid;if(h&&h.open!=null&&h.exitReal&&r.t<h.open&&r.t>h.t0+1&&!r.foes.some(e=>e.hidW&&e.hp>0)){h.open=r.t;h.early=true}}catch(err){console.error(err)}
  const res=base(dt);try{const r=R,h=r&&r.hid;if(h&&h.early&&!h.earlyMsg){h.earlyMsg=true;warn('모두 처치! 출구 포탈이 바로 열렸습니다 · 가장자리 표시를 따라가세요','All foes down! The exit portal is open — follow the edge marker')}
  if(r&&h){for(const e of r.foes){if(!e.portalLord||e.hp<=0)continue;const p=r.p;e.plT-=dt;e.plRing-=dt;
    if(e.plT<=0){e.plT=6+rand(2);efxAdd({t:'bh',x:e.x,y:e.y,r:70,life:.7,col:'#b57cff',pur:true});const a=rand(T);e.x=p.x+Math.cos(a)*230;e.y=p.y+Math.sin(a)*230;efxAdd({t:'bh',x:e.x,y:e.y,r:80,life:.8,col:'#b57cff',pur:true});try{play('Corona_Burst',.25,.5)}catch{}}
    if(e.plRing<=0){e.plRing=3.2;const a=Math.atan2(p.y-e.y,p.x-e.x),n=12;for(let k=0;k<n;k++)ball(e,a+k*T/n+(k%2?.13:0),150,'mage')}}}}catch(err){console.error(err)}return res}}
function portalLordDraw(){const r=R;if(!r||!r.hid)return;for(const e of r.foes){if(!e.portalLord||e.hp<=0)continue;const t=r.t;c.save();c.globalCompositeOperation='lighter';
  for(let j=0;j<4;j++){c.globalAlpha=.5-j*.1;c.strokeStyle=j%2?'#ff6ad5':'#9a6bff';c.lineWidth=4-j*.6;const rr=e.r*1.9+j*7,st=t*(2+j*.4)+j;c.beginPath();c.ellipse(e.x,e.y,rr,rr*.55,.3,st,st+3.6);c.stroke()}
  gl(e.x,e.y,e.r*2.4,'#8a4dff',.28);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.font='bold 13px system-ui,sans-serif';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#14002a';const nmT=L('포탈 지배자','Portal Lord');c.strokeText(nmT,e.x,e.y-e.r-16);c.fillStyle='#e2c4ff';c.fillText(nmT,e.x,e.y-e.r-16);c.restore()}}
{const base=evWorldDraw;evWorldDraw=function(...a){const res=base(...a);try{portalLordDraw()}catch(err){console.error(err)}return res}}
/* ===== END ROUND O BLOCK ===== */
