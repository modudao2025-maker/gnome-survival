
/* ===== ROUND J BLOCK : 다양한 도발 · 운석 연습 전용 배경 · G로 쓰는 몬스터 기체 5종 · 본편 미니게임 일정(갤러그·레이스·테트리스) ===== */
/* --- 1) 도발 대사: 상황별 묶음 · 최근 대사 반복 금지 --- */
const TAUNT_POOL={enter:[['하하하! 왔구나!','HAHAHA! You came!'],['덤벼라, 꼬마 비행선!','Come on, little ship!'],['여기가 네 무덤이다!','This is your grave!'],['겁나냐? 크크크…','Scared? Heh heh…'],['내 구역에 들어왔겠다?','You dare enter my turf?'],['오늘 저녁은 너다!','You are dinner tonight!'],['크하하! 기다렸다!','MWAHAHA! Been waiting!'],['한 놈 더 추가요~','One more for the pile~']],
  mid:[['그게 다냐?','Is that all?'],['간지럽다!','That tickles!'],['더 세게 쳐 봐!','Hit me harder!'],['따라와 봐!','Catch me!'],['느려, 느려!','Too slow!'],['하품 나온다…','Yaaawn…'],['어디 보자~','Let me see~'],['도망만 칠 거냐?','Just running away?'],['내 차례다!','My turn!'],['크크, 재밌는데?','Heh, this is fun!']],
  hurt:[['아야! 제법인데?','Ouch! Not bad!'],['이, 이럴 리가!','Th-this can’t be!'],['화나게 했구나!','Now I’m angry!'],['어디서 감히!','How dare you!'],['아프잖아!!','That HURTS!!'],['진심을 보여주마!','Time to get serious!']],
  low:[['곧 끝나겠군!','Almost over for you!'],['숨이 차 보이는데?','Out of breath?'],['한 방이면 끝!','One more hit!'],['포기해라~','Give up~'],['크하하, 비틀거리네!','Ha! You’re wobbling!']]};
const tauntRecent=[];
function tauntPick(e){const r=R,p=r.p;let k='mid';if(!e.tauntSeen){k='enter';e.tauntSeen=1}else if(p.hp<p.max*.35)k='low';else if(e.hp<e.max*.5&&!e.saidHurt){k='hurt';e.saidHurt=1}
  const pool=TAUNT_POOL[k].filter(t=>!tauntRecent.includes(t[0]));const pick=(pool.length?pool:TAUNT_POOL[k])[Math.floor(Math.random()*(pool.length||TAUNT_POOL[k].length))];tauntRecent.push(pick[0]);if(tauntRecent.length>8)tauntRecent.shift();return pick}
tauntStart=function(e,stop){const r=R;e.taunt={t:stop?1.7:1.4,txt:tauntPick(e),stop:!!stop,s0:e.s};if(stop&&!e.cmd)e.s=0;e.tauntNext=r.t+7+Math.random()*6;monVoice('laugh')};
/* 크게 맞으면 그 순간 반응 */
{const base=hit;hit=function(e,n,...a){const was=e&&e.hp>e.max*.5;const res=base(e,n,...a);const r=R;if(r&&e&&(e.m||e.cmd)&&was&&e.hp>0&&e.hp<=e.max*.5&&!e.saidHurt&&!e.taunt)tauntStart(e,false);return res}}

/* --- 2) 운석 연습: 전용 배경(붉은 균열지) · 지도 아이템·보물상자 없음 · 레벨업 창 없음 --- */
const MET_PRACTICE_BG=BAND_SETS.find(s=>s[0]==='a5')||BAND_SETS[BAND_SETS.length-1];
{const base=metPractice;metPractice=function(...a){base(...a);const r=R;if(!r)return;r.sites=[];r.loot=[];r.xpReady=1e9;r.bgSet=[MET_PRACTICE_BG[0],MET_PRACTICE_BG[1]];r.bandFlash=1;r.notice=L('운석 연습장 · 몬스터 4마리와 회피 경쟁','Meteor practice range · dodge contest vs 4 monsters');r.until=r.t+3}}
{const base=bandTick;bandTick=function(dt){if(R&&R.practice)return;return base(dt)}}
{const base=drop;drop=function(x,y,k){const r=R;if(r&&r.practice&&(k===5||k>=2))return;return base(x,y,k)}}

