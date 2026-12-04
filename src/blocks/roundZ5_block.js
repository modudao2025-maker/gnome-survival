
/* ===== ROUND Z5 : 12/5 피드백 — 장비 슬롯·진화 정리 · 완성 보상 · 궤적 표시 정리 · 퀘스트 안내선 · 잭팟 보정 · 보스 전 숨 고르기 · 진동 설정 ===== */
/* ---- 1) 슬롯 판정 보정: 실제로 빈칸이 있는데 '가득' 창이 뜨던 문제 → 빈칸이면 바로 장착 ---- */
const slotCap=i=>isAcc(i)?7:6,slotUsed=i=>isAcc(i)?slot(ACC):slot(WPN)+slot(EVO);
const catDone=isA=>{const ids=isA?ACC.filter(i=>R.lv[i]>0):[...WPN,...EVO].filter(i=>R.lv[i]>0);return ids.length>=(isA?7:6)&&ids.every(i=>R.lv[i]>=maxLv(i)||(!isA&&EVO.includes(i)))};
/* 장비가 완성된 종류(칸 가득 + 전부 최대)는 새 장비 후보에서 뺌 */
{const base=equipCands;equipCands=function(src,...a){const out=base(src,...a);try{if(!R)return out;const dw=catDone(false),da=catDone(true);return out.filter(c=>!(c.isNew&&((isAcc(c.i)&&da)||(!isAcc(c.i)&&dw))))}catch{return out}}}
/* 같은 진화 무기로 가는 조합이 둘 이상 준비돼도 카드는 하나만 */
{const base=eligible;eligible=function(...a){const l=base(...a),seen=new Set();return l.filter(f=>{if(seen.has(f[2]))return false;seen.add(f[2]);return true})}}
try{const base=chestEligible;chestEligible=function(...a){const l=base(...a),seen=new Set();return l.filter(f=>{if(seen.has(f[2]))return false;seen.add(f[2]);return true})}}catch{}
/* 지도 장비: 빈칸이면 바로 장착 · 완성된 종류면 경험치로 바꿈 · [그대로 두기]를 누르면 그 장비는 사라짐 */
{const base=mapSwap;mapSwap=function(v){const r=R,id=v.id;try{lvFix(r);
    if(!(r.lv[id]>0)&&slotUsed(id)<slotCap(id)){r.lv[id]=1;if(id===PHX)r.charges=2;v.used=true;r.notice=L('발견: ','Found: ')+nm(names[id])+' Lv1';r.until=r.t+3;play('Weapon_Level_Up',.4,.1)||sfx('pick');stamp();return}
    if(catDone(isAcc(id))){v.used=true;xpAdd(8);r.notice=L(`${nm(names[id])}: 장비가 모두 완성되어 경험치 +8`,`${nm(names[id])}: build complete · XP +8`);r.until=r.t+3;return}}catch(err){console.error(err)}
  return base(v)}}
{const base=replaceFlow;replaceFlow=function(newId,back,apply){const isMap=mode==='swap';const res=base(newId,isMap?()=>{const r=R;back();try{const v=r.sites.find(s=>!s.used&&s.id===newId&&s.declined);if(v){v.used=true;r.notice=L(`${nm(names[newId])}: 고르지 않아 사라졌습니다`,`${nm(names[newId])}: left behind and vanished`);r.until=r.t+3}}catch{}}:back,apply);
  try{const d=$('pop'),h=d&&d.querySelector('h2');if(h){const isA=isAcc(newId);h.textContent=isA?L(`액세서리 ${slotUsed(newId)}/7칸 · 교체할 액세서리 선택`,`Accessories ${slotUsed(newId)}/7 · choose one to replace`):L(`무기 ${slotUsed(newId)}/6칸 · 교체할 무기 선택`,`Weapons ${slotUsed(newId)}/6 · choose one to replace`)}
    if(isMap&&d){const p=document.createElement('p');p.className='why';p.textContent=L('[그대로 두기]를 누르면 이 장비는 사라집니다.','If you keep your gear, this item vanishes.');d.insertBefore(p,d.querySelector('.swaplist'))}}catch{}return res}}
