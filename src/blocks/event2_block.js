
/* ===== EVENT2 BLOCK : 피격 화물선 호위 · 숨겨진 통로 조난 신호 유인 · 수리 운반체 ===== */
/* --- A) 피격 화물선 호위
   신호: "📡 피격된 화물선 구조 요청 · 보급 상자 2개 적재" + 화물선과 도킹 비콘까지 점선 항로
   선택: 화물선 곁에서 달라붙는 약탈자를 먼저 쏠지 / 평소처럼 사냥을 계속할지 / 앞서 가서 항로의 적을 치울지
   결과: 도킹 시 HP 60% 이상 → 보물상자 2 · 1~59% → 보물상자 1 · 격침 → 경험치 파편만 흩어짐. 곁에 있으면 10초마다 보급 꾸러미 투하 --- */
const ESC_TIMES=[200,560],ESC_SPD=42,ESC_LEN=1450;
function escortSpawn(){const r=R,p=r.p,a=rand(T),sx=p.x+Math.cos(a)*480,sy=p.y+Math.sin(a)*480,b=a+Math.PI+(rand(1.2)-.6);
  r.esc={x:sx,y:sy,x0:sx,y0:sy,tx:sx+Math.cos(b)*ESC_LEN,ty:sy+Math.sin(b)*ESC_LEN,hp:100,t:0,raid:2.5,pod:10,near:0,done:false};
  warn('📡 피격된 화물선 구조 요청 · 보급 상자 2개 적재 · 약탈자를 막으세요','📡 Damaged freighter calling for help · 2 vaults aboard · stop the raiders');play('Boss_Alert',.4,1)||sfx('alert')}
function escortTick(dt){const r=R,s=r.esc;if(!s)return;const p=r.p;s.t+=dt;const dx=s.tx-s.x,dy=s.ty-s.y,d=Math.hypot(dx,dy)||1;
  const latched=r.foes.filter(e=>e.raid&&e.latch);const slow=Math.max(.35,1-.15*latched.length);
  if(d>4){s.x+=dx/d*ESC_SPD*slow*dt;s.y+=dy/d*ESC_SPD*slow*dt}
  /* 약탈자: 화물선을 노림 */
  s.raid-=dt;if(s.raid<=0&&d>60&&r.foes.filter(e=>e.raid).length<6){s.raid=4;const n=2+(r.t>400?1:0);for(let k=0;k<n;k++){const e=spawn3();if(!e)continue;const a=rand(T);e.x=s.x+Math.cos(a)*330;e.y=s.y+Math.sin(a)*330;e.raid=true;e.s=0;e.role='swarm';e.hp=e.max=Math.round(e.max*1.3)}}
  for(const e of r.foes){if(!e.raid)continue;const ex=s.x-e.x,ey=s.y-e.y,ed=Math.hypot(ex,ey)||1;
    if(ed>30){e.latch=false;const v=78*(e.slow>0?.5:1)*dt;e.x+=ex/ed*v;e.y+=ey/ed*v}else{e.latch=true;s.hp-=2.6*dt}}
  s.near=distance(p,s)<260;s.pod-=dt;if(s.pod<=0){s.pod=10;if(s.near&&s.hp>0){for(let k=0;k<4;k++)drop(s.x+rand(60)-30,s.y+rand(60)-30,1);r.notice=L('화물선 보급 꾸러미 투하','Freighter dropped supplies');r.until=r.t+2}}
  if(s.hp<=0){for(let k=0;k<6;k++)drop(s.x+rand(120)-60,s.y+rand(120)-60,0);effect(s.x,s.y,90,'#ff8a3a');for(const e of r.foes)if(e.raid){e.raid=false;e.latch=false;e.s=60}
    warn('화물선 격침 · 화물 일부만 흩어졌습니다','Freighter destroyed · only scraps remain');r.esc=null;r.escLog=(r.escLog||[]).concat('lost');return}
  if(d<=4){const n=s.hp>=60?2:1;for(let k=0;k<n;k++)drop(s.x+(k?50:-50),s.y,5);for(const e of r.foes)if(e.raid){e.raid=false;e.latch=false;e.s=60}
    warn(n===2?'화물선 도킹 성공 · 보물상자 2개 (HP 60% 이상)':'화물선 도킹 · 손상이 커서 보물상자 1개',n===2?'Freighter docked · 2 vaults':'Freighter docked damaged · 1 vault');play('Rare_Reward',.45,.3);r.esc=null;r.escLog=(r.escLog||[]).concat(n===2?'safe':'damaged')}}
