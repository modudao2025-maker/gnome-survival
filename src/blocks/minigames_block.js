
/* ===== MINIGAMES BLOCK : 몬스터 갤러그 · 몬스터 테트리스(컴퓨터 2명과 대전) — 격납고 특별 모드 · 본편 중간 미니게임 ===== */
const mgKey=(...c)=>mmk(...c),mgT=k=>!!MM.touch[k];
function mgFam(){return famOf({stage:P.stage||0})}
function mgArt(cls,i){const f=mgFam(),l=f[cls]||f.s;return A4('foe4')['u9_'+l[i%l.length]]}
function mgBoss(i){const k=CMD4[i%CMD4.length];return A4('elite4')[k]}

/* ================= 몬스터 갤러그 =================
   원작 그대로: 아래쪽 기체 좌우 이동 · 미사일 한 발씩(화면에 2발, 쌍둥이 기체면 2발씩) · 편대 진입 → 곡선 급강하
   원작 명물: 보스 몬스터의 '포획 광선' — 빨려 들어가면 기체를 빼앗김 → 그 보스를 쏘면 기체를 구출해 '쌍둥이 기체'로 합체
   이 게임만의 것: ① 몬스터가 떨어뜨리는 '균열 에너지'를 모아 💥 균열 폭탄(화면 탄 제거 + 전체 공격) ② 연속 명중 배수 ③ 웨이브 2 뒤 '챌린지 스테이지'(적이 쏘지 않는 곡예 비행, 전멸 시 보너스) ④ 드롭 캡슐: ⚡ 연사(3발) · 🛡 방패 */
let GA_W=480,GA_H=640,GA_Y=GA_H-60;
/* 화면 전체 사용: 가로 화면이면 가로로 넓은 전장(세로 480 기준, 가로는 화면 비율만큼 · 최대 900) */
function gaDims(){const w=MM.W||480,h=MM.H||640;if(w>h*1.05){GA_H=480;GA_W=Math.round(Math.min(900,Math.max(480,w/h*GA_H)))}else{GA_H=640;GA_W=480}GA_Y=GA_H-56}
function gaNew(){gaDims();const st={t:-2.4,lives:3,score:0,wave:0,ship:{x:GA_W/2,inv:0,dual:false},shots:[],ebul:[],foes:[],fx:[],orbs:[],caps:[],over:false,diveT:2.5,cd:0,cleared:0,energy:0,bombN:1,holdT:0,mult:1,streak:0,rapid:0,shield:0,captured:null,stars:Array.from({length:70},()=>({x:Math.random()*GA_W,y:Math.random()*GA_H,v:20+Math.random()*70}))};gaWave(st);return st}
function gaWave(st){st.wave++;st.foes=[];st.challenge=st.wave===3;const plan=st.challenge?null:st.wave===1?[['l',2,2],['m',1,6],['s',1,8]]:st.wave===2?[['l',2,3],['m',1,8],['s',1,10]]:[['l',2,4],['m',1,8],['s',1,10]];let k=0;
  if(st.challenge){for(let g=0;g<5;g++)for(let j=0;j<8;j++){const side=g%2?1:-1;st.foes.push({cls:g%2?'m':'s',hp:1,art:k++,st:'show',t:-(g*1.6+j*.14),side,g,x:-99,y:-99})}st.chN=st.foes.length;st.chHit=0;st.msg=[L('★ 챌린지 스테이지 ★ 적이 쏘지 않아요 · 모두 맞히면 보너스!','★ CHALLENGE STAGE ★ no shots · hit them all!'),2.4];return}
  plan.forEach(([cls,hp,n],ri)=>{for(let c=0;c<n;c++){const sx=GA_W/2+(c-(n-1)/2)*(cls==='s'?40:cls==='m'?46:62),sy=78+ri*44,side=(c<n/2)?-1:1;
    st.foes.push({cls,hp,art:k,sx,sy,x:GA_W/2+side*300,y:-40-ri*30,st:'in',t:-(k*.06),from:{x:GA_W/2+side*300,y:-40},ctl:{x:GA_W/2+side*160,y:GA_H*.55}});k++}});
  st.msg=[st.wave===4?L('최종 웨이브!','FINAL WAVE!'):L(`웨이브 ${st.wave}`,`Wave ${st.wave}`),1.5]}
function gaBez(a,b,c,u){const v=1-u;return {x:v*v*a.x+2*v*u*b.x+u*u*c.x,y:v*v*a.y+2*v*u*b.y+u*u*c.y}}
function gaBomb(st){if(st.bombN<=0||st.over)return;st.bombN--;st.ebul=[];st.fx.push({x:GA_W/2,y:GA_H/2,t:.7,bomb:true});for(const e of st.foes){if(e.y>0&&e.y<GA_H){e.hp-=2;if(e.hp<=0)gaKill(st,e)}}st.foes=st.foes.filter(e=>e.hp>0);st.msg=[L('💥 균열 폭탄!','💥 RIFT BOMB!'),1];st.bombs=(st.bombs||0)+1;try{monVoice('scream')}catch{}}
function gaKill(st,e){const base={s:50,m:80,l:150}[e.cls]*(e.st==='dive'?2:1);st.streak++;st.mult=Math.min(4,1+Math.floor(st.streak/6)*.5);st.maxMult=Math.max(st.maxMult||1,st.mult);st.score+=Math.round(base*st.mult);st.kills=(st.kills||0)+1;st.fx.push({x:e.x,y:e.y,t:.35,big:true});
  if(st.challenge)st.chHit++;st.orbs.push({x:e.x,y:e.y});if(Math.random()<(e.cls==='l'?.5:.06))st.caps.push({x:e.x,y:e.y,k:Math.random()<.55?'rapid':'shield'});
  if(e.holding){st.ship.dual=true;e.holding=false;st.captured=null;st.rescued=(st.rescued||0)+1;st.msg=[L('구출 성공! 쌍둥이 기체 합체!','RESCUED! Dual fighter!'),1.8];st.score+=1000}}