/* --- 3) G 코인으로 쓰는 몬스터 기체 5종 (보스·지휘관급 생물) — 기존 기체 번호·구매 기록은 그대로, 25~29 새 번호 --- */
const MON_HULLS=[[25,'u7_00',['심연 촉수왕','Abyss tentacle king'],29,1.5,'#b07aff'],[26,'u1_05',['뼈갑 군주','Bone-shell lord'],31,2,'#e8d2b8'],[27,'u10_07',['맹독 산란선','Venom spawner'],30,2.5,'#7dff9a'],[28,'u7_05',['운석 군주','Meteor lord'],28,3,'#ff8a5a'],[29,'u10_15',['혼돈 여왕','Chaos queen'],13,4,'#ff6bd0']];
const MON_ART={},MON_G={};
for(const [i,art,nmv,wp,g,col] of MON_HULLS){if(ships.length!==i)continue;ships.push(nmv);spec.push(['G 전용 몬스터 기체','G-only monster hull']);palette.push(col);shipPath.push(shipPath[0]);fixed.push(wp);MON_ART[i]=art;MON_G[i]=Math.round(g*1e6)}
const isMonHull=i=>MON_G[i]!=null;
/* 몬스터 그림은 정면(아래)을 보고 있으므로 180° 돌린 사본을 기체 그림으로 사용 → 앞으로 나아가는 쪽이 얼굴 */
const monFlip={};function monArt(i){if(monFlip[i])return monFlip[i];const src=A4('elite4')[MON_ART[i]];if(!src)return null;const cv=document.createElement('canvas');cv.width=src.width;cv.height=src.height;const g=cv.getContext('2d');g.translate(cv.width,cv.height);g.rotate(Math.PI);g.drawImage(src,0,0);monFlip[i]=cv;return cv}
{const base=shipArt;shipArt=function(i){return isMonHull(i)?monArt(i):base(i)}}
{const base=icon2;icon2=function(i,ship){if(ship&&isMonHull(i)){const a=ART2.elite4&&ART2.elite4[MON_ART[i]];if(a)return `<img class="icon" alt="" src="${a.src}" style="object-fit:contain;background:#1a0b23;border-radius:10px;padding:4px">`}return base(i,ship)}}
{const base=requirement;requirement=function(i){if(isMonHull(i))return [P.bought.includes(i),L(`G 전용 · ${fmtG(MON_G[i])}`,`G only · ${fmtG(MON_G[i])}`)];return base(i)}}
{const base=hullState;hullState=function(i){if(isMonHull(i)){const own=P.bought.includes(i);return own?{ok:true,txt:L('보유 · 몬스터 기체','Owned · monster hull')}:{ok:false,gbuy:MON_G[i],txt:`<span class="gonly">${L('G 전용','G only')}</span> ${fmtG(MON_G[i])}`}}return base(i)}}
{const base=deck;deck=function(...a){const res=base(...a);try{const i=hullView>=0?hullView:P.ship,info=$('hullInfo');if(info&&isMonHull(i)&&!P.bought.includes(i)){const u=MON_G[i],have=gLocal();
  const b=button(info,L(`G로 구매 · ${fmtG(u)}`,`Buy with G · ${fmtG(u)}`),()=>{if(gLocal()<u||P.bought.includes(i))return;if(!confirm(L(`${nm(ships[i])}을(를) ${fmtG(u)}로 구매할까요? (이 기기 G에서 차감)`,`Buy ${nm(ships[i])} for ${fmtG(u)}? (from this device's G)`)))return;if(!payG(u))return;P.bought.push(i);P.ship=i;flashLaunch=true;save();home()},'go');b.disabled=have<u;
  info.insertAdjacentHTML('beforeend',`<small> ${L('보유 G','Your G')}: ${fmtG(have)} · ${L('G 코인은 전투 중 드롭으로 모읍니다 (게임 내 재화, 현금 가치 없음)','Collect G coins in battle (in-game only, no cash value)')}</small>`)}}catch(err){console.error(err)}return res}}

