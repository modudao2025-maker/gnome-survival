/* ===== ROUND K : 미니게임 참가 선택 · 불사조 코어 재등장 · 보스 등장 컷인(시간 정지) · 격파 슬로모션 · 위기 경고 ===== */
/* ── 1) 미니게임 게이트: 자동 시작 대신 '참가 / 건너뛰기' 선택 (전투 시간은 멈춤) ── */
const MINI_INFO={galaga:[['🚀','화면을 끌어 이동 · 누르는 동안 자동 발사 · 3웨이브 돌파','Drag to move · auto-fire while touching · clear 3 waves']],race:[['🏁','2바퀴 경주 · 드리프트 터보 · 아이템전','2 laps · drift turbo · item battle']],tetris:[['🧩','몬스터와 1:1 대전 · 줄을 지워 방해 줄 보내기 · 150초','1v1 vs a monster · send garbage · 150 s']]};
function miniAsk(kind,label){const r=R;mode='miniask';keys.clear();const d=modal(nm(label)+L(' — 도전할까요?',' — take the challenge?'),L('참가는 선택입니다. 고르는 동안 전투 시간은 멈춰 있습니다.','Optional. The battle clock is paused while you choose.'));
  const inf=MINI_INFO[kind][0],p1=document.createElement('p');p1.className='miniinfo';p1.innerHTML=`<b>${inf[0]} ${L(inf[1],inf[2])}</b><br>${L('🏆 1위: 보물상자 2개 + 번개 + 40 ₿ · 2~3위: 보물상자 + 20 ₿ · 그 외: 10 ₿','🏆 1st: 2 vaults + lightning + 40 ₿ · 2nd–3rd: vault + 20 ₿ · else: 10 ₿')}<br><small>${L('져도 불이익 없음 · 건너뛰면 보상 없이 전투 계속','No penalty for losing · skipping continues the battle with no reward')}</small>`;d.append(p1);
  const row=document.createElement('div');row.className='minirow';d.append(row);
  button(row,L('▶ 참가','▶ Play'),()=>{if(mode!=='miniask'||R!==r)return;mode='race';close();keys.clear();mmOpen(kind,{campaign:true,onEnd:raceReward})},'go');
  button(row,L('건너뛰기 · 전투 계속','Skip · keep fighting'),()=>{if(mode!=='miniask'||R!==r)return;mode='play';close();keys.clear();r.p.inv=Math.max(r.p.inv,1.5);r.notice=L('미니게임을 건너뛰었습니다','Mini-game skipped');r.until=r.t+2.5;stamp();ui()})}
$('dlg').addEventListener('close',()=>{if(mode==='miniask'&&R)mode='play'});
{const st=document.createElement('style');st.textContent=`#pop .miniinfo{line-height:1.55;font-size:14px}#pop .miniinfo small{color:#9fb4cc}#pop .minirow{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:10px}#pop .minirow button{padding:12px 18px;font-size:16px;border-radius:12px}#pop .minirow button.go{font-weight:800;min-width:150px}`;document.head.append(st)}
raceGateTick=function(dt){const r=R;if(!r||drill||r.ended||r.practice||r.met&&r.met.practice)return;r.ev.mini??=0;const idx=r.ev.mini;if(idx>=MINI_AT.length)return;const [at,kind,label]=MINI_AT[idx];
  if(r.t<(r.miniDue??at))return;const busy=r.met||r.hid||r.cmdId||r.esc||r.boss&&!r.bossDown||r.bossWarned&&!r.bossDown;
  if(busy){if(r.miniDue==null)warn(`${label[0]} 게이트 접근 · 전투가 끝나면 열림`,`${label[1]} gate ahead · opens after this fight`);r.miniDue=r.t+3;return}
  if(!r.raceGate){r.raceGate={t:2.5,label};warn(`${label[0]} 게이트 발견!`,`${label[1]} gate found!`);return}
  r.raceGate.t-=dt;if(r.raceGate.t<=0){r.raceGate=null;r.ev.mini++;r.miniDue=null;if(kind==='race')r.ev.race=1;stamp();miniAsk(kind,label)}};