function gaStep(st,dt){st.t+=dt;for(const s of st.stars){s.y+=s.v*dt*(st.challenge?2:1);if(s.y>GA_H)s.y-=GA_H}if(st.msg){st.msg[1]-=dt;if(st.msg[1]<=0)st.msg=null}if(st.t<0){st.dragX=0;return}
  const sh=st.ship,left=mgKey('ArrowLeft','KeyA')||mgT('left')||MM.test?.left,right=mgKey('ArrowRight','KeyD')||mgT('right')||MM.test?.right,fire=mgKey('Space','KeyJ','ArrowUp')||mgT('fire')||MM.test?.fire,bomb=mgKey('KeyB','KeyK','ShiftLeft')||mgT('bomb')||MM.test?.bomb;
  if(mmTap(['KeyB','KeyK','ShiftLeft'],'bomb')||bomb&&!st.bombHeld)gaBomb(st);st.bombHeld=!!bomb;
  if(sh.dead>0){sh.dead-=dt;if(sh.dead<=0){sh.inv=2.2;sh.x=GA_W/2}}else if(sh.tractor){sh.tractor.t-=dt;sh.x+=(sh.tractor.e.x-sh.x)*dt*2}else{sh.x=cl(sh.x+((right?1:0)-(left?1:0))*340*dt+(st.dragX||0),sh.dual?40:24,GA_W-(sh.dual?40:24));if(sh.inv>0)sh.inv-=dt}st.dragX=0;
  if(st.rapid>0)st.rapid-=dt;if(st.shield>0)st.shield-=dt;
  const maxShots=(st.rapid>0?4:3)*(sh.dual?2:1);st.cd-=dt;
  /* 발사: 한 번 탭 = 한 발(프레임 사이의 짧은 탭도 놓치지 않음) · 누르고 있으면 0.2초마다 자동 연사(화면에 최대 2발 규칙은 유지) */
  /* 탭이 막혔을 때(탄 수 제한·재사용) 0.3초 동안 기억했다가 가능해지는 즉시 발사 */
  if(mmTap(['Space','KeyJ','ArrowUp'],'fire'))st.fireBuf=.3;else st.fireBuf=Math.max(0,(st.fireBuf||0)-dt);const tapFire=st.fireBuf>0;st.holdT=fire?st.holdT+dt:0;
  if((tapFire||fire&&(st.holdT>.2||MM.test?.autoFire))&&!sh.dead&&!sh.tractor&&st.cd<=0&&st.shots.length<maxShots){for(const ox of sh.dual?[-15,15]:[0])st.shots.push({x:sh.x+ox,y:GA_Y-10});st.cd=tapFire?.1:.2;st.fireBuf=0;st.fired=(st.fired||0)+1;try{sfx('fire')}catch{}}st.fireHeld=!!fire;
  for(const b of st.shots){b.py=b.y;b.y-=820*dt}const missed=st.shots.filter(b=>b.y<-20).length;if(missed){st.streak=0;st.mult=1}st.shots=st.shots.filter(b=>b.y>-20);
  const sway=Math.sin(st.t*.9)*26,breathe=1+Math.sin(st.t*1.7)*.04;
  for(const e of st.foes){const slot={x:GA_W/2+((e.sx??GA_W/2)-GA_W/2)*breathe+sway,y:e.sy??80};
    if(e.st==='show'){e.t+=dt;if(e.t>0){const u=e.t/3.2,cx=GA_W/2+e.side*Math.cos(u*Math.PI*2)*170*(1-u*.4),cy=-40+u*(GA_H+80)+Math.sin(u*Math.PI*4)*70;e.x=cx;e.y=cy;if(u>=1)e.gone=true}}
    else if(e.st==='in'){e.t+=dt;const u=cl(e.t/1.4,0,1);if(e.t>0){const p=gaBez(e.from,e.ctl,slot,u);e.x=p.x;e.y=p.y}if(u>=1)e.st='form'}
    else if(e.st==='form'){e.x=slot.x;e.y=slot.y}
    else if(e.st==='beam'){e.t+=dt;if(e.t<1){e.x+=(e.bx-e.x)*dt*3;e.y+=(GA_H*.45-e.y)*dt*3}else if(e.t<3.6){const inBeam=!sh.dead&&!(sh.inv>0)&&!sh.tractor&&Math.abs(sh.x-e.x)<48&&!sh.dual&&!st.captured;if(inBeam&&e.t>1.3){sh.tractor={e,t:1.4};st.msg=[L('포획 광선에 끌려간다!','Caught in the tractor beam!'),1.4]}}else{e.st='in';e.t=0;e.from={x:e.x,y:e.y};e.ctl={x:e.x,y:e.y-120}}}
    else if(e.st==='dive'){e.t+=dt;const u=e.t/2.4;if(u<1){const p=gaBez(e.a,e.b,e.c,u);e.x=p.x;e.y=p.y;e.fireT-=dt;if(e.fireT<=0&&e.y<GA_H-230){e.fireT=1.4;const ax=sh.x-e.x,ay=GA_Y-e.y,l=Math.hypot(ax,ay)||1;st.ebul.push({x:e.x,y:e.y,vx:ax/l*165,vy:ay/l*165})}}else{e.st='in';e.t=0;e.from={x:e.x,y:-40};e.ctl={x:GA_W/2,y:-80};e.x=e.from.x;e.y=-40}}}
  st.foes=st.foes.filter(e=>!e.gone);
  if(sh.tractor&&sh.tractor.t<=0){const e=sh.tractor.e;sh.tractor=null;if(st.foes.includes(e)){e.holding=true;st.captured=e}st.lives--;sh.dead=1.6;st.fx.push({x:sh.x,y:GA_Y,t:.6,big:true});st.msg=[L('기체를 빼앗겼다! 저 보스를 쏴서 구출!','Ship captured! Shoot that boss to rescue it!'),2]}
  st.diveT-=dt;const inForm=st.foes.filter(e=>e.st==='form');if(!st.challenge&&st.diveT<=0&&inForm.length){st.diveT=Math.max(1.1,2.6-st.wave*.4)+Math.random()*.8;
    const boss=inForm.find(e=>e.cls==='l'&&!e.holding&&!st.captured&&!sh.dual&&Math.random()<.35);
    if(boss&&!st.foes.some(e=>e.st==='beam')){boss.st='beam';boss.t=0;boss.bx=cl(sh.x,60,GA_W-60);try{monVoice('laugh')}catch{}}
    else{const n=st.wave>=2&&Math.random()<.3&&inForm.length>1?2:1;for(let k=0;k<n;k++){const e=inForm[Math.floor(Math.random()*inForm.length)];if(e.st!=='form')continue;e.st='dive';e.t=0;e.fireT=.5;const side=e.x<GA_W/2?-1:1;e.a={x:e.x,y:e.y};e.b={x:e.x-side*220,y:e.y+260};e.c={x:sh.x+(Math.random()-.5)*120,y:GA_H+60}}}}
  if(!st.challenge&&Math.random()<dt*(.16+st.wave*.12)&&inForm.length){const e=inForm[Math.floor(Math.random()*inForm.length)];st.ebul.push({x:e.x,y:e.y,vx:0,vy:150})}
  for(const b of st.ebul){b.x+=b.vx*dt;b.y+=b.vy*dt}st.ebul=st.ebul.filter(b=>b.y<GA_H+20&&b.x>-20&&b.x<GA_W+20);
  for(const b of st.shots){for(const e of st.foes){if(e.hp<=0||b.dead)continue;const r=e.cls==='l'?22:e.cls==='m'?18:16;if(Math.abs(b.x-e.x)<r&&e.y>b.y-r&&e.y<(b.py??b.y)+r){b.dead=true;e.hp--;st.fx.push({x:e.x,y:e.y,t:.25});if(e.hp<=0)gaKill(st,e)}}}
  st.shots=st.shots.filter(b=>!b.dead);st.foes=st.foes.filter(e=>e.hp>0);if(st.captured&&!st.foes.includes(st.captured))st.captured=null;
  for(const o of st.orbs){const dx=sh.x-o.x,dy=GA_Y-o.y,d=Math.hypot(dx,dy)||1;o.x+=dx/d*260*dt;o.y+=dy/d*260*dt;if(d<20){o.got=true;st.energy++;if(st.energy>=10){st.energy=0;if(st.bombN<3){st.bombN++;st.msg=[L('💥 폭탄 +1','💥 Bomb +1'),.9]}}}}st.orbs=st.orbs.filter(o=>!o.got);
  for(const cp of st.caps){cp.y+=110*dt;if(Math.abs(cp.x-sh.x)<24&&Math.abs(cp.y-GA_Y)<20&&!sh.dead){cp.got=true;if(cp.k==='rapid'){st.rapid=8;st.msg=[L('⚡ 연사! 8초','⚡ RAPID 8 s'),1]}else{st.shield=12;st.msg=[L('🛡 방패 1회','🛡 SHIELD'),1]}}}st.caps=st.caps.filter(c=>!c.got&&c.y<GA_H+20);
  if(!(sh.dead>0)&&!(sh.inv>0)&&!sh.tractor){const hw=sh.dual?26:10;const hitB=st.ebul.find(b=>Math.abs(b.x-sh.x)<hw&&Math.abs(b.y-GA_Y)<11),hitE=st.foes.find(e=>(e.st==='dive'||e.st==='show')&&Math.abs(e.x-sh.x)<hw+10&&Math.abs(e.y-GA_Y)<20);
    if(hitB||hitE){if(hitB)hitB.y=GA_H+99;if(hitE){hitE.hp=0;st.foes=st.foes.filter(e=>e.hp>0)}
      if(st.shield>0){st.shield=0;st.fx.push({x:sh.x,y:GA_Y,t:.4})}else if(sh.dual){sh.dual=false;sh.inv=1.5;st.fx.push({x:sh.x+15,y:GA_Y,t:.6,big:true});st.msg=[L('쌍둥이 한쪽 격추!','Lost one twin!'),1]}else{st.lives--;sh.dead=1.2;st.streak=0;st.mult=1;st.fx.push({x:sh.x,y:GA_Y,t:.6,big:true});st.msg=[L('격추당했다!','Shot down!'),1]}}}
  for(const f of st.fx)f.t-=dt;st.fx=st.fx.filter(f=>f.t>0);
  if(!st.foes.length){if(st.challenge){const perfect=st.chHit===st.chN,bonus=st.chHit*100+(perfect?10000:0);st.score+=bonus;st.msg=[perfect?L(`퍼펙트! +${bonus}`,`PERFECT! +${bonus}`):L(`챌린지 ${st.chHit}/${st.chN} · +${bonus}`,`Challenge ${st.chHit}/${st.chN} · +${bonus}`),2.2]}else st.cleared++;if(st.wave>=4){gaEnd(st);return}gaWave(st)}
  if(st.lives<=0&&!(sh.dead>0))gaEnd(st);else if(st.t>150)gaEnd(st)}