/* ---- 2) 완성 보상: 무기 6개·액세서리 7개가 모두 최대라 더 올릴 게 없을 때의 레벨업 ---- */
const DONE_RW=[['hp','✚','영구 최대 체력 +0.1','Permanent max HP +0.1','이번 출격에도 바로 적용 · 다음 출격부터 계속','Applies now and on every future flight'],
  ['stat','✦','영구 능력치 아주 조금 ↑','Tiny permanent stat boost','공격력·이동 속도·치명타 중 하나 +0.1%','+0.1% to damage, speed or crit'],
  ['gold','₿','골드 +40 ₿','+40 ₿ gold','정비 상점에서 쓰는 영구 재화','Permanent currency for the upgrade shop'],
  ['g','G','G +0.01 (이 기기)','G +0.01 (this device)','게스트 G · 이어하기·기체·정비 상점에 사용 · 출금 불가','Guest G · for continues, hulls and shop · not withdrawable']];
function permX(){const pm=permGet();pm.hpx??=0;pm.atkx??=0;pm.spdx??=0;pm.critx??=0;return pm}
{const base=launch;launch=function(training,...a){const res=base(training,...a);try{const r=R;if(r&&r.t<1&&!drill){const pm=permX();const hx=Math.floor(pm.hpx+1e-6);if(hx){r.p.max+=hx;r.p.hp+=hx}r.hpFrac=pm.hpx-hx;r.permAtk=(r.permAtk||0)+pm.atkx/100;r.permSpd=(r.permSpd||0)+pm.spdx/100;r.permCrit=pm.critx/100}}catch(err){console.error(err)}return res}}
{const base=hit;hit=function(e,n,raw=false,...a){const r=R;if(r&&!raw&&r.permCrit&&Math.random()<r.permCrit)n*=1.8;return base(e,n,raw,...a)}}
boostMenu=function(){mode='pick';R.choice=true;const r=R;const d=modal(L('완성 보상','Mastery reward'),L('모든 무기와 액세서리가 최대입니다. 영구 보상 하나를 고르세요.','Every weapon and accessory is maxed. Pick a permanent reward.'));
  const st=document.createElement('div');st.className='vertical';d.append(st);
  for(const [k,ic,ko,en,sko,sen] of DONE_RW)button(st,`<span class="sicon">${ic}</span><span><b>${L(ko,en)}</b><small>${L(sko,sen)}</small></span>`,()=>doneTake(k),'card');
  button(d,L('건너뛰기','Skip'),()=>skipPick());stamp()};
function doneTake(k){const r=R;if(!r||!r.choice||mode!=='pick')return;const pm=permX();let msg='';
  if(k==='hp'){if(!drill)pm.hpx=Math.round((pm.hpx+.1)*10)/10;r.hpFrac=(r.hpFrac||0)+.1;if(r.hpFrac>=1-1e-6){r.hpFrac-=1;r.p.max+=1;r.p.hp=Math.min(r.p.max,r.p.hp+1)}msg=L(`영구 최대 체력 +0.1 (누적 +${pm.hpx.toFixed(1)})`,`Permanent max HP +0.1 (total +${pm.hpx.toFixed(1)})`)}
  else if(k==='stat'){const o=['atkx','spdx','critx'][Math.floor(Math.random()*3)];if(!drill)pm[o]=Math.round((pm[o]+.1)*10)/10;if(o==='atkx')r.permAtk=(r.permAtk||0)+.001;else if(o==='spdx')r.permSpd=(r.permSpd||0)+.001;else r.permCrit=(r.permCrit||0)+.001;
    const nmx={atkx:L('공격력','Damage'),spdx:L('이동 속도','Speed'),critx:L('치명타','Crit')}[o];msg=L(`영구 ${nmx} +0.1% (누적 +${pm[o].toFixed(1)}%)`,`Permanent ${nmx} +0.1% (total +${pm[o].toFixed(1)}%)`)}
  else if(k==='gold'){gain(40);msg='+40 ₿'}
  else if(k==='g'){const u=10000;r.gRunU=(r.gRunU||0)+u;if(!drill){P.gLocalU=(P.gLocalU||0)+u}msg=L('G +0.01 (이 기기 게스트 G)','G +0.01 (guest G on this device)')}
  try{save()}catch{}r.offers=null;r.choice=false;close();mode='play';r.notice='✦ '+msg;r.until=r.t+3;play('Rare_Reward',.45,.2)||sfx('pick');stamp();ui()}