/* --- 4) 본편 미니게임 일정(20분 출격, 15:00 보스): 3:00 몬스터 갤러그 · 7:00 운석 회피 경쟁(전장 안) · 9:00 몬스터 레이스 · 12:00 몬스터 테트리스 (미니게임 중 전투 시간 정지) --- */
/* 갤러그는 제외(레이스·테트리스만) */
const MINI_AT=[[180,'race',['🏁 몬스터 레이스','🏁 Monster race']],[420,'tetris',['🧩 몬스터 테트리스','🧩 Monster Tetris']]];
raceGateTick=function(dt){const r=R;if(!r||drill||r.ended||r.practice||r.met&&r.met.practice)return;r.ev.mini??=0;const idx=r.ev.mini;if(idx>=MINI_AT.length)return;const [at,kind,label]=MINI_AT[idx];
  if(r.t<(r.miniDue??at))return;const busy=r.met||r.hid||r.cmdId||r.esc||r.boss&&!r.bossDown||r.bossWarned&&!r.bossDown;
  if(busy){if(r.miniDue==null)warn(`${label[0]} 게이트 접근 · 전투가 끝나면 열림`,`${label[1]} gate ahead · opens after this fight`);r.miniDue=r.t+3;return}/* 미니게임은 건너뛰지 않음: 전투가 끝날 때까지 기다렸다가 반드시 열림 */
  if(!r.raceGate){r.raceGate={t:4,label};warn(`${label[0]}! 4초 뒤 시작 (전투 시간 정지)`,`${label[1]} in 4 s (battle clock paused)`);return}
  r.raceGate.t-=dt;if(r.raceGate.t<=0){r.raceGate=null;r.ev.mini++;r.miniDue=null;if(kind==='race')r.ev.race=1;stamp();mode='race';keys.clear();mmOpen(kind,{campaign:true,onEnd:raceReward})}};
raceGateHud=function(){const r=R;if(!r||!r.raceGate||mode!=='play')return;const mob=document.body.classList.contains('mobile');c.save();c.textAlign='center';c.font=`900 ${mob?22:30}px system-ui`;c.fillStyle='#ffe28a';c.strokeStyle='#000a';c.lineWidth=5;const t=`${nm(r.raceGate.label||['🏁 레이스','🏁 Race'])} ${Math.ceil(r.raceGate.t)}`;c.strokeText(t,W/2,H*.32);c.fillText(t,W/2,H*.32);c.restore()};
{const base=raceReward;raceReward=function(rank){const res=base(rank);const r=R;if(r){const kind=MINI_AT[Math.max(0,(r.ev.mini||1)-1)][1];r.notice=r.notice.replace(/레이스/g,kind==='galaga'?'갤러그':kind==='tetris'?'테트리스':'레이스').replace(/Race/g,kind==='galaga'?'Galaga':kind==='tetris'?'Tetris':'Race')}return res}}

/* --- 5) 격납고 특별 모드에 갤러그·테트리스 추가 --- */
{const base=modeDeck;modeDeck=function(){base();const row=document.querySelector('#modes .modes-row');if(!row||row.querySelector('[data-mg]'))return;row.querySelectorAll('button').forEach(b=>{if(/갤러그|Galaga/.test(b.textContent))b.remove()});
  const t=button(row,`🧩 <b>${L('몬스터 테트리스','Monster Tetris')}</b><small>${L('컴퓨터 2명과 대전 · 방해 줄 공격','vs 2 CPUs · send garbage lines')}</small>`,()=>mmOpen('tetris'),'mode-btn');t.dataset.mg=1}}