function gaEnd(st){if(st.over)return;st.over=true;const rank=st.cleared>=3?1:st.cleared===2?2:st.cleared===1?3:st.score>=800?4:5;st.result={rank,win:rank===1};
  mmResult(rank===1,[L(`점수 ${st.score} · 전투 웨이브 ${st.cleared}/3 클리어`,`Score ${st.score} · battle waves ${st.cleared}/3`),L(`등급 ${['','S','A','B','C','D'][rank]} · 최대 배수 ×${st.maxMult||1}${st.rescued?' · 쌍둥이 구출':''}`,`Grade ${['','S','A','B','C','D'][rank]} · max multiplier ×${st.maxMult||1}${st.rescued?' · twin rescued':''}`)])}
function gaDraw(st){const x=MM.ctx,Wd=MM.W,Hd=MM.H,mob=mmMobile();x.setTransform(MM.k,0,0,MM.k,0,0);x.fillStyle='#02030a';x.fillRect(0,0,Wd,Hd);
  const top=mob?0:44,sc=Math.min((Hd-top-(mob?0:8))/GA_H,Wd/GA_W),ox=(Wd-GA_W*sc)/2,oy=top;MM.gaSc=sc;x.save();x.translate(ox,oy);x.scale(sc,sc);
  x.fillStyle='#05060c';x.fillRect(0,0,GA_W,GA_H);x.strokeStyle='#4cc9f0';x.lineWidth=2/sc;x.strokeRect(0,0,GA_W,GA_H);x.save();x.beginPath();x.rect(0,0,GA_W,GA_H);x.clip();
  for(const s of st.stars){x.fillStyle=s.v>60?'#fff':'#6a7aa8';x.fillRect(s.x,s.y,2,st.challenge?6:2)}
  for(const e of st.foes){if(e.st==='beam'&&e.t>1&&e.t<3.6){const a=.25+.2*Math.sin(st.t*20);const g=x.createLinearGradient(0,e.y,0,GA_H);g.addColorStop(0,`rgba(120,200,255,${a+.2})`);g.addColorStop(1,`rgba(120,200,255,${a*.4})`);x.fillStyle=g;x.beginPath();x.moveTo(e.x-10,e.y+14);x.lineTo(e.x-52,GA_H);x.lineTo(e.x+52,GA_H);x.lineTo(e.x+10,e.y+14);x.fill();
      for(let k=0;k<5;k++){const yy=e.y+30+((st.t*120+k*60)%(GA_H-e.y));x.strokeStyle='#bfe8ff';x.lineWidth=2;x.beginPath();x.ellipse(e.x,yy,14+(yy-e.y)*.08,4,0,0,T);x.stroke()}}
    const sz=e.cls==='l'?50:e.cls==='m'?34:28,flap=e.st==='form'?Math.sin(st.t*6+e.art)*.12:0,rot=(e.st==='dive'?Math.atan2(e.c.y-e.y,e.c.x-e.x)-Math.PI/2:0)+flap;
    mmFit(x,e.cls==='l'?mgBoss(e.art):mgArt(e.cls,e.art),e.x,e.y,sz,rot);if(e.cls==='l'&&e.hp>1){x.fillStyle='#ffd27a';x.fillRect(e.x-12,e.y-28,24,3)}
    if(e.holding){x.globalAlpha=.8;mmFit(x,mmHullArt(),e.x,e.y+34,30,Math.PI);x.globalAlpha=1;x.fillStyle='#ff6b6b';x.font='bold 11px system-ui';x.textAlign='center';x.fillText(L('구출!','RESCUE!'),e.x,e.y+58)}}
  for(const o of st.orbs){x.fillStyle='#b07aff';x.beginPath();x.arc(o.x,o.y,4,0,T);x.fill()}
  for(const cp of st.caps){x.fillStyle=cp.k==='rapid'?'#ffd27a':'#9fe8ff';x.beginPath();x.arc(cp.x,cp.y,11,0,T);x.fill();x.fillStyle='#000';x.font='bold 13px system-ui';x.textAlign='center';x.fillText(cp.k==='rapid'?'⚡':'🛡',cp.x,cp.y+5)}
  for(const b of st.shots){x.fillStyle='#bff';x.fillRect(b.x-2,b.y-9,4,14);x.fillStyle='#fff';x.fillRect(b.x-1,b.y-12,2,4)}
  for(const b of st.ebul){x.fillStyle='#ff595e';x.beginPath();x.arc(b.x,b.y,4,0,T);x.fill()}
  for(const f of st.fx){if(f.bomb){x.globalAlpha=f.t;x.fillStyle='#b07aff';x.fillRect(0,0,GA_W,GA_H);x.globalAlpha=1;continue}x.globalAlpha=Math.min(1,f.t/.35);x.fillStyle=f.big?'#ffb347':'#fff';x.beginPath();x.arc(f.x,f.y,(f.big?26:10)*(1.2-f.t),0,T);x.fill();x.globalAlpha=1}
  const sh=st.ship;if(!(sh.dead>0)){x.globalAlpha=sh.inv>0?.4+.6*Math.abs(Math.sin(st.t*14)):1;const yy=sh.tractor?GA_Y-(1.4-sh.tractor.t)*120:GA_Y;for(const ox2 of sh.dual?[-15,15]:[0])mmFit(x,mmHullArt(),sh.x+ox2,yy,38,sh.tractor?st.t*8:0);x.globalAlpha=1;if(st.shield>0){x.strokeStyle='#9fe8ff';x.lineWidth=2;x.beginPath();x.arc(sh.x,GA_Y,sh.dual?34:24,0,T);x.stroke()}}
  x.restore();
  x.fillStyle='#fff';x.font='bold 16px system-ui';x.textAlign='left';x.fillText(`${st.score}`,10,22);if(st.mult>1){x.fillStyle='#ffd27a';x.fillText(`×${st.mult}`,10,42)}
  x.textAlign='right';x.fillStyle='#fff';x.fillText('♥'.repeat(Math.max(0,st.lives))+`  ${st.challenge?'★':'W'+(st.wave>3?3:st.wave)}`,GA_W-10,22);
  x.fillStyle='#0009';x.fillRect(10,GA_H-16,120,8);x.fillStyle='#b07aff';x.fillRect(10,GA_H-16,12*st.energy,8);x.fillStyle='#fff';x.font='bold 12px system-ui';x.textAlign='left';x.fillText(`💥×${st.bombN} `+L('폭탄 (B) · 에너지 10 = +1','bomb (B) · 10 energy = +1'),10,GA_H-20);
  if(st.msg){x.textAlign='center';x.font='900 20px system-ui';x.fillStyle='#ffe9b0';x.strokeStyle='#000';x.lineWidth=4;x.strokeText(st.msg[0],GA_W/2,GA_H*.45);x.fillText(st.msg[0],GA_W/2,GA_H*.45)}
  if(st.t<0){x.textAlign='center';x.font='bold 14px system-ui';x.fillStyle='#fff';x.fillText(mob?L('화면을 좌우로 끌면 이동 · 누르는 동안 자동 발사 · 💥 폭탄','Drag to move · auto-fire while touching · 💥 bomb'):L('← → 이동 · Space 한 발씩 · B 균열 폭탄','← → move · Space single shot · B rift bomb'),GA_W/2,GA_H*.55);x.font='bold 12px system-ui';x.fillText(L('파란 광선에 끌려가면 기체를 빼앗김 → 그 보스를 쏘면 쌍둥이 기체!','Tractor beam steals your ship → shoot that boss for a dual fighter!'),GA_W/2,GA_H*.55+24)}
  x.restore();MM.el.querySelector('.mm-title').textContent=L('몬스터 갤러그','Monster Galaga')+(MM.opts&&MM.opts.campaign?L(' · 본편 미니게임',' · mini-game'):'');{const b=MM.el.querySelector('[data-h=bomb]');if(b){b.classList.toggle('ready',st.bombN>0);const s2=b.querySelector('small');if(s2)s2.textContent=L(`폭탄 ×${st.bombN}`,`BOMB ×${st.bombN}`)}}}