/* ---- 3) 몬스터 궤적 표시 정리: 긴 조준선·돌진 경로선 대신 몬스터 몸에 짧은 경고 표시만 ---- */
function aimPip(x,y,ang,rad,col){const r=R,k=.5+.5*Math.sin(r.t*18);c.save();c.globalAlpha=.55+.4*k;c.strokeStyle=col;c.lineWidth=2;c.beginPath();c.arc(x,y,rad+6+2*k,0,T);c.stroke();
  c.translate(x,y);c.rotate(ang);c.fillStyle=col;c.shadowColor=col;c.shadowBlur=8;c.beginPath();c.moveTo(rad+22,0);c.lineTo(rad+9,-7);c.lineTo(rad+12,0);c.lineTo(rad+9,7);c.closePath();c.fill();c.restore()}
nkWarn=function(){const r=R;if(!r)return;c.save();
  for(const f of r.fogs||[]){const ready=r.t-f.born>.6;c.globalAlpha=(ready?.32:.14)*Math.min(1,f.life/1.5);c.fillStyle='#5dff4a';c.beginPath();c.arc(f.x,f.y,f.rad,0,T);c.fill()}
  for(const e of r.foes){if(!e.nk)continue;
    if(e.nk==='laser'&&e.st==='fire'){c.globalAlpha=.95;c.strokeStyle='#ff4d6d';c.lineWidth=24;c.beginPath();c.moveTo(e.x,e.y);c.lineTo(e.x+Math.cos(e.ang)*900,e.y+Math.sin(e.ang)*900);c.stroke();c.strokeStyle='#fff';c.lineWidth=6;c.stroke()}
    else if(e.nk==='flame'&&e.st==='fire'){try{flameFx(e)}catch{}}
    else if(e.st==='aim'&&e.ang!=null&&['laser','flame','gatling','knight'].includes(e.nk)){c.globalAlpha=1;aimPip(e.x,e.y,e.ang,e.r||10,{laser:'#ff4d6d',flame:'#ffb36b',gatling:'#ffd84a',knight:'#c8d6ff'}[e.nk])}}
  c.globalAlpha=1;try{misFxDraw();for(const m of r.mis||[])misDraw(m)}catch{}c.restore()};
warnTop=function(){const r=R;if(!r)return;c.save();c.lineWidth=2;for(const m of r.marks||[]){c.globalAlpha=.9;c.strokeStyle='#ff5a3c';c.setLineDash([7,5]);c.beginPath();c.arc(m.x,m.y,m.rad,0,T);c.stroke()}c.setLineDash([]);c.restore()};
chargeDraw=function(){const r=R;for(const e of r.foes){const c2=e.chg;if(c2&&(c2.st==='wind'||c2.st==='dash')){if(c2.st==='wind')aimPip(e.x,e.y,c2.a,e.r||10,'#ff4d5e');bubble(e.x,e.y-e.r*1.5,nm(c2.txt),'#d0102a')}if(e.taunt)bubble(e.x,e.y-e.r*1.8-8,nm(e.taunt.txt),'#7a2ad0')}};
/* ---- 4) 안내 빛길(새 디자인) + 비콘 과제 목표(전지·드론·중계기) 표시 ---- */
function guideBeam(x0,y0,x1,y1,rgb,t,strong){const dx=x1-x0,dy=y1-y0,L0=Math.hypot(dx,dy);if(L0<10)return;const a=Math.atan2(dy,dx),ux=dx/L0,uy=dy/L0,nx=-uy,ny=ux;c.save();c.lineCap='round';
  /* 1. 어두운 바닥 그림자 (밝은 배경에서도 보이게) */
  c.strokeStyle='rgba(2,6,14,.45)';c.lineWidth=strong?16:12;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();
  /* 2. 끝으로 갈수록 가늘어지는 빛의 띠 */
  c.globalCompositeOperation='lighter';const w0=strong?15:11,w1=4;const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,`rgba(${rgb},.38)`);g.addColorStop(.7,`rgba(${rgb},.22)`);g.addColorStop(1,`rgba(${rgb},.08)`);c.fillStyle=g;
  c.beginPath();c.moveTo(x0+nx*w0,y0+ny*w0);c.lineTo(x1+nx*w1,y1+ny*w1);c.lineTo(x1-nx*w1,y1-ny*w1);c.lineTo(x0-nx*w0,y0-ny*w0);c.closePath();c.fill();
  /* 3. 가운데 밝은 실선 */
  const g2=c.createLinearGradient(x0,y0,x1,y1);g2.addColorStop(0,'rgba(255,255,255,.95)');g2.addColorStop(.25,`rgba(${rgb},.95)`);g2.addColorStop(1,`rgba(${rgb},.35)`);c.strokeStyle=g2;c.lineWidth=2.4;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();
  /* 4. 목표 쪽으로 흐르는 빛 알갱이 (혜성 꼬리) */
  const step=150,off=(t*260)%step;for(let s=off;s<L0;s+=step){const fa=1-s/L0*.6,px=x0+ux*s,py=y0+uy*s,tl=38;const cg=c.createLinearGradient(px-ux*tl,py-uy*tl,px,py);cg.addColorStop(0,`rgba(${rgb},0)`);cg.addColorStop(1,`rgba(255,255,255,${.95*fa})`);c.strokeStyle=cg;c.lineWidth=4;c.beginPath();c.moveTo(px-ux*tl,py-uy*tl);c.lineTo(px,py);c.stroke();
    const rg=c.createRadialGradient(px,py,0,px,py,10);rg.addColorStop(0,`rgba(255,255,255,${fa})`);rg.addColorStop(1,`rgba(${rgb},0)`);c.fillStyle=rg;c.beginPath();c.arc(px,py,10,0,T);c.fill()}
  c.restore()}