function escortDraw(){const r=R,s=r&&r.esc;if(!s)return;const t=r.t;c.save();
  c.setLineDash([12,10]);c.lineDashOffset=-t*20;c.strokeStyle='#ffb347';c.globalAlpha=.55;c.lineWidth=3;c.beginPath();c.moveTo(s.x,s.y);c.lineTo(s.tx,s.ty);c.stroke();c.setLineDash([]);
  c.globalAlpha=.6+.4*Math.sin(t*4);c.strokeStyle='#7cf0ff';c.lineWidth=3;c.beginPath();c.arc(s.tx,s.ty,26,0,T);c.stroke();c.fillStyle='#7cf0ff';c.font='bold 12px system-ui';c.textAlign='center';c.fillText(L('도킹 비콘','DOCK'),s.tx,s.ty-34);
  for(const e of r.foes)if(e.raid&&e.latch){c.globalAlpha=.8;c.strokeStyle='#ff4a5a';c.lineWidth=2;c.beginPath();c.moveTo(e.x,e.y);c.lineTo(s.x,s.y);c.stroke()}
  for(let k=0;k<5;k++){const u=(t*.8+k/5)%1;c.globalAlpha=.4*(1-u);c.fillStyle='#8a8a96';c.beginPath();c.arc(s.x-14+Math.sin(k*7)*8,s.y-10-u*40,6+u*12,0,T);c.fill()}
  const wim=typeof WA!=='undefined'&&WA.get('cargo'),im=wim||A4('scn4').cargo4,a=Math.atan2(s.ty-s.y,s.tx-s.x);c.globalAlpha=1;if(im){c.save();c.translate(s.x,s.y);c.rotate(wim?a+Math.PI/2:a-Math.PI);fitDraw(im,0,0,wim?124:110);c.restore()}
  if(Math.sin(t*10)>0){c.fillStyle='#ff4a5a';c.beginPath();c.arc(s.x,s.y-30,5,0,T);c.fill()}
  c.fillStyle='#000a';c.fillRect(s.x-40,s.y+34,80,7);c.fillStyle=s.hp>=60?'#45e3a0':'#ffb347';c.fillRect(s.x-40,s.y+34,80*cl(s.hp/100,0,1),7);c.restore()}
function escortHud(){const r=R,s=r&&r.esc;if(!s)return;const mob=isMob(),left=Math.hypot(s.tx-s.x,s.ty-s.y)/ESC_SPD;c.save();c.textAlign='center';c.fillStyle='#ffb347';c.font=`bold ${mob?14:17}px system-ui`;
  c.fillText(L(`호위: 화물선 HP ${Math.max(0,Math.round(s.hp))}% · 도킹까지 약 ${Math.ceil(left)}초 · 달라붙은 약탈자 ${r.foes.filter(e=>e.raid&&e.latch).length}`,`Escort: freighter ${Math.max(0,Math.round(s.hp))}% · dock in ~${Math.ceil(left)}s`),W/2,mob?132:112);
  edgeMark(s,'#ffb347','📡');c.restore()}
function edgeMark(tg,col,txt){const r=R,vz=VZ||1,dx=tg.x-r.p.x,dy=tg.y-r.p.y;if(Math.abs(dx)*vz<W/2-30&&Math.abs(dy)*vz<H/2-30)return;const a=Math.atan2(dy,dx),ex=cl(W/2+Math.cos(a)*(W/2-34),30,W-30),ey=cl(H/2+Math.sin(a)*(H/2-34),30,H-30);
  c.save();c.translate(ex,ey);c.globalAlpha=.6+.35*Math.sin(r.t*5);c.fillStyle=col;c.beginPath();c.arc(0,0,15,0,T);c.fill();c.rotate(a);c.beginPath();c.moveTo(22,0);c.lineTo(14,-6);c.lineTo(14,6);c.closePath();c.fill();c.rotate(-a);c.globalAlpha=1;c.fillStyle='#061226';c.font='bold 13px system-ui';c.textAlign='center';c.fillText(txt,0,5);c.restore()}