/* ================= 몬스터 테트리스 (컴퓨터 2명과 대전) =================
   기본 테트리스 + 이 게임만의 것:
   ① 💣 폭탄 몬스터: 7번째 블록마다 한 칸이 폭탄 → 놓이면 주변 3×3을 날려 방해 줄을 파낼 수 있음
   ② 연쇄: 연속으로 줄을 지울 때마다 방해 줄 +1 (연쇄 ×N)
   ③ 몬스터 소환 게이지: 지운 줄 8개면 👹 소환 → 상대 둘 다에게 방해 줄 3줄 + 다음 블록을 S/Z로 바꿔 괴롭힘
   ④ 보관(Hold) · 방해 줄이 날아가는 연출 · 컴퓨터 몬스터의 도발 말풍선 */
let TT_R=20;const TT_C=10,TT_SH=[[],[[1,1,1,1]],[[2,2],[2,2]],[[0,3,0],[3,3,3]],[[0,4,4],[4,4,0]],[[5,5,0],[0,5,5]],[[6,0,0],[6,6,6]],[[0,0,7],[7,7,7]]];
const TT_COL=[null,'#06b6d4','#eab308','#a855f7','#22c55e','#ef4444','#3b82f6','#f97316'],TT_BOMB=9,TT_GARB=8;
const TT_TAUNT={send:[['받아라!','Take this!'],['크하하, 쌓여라!','Pile up!'],['선물이다~','A gift~']],hit:[['으악, 내 탑이!','My tower!'],['이건 반칙이야!','Not fair!']],out:[['끄아아… 탈락!','Nooo… I’m out!']]};
function ttRot(m){return m[0].map((_,i)=>m.map(r=>r[i]).reverse())}
function ttBoard(name,cpu,skill,art){const b={name,cpu,skill,art,grid:Array.from({length:TT_R},()=>Array(TT_C).fill(0)),score:0,lines:0,dead:false,drop:0,garbage:0,bag:[],queue:[],plan:null,act:0,sent:0,combo:-1,gauge:0,count:0,hold:0,held:false,say:null,bombs:0};ttFill(b);ttSpawn(b);return b}
function ttRand(b){if(!b.bag.length)b.bag=[1,2,3,4,5,6,7].sort(()=>Math.random()-.5);return b.bag.pop()}
function ttFill(b){while(b.queue.length<3)b.queue.push(ttRand(b))}
function ttMake(id,bomb){const m=TT_SH[id].map(r=>[...r]);if(bomb){const cells=[];m.forEach((r,y)=>r.forEach((v,x)=>{if(v)cells.push([y,x])}));const [y,x]=cells[Math.floor(Math.random()*cells.length)];m[y][x]=TT_BOMB}return m}
function ttSpawn(b,forced){ttFill(b);const id=forced||b.queue.shift();ttFill(b);b.count++;const m=ttMake(id,b.count%7===0);b.p={m,id,x:Math.floor(TT_C/2)-Math.floor(m[0].length/2),y:0};b.plan=null;if(ttHit(b.grid,b.p))b.dead=true}
function ttHit(g,p,dx=0,dy=0,m=p.m){for(let y=0;y<m.length;y++)for(let x=0;x<m[y].length;x++){if(!m[y][x])continue;const nx=p.x+x+dx,ny=p.y+y+dy;if(nx<0||nx>=TT_C||ny>=TT_R)return true;if(ny>=0&&g[ny][nx])return true}return false}
function ttSay(b,k){const l=TT_TAUNT[k];if(b.cpu&&l)b.say={t:1.8,txt:nm(l[Math.floor(Math.random()*l.length)])}}
function ttSend(st,b,n){if(n<=0)return;if(b.garbage>0){const c=Math.min(b.garbage,n);b.garbage-=c;n-=c}if(n<=0)return;const foes=st.boards.filter(o=>o!==b&&!o.dead);if(!foes.length)return;const tgt=foes.sort((a,c)=>c.score-a.score)[0];tgt.garbage+=n;b.sent+=n;st.fly.push({from:b,to:tgt,t:.6,n});ttSay(b,'send');ttSay(tgt,'hit')}
function ttLock(st,b){const p=b.p;let bombs=[];p.m.forEach((r,y)=>r.forEach((v,x)=>{if(v&&p.y+y>=0){b.grid[p.y+y][p.x+x]=v;if(v===TT_BOMB)bombs.push([p.y+y,p.x+x])}}));
  let n=0;for(let y=TT_R-1;y>=0;y--){if(b.grid[y].every(v=>v)){b.grid.splice(y,1);b.grid.unshift(Array(TT_C).fill(0));n++;bombs=bombs.map(([by,bx])=>[by<y?by+1:by,bx]);y++}}
  for(const [by,bx] of bombs){if(b.grid[by]&&b.grid[by][bx]===TT_BOMB){let k=0;for(let yy=by-1;yy<=by+1;yy++)for(let xx=bx-1;xx<=bx+1;xx++)if(yy>=0&&yy<TT_R&&xx>=0&&xx<TT_C&&b.grid[yy][xx]){b.grid[yy][xx]=0;k++}b.score+=k*20;b.bombs++;st.fx.push({b,t:.7,txt:L('💣 펑!','💣 BOOM!')})}}
  if(bombs.length)for(let x=0;x<TT_C;x++){const col=[];for(let y=TT_R-1;y>=0;y--)if(b.grid[y][x])col.push(b.grid[y][x]);for(let y=TT_R-1,i=0;y>=0;y--,i++)b.grid[y][x]=col[i]||0}
  if(bombs.length)for(let y=TT_R-1;y>=0;y--){if(b.grid[y].every(v=>v)){b.grid.splice(y,1);b.grid.unshift(Array(TT_C).fill(0));n++;y++}}n=Math.min(n,4);
  if(n){b.combo++;b.lines+=n;b.gauge=Math.min(8,b.gauge+n);b.score+=[0,100,300,500,800][n]+b.combo*50;st.fx.push({b,t:.7,txt:[,L('1줄','SINGLE'),L('2줄!','DOUBLE!'),L('3줄!','TRIPLE!'),L('테트리스!','TETRIS!')][n]+(b.combo>0?L(` 연쇄×${b.combo+1}`,` combo×${b.combo+1}`):'')});ttSend(st,b,[0,0,1,2,4][n]+Math.max(0,b.combo))}
  else{b.combo=-1;if(b.garbage>0){const hole=Math.floor(Math.random()*TT_C),k2=Math.min(b.garbage,4);for(let k=0;k<k2;k++){b.grid.shift();const row=Array(TT_C).fill(TT_GARB);row[hole]=0;b.grid.push(row)}b.garbage-=k2}}
  b.held=false;if(b.forceNext){const f=b.forceNext;b.forceNext=0;ttSpawn(b,f)}else ttSpawn(b);if(b.dead)ttSay(b,'out')}