function targetMark(x,y,rgb,icon,t,label){c.save();const k=(t*1.2)%1;c.globalCompositeOperation='lighter';
  const pg=c.createLinearGradient(x,y-160,x,y);pg.addColorStop(0,`rgba(${rgb},0)`);pg.addColorStop(1,`rgba(${rgb},.35)`);c.fillStyle=pg;c.fillRect(x-9,y-160,18,160);
  c.strokeStyle=`rgba(${rgb},${.9*(1-k)})`;c.lineWidth=3;c.beginPath();c.arc(x,y,24+k*46,0,T);c.stroke();
  c.globalCompositeOperation='source-over';c.translate(x,y);c.rotate(t*1.6);c.strokeStyle=`rgb(${rgb})`;c.lineWidth=2.5;for(let q=0;q<4;q++){c.beginPath();c.arc(0,0,30,q*Math.PI/2+.25,q*Math.PI/2+1.3);c.stroke()}c.rotate(-t*1.6);
  if(label){c.font='900 12px system-ui';c.textAlign='center';const w=c.measureText(label).width+16;c.fillStyle='#061226e6';c.beginPath();c.roundRect(-w/2,-60,w,20,10);c.fill();c.strokeStyle=`rgba(${rgb},.9)`;c.lineWidth=1.2;c.stroke();c.fillStyle='#fff';c.fillText(label,0,-46)}c.restore()}