/* ── 2) 불사조 코어: 2회를 다 쓰면 사라지지만, 조합(혜성 작살 → 성운 관통포)이 아직 남아 있으면 확률로 불씨가 되살아나 다시 등장 ── */
{const base=revive;revive=function(){const r=R,lv=r?r.lv[PHX]:0,ok=base();if(ok&&r&&r.phxSpent){r.phxLvKeep=Math.max(r.phxLvKeep||0,lv);r.phxRoll=r.t+45}return ok}}
{const base=grant;grant=function(i,src){const r=R,fresh=r&&i===PHX&&!r.lv[PHX]&&r.phxBack>0&&r.phxLvKeep>0;const ok=base(i,src);if(ok&&fresh){r.lv[PHX]=Math.max(r.lv[PHX],Math.min(maxLv(PHX),r.phxLvKeep));r.charges=1;r.phxLvKeep=0}return ok}}
function phxTick(){const r=R;if(!r||drill||!r.phxSpent||r.lv[22]>0||(r.phxBack||0)>=2)return;r.phxRoll??=r.t+45;if(r.t<r.phxRoll)return;
  /* 45초마다 판정: 혜성 작살을 들고 있으면 50%, 아니면 25% */
  if(Math.random()<(r.lv[10]>0?.5:.25)){r.phxSpent=false;r.phxBack=(r.phxBack||0)+1;r.phxRoll=null;
    warn('🔥 불사조의 불씨가 되살아났다 — 레벨업·보물상자에 불사조 코어가 다시 나옵니다 (레벨 유지 · 부활 1회)','🔥 The phoenix ember rekindled — Phoenix core can appear again (level kept · 1 revive)');try{play('Rare_Reward',.5,1)}catch{}stamp()}
  else r.phxRoll=r.t+45}

/* ── 3) 보스·지휘관 등장 컷인: 시간이 멈추고 큰 초상 + 이름 + 경고 띠 (2.2초, 탭하면 넘김) ── */
function cineStart(e,title,name,col){const r=R;if(!r||drill)return;const vd=typeof hfVideoStart==='function'&&hfVideoStart(e)?3.8:2.2;r.cine={t:vd,dur:vd,e,title,name,col};try{if(!(typeof hfRoar==='function'&&hfRoar(e)))monVoice('scream')}catch{}}
{const base=step;step=function(dt){const r=R;if(r&&r.cine){if(!(dt>=0))dt=0;r.cine.t-=Math.min(dt,.06);if(r.cine.t<=0)r.cine=null;return}
  if(r&&r.slowT>0){r.slowT-=Math.min(dt||0,.06);dt=(dt||0)*.3}return base(dt)}}
addEventListener('pointerdown',()=>{const r=R;if(r&&r.cine&&mode==='play'&&r.cine.t<r.cine.dur-.5)r.cine.t=Math.min(r.cine.t,.25)});
function cineDraw(){const r=R,q=r&&r.cine;if(!q)return;const mob=isMob(),u=1-q.t/q.dur,k=Math.min(1,u/.12,q.t/.25),e=q.e;c.save();
  c.globalAlpha=.78*k;c.fillStyle='#04060c';c.fillRect(0,0,W,H);
  const vOn=typeof hfVideoDraw==='function'&&hfVideoDraw(q,k);
  /* 경고 띠 */c.globalAlpha=k;const bh=mob?26:34,off=(performance.now()/14)%40;for(const y of [H*.2-bh,H*.8]){c.fillStyle=q.col;c.fillRect(0,y,W,bh);c.save();c.beginPath();c.rect(0,y,W,bh);c.clip();c.fillStyle='#0b0b0f';for(let x=-80-off;x<W+80;x+=40){c.beginPath();c.moveTo(x,y+bh);c.lineTo(x+20,y+bh);c.lineTo(x+20+bh,y);c.lineTo(x+bh,y);c.fill()}c.restore()}
  /* 큰 초상: 오른쪽에서 미끄러져 들어옴 */const sl=1-Math.pow(1-Math.min(1,u/.25),3),px=W*.72+(1-sl)*W*.4,py=H*.5;
  if(!vOn)try{const pv=typeof hfPortrait==='function'&&hfPortrait(e),g=c.createRadialGradient(px,py,10,px,py,H*.42);g.addColorStop(0,q.col+'66');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(px-H*.5,py-H*.5,H,H);const bob=Math.sin(performance.now()/260)*5;
    if(pv){const s=Math.min(H*.6,300)/Math.max(pv.width,pv.height);c.drawImage(pv,px-pv.width*s/2,py+bob-pv.height*s/2,pv.width*s,pv.height*s)}
    else{const key=artFor(e);if(key){const sz=Math.min(H*.5,220)/Math.max(30,e.r||30)*.45;c.save();c.translate(px,py+bob);c.scale(sz,sz);c.rotate(Math.PI/2+(ART_ROT[key]||0));blit(key);c.restore()}}}catch{}
  /* 제목·이름: 왼쪽에서 */const tx=W*.08-(1-sl)*W*.3;c.textAlign='left';c.fillStyle=q.col;c.font=`900 ${mob?16:22}px system-ui`;c.fillText(q.title,tx,H*.42);c.fillStyle='#fff';c.strokeStyle='#000';c.lineWidth=5;c.font=`900 ${mob?34:52}px system-ui`;c.strokeText(q.name,tx,H*.42+(mob?40:60));c.fillText(q.name,tx,H*.42+(mob?40:60));
  c.fillStyle='#ffffffaa';c.font=`bold ${mob?10:12}px system-ui`;c.fillText(L('화면을 누르면 넘김','Tap to skip'),tx,H*.8-8);c.restore()}