function ttMove(b,dx){if(!ttHit(b.grid,b.p,dx,0))b.p.x+=dx}
function ttTurn(b){const m=ttRot(b.p.m);for(const k of [0,-1,1,-2,2])if(!ttHit(b.grid,b.p,k,0,m)){b.p.m=m;b.p.x+=k;return}}
function ttHard(st,b){while(!ttHit(b.grid,b.p,0,1))b.p.y++;ttLock(st,b)}
function ttHold(b){if(b.held||b.dead)return;const cur=b.p.id;if(b.hold){const h=b.hold;b.hold=cur;ttSpawn(b,h)}else{b.hold=cur;ttSpawn(b)}b.held=true}
function ttSummon(st,b){if(b.gauge<8||b.dead)return;b.gauge=0;b.summons=(b.summons||0)+1;for(const o of st.boards){if(o===b||o.dead)continue;o.garbage+=3;o.forceNext=Math.random()<.5?4:5;st.fly.push({from:b,to:o,t:.8,n:3,summon:true});ttSay(o,'hit')}st.fx.push({b,t:1,txt:L('💥 반격!','💥 STRIKE!')});try{monVoice('scream')}catch{}}
function ttEval(g){let agg=0,holes=0,bump=0,prev=-1,lines=0,maxH=0;for(const r of g)if(r.every(v=>v))lines++;for(let x=0;x<TT_C;x++){let h=0;for(let y=0;y<TT_R;y++)if(g[y][x]){h=TT_R-y;break}agg+=h;maxH=Math.max(maxH,h);if(prev>=0)bump+=Math.abs(h-prev);prev=h;let seen=false;for(let y=0;y<TT_R;y++){if(g[y][x])seen=true;else if(seen)holes++}}return -.51*agg+.76*lines-.36*holes-.18*bump-(maxH>TT_R-5?3:0)}
function ttPlan(b){let best=null;let m=b.p.m;for(let r=0;r<4;r++){for(let x=-2;x<TT_C;x++){const p={m,x,y:0};if(ttHit(b.grid,p))continue;while(!ttHit(b.grid,p,0,1))p.y++;const g=b.grid.map(row=>[...row]);m.forEach((row,yy)=>row.forEach((v,xx)=>{if(v&&p.y+yy>=0)g[p.y+yy][p.x+xx]=v}));let s=ttEval(g)+(Math.random()-.5)*(1-b.skill)*6;if(!best||s>best.s)best={s,r,x}}m=ttRot(m)}return best||{r:0,x:b.p.x}}
/* 1:1 대전: 판을 크게 — 휴대폰 가로 화면은 16줄(칸이 커짐), 그 외 20줄 */
const TT_RIVALS=[[['집게 대장','Claw boss'],.5,'u9_06'],[['해파리 여왕','Jelly queen'],.62,'u9_08'],[['촉수 군주','Tentacle lord'],.72,'u9_04']];
function ttNew(){TT_R=mmMobile()&&MM.W>MM.H&&MM.H<540?16:20;const rv=TT_RIVALS[Math.min(TT_RIVALS.length-1,MM.opts&&MM.opts.campaign?(P.stage||0)>>1:Math.floor(Math.random()*TT_RIVALS.length))];const st={t:-2.5,boards:[ttBoard(L('나','YOU'),false,1,null),ttBoard(nm(rv[0]),true,rv[1],rv[2])],fx:[],fly:[],over:false,lim:150,rep:{}};st.me=st.boards[0];MM.gq=[];return st}
function ttStep(st,dt){st.t+=dt;if(st.t<0)return;const speed=Math.max(.12,.8-st.t*.004);
  for(const b of st.boards){if(b.say){b.say.t-=dt;if(b.say.t<=0)b.say=null}if(b.dead)continue;
    if(b.cpu){if(b.gauge>=8&&Math.random()<dt*.5)ttSummon(st,b);b.act-=dt;if(b.act<=0){b.act=b.skill>.7?.09:.15;if(!b.plan){b.plan=ttPlan(b);b.plan.rot=b.plan.r}const pl=b.plan;if(pl.rot>0){ttTurn(b);pl.rot--}else if(b.p.x<pl.x)ttMove(b,1);else if(b.p.x>pl.x)ttMove(b,-1);else if(Math.random()<b.skill){ttHard(st,b);continue}}}
    else{/* 조작: 짧은 탭도 반드시 1회 반영(mmTap) + 누르고 있으면 좌우 연속 이동 · 화면 스와이프/탭 제스처 */
      const k=(code,touch)=>mgKey(...code)||mgT(touch);const tw=st.tw||(st.tw={});
      const once=(codes,touch)=>{const t=mmTap(codes,touch);const e=!!MM.test?.[touch];if(e)MM.test[touch]=false;return t||e};
      const rep=(name,codes,touch,fn,first=.17,every=.05)=>{const r=st.rep,t=once(codes,touch),on=k(codes,touch);if(t&&r[name]==null){fn();r[name]=first}else if(on){if(r[name]==null){fn();r[name]=first}else{r[name]-=dt;if(r[name]<=0){fn();r[name]=every}}}else r[name]=null};
      rep('l',['ArrowLeft','KeyA'],'left',()=>ttMove(b,-1));rep('r',['ArrowRight','KeyD'],'right',()=>ttMove(b,1));
      while(MM.gq&&MM.gq.length)ttMove(b,MM.gq.shift());
      if(once(['ArrowUp','KeyW','KeyX'],'rot'))ttTurn(b);if(once(['KeyZ'],'rotL')){ttTurn(b);ttTurn(b);ttTurn(b)}
      if(once(['KeyC','ShiftLeft','ShiftRight'],'hold'))ttHold(b);if(b.gauge>=8)ttSummon(st,b);
      const soft=k(['ArrowDown','KeyS'],'soft')||!!MM.test?.soft;if(soft)b.drop+=dt*8;if(once(['Space','KeyJ'],'hard')){ttHard(st,b);continue}}
    b.drop+=dt;if(b.drop>=(b.cpu?speed*1.05:speed)){b.drop=0;if(ttHit(b.grid,b.p,0,1))ttLock(st,b);else b.p.y++}}
  for(const f of st.fx)f.t-=dt;st.fx=st.fx.filter(f=>f.t>0);for(const f of st.fly)f.t-=dt;st.fly=st.fly.filter(f=>f.t>0);
  const alive=st.boards.filter(b=>!b.dead);if(st.me.dead||alive.length<=1||st.t>=st.lim){st.over=true;const order=st.boards.slice().sort((a,b)=>(a.dead-b.dead)||(b.score-a.score));let rank=order.indexOf(st.me)+1;if(st.me.dead)rank=Math.max(rank,1+st.boards.filter(b=>!b.dead).length);
    const win=rank===1,rv=st.boards[1];st.result={rank:win?1:st.me.dead?(st.me.lines>=8?4:5):3,win,place:rank};mmResult(win,[win?L(`${rv.name} 격파!`,`${rv.name} defeated!`):st.me.dead?L('판이 가득 찼습니다','Topped out'):L('시간 종료 · 점수 패배','Time up · lost on score'),L(`점수 ${st.me.score} · 지운 줄 ${st.me.lines} · 보낸 방해 줄 ${st.me.sent}`,`Score ${st.me.score} · lines ${st.me.lines} · garbage sent ${st.me.sent}`),`${rv.name}: ${rv.dead?L('탈락','topped out'):rv.score}`])}}