function questGuide(){const r=R;if(!r||!r.route||mode!=='play'&&mode!=='pause')return;let b;try{b=rtNext(r)}catch{return}if(!b||!b.q)return;const q=b.q,p=r.p,t=r.t,near=arr=>arr.slice().sort((a,o)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(o.x-p.x,o.y-p.y))[0];
  let tg=null,lab='',all=[];if(q.tp==='cells'){all=q.cells.filter(o=>!o.got);tg=near(all);lab=L(`⚡ 전지 ${q.have}/${q.need}`,`⚡ Cell ${q.have}/${q.need}`)}else if(q.tp==='chase'){tg=q.dr;lab=L(`✦ 드론 ${q.have}/${q.need}`,`✦ Drone ${q.have}/${q.need}`)}else if(q.tp==='pylons'){all=q.pyl.filter(o=>!o.on);tg=near(all);lab=L('⌖ 중계기','⌖ Relay')}
  if(!tg)return;for(const o of all)if(o!==tg)targetMark(o.x,o.y,'157,255,230','',t+1,'');const d=Math.hypot(tg.x-p.x,tg.y-p.y);if(d>70){const a=Math.atan2(tg.y-p.y,tg.x-p.x);guideBeam(p.x+Math.cos(a)*50,p.y+Math.sin(a)*50,tg.x-Math.cos(a)*30,tg.y-Math.sin(a)*30,'255,232,140',t,0)}
  targetMark(tg.x,tg.y,'255,232,140','',t,lab)}
{const base=warningArt;warningArt=function(...a){const res=base(...a);try{questGuide()}catch(err){console.error(err)}return res}}
/* ---- 5) 잭팟 보정: 확률 5%→9%, 출격 중 상자를 5번 열 때까지 한 번도 안 터지면 다음 상자는 반드시 잭팟 ---- */
{const base=openBox;openBox=function(...a){const r=R;try{if(r&&!drill&&mode==='play'&&!r.jpBusy&&(r.jpN|0)<2&&r.t>(r.jpCool||0)){r.boxN=(r.boxN|0)+1;const force=!(r.jpN|0)&&r.boxN>=6;if(force||Math.random()<.045){r.jpN=(r.jpN|0)+1;r.jpCool=r.t+45;r.jpBusy=true;if(force)r.jpForce=true;return jpBox(()=>base(...a))}}}catch(err){console.error(err);if(r)r.jpBusy=false}return base(...a)}}
{const base=jpRoll;jpRoll=function(){const r=R;if(r&&r.jpForce){r.jpForce=false;return 'jackpot'}return base()}}
/* ---- 6) 보스 전 숨 고르기: '보스까지 1분' 경고부터 보스 등장까지 적 수 절반 · 체력 -30% ---- */
const preBoss=r=>r&&!drill&&!r.boss&&runDur()===CAMPAIGN&&r.t>=bossT()-60&&r.t<bossT();
{const base=spawn3;spawn3=function(type=0,...a){const r=R,n0=r?r.foes.length:0;const res=base(type,...a);try{if(type===0&&preBoss(r)&&r.foes.length>n0){const e=r.foes[n0];if(e&&!e.b&&!e.m&&!e.cmd){if(Math.random()<.5){r.foes.splice(n0,1);return null}e.hp*=.7;e.max*=.7}}}catch{}return res}}
{const base=battleTick;battleTick=function(dt,...a){const res=base(dt,...a);try{const r=R;if(r&&preBoss(r)&&mode==='play'){if(r.pbSeen!==true){r.pbSeen=true;qBanner(L('🛡 보스 출현 1분 전','🛡 Boss in 1 minute'),L('적이 잠시 잦아듭니다 · 체력을 채우고 장비를 정비하세요','The swarm thins out · heal up and get ready'),'#9fd8ff',3.4)}}}catch{}return res}}
/* ---- 7) 진동 설정: 기본 켜짐 · 일시정지 창에서 끄기/시험 ---- */
if(OPTS.vib===undefined)OPTS.vib=true;if(OPTS.ttSwap===undefined)OPTS.ttSwap=true;
{const base=pauseExtras;pauseExtras=function(d){base(d);try{if(!(COARSE||isMob()))return;const row=d.querySelector('.optrow')||d;const b=button(row,'',()=>{optSet('vib',OPTS.vib===false);lab();if(OPTS.vib)try{navigator.vibrate&&navigator.vibrate([120,60,160])}catch{}});
  const lab=()=>{b.textContent=L('진동 · ','Vibration · ')+(OPTS.vib!==false?L('켜짐 (누르면 시험 진동)','ON (tap to test)'):L('꺼짐','OFF'))};lab();
  const n=document.createElement('p');n.className='why';n.textContent=navigator.vibrate?L('진동이 안 느껴지면 휴대폰 설정 → 소리 및 진동 → 진동 세기(터치·알림)가 켜져 있는지 확인해 주세요. 웹페이지는 휴대폰의 무음/진동 모드를 직접 바꿀 수 없습니다.','If you feel nothing, check your phone’s vibration intensity settings. Web pages cannot change the phone’s silent/vibrate mode.'):L('이 브라우저(아이폰 Safari 등)는 웹 진동을 지원하지 않습니다.','This browser (e.g. iPhone Safari) does not support web vibration.');row.after(n)}catch(err){console.error(err)}}}
