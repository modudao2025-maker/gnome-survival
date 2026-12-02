/* ===== ROUND M : 난이도 감독 — 가만히 서 있어도 다 쓸어버리는 상황 방지 · 포위 습격 · 비명/도발 몬스터 증가 ===== */
/* ── 1) 압박 감독: 기체 주변(300px) 적 수를 재서, 너무 한가하면 '열기(heat)'를 올림 → 추가 출현 + 새 적 체력·속도 증가. 위급하면 바로 식힘 ── */
const DIR_NEAR=300;
function dirTarget(t){return t<40?4:Math.min(24,6+(t-40)/16)}           // 1분 ≈ 7마리 · 3분 ≈ 14 · 5분 ≈ 22 · 이후 24
function dirActive(r){return r&&!drill&&!r.ended&&!r.practice&&!r.met&&!r.hid&&!r.cine&&!(r.bossWarned&&!r.bossDown)&&!r.boss&&mode==='play'}
function dirTick(dt){const r=R;if(!dirActive(r)){if(r)r.heat=Math.max(0,(r.heat||0)-dt*.3);return}const p=r.p;r.dirT=(r.dirT||0)-dt;if(r.dirT>0)return;r.dirT=.5;
  let near=0;for(const e of r.foes)if(!e.legend&&!e.frt&&!e.carrier&&Math.abs(e.x-p.x)<DIR_NEAR&&Math.abs(e.y-p.y)<DIR_NEAR&&Math.hypot(e.x-p.x,e.y-p.y)<DIR_NEAR)near++;
  r.nearAvg=r.nearAvg==null?near:r.nearAvg*.85+near*.15;const tg=dirTarget(r.t),hpK=p.hp/p.max;
  if(hpK<.35)r.heat=Math.max(0,(r.heat||0)-.12);                          // 위급: 바로 숨 돌릴 틈
  else if(r.nearAvg<tg*.6)r.heat=Math.min(1.8,(r.heat||0)+.035+.02*(r.t>180));
  else if(r.nearAvg>tg*1.35)r.heat=Math.max(0,(r.heat||0)-.05);
  const n=Math.round((r.heat||0)*(2+r.t/90));if(n>0&&r.foes.length<520)for(let i=0;i<Math.min(n,10);i++){const e=spawn3();if(e){const a=rand(T),d=Math.max(W,H)*.55+rand(60);e.x=p.x+Math.cos(a)*d;e.y=p.y+Math.sin(a)*d}}}
{const base=spawn3;spawn3=function(type=0,...a){const e=base(type,...a);const r=R;if(e&&r&&!drill&&(r.heat||0)>0&&(type===0||type===1)&&!e.frt&&!e.carrier){const k=1+r.heat*.75;e.hp*=k;e.max*=k;if(e.s)e.s*=1+r.heat*.12}
  /* 비명 돌진 몬스터: 40초부터 · 중형/대형 22% + 소형 6% (열기에 비례해 더 많이) */
  if(e&&r&&!drill&&type===0&&!e.chg&&!e.frt&&r.t>40&&!r.practice){const pr=(e.bc==='m'||e.bc==='l'?.22:.06)*(1+(r.heat||0)*.5);if(Math.random()<pr)e.chg={st:'walk',cd:.8+Math.random()*2.5}}
  return e}}

/* ── 2) 포위 습격: 1분 이후 7초 동안 거의 안 움직이면 사방에서 비명 돌진 무리가 조여 옴 (16초 쿨다운) ── */
function ambushTick(dt){const r=R;if(!dirActive(r)||r.t<60)return;const p=r.p;(r.trail??=[]).push([r.t,p.x,p.y]);while(r.trail.length&&r.trail[0][0]<r.t-7)r.trail.shift();
  if(r.t<(r.ambushAt||0)||r.trail.length<2)return;let mx=0;const [t0,x0,y0]=r.trail[0];for(const q of r.trail)mx=Math.max(mx,Math.hypot(q[1]-x0,q[2]-y0));
  if(r.t-t0<6.5||mx>150)return;r.ambushAt=r.t+16;r.ambushN=(r.ambushN||0)+1;const n=Math.min(26,10+Math.floor(r.t/30)),R0=Math.max(W,H)*.46;
  for(let i=0;i<n;i++){const e=spawn3();if(!e)break;const a=i/n*T+rand(.2);e.x=p.x+Math.cos(a)*R0;e.y=p.y+Math.sin(a)*R0;e.chg={st:'walk',cd:.4+Math.random()*1.2};e.ambush=1;{const k=2+r.t/100+(r.ambushN-1)*.5;e.hp*=k;e.max*=k}e.s=Math.max(e.s||0,90);if(i%5===0)tauntStart(e,false)}
  warn('🩸 포위 습격! 멈춰 있으면 조여 옵니다 — 움직이세요','🩸 Ambush! They close in when you stand still — move!');try{play('Shriek_6',.6,6)}catch{}r.shake=Math.max(r.shake||0,.3)}

/* ── 3) 조롱꾼 무리: 50초부터 약 40초마다 3~4마리가 둘러싸고 비웃다가 돌진 (말풍선 + 웃음소리) ── */
const JEER=[['겁쟁이! 도망만 가냐?','Coward! Just running?'],['하하하! 느려 터졌군!','HAHA! So slow!'],['그게 다야?','Is that all?'],['저 깡통 좀 봐라 크크','Look at that tin can lol'],['포위해! 놓치지 마!','Surround it! Don’t let it go!'],['끼히히히! 잡았다!','Kihihi! Got you!']];
function jeerTick(dt){const r=R;if(!r||drill)return;const p=r.p;
  if(dirActive(r)&&r.t>50&&r.t>=(r.jeerAt??50)){r.jeerAt=r.t+34+Math.random()*14;const n=3+(r.t>240?1:0),a0=rand(T);
    for(let i=0;i<n;i++){const e=spawn3();if(!e)break;const a=a0+i/n*T,d=Math.max(W,H)*.52;e.x=p.x+Math.cos(a)*d;e.y=p.y+Math.sin(a)*d;e.jeer={ang:a,t:0,next:1+i*.6};e.hp*=3;e.max*=3;e.r=Math.round((e.r||10)*1.25);e.chg=null}}
  for(const e of r.foes){if(e.taunt&&!e.m&&!e.cmd){e.taunt.t-=dt;if(e.taunt.t<=0){if(e.taunt.stop)e.s=e.taunt.s0;e.taunt=null}}const j=e.jeer;if(!j||e.hp<=0)continue;j.t+=dt;
    if(j.t>=j.next&&!e.taunt&&!e.chg){j.next=j.t+3.5+Math.random()*2.5;e.taunt={t:1.5,txt:JEER[Math.floor(Math.random()*JEER.length)],stop:false,s0:e.s};try{monVoice('laugh')}catch{}}
    if(j.t<5){j.ang+=dt*.9;const tx=p.x+Math.cos(j.ang)*230,ty=p.y+Math.sin(j.ang)*230,dx=tx-e.x,dy=ty-e.y,l=Math.hypot(dx,dy)||1,sp=Math.min(l,240*dt);e.x+=dx/l*sp;e.y+=dy/l*sp}
    else if(!e.chg){e.chg={st:'walk',cd:.2}}}}
{const base=battleTick;battleTick=function(dt){base(dt);try{dirTick(dt);ambushTick(dt);jeerTick(dt)}catch(err){}}}