/* 판 디자인: 유리 보석 타일 · 네온 테두리 · 은은한 격자 */
const TT_LITE=[null,'#7ff0ff','#ffe36a','#e0a8ff','#86f5a6','#ff8a8a','#8fb8ff','#ffb874'];
function ttRR(x,X,Y,w,h,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath()}
function ttGem(x,v,X,Y,s,alpha){const r=Math.max(2,s*.18);x.save();if(alpha!=null)x.globalAlpha=alpha;
  if(v===TT_BOMB){const pul=.5+.5*Math.sin(performance.now()/160);ttRR(x,X+.5,Y+.5,s-1,s-1,r);x.fillStyle='#1a0610';x.fill();const g=x.createRadialGradient(X+s/2,Y+s/2,1,X+s/2,Y+s/2,s*.48);g.addColorStop(0,'#fff2b0');g.addColorStop(.35,'#ff5a3a');g.addColorStop(1,'rgba(255,40,40,0)');x.globalAlpha=(alpha??1)*(.7+.3*pul);x.fillStyle=g;x.fillRect(X,Y,s,s);x.globalAlpha=alpha??1;x.fillStyle='#fff';x.font=`900 ${Math.round(s*.5)}px system-ui`;x.textAlign='center';x.textBaseline='middle';x.fillText('✸',X+s/2,Y+s/2+1);x.textBaseline='alphabetic';x.restore();return}
  if(v===TT_GARB){ttRR(x,X+.5,Y+.5,s-1,s-1,r);x.fillStyle='#2b2f3a';x.fill();x.strokeStyle='#3d4352';x.lineWidth=1;x.stroke();x.strokeStyle='#ffffff10';x.beginPath();x.moveTo(X+2,Y+s-3);x.lineTo(X+s-3,Y+2);x.stroke();x.restore();return}
  const c0=TT_COL[v],c1=TT_LITE[v],g=x.createLinearGradient(X,Y,X+s,Y+s);g.addColorStop(0,c1);g.addColorStop(.55,c0);g.addColorStop(1,'#00000055');
  ttRR(x,X+.5,Y+.5,s-1,s-1,r);x.fillStyle=c0;x.fill();x.fillStyle=g;x.fill();
  x.strokeStyle='#00000066';x.lineWidth=1;x.stroke();ttRR(x,X+s*.16,Y+s*.12,s*.68,s*.26,r*.6);x.fillStyle='#ffffff55';x.fill();x.restore()}