/* --- 6) 지도 위 장비는 '보물상자처럼' 보이지 않게: 무기=주황 테두리, 액세서리=파랑 테두리 + 이름표 · 진짜 보물상자(선택형)만 상자 그림 --- */
paintSites=function(){const r=R;for(const s of r.sites){if(s.used||Math.abs(s.x-r.p.x)>W/2+30||Math.abs(s.y-r.p.y)>H/2+30)continue;const x=s.x,y=s.y,bob=Math.sin(r.t*3+x)*2;
  if(s.id<0){dot(x,y,21+Math.sin(r.t*3)*2,'#ffd45e33');drawLoot(5,x-17,y-17+bob,34);continue}
  const acc=isAcc(s.id),col=acc?'#3fb6ff':'#ff8a4a';c.save();c.translate(x,y+bob);c.fillStyle='#0b1830ee';c.strokeStyle=col;c.lineWidth=2.5;c.beginPath();if(c.roundRect)c.roundRect(-17,-17,34,34,8);else c.rect(-17,-17,34,34);c.fill();c.stroke();
  const cv=iconArt(s.id)||(s.id===0?ART_IMG.lance:s.id===6?ART_IMG.trident:null);if(cv)fitDraw(cv,0,0,28);else{c.strokeStyle=colors[s.id];c.lineWidth=3;c.translate(-15,-15);c.scale(.7,.7);c.stroke(new Path2D(paths[s.id]))}c.restore();
  c.save();c.font='bold 10px system-ui';c.textAlign='center';const t=(acc?L('액세서리 · ','ACC · '):L('무기 · ','WPN · '))+nm(names[s.id]);const w=c.measureText(t).width+8;c.fillStyle='#000a';c.fillRect(x-w/2,y+20,w,14);c.fillStyle=col;c.fillText(t,x,y+31);c.restore()}};