/* --- B) 숨겨진 통로: 조난 신호 · 흩어진 화물과 보랏빛 궤적이 입구까지 · 포탈 너머로 다른 풍경 --- */
{const base=portalSpawn;portalSpawn=function(){base();const r=R,pt=r.portal;if(!pt)return;const cur=(r.bgSet||[])[0],pool=BAND_SETS.filter(s=>s[0]!==cur);const s=pool[Math.floor(rand(pool.length))];pt.set=[s[0],s[1]];pt.setName=s;
  const p=r.p,n=9;pt.trail=[];for(let k=1;k<=n;k++){const u=k/(n+1),x=p.x+(pt.x-p.x)*u+Math.sin(k*1.7)*40,y=p.y+(pt.y-p.y)*u+Math.cos(k*2.3)*40;pt.trail.push({x,y});if(k%2)drop(x,y,0)}
  pt.wreck={x:pt.x+70,y:pt.y+30};warn(`📡 폐선에서 조난 신호 · 보급 상자 2개 · 보랏빛 궤적을 따라가세요`,`📡 Distress call from a wreck · 2 supply vaults · follow the violet trail`)}}
{const base=hidEnter;hidEnter=function(){const r=R,set=r.portal&&r.portal.set;base();if(set&&r.hid){r.bgSet=set.slice();r.hid.set=set[0]}}}
function portalLure(){const r=R,pt=r&&r.portal;if(!pt||!pt.trail)return;const t=r.t;c.save();
  /* 보랏빛 궤적: 입구 쪽으로 흐르는 점 */
  const pts=[...pt.trail,pt];c.strokeStyle='#b06bff';c.globalAlpha=.35;c.lineWidth=5;c.beginPath();pts.forEach((q,i)=>i?c.lineTo(q.x,q.y):c.moveTo(q.x,q.y));c.stroke();
  for(let i=0;i<pts.length-1;i++)for(let k=0;k<3;k++){const u=(t*.9+k/3)%1,a=pts[i],b=pts[i+1];c.globalAlpha=.9*(1-Math.abs(u-.5)*1.6);c.fillStyle='#e0b8ff';c.beginPath();c.arc(a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u,3.2,0,T);c.fill()}
  /* 흩어진 화물 상자 */
  pt.trail.forEach((q,i)=>{if(i%2)return;c.globalAlpha=.9;c.save();c.translate(q.x+12,q.y-8);c.rotate(i);c.fillStyle='#8a5a2a';c.fillRect(-7,-6,14,12);c.strokeStyle='#ffcf8a';c.lineWidth=1.5;c.strokeRect(-7,-6,14,12);c.beginPath();c.moveTo(-7,0);c.lineTo(7,0);c.stroke();c.restore()});
  /* 폐선 */
  const w=A4('scn4').wreck3;if(w){c.globalAlpha=.9;c.save();c.translate(pt.wreck.x,pt.wreck.y);c.rotate(.4);fitDraw(w,0,0,120);c.restore()}
  /* 포탈 너머 풍경: 숨겨진 구역 배경을 타원 안에 */
  const im=pt.set&&ART2_IMG.bg3&&ART2_IMG.bg3[pt.set[0]];if(im){c.save();c.globalAlpha=1;c.beginPath();c.ellipse(pt.x,pt.y,34,22,0,0,T);c.clip();c.drawImage(im,pt.x-60+Math.sin(t*.5)*8,pt.y-60,120,120);c.restore()}
  c.restore()}
{const base=evWorldDraw;evWorldDraw=function(){portalLure();escortDraw();carrierDraw();base()}}
{const base=evHud;evHud=function(){base();escortHud();const r=R;if(r&&r.portal&&r.portal.trail)edgeMark(r.portal,'#b06bff','📡');for(const e of (r?r.foes:[]))if(e.carrier){edgeMark(e,'#45e3a0','✚');break}}}
/* --- C) 수리 운반체: 기존 필드 회복 드롭 판정이 성공한 자리에서 캡슐 대신 등장 · 처치하면 수리 캡슐 정확히 1개 --- */
function fieldDrop(x,y,k){const r=R;if(k!==2||drill)return drop(x,y,k);if(r.t<(r.rpDropT||0))return drop(x,y,1);r.rpDropT=r.t+12;carrierSpawn(x,y)}
function carrierSpawn(x,y){const r=R,e=spawn3();if(!e)return;e.x=x;e.y=y;e.carrier=true;e.role='carrier';e.s=0;e.nk=undefined;e.hp=e.max=Math.round(10+40*prog(r.t));e.armor=0;e.r=13;e.life=24;e.wa=rand(T);
  r.notice=L('✚ 수리 운반체 발견 · 잡으면 수리 캡슐','✚ Repair carrier spotted · catch it for a repair capsule');r.until=r.t+3}