function ttDrawBoard(x,st,b,ox,oy,cs,big){b.pos={x:ox+TT_C*cs/2,y:oy+TT_R*cs/2};const BW=TT_C*cs,BH=TT_R*cs;x.save();x.translate(ox,oy);
  /* 판 바탕 + 네온 테두리 */
  x.save();x.shadowColor=b.dead?'#ff4a4a':big?'#4fd8ff':'#9b7aff';x.shadowBlur=big?18:10;ttRR(x,-4,-4,BW+8,BH+8,10);x.fillStyle='#0b0f1e';x.fill();x.restore();
  const bg=x.createLinearGradient(0,0,0,BH);bg.addColorStop(0,'#141b33');bg.addColorStop(1,'#0a0d1a');x.fillStyle=bg;x.fillRect(0,0,BW,BH);
  x.strokeStyle='#ffffff09';x.lineWidth=1;x.beginPath();for(let c=1;c<TT_C;c++){x.moveTo(c*cs+.5,0);x.lineTo(c*cs+.5,BH)}for(let r=1;r<TT_R;r++){x.moveTo(0,r*cs+.5);x.lineTo(BW,r*cs+.5)}x.stroke();
  ttRR(x,-4,-4,BW+8,BH+8,10);x.strokeStyle=b.dead?'#ff4a4a':big?'#6fe6ff':'#8a74d8';x.lineWidth=2;x.stroke();
  b.grid.forEach((r,y)=>r.forEach((v,xx)=>{if(v)ttGem(x,v,xx*cs,y*cs,cs)}));
  if(!b.dead){let gy=0;while(!ttHit(b.grid,b.p,0,gy+1))gy++;b.p.m.forEach((r,y)=>r.forEach((v,xx)=>{if(v&&b.p.y+y+gy>=0){const X=(b.p.x+xx)*cs,Y=(b.p.y+y+gy)*cs;ttRR(x,X+2,Y+2,cs-4,cs-4,3);x.strokeStyle=TT_LITE[v]||'#fff';x.globalAlpha=.55;x.setLineDash([3,3]);x.lineWidth=1.5;x.stroke();x.setLineDash([]);x.globalAlpha=1}}));
    b.p.m.forEach((r,y)=>r.forEach((v,xx)=>{if(v&&b.p.y+y>=0)ttGem(x,v,(b.p.x+xx)*cs,(b.p.y+y)*cs,cs)}))}
  /* 들어올 방해 줄(왼쪽 빨간 막대) · 반격 게이지(오른쪽) */
  if(b.garbage>0){const h=Math.min(TT_R,b.garbage)*cs;x.fillStyle='#ff3a5a';x.shadowColor='#ff3a5a';x.shadowBlur=8;x.fillRect(-10,BH-h,4,h);x.shadowBlur=0}
  const gk=b.gauge/8;x.fillStyle='#ffffff14';ttRR(x,BW+7,0,5,BH,2.5);x.fill();const gg=x.createLinearGradient(0,BH,0,0);gg.addColorStop(0,'#ff7a3a');gg.addColorStop(1,'#ffd24a');x.fillStyle=b.gauge>=8?gg:'#ff9a4a';ttRR(x,BW+7,BH*(1-gk),5,BH*gk,2.5);x.fill();
  for(const f of st.fx)if(f.b===b&&f.txt){x.save();x.globalAlpha=Math.min(1,f.t*2);x.font=`900 ${big?22:12}px system-ui`;x.textAlign='center';x.lineWidth=4;x.strokeStyle='#000';x.strokeText(f.txt,BW/2,BH*.4);const tg=x.createLinearGradient(0,BH*.4-20,0,BH*.4);tg.addColorStop(0,'#fff');tg.addColorStop(1,'#ffd24a');x.fillStyle=tg;x.fillText(f.txt,BW/2,BH*.4);x.restore()}
  if(b.art)mmFit(x,A4('foe4')[b.art],BW-12,-16,24);
  x.fillStyle=big?'#bff4ff':'#e4e4e7';x.font=`800 ${big?13:10}px system-ui`;x.textAlign='left';x.fillText(`${b.name}  ${b.score}${b.dead?' · '+L('탈락','OUT'):''}`,0,-9);
  if(b.say){x.font='bold 11px system-ui';const w=x.measureText(b.say.txt).width+14;ttRR(x,BW/2-w/2,BH*.15,w,20,9);x.fillStyle='#fff8e6';x.fill();x.fillStyle='#7a2ad0';x.textAlign='center';x.fillText(b.say.txt,BW/2,BH*.15+14)}x.restore()}