const BOSS_TITLE=[['집게발 폭군','Claw tyrant'],['네온 포식자','Neon devourer'],['균열 수호자','Rift warden'],['굴착 거신','Driller titan'],['군체 여왕','Hive queen'],['맹독 군주','Venom lord']];
function cineTick(){const r=R;if(!r||drill||r.cine)return;
  if(r.boss&&!r.bossCine){const e=r.foes.find(o=>o.b);if(e){r.bossCine=true;cineStart(e,L('⚠ 최종 보스 출현 ⚠','⚠ FINAL BOSS ⚠'),nm(BOSS_TITLE[Math.min(BOSS_TITLE.length-1,r.stage||0)]),'#ff4a5a')}}
  if(r.cmdId&&r.cineCmd!==r.cmdId){const e=cmdFoe(r);if(e){r.cineCmd=r.cmdId;r.cmdIntro=0;cineStart(e,L('◆ 지휘관 출현 ◆','◆ COMMANDER INBOUND ◆'),nm(CMD_NAMES[e.cmdName]),'#ffcf4a')}}}

/* ── 4) 격파 슬로모션 + 섬광 · 체력 30% 이하 위기 경고(붉은 테두리 맥박) ── */
{const base=comboAdd;comboAdd=function(r,e){base(r,e);if(!r||drill)return;if(e.b){r.slowT=1.1;r.flashT=.6;r.koT=1.6;r.koTxt=L('보스 격파!','BOSS DOWN!')}else if(e.cmd||e.cmdUid){r.slowT=.7;r.flashT=.4;r.koT=1.2;r.koTxt=L('지휘관 격파!','COMMANDER DOWN!')}else if(e.m){r.slowT=Math.max(r.slowT||0,.3);r.flashT=Math.max(r.flashT||0,.2)}}}
function juiceDraw(){const r=R;if(!r||mode!=='play')return;const p=r.p,mob=isMob();c.save();
  if(r.flashT>0){c.globalAlpha=Math.min(.7,r.flashT*1.4);c.fillStyle='#fff';c.fillRect(0,0,W,H)}
  if(r.koT>0){const u=1-r.koT/1.6,s=1+Math.max(0,.6-u*3);c.globalAlpha=Math.min(1,r.koT*2);c.textAlign='center';c.font=`900 ${Math.round((mob?40:64)*s)}px system-ui`;c.lineWidth=7;c.strokeStyle='#000';c.fillStyle='#ffd27a';c.strokeText(r.koTxt,W/2,H*.45);c.fillText(r.koTxt,W/2,H*.45)}
  const hpK=p.hp/p.max;if(hpK>0&&hpK<.3&&!r.ended){const a=(.3-hpK)/.3*(.35+.25*Math.sin(r.t*7));c.globalAlpha=1;const g=c.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,H*.8);g.addColorStop(0,'rgba(255,0,0,0)');g.addColorStop(1,`rgba(255,20,30,${a.toFixed(3)})`);c.fillStyle=g;c.fillRect(0,0,W,H)}
  c.restore()}
{const base=battleTick;battleTick=function(dt){base(dt);const r=R;if(!r)return;const rd=dt*(r.slowT>0?3.3:1);if(r.flashT>0)r.flashT-=rd;if(r.koT>0)r.koT-=rd;phxTick();cineTick()}}
{const base=alertBanner;alertBanner=function(){base();juiceDraw();cineDraw()}}