/* ===== END ROUND J BLOCK ===== */
/* ── 운석 지대: 직선 벽 사이로 '떠돌이 운석' — 대각선 · 휘어지는 곡선 · 빠른 조준탄(짧은 경고선 후) ── */
{const base=metTick;metTick=function(dt){const m=R&&R.met;
  if(m){const p=R.p,v=metView(),hp=metHalf(m,v),pu=mdot(p,m.perp),sF=mdot(p,m.dir)-metSpan(m,v)-60;
    if(m.t>=2&&m.t<MET_DUR-5){m.stN=(m.stN??1.2)-dt;if(m.stN<=0){m.stN=2.1+rand(1.4)-Math.min(.5,m.t*.012);
      const kind=['diag','curve','diag','curve','fast'][Math.floor(rand(5))],u=pu+(rand(2)-1)*hp*.95,x=m.dir.x*sF+m.perp.x*u,y=m.dir.y*sF+m.perp.y*u;
      if(kind==='fast'){const a=Math.atan2(p.y-y,p.x-x),sp=MET_V*1.9;(m.sw??=[]).push({t:.65,x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp})}
      else{const side=u<pu?1:-1,ps=MET_V*(.35+rand(.4))*side,ds=MET_V*(1+rand(.25));m.rocks.push({x,y,r:15+rand(6),k:'ast'+(1+Math.floor(rand(3))),rot:rand(T),spin:rand(2)-1,big:false,st:kind,vx:m.dir.x*ds+m.perp.x*ps,vy:m.dir.y*ds+m.perp.y*ps,w:(rand(2)-1)*1.3,age:0})}}}
    for(const s of m.sw||[]){s.t-=dt;if(s.t<=0){m.rocks.push({x:s.x,y:s.y,r:13,k:'ast1',rot:0,spin:2,big:false,st:'fast',vx:s.vx,vy:s.vy,age:0});s.done=true}}
    if(m.sw)m.sw=m.sw.filter(s=>!s.done);
    for(const k of m.rocks)if(k.st){k.age+=dt;if(k.st==='curve'){const a=k.w*dt*Math.cos(k.age*1.6),c0=Math.cos(a),s0=Math.sin(a),vx=k.vx*c0-k.vy*s0;k.vy=k.vx*s0+k.vy*c0;k.vx=vx}
      k.x+=(k.vx-m.dir.x*MET_V)*dt;k.y+=(k.vy-m.dir.y*MET_V)*dt;if(!k.hit&&p.inv<=0&&Math.hypot(k.x-p.x,k.y-p.y)<k.r*.8+8){k.hit=true;m.hits++;pHit(Math.round(p.max*.06),L('떠돌이 운석','Stray meteor'),false,1);effect(k.x,k.y,k.r+10,'#ffb36b')}if(Math.abs(mdot({x:k.x-p.x,y:k.y-p.y},m.perp))>hp*2+200||k.age>12){k.x=p.x+m.dir.x*1e6;k.y=p.y+m.dir.y*1e6}}}
  base(dt)}}
{const base=metDraw;metDraw=function(){const m=R&&R.met;if(m&&m.sw)for(const s of m.sw){const a=.35+.45*Math.sin(R.t*30);c.save();c.globalAlpha=a;c.strokeStyle='#ffdf5a';c.lineWidth=3;c.setLineDash([10,8]);c.beginPath();c.moveTo(s.x,s.y);c.lineTo(s.x+s.vx*2.2,s.y+s.vy*2.2);c.stroke();c.restore()}base()}}
/* 격납고 기체 목록: 2열 긴 목록 → 3~4열 촘촘한 격자 (모바일은 작은 카드) */
{const st=document.createElement('style');st.textContent=`#ships{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;max-height:330px!important;overflow-y:auto!important}#ships .card{width:auto!important;min-width:0!important;max-width:none!important;gap:6px;padding:5px 6px;font-size:12px;line-height:1.25}#ships .icon{width:40px;height:40px;flex:0 0 40px}#ships .card small,#ships .card .sub{font-size:10.5px}
@media (max-width:760px){#ships{grid-template-columns:repeat(3,minmax(0,1fr))}}
body.mobile #ships{grid-template-columns:repeat(3,minmax(0,1fr));max-height:max(52vh,250px)!important}body.mobile #ships .card{flex-direction:column;align-items:center;text-align:center;font-size:11px;padding:4px}body.mobile #ships .icon{width:36px;height:36px;flex-basis:36px}
@media (orientation:landscape){body.mobile #ships{grid-template-columns:repeat(4,minmax(0,1fr))}}`;document.head.append(st)}
/* 장비 선택 카드: 무기·액세서리 모두 '짝' 추천 — 🔗 짝: 상대 → 진화 결과 · 상대를 이미 갖고 있으면 [추천] 표시 */
function pairLine(i){if(!R)return null;const out=[];let rec=false;
  for(const [w,a,e] of formula){if(a<0||R.lv[e]>0||(i!==w&&i!==a))continue;const o=i===w?a:w,own=R.lv[o]>0;if(own)rec=true;
    out.push(`🔗 ${L('짝','Pair')}: <b>${nm(names[o])}</b>${own?L(' (보유 중)',' (owned)'):''} → ${L('진화','evolves')} <b>${nm(names[e])}</b>`)}
  return out.length?{html:out.join('<br>'),rec}:null}
{const st=document.createElement('style');st.textContent=`.pairln{display:block;margin-top:3px;font-size:11.5px;color:#9fe8ff;line-height:1.3}.pairln b{color:#fff}.tag.rec{background:#ffd27a;color:#2a1800;font-weight:800;margin-left:4px}.card.recpair{box-shadow:0 0 0 2px #ffd27a88 inset}`;document.head.append(st)}
{const base=equipCard;equipCard=function(parent,i,fn,source){const b=base(parent,i,fn,source);try{const p=pairLine(i);if(p&&b){const s=b.querySelector('span')||b;s.insertAdjacentHTML('beforeend',`<em class="pairln">${p.html}</em>`);if(p.rec){b.classList.add('recpair');const sm=s.querySelector('small'),tg=`<em class="tag rec">⭐ ${L('추천','PICK')}</em>`;sm?sm.insertAdjacentHTML('beforebegin',tg):s.insertAdjacentHTML('beforeend',tg)}}}catch(e){}return b}}
/* 아이폰: 브라우저 전체 화면 기능이 없어 주소창 때문에 화면이 작아짐 → '홈 화면에 추가' 안내 (설치 후에는 숨김) */
{const IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1,STANDALONE=!!(navigator.standalone||matchMedia('(display-mode: standalone)').matches);
  if(IOS&&!STANDALONE){const box=document.querySelector('#fsgo>div');if(box){const p=document.createElement('p');p.className='iosHint';p.textContent=L('아이폰은 Safari 공유 버튼(□↑) → "홈 화면에 추가"로 열면 주소창 없이 꽉 찬 화면으로 플레이됩니다. 지금은 주소창의 "가가" → "도구 막대 가리기"로도 넓힐 수 있어요.','On iPhone: Safari Share (□↑) → "Add to Home Screen" opens the game full screen without the address bar. For now, "aA" → "Hide Toolbar" also helps.');box.append(p)}
    const st=document.createElement('style');st.textContent=`#fsgo .iosHint{font-size:12px;color:#ffd27a;margin-top:8px;line-height:1.4}`;document.head.append(st)}}