function carrierTick(dt){const r=R,p=r.p;for(const e of r.foes){if(!e.carrier)continue;e.life-=dt;const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy)||1;e.wa+=(Math.random()-.5)*2*dt;
    const flee=d<300?1:0,v=(flee?118:55)*(e.slow>0?.5:1)*dt,ax=flee?dx/d*.8+Math.cos(e.wa)*.5:Math.cos(e.wa),ay=flee?dy/d*.8+Math.sin(e.wa)*.5:Math.sin(e.wa),m=Math.hypot(ax,ay)||1;e.x+=ax/m*v;e.y+=ay/m*v;
    if(e.life<=0){effect(e.x,e.y,30,'#45e3a0');e.gone=true;r.notice=L('수리 운반체가 도망쳤습니다','The repair carrier escaped');r.until=r.t+2}}
  if(r.foes.some(e=>e.gone))r.foes=r.foes.filter(e=>!e.gone)}
function carrierDie(e){const r=R;r.rpBypass=true;try{drop(e.x,e.y,2)}finally{r.rpBypass=false}r.carrierKills=(r.carrierKills||0)+1}
function carrierDraw(){const r=R;if(!r)return;const t=r.t;for(const e of r.foes){if(!e.carrier)continue;c.save();c.translate(e.x,e.y);c.scale(1.45,1.45);
    c.globalAlpha=.5+.3*Math.sin(t*6);c.strokeStyle='#45e3a0';c.lineWidth=2;c.beginPath();c.arc(0,0,24,0,T);c.stroke();c.globalAlpha=1;
    const d=A4('vfx4').drone0;if(d)fitDraw(d,0,4,30);
    c.fillStyle='#e9fff4';c.strokeStyle='#1d6b4a';c.lineWidth=2;c.beginPath();c.roundRect?c.roundRect(-9,-24,18,22,4):c.rect(-9,-24,18,22);c.fill();c.stroke();
    c.fillStyle='#ff4a5a';c.fillRect(-2,-20,4,14);c.fillRect(-7,-15,14,4);
    c.fillStyle='#45e3a0';c.font='bold 11px system-ui';c.textAlign='center';c.fillText(L('수리','REPAIR'),0,-30);c.restore()}}
{const base=drawFoeArt;drawFoeArt=function(e,p){if(e.carrier)return true;return base(e,p)}}
/* 일정 */
{const base=evTick;evTick=function(dt){base(dt);const r=R;if(drill||!r||r.ended)return;r.ev??={};r.ev.esc??=0;const nearBoss=r.t>bossT()-75&&r.t<bossT()+5;
  if(r.ev.esc<ESC_TIMES.length&&r.t>=ESC_TIMES[r.ev.esc]){if(!r.esc&&!r.met&&!r.hid&&!nearBoss){r.ev.esc++;escortSpawn()}else if(r.t>ESC_TIMES[r.ev.esc]+90)r.ev.esc++}
  escortTick(dt);carrierTick(dt)}}
{const base=metStart;metStart=function(...a){const r=R;if(r.esc){r.esc=null}return base(...a)}}
/* ===== END EVENT2 BLOCK ===== */