function ttMini(x,id,ox,oy,s){if(!id)return;TT_SH[id].forEach((r,y)=>r.forEach((v,xx)=>{if(v)ttGem(x,v,ox+xx*s,oy+y*s,s)}))}
function ttDraw(st){const x=MM.ctx,Wd=MM.W,Hd=MM.H,mob=mmMobile();x.setTransform(MM.k,0,0,MM.k,0,0);const bg=x.createRadialGradient(Wd/2,Hd*.35,20,Wd/2,Hd*.5,Math.max(Wd,Hd)*.8);bg.addColorStop(0,'#1d1744');bg.addColorStop(.6,'#0c0a22');bg.addColorStop(1,'#05040c');x.fillStyle=bg;x.fillRect(0,0,Wd,Hd);x.fillStyle='#ffffff';for(let i=0;i<60;i++){const sx=(i*137.5)%Wd,sy=(i*71.3+i*i*.7)%Hd;x.globalAlpha=.15+.25*((i*7)%5)/5;x.fillRect(sx,sy,1.5,1.5)}x.globalAlpha=1;
  /* 화면 높이를 거의 다 쓰는 큰 내 판 + 오른쪽에 상대 판(작게) + 왼쪽 정보 칸 · 버튼은 아래 양 모서리에 겹쳐 둠 */
  const top=mob?18:60,bot=mob?5:30,cs=Math.max(8,Math.floor((Hd-top-bot)/TT_R)),bw=TT_C*cs,bh=TT_R*cs,cs2=Math.max(6,Math.floor(cs*(mob?.58:.7))),bw2=TT_C*cs2,gap=mob?24:44,panel=Math.max(66,Math.round(cs*3.6));
  const total=panel+12+bw+gap+bw2,ox=Math.max(6,(Wd-total)/2),bx=ox+panel+12,rx=bx+bw+gap,me=st.me,rv=st.boards[1];MM.ttCell=cs;
  ttDrawBoard(x,st,me,bx,top,cs,true);ttDrawBoard(x,st,rv,rx,top+(mob?0:bh-TT_R*cs2),cs2,false);
  const ms=Math.max(8,Math.round(cs*.55)),left=Math.max(0,Math.ceil(st.lim-Math.max(0,st.t)));x.textAlign='left';x.fillStyle='#a1a1aa';x.font='bold 11px system-ui';
  x.save();ttRR(x,ox-6,top-4,panel-4,ms*5.6+24,8);x.fillStyle='#ffffff0d';x.fill();ttRR(x,ox-6,top+ms*5.6+26,panel-4,ms*3+24,8);x.fill();x.restore();x.fillText(L('다음','NEXT'),ox,top+10);me.queue.slice(0,2).forEach((id,i)=>ttMini(x,id,ox,top+16+i*ms*2.6,ms));
  const hy=top+16+ms*5.6;x.fillStyle='#a1a1aa';x.fillText(L('보관','HOLD'),ox,hy+10);ttMini(x,me.hold,ox,hy+16,ms);
  const ty=hy+16+ms*3;x.fillStyle=left<=20?'#ff6a6a':'#ffe9b0';x.font=`900 ${mob?20:24}px system-ui`;x.fillText(`⏱ ${left}`,ox,ty+18);
  x.font='bold 10px system-ui';x.fillStyle=me.gauge>=8?'#ff7ad0':'#b9a6ff';x.fillText(L(`💥 반격 게이지 ${me.gauge}/8 · 가득 차면 자동 발사`,`💥 Strike ${me.gauge}/8 · fires automatically`),ox,ty+36);
  if(!mob){x.fillStyle='#a1a1aa';x.font='12px system-ui';x.textAlign='center';x.fillText(L('←→ 이동 · ↑ 회전 (Z 반대) · ↓ 천천히 · Space 떨구기 · C 보관 · 반격은 게이지가 차면 자동','←→ move · ↑ rotate (Z back) · ↓ soft · Space drop · C hold · strike fires automatically'),Wd/2,Hd-8);x.fillStyle='#ffe9b0';x.font='bold 13px system-ui';x.fillText(L('1:1 대전 · 줄을 지우면 상대에게 방해 줄 · 💣=폭탄 칸 · 줄 8개 지우면 💥반격(상대 판에 방해 줄 3줄)','1v1 · clearing lines sends garbage · 💣 bomb cells · 8 lines = 💥 strike (3 junk rows to rival)'),Wd/2,26)}
  for(const f of st.fly){if(!f.from.pos||!f.to.pos)continue;const u=1-f.t/(f.summon?.8:.6),px=f.from.pos.x+(f.to.pos.x-f.from.pos.x)*u,py=f.from.pos.y+(f.to.pos.y-f.from.pos.y)*u-Math.sin(u*Math.PI)*60;x.fillStyle=f.summon?'#ff7ad0':'#ff4a4a';x.beginPath();x.arc(px,py,f.summon?12:7,0,T);x.fill();x.fillStyle='#fff';x.font='bold 10px system-ui';x.textAlign='center';x.fillText('+'+f.n,px,py+3)}
  if(st.t<0){x.fillStyle='#000a';x.fillRect(0,Hd/2-60,Wd,130);x.textAlign='center';x.font='900 44px system-ui';x.fillStyle='#fff';x.fillText(Math.ceil(-st.t),Wd/2,Hd/2-8);x.font='bold 14px system-ui';x.fillStyle='#ffe9b0';x.fillText(L(`1:1 대전 — ${rv.name}`,`1v1 — ${rv.name}`),Wd/2,Hd/2+18);x.font='bold 12px system-ui';x.fillStyle='#fff';x.fillText(mob?L('판 터치: 탭=회전 · 좌우로 끌기=이동 · 아래로 쓸기=떨구기 (버튼도 가능)','Board: tap=rotate · drag=move · swipe down=drop (buttons work too)'):L('← → ↓ · ↑ 회전 · Space 낙하 · C 보관 · E 💥 반격','← → ↓ · ↑ rotate · Space drop · C hold · E 💥 strike'),Wd/2,Hd/2+42)}
  MM.el.querySelector('.mm-title').textContent=L('몬스터 테트리스 1:1','Monster Tetris 1v1');{const b=MM.el.querySelector('[data-h=summon]');if(b)b.classList.toggle('ready',me.gauge>=8)}}
MINI.galaga={new:gaNew,step:gaStep,draw:gaDraw,pad:()=>`<div></div><div class="mm-btns ga"><button data-h="bomb">💥<small>${L('폭탄','BOMB')}</small></button><button data-h="fire">🔥<small>${L('발사','FIRE')}</small></button></div>`};
MINI.tetris={new:ttNew,step:ttStep,draw:ttDraw,pad:()=>`<div class="mm-btns tt"><button data-h="left">◀<small>${L('왼쪽','LEFT')}</small></button><button data-h="right">▶<small>${L('오른쪽','RIGHT')}</small></button><button class="wide" data-h="soft">▼<small>${L('천천히 내리기','SOFT DROP')}</small></button></div><div class="mm-btns tt"><button data-h="rot">⟳<small>${L('회전','ROTATE')}</small></button><button data-h="hard">⤓<small>${L('떨구기','DROP')}</small></button><button data-h="hold">📦<small>${L('보관','HOLD')}</small></button></div>`};
/* 테트리스 화면 제스처: 탭=회전, 좌우로 끌기=한 칸씩 이동, 아래로 빠르게 쓸기=바로 떨구기 */
{let g=null;const CELL=26;/* 끌기 한 칸 = 실제 칸 크기 */
  document.addEventListener('pointerdown',e=>{if(!MM.el||MM.kind!=='tetris'||e.target!==MM.cv)return;const p=mmPt(e);g={x0:p.x,y0:p.y,lx:p.x,t:performance.now(),moved:false}},{passive:true});
  document.addEventListener('pointermove',e=>{if(!g||!MM.el)return;const p=mmPt(e);const CL=Math.max(18,MM.ttCell||CELL);while(p.x-g.lx>CL){MM.gq.push(1);g.lx+=CL;g.moved=true}while(g.lx-p.x>CL){MM.gq.push(-1);g.lx-=CL;g.moved=true}},{passive:true});
  const up=e=>{if(!g||!MM.el){g=null;return}const p=mmPt(e),dx=p.x-g.x0,dy=p.y-g.y0,dt=performance.now()-g.t;if(dy>60&&dy>Math.abs(dx)*1.3&&dt<450)MM.tap.hard=true;else if(!g.moved&&Math.abs(dx)<14&&Math.abs(dy)<14)MM.tap.rot=true;g=null};
  document.addEventListener('pointerup',up,{passive:true});document.addEventListener('pointercancel',()=>{g=null},{passive:true})}
/* ===== END MINIGAMES BLOCK ===== */
