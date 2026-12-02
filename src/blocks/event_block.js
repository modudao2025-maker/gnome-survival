
/* ===== EVENT BLOCK : 장갑 판금 · 흡수 코어 · 보물상자 보급 · 화염 연출 · 운석 지대(갤러그 대체) · 지휘관 등장 · 지대 변화 · 숨겨진 구역 ===== */
/* --- 9) 방어 액세서리: 장갑 판금 (받는 피해 -6%/Lv, Lv5 -30%) · 진화 조합 없음, 레벨업·지도·보물상자에서 등장 --- */
const ARMOR=36;ACC.push(ARMOR);names.push(['장갑 판금','Armor plating']);desc.push(['받는 피해 6%/Lv 감소 (최대 30%) · 진화 조합 없음','Damage taken -6%/Lv (max 30%) · no evolution']);
paths.push('M22 4l15 6v11c0 10-7 16-15 19C14 37 7 31 7 21V10zM22 10v24M13 15h18');colors.push('#9fc3ff');
function lvFix(r){if(r&&Array.isArray(r.lv))while(r.lv.length<37)r.lv.push(0)}
{const base=launch;launch=function(...a){base(...a);lvFix(R);if(R){const p=R.p;R.origin={x:p.x,y:p.y};R.band=0;R.bgSet0=R.bgSet;evInit(R);stamp()}}}
{const base=resume;resume=function(...a){lvFix(P.run);const o=base(...a);lvFix(R);return o}}
/* --- 8) 보물상자 보급 선택지 (무작위 지급 없음) --- */
const CHEST_SUPPLY=[['repair','✚','수리 키트 · HP 35% 회복','Repair kit · heal 35% HP'],['core','⬆','레벨업 코어 · 즉시 레벨업','Level core · instant level-up'],['gold','₿','골드 꾸러미 +45 ₿','Gold bundle +45 ₿'],['aegis','◇','보호막 8초 · 즉시 무적','Aegis · 8 s invincible'],['magnet','🧲','전리품 회수 · 떨어진 드롭을 모두 끌어옴','Loot magnet · pulls in every drop']];
function supplyTake(k){const r=R,p=r.p;if(k==='repair'){const h0=p.hp;p.hp=Math.min(p.max,p.hp+Math.round(p.max*.35));healLog(L('수리 키트','Repair kit'),p.hp-h0);return L('수리 키트','Repair kit')}
  if(k==='aegis'){p.inv=Math.max(p.inv,8);return L('보호막 8초','Aegis 8 s')}if(k==='magnet'){r.vac=Math.max(r.vac||0,r.t)+4;effect(p.x,p.y,260,'#5ff3d6');return L('전리품 회수','Loot magnet')}
  if(k==='core'){xpAdd(needs());play('Rare_Reward',.45,.3);return L('레벨업 코어','Level core')}gain(45);return '+45 ₿'}
randomReward=function(){R.chestOffers=null;chestEquip()};
/* --- 1) 상점: 흡수 코어 (적 처치로 아주 조금 회복). Lv1 70처치당 1 HP … Lv5 30처치당 1 HP, 초당 최대 1 HP --- */
const DRAIN_K=[0,70,55,45,38,30],DRAIN_P=[900,2200,4500,8000,13000];
const drainLv=()=>Math.max(0,Math.min(5,P.drainLv|0));
function drainTick(dt){const r=R,lv=drill?0:drainLv();if(!lv)return;const k=r.kills-(r.drainK??r.kills);r.drainK=r.kills;if(k>0)r.drainAcc=(r.drainAcc||0)+k;r.drainBud=Math.min(1,(r.drainBud||0)+dt);
  if(r.drainAcc>=DRAIN_K[lv]&&r.drainBud>=1&&r.p.hp>0&&r.p.hp<r.p.max){r.drainAcc-=DRAIN_K[lv];r.drainBud=0;r.p.hp=Math.min(r.p.max,r.p.hp+1);healLog(L('흡수 코어','Drain core'),1)}else if(r.drainAcc>DRAIN_K[lv]*3)r.drainAcc=DRAIN_K[lv]*3}
let drainSel=false;
{const base=shop;shop=function(){if(shopView>=0)drainSel=false;base();const grid=$('pop').querySelector('.cards.hulls');if(!grid)return;const lv=drainLv(),price=DRAIN_P[lv];
  button(grid,`<span class="sicon">♥</span><span><b>${L('흡수 코어','Drain core')}</b><small>Lv${lv}/5 · ${L('적 처치로 소량 회복','tiny heal from kills')}</small><small class="st">${lv>=5?'MAX':price+' ₿'}</small></span>`,()=>{shopView=-1;drainSel=true;shop()},'card'+(drainSel?' sel':''));
  if(!drainSel)return;const info=document.createElement('div');info.id='hullInfo';const nx=Math.min(5,lv+1);
  info.innerHTML=`<b>${L('흡수 코어','Drain core')} Lv${lv} → Lv${nx}</b><br><small>${L(`적 ${DRAIN_K[nx]}마리 처치마다 HP 1 회복 · 초당 최대 1 · 대량 처치를 해야 조금 회복됩니다`,`Heal 1 HP per ${DRAIN_K[nx]} kills · max 1 HP/s`)}</small>`;grid.after(info);
  if(lv>=5){button(info,'MAX',()=>{}).disabled=true;return}
  const b=button(info,L(`강화 · ${price} ₿`,`Upgrade · ${price} ₿`),()=>{const l=drainLv();if(l>=5||P.cash<DRAIN_P[l])return;P.cash-=DRAIN_P[l];P.drainLv=l+1;save();shop()},'go');b.disabled=P.cash<price;
  const u=gPrice(price),g=button(info,L(`G로 강화 · ${fmtG(u)}`,`Upgrade with G · ${fmtG(u)}`),()=>{const l=drainLv();if(l>=5)return;if(!payG(gPrice(DRAIN_P[l])))return;P.drainLv=l+1;save();shop()});g.disabled=gLocal()<u;
  info.insertAdjacentHTML('beforeend',`<small> ${L('이 기기 G','Device G')} ${fmtG(gLocal())} · ${L('출금 불가','not withdrawable')}</small>`)}}
/* --- 11) 화염 분사: 실제 불꽃 입자 --- */
function flameFx(e){const r=R,t=r.t;c.save();c.globalCompositeOperation='lighter';for(let k=0;k<26;k++){const u=((k/26)+t*2.2+e.x*.001)%1,d=20+u*160,sp=(Math.sin(k*12.9+t*9)*.5)*.55*(.4+u),an=e.ang+sp,x=e.x+Math.cos(an)*d,y=e.y+Math.sin(an)*d,rad=6+u*22;
  const g=c.createRadialGradient(x,y,0,x,y,rad);g.addColorStop(0,u<.35?'#fff4b0':'#ffb030');g.addColorStop(.5,u<.6?'#ff7a1acc':'#ff3a1a99');g.addColorStop(1,'#ff200000');c.globalAlpha=.85*(1-u*.6);c.fillStyle=g;c.beginPath();c.arc(x,y,rad,0,T);c.fill()}c.restore()}
/* ================== 지루함 해소 이벤트 ================== */
const EV_TIMES={cmd:[300,600,1050],met:[420],portal:[150,330,780]};
function evInit(r){r.ev={cmd:0,met:0,portal:0}}
const evBusy=r=>r.met||r.hid||r.cmdId||r.esc||r.boss&&!r.bossDown||r.bossWarned&&!r.bossDown;
function evTick(dt){const r=R;if(drill||!r||r.ended)return;r.ev??={cmd:0,met:0,portal:0};r.ev.met??=(r.ev.gal||0);
  const nearBoss=r.t>bossT()-75&&r.t<bossT()+5;
  if(r.ev.cmd<EV_TIMES.cmd.length&&r.t>=EV_TIMES.cmd[r.ev.cmd]){if(!evBusy(r)&&!nearBoss){r.ev.cmd++;cmdSpawn()}else if(r.t>EV_TIMES.cmd[r.ev.cmd]+120)r.ev.cmd++}
  /* 운석 지대: 지휘관·보스 전투와 겹치면 딱 한 번만 45초 미룸, 그래도 겹치면 이번 회차는 건너뜀 */
  if(r.ev.met<EV_TIMES.met.length&&r.t>=(r.ev.metDue??EV_TIMES.met[r.ev.met])){const busy=r.cmdId||r.hid||r.met||r.boss&&!r.bossDown||r.bossWarned&&!r.bossDown||nearBoss;if(!busy){r.ev.met++;r.ev.metDue=null;metStart()}else{if(r.ev.metDue==null)warn('운석 지대 접근 · 지금 전투가 끝나면 바로 진입','Meteor field ahead · starts right after this fight');r.ev.metDue=r.t+3;if(r.t>EV_TIMES.met[r.ev.met]+240){r.ev.met++;r.ev.metDue=null}}}
  if(r.ev.portal<EV_TIMES.portal.length&&r.t>=EV_TIMES.portal[r.ev.portal]){r.ev.portal++;if(!r.hid&&!r.portal&&!nearBoss)portalSpawn()}
  cmdTick(dt);portalTick(dt);bandTick(dt);drainTick(dt)}
{const base=battleTick;battleTick=function(dt){base(dt);metTick(dt);evTick(dt)}}
/* 엔진 이동을 쓰지 않는 적(편대·지휘관)은 속도 0, 위치는 이 블록이 직접 움직임 */
/* --- 4) 운석 지대 통과 (갤러그 돌파 비행을 대체): 진입 예고 → 운석 벽이 한쪽에서 밀려옴, 벽마다 빈 항로 1곳(모바일 속도로 항상 도달 가능) → 대형 운석은 차선을 미리 표시 · 사격 점수 없음, 조종으로 빈틈 찾기 --- */
const MET_DUR=34,MET_INTRO=3.2,MET_V=150,MET_GAP=170,MET_EVERY=2.4,MET_BIGR=40;
function metView(){const z=typeof VZ!=='undefined'&&VZ>0?VZ:1;return {hw:W/2/z,hh:H/2/z}}
const mdot=(o,v)=>o.x*v.x+o.y*v.y;
function metStart(practice){const r=R,p=r.p,v=metView();
  for(const e of r.foes)if(!e.b&&!e.legend&&!e.cmd&&!e.frt&&!e.carrier&&!e.role?.match?.(/warden|hole/)){effect(e.x,e.y,14,'#ffcf9a');e.gone=true}r.foes=r.foes.filter(e=>!e.gone);r.haz=[];r.mis=[];
  const horiz=v.hw>=v.hh,sg=Math.random()<.5?1:-1,dir=horiz?{x:0,y:sg}:{x:sg,y:0},perp=horiz?{x:1,y:0}:{x:0,y:1};
  r.met={t:-MET_INTRO,dir,perp,rocks:[],big:[],next:0,bigNext:5.5,gap:mdot(p,perp),hits:0,walls:0,practice:!!practice};r.anchor=null;
  warn('운석 지대 — 빈 항로로 이동!','Meteor field — fly through the open lane!');play('Boss_Alert',.4,1)||sfx('alert')}
function metSpan(m,v){return mdot(m.dir,{x:0,y:1})?v.hh:v.hw}   /* 진행 방향 쪽 화면 반폭 */
function metHalf(m,v){return mdot(m.perp,{x:1,y:0})?v.hw:v.hh}  /* 벽이 펼쳐지는 쪽 화면 반폭 */
function metWall(m){const r=R,p=r.p,v=metView(),hp=metHalf(m,v),pu=mdot(p,m.perp),s0=mdot(p,m.dir)-metSpan(m,v)-70;
  const reach=Math.min(spd(r.ship)*.5*MET_EVERY,hp*.55);let g=m.gap+(rand(2)-1)*reach;g=cl(g,pu-hp*.55,pu+hp*.55);m.gap=g;m.walls++;let g2=pu+(rand(2)-1)*(hp+60);for(let k=0;k<6&&Math.abs(g2-g)<MET_GAP*1.6;k++)g2=pu+(rand(2)-1)*(hp+60);if(Math.abs(g2-g)<MET_GAP*1.6)g2=g+(g<pu?1:-1)*MET_GAP*2;(m.wl??=[]).push({s0,born:m.t,gaps:[g,g2]});if(m.wl.length>8)m.wl.shift();
  const lo=pu-hp-160,hi=pu+hp+160;let u=lo;while(u<hi){const rr=20+rand(9);if(Math.abs(u-g)>MET_GAP/2+rr*.8&&Math.abs(u-g2)>MET_GAP/2+rr*.8){const sj=s0-rand(26);m.rocks.push({x:m.dir.x*sj+m.perp.x*u,y:m.dir.y*sj+m.perp.y*u,r:rr,k:'ast'+(1+Math.floor(rand(3))),rot:rand(T),spin:rand(1.4)-.7,big:false})}u+=rr*2+6+rand(10)}}
function metBig(m){const r=R,p=r.p,v=metView(),pu=mdot(p,m.perp),u=pu+(rand(80)-40);m.big.push({u,warn:2,s0:mdot(p,m.dir)-metSpan(m,v)-90})}
function metTick(dt){const r=R,m=r.met;if(!m)return;const p=r.p;m.t+=dt;r.spawn=Math.max(r.spawn,1);r.nextMini=Math.max(r.nextMini,r.t+3);r.markCD=Math.max(r.markCD??0,1);r.anchor=null;r.idle=0;
  if(m.t>=0&&m.t<MET_DUR-4){m.next-=dt;if(m.next<=0){m.next=MET_EVERY;metWall(m)}m.bigNext-=dt;if(m.bigNext<=0&&m.t<MET_DUR-7){m.bigNext=5+rand(2);metBig(m)}}
  for(const b of m.big){if(b.warn>0){b.warn-=dt;if(b.warn<=0){m.rocks.push({x:m.dir.x*b.s0+m.perp.x*b.u,y:m.dir.y*b.s0+m.perp.y*b.u,r:MET_BIGR,k:'ast2',rot:rand(T),spin:.8,big:true});b.done=true}}}
  m.big=m.big.filter(b=>!b.done);
  const vv=metView(),far=metSpan(m,vv)+260;
  for(const k of m.rocks){const sp=k.big?MET_V*1.75:MET_V;k.x+=m.dir.x*sp*dt;k.y+=m.dir.y*sp*dt;k.rot+=k.spin*dt;
    if(!k.hit&&Math.hypot(k.x-p.x,k.y-p.y)<k.r*.82+9&&p.inv<=0){k.hit=true;m.hits++;pHit(Math.round(p.max*(k.big?.2:.11)),L(k.big?'대형 운석':'운석',k.big?'Big meteor':'Meteor'),false,1);effect(k.x,k.y,k.r+12,'#ffb36b')}
    k.gone=mdot({x:k.x-p.x,y:k.y-p.y},m.dir)>far}
  m.rocks=m.rocks.filter(k=>!k.gone);
  if(m.t>=MET_DUR){r.met=null;r.spawn=.8;r.metHits=Math.min(r.metHits??99,m.hits);if(m.practice){metPracticeEnd(m);return}drop(p.x+m.dir.x*-70,p.y+m.dir.y*-70,5);warn(`운석 지대 통과 · 충돌 ${m.hits}회 · 보물상자 투하`,`Meteor field cleared · ${m.hits} hits · vault dropped`);play('Rare_Reward',.45,.3)}}
function metDraw(){const r=R,m=r&&r.met;if(!m)return;const p=r.p,v=metView(),im=A4m();c.save();
  /* 대형 운석 예고: 들어올 차선 전체를 붉은 띠로 + 진입 가장자리 화살표 */
  for(const b of m.big){const a=.25+.25*Math.sin(r.t*14),cx=m.perp.x*b.u+m.dir.x*mdot(p,m.dir),cy=m.perp.y*b.u+m.dir.y*mdot(p,m.dir),L2=metSpan(m,v)+40;
    c.save();c.translate(cx,cy);c.rotate(Math.atan2(m.dir.y,m.dir.x));c.globalAlpha=a;c.fillStyle='#ff3b30';c.fillRect(-L2,-MET_BIGR,L2*2,MET_BIGR*2);c.globalAlpha=.9;c.strokeStyle='#ff6b5a';c.setLineDash([12,8]);c.lineWidth=2;c.strokeRect(-L2,-MET_BIGR,L2*2,MET_BIGR*2);c.setLineDash([]);c.restore()}
  for(const k of m.rocks){const cv=im&&im[k.k];c.save();c.translate(k.x,k.y);
    /* 진짜 장애물 표시: 진행 반대쪽 열기 꼬리 + 주황 테두리 (배경 장식 운석에는 없음) */
    fireball(k,m,cv);c.restore()}
  c.restore()}
function A4m(){return ART2_IMG.scn4}
/* 운석 = 불덩이: 바깥 열기 → 진행 반대쪽으로 일렁이는 화염 꼬리(3겹) → 달아오른 바위 */
function fireball(k,m,cv){const t=R.t,r=k.r,fl=Math.sin(t*22+k.rot*9)*.12;c.save();c.rotate(k.vx!=null?Math.atan2(k.vy,k.vx):Math.atan2(m.dir.y,m.dir.x));
  const glow=c.createRadialGradient(0,0,r*.4,0,0,r*2.1);glow.addColorStop(0,k.big?'#ff5a1acc':'#ff8a2acc');glow.addColorStop(.55,'#ff4a0044');glow.addColorStop(1,'#ff4a0000');c.fillStyle=glow;c.beginPath();c.arc(0,0,r*2.1,0,T);c.fill();
  c.globalCompositeOperation='lighter';for(const [len,wid,col] of [[4.2,1.05,'#c81e0a'],[3.3,.8,'#ff6a10'],[2.3,.52,'#ffd060']]){const L2=r*len*(1+fl),g=c.createLinearGradient(-r*.2,0,-L2,0);g.addColorStop(0,col);g.addColorStop(1,col+'00');c.fillStyle=g;c.beginPath();c.moveTo(r*.15,-r*wid);c.quadraticCurveTo(-L2*.45,-r*wid*(1.1+fl),-L2,Math.sin(t*15+k.rot)*r*.25);c.quadraticCurveTo(-L2*.45,r*wid*(1.1-fl),r*.15,r*wid);c.closePath();c.fill()}
  c.globalCompositeOperation='source-over';c.restore();c.save();c.rotate(k.rot);if(cv)fitDraw(cv,0,0,r*2.25);c.globalCompositeOperation='lighter';c.globalAlpha=.35+.15*Math.sin(t*18+k.rot);c.fillStyle='#ff7a20';c.beginPath();c.arc(0,0,r*.95,0,T);c.fill();c.restore()}

{const base=spawn3;spawn3=function(...a){const r=R,n0=r?r.foes.length:0,last0=r&&r.foes.at(-1);base(...a);if(!r)return undefined;const e=r.foes.at(-1);return r.foes.length>n0&&e!==last0?e:undefined}}
/* --- 5) 지휘관 등장: 스테이지 보스처럼 연출(화면 띠·이름·체력 막대), 돌진·탄막, 격파 시 보물상자 --- */
const CMD_NAMES=[['강철 집게 지휘관 그랙스','Iron-claw commander Grax'],['맹독 산란선 비에라','Venom spawner Viera'],['균열 사냥꾼 오르도','Rift hunter Ordo'],['네온 포식자 칼릭스','Neon devourer Calix'],['채굴 군주 드라모','Mining lord Dramo']];
const CMD_ART=['driller','venom','rift','neon','queen'];
function cmdSpawn(){const r=R,p=r.p,f=prog(r.t),st=r.stage||0;let k=Math.floor(rand(5));if(CMD_ART[k]===BOSS_ART[st])k=(k+1)%5;const e=spawn3(1);if(!e)return;const a=rand(T);
  e.x=p.x+Math.cos(a)*560;e.y=p.y+Math.sin(a)*560;e.cmd=true;e.cmdName=k;e.cmdArt=CMD_ART[k];e.r=30;e.hp=e.max=Math.round(2600*(1+3*f)*(1+.3*st));e.armor=.4;e.s=0;e.role='cmd';e.nk=undefined;e.st='walk';e.cd=3.2;e.ring=2.6;
  r.cmdId=e.cmdUid='c'+Math.floor(r.t*100);r.cmdIntro=2.8;r.cmdLeave=r.t+150;r.cmdTotal=(r.cmdTotal||0)+1;play('Boss_Alert',.5,1)||sfx('alert')}
function cmdFoe(r){return r.cmdId?r.foes.find(e=>e.cmdUid===r.cmdId):null}
function cmdTick(dt){const r=R;if(!r.cmdId)return;if(r.cmdIntro>0)r.cmdIntro-=dt;const e=cmdFoe(r),p=r.p;
  if(e&&e.hp>0&&r.t>=(r.cmdLeave??1e9)){effect(e.x,e.y,60,'#ffcf4a');r.foes=r.foes.filter(o=>o!==e);r.cmdId=null;warn(`지휘관 후퇴 · ${nm(CMD_NAMES[e.cmdName])} (보상 없음)`,`Commander withdrew · ${nm(CMD_NAMES[e.cmdName])} (no reward)`);return}
  if(!e||e.hp<=0){const at=r.cmdLast||p;drop(at.x,at.y,5);for(let k=0;k<12;k++)drop(at.x+rand(80)-40,at.y+rand(80)-40,1);warn(`지휘관 격파 · ${nm(CMD_NAMES[r.cmdName??0])}`,`Commander down · ${nm(CMD_NAMES[r.cmdName??0])}`);play('Rare_Reward',.5,.3);r.cmdId=null;return}
  r.cmdLast={x:e.x,y:e.y};r.cmdName=e.cmdName;const d=distance(e,p)||1,a=Math.atan2(p.y-e.y,p.x-e.x);e.cd-=dt;e.ring-=dt;
  if(e.st==='walk'){const v=(r.cmdIntro>0?60:88)*(e.slow>0?.5:1)*dt;e.x+=Math.cos(a)*v;e.y+=Math.sin(a)*v;if(e.cd<=0&&d<520&&r.cmdIntro<=0){e.st='wind';e.tt=.9;e.ang=a}
    if(e.ring<=0&&r.cmdIntro<=0){e.ring=3.4;const n=14;for(let k=0;k<n;k++)ball(e,a+k*T/n,140,'mage')}}
  else if(e.st==='wind'){e.tt-=dt;if(e.tt<=0){e.st='dash';e.tt=.5}}
  else if(e.st==='dash'){e.tt-=dt;e.x+=Math.cos(e.ang)*560*dt;e.y+=Math.sin(e.ang)*560*dt;if(e.tt<=0){e.st='rec';e.tt=.7}}
  else if(e.st==='rec'){e.tt-=dt;if(e.tt<=0){e.st='walk';e.cd=4.2}}}
{const base=drawFoeArt;drawFoeArt=function(e,p){if(!e.cmd)return base(e,p);const r=R,art=e.st==='wind'&&foe3(e.cmdArt+'_wind')?e.cmdArt+'_wind':e.cmdArt;
  c.save();c.globalAlpha=.55+.25*Math.sin(r.t*6);c.strokeStyle='#ffcf4a';c.lineWidth=4;c.beginPath();c.arc(e.x,e.y,e.r*1.7,0,T);c.stroke();c.restore();
  if(!drawSheet(art,e,p,e.r*3.6))base(e,p)}}
function cmdWorldDraw(){const r=R,e=r&&cmdFoe(r);if(!e||e.st!=='wind')return;c.save();c.strokeStyle='#ff5a5a';c.globalAlpha=.6+.4*Math.sin(r.t*30);c.lineWidth=e.r*1.4;c.lineCap='round';c.setLineDash([16,12]);c.beginPath();c.moveTo(e.x,e.y);c.lineTo(e.x+Math.cos(e.ang)*300,e.y+Math.sin(e.ang)*300);c.stroke();c.restore()}
function cmdHud(){const r=R,e=cmdFoe(r);if(!e)return;const mob=isMob(),y=mob?118:96,w=Math.min(520,W*.6),x=(W-w)/2;c.save();
  if(r.cmdIntro>0){const k=Math.min(1,(2.8-r.cmdIntro)/.4,r.cmdIntro/.4);c.globalAlpha=.75*k;c.fillStyle='#000';c.fillRect(0,0,W,H*.12);c.fillRect(0,H*.88,W,H*.12);
    c.globalAlpha=k;c.textAlign='center';c.fillStyle='#ffcf4a';c.font=`900 ${mob?22:32}px system-ui`;c.fillText(L('◆ 지휘관 출현 ◆','◆ COMMANDER INBOUND ◆'),W/2,H*.4);c.fillStyle='#fff';c.font=`bold ${mob?16:22}px system-ui`;c.fillText(nm(CMD_NAMES[e.cmdName]),W/2,H*.4+(mob?28:38))}
  c.globalAlpha=1;c.fillStyle='#000a';c.fillRect(x-2,y-2,w+4,14);c.fillStyle='#ffcf4a';c.fillRect(x,y,w*cl(e.hp/e.max,0,1),10);c.fillStyle='#fff';c.font='bold 12px system-ui';c.textAlign='center';c.fillText(nm(CMD_NAMES[e.cmdName])+L(` · 후퇴까지 ${Math.max(0,Math.ceil((r.cmdLeave??0)-r.t))}초`,` · withdraws in ${Math.max(0,Math.ceil((r.cmdLeave??0)-r.t))}s`),W/2,y-5);c.restore()}
/* --- 6) 지대 변화: 출격 지점에서 실제로 멀어질수록(방향 무관) 배경·풍경·적 구성이 바뀜. 2.2km마다 새 지대 --- */
const BAND_SETS=[['a1','t1','유리 궤도 잔해','Glass-orbit debris','sat'],['a3','t3','이온 폭풍대','Ion storm belt','ship'],['a8','t5','심연의 눈','Abyssal eye','hole'],['a7','t6','수정 묘지','Crystal graveyard','dead'],['a2','t4','연성 용광로','Forge belt','wreck'],['a9','t7','무광 폐허','Lightless ruins','wreck'],['a4','t8','전기 성운','Electric nebula','planet'],['a6','t2','보라 행성대','Violet planets','planet'],['a5','t9','붉은 균열지','Crimson rifts','hole']];
const BAND_LEN=2200;
function bandOf(r){if(!r.origin)return 0;return Math.min(6,Math.floor(Math.hypot(r.p.x-r.origin.x,r.p.y-r.origin.y)/BAND_LEN))}
function bandSet(r,b){if(b===0)return null;let h=0;for(const ch of String(r.runId||''))h=(h*31+ch.charCodeAt(0))>>>0;return BAND_SETS[(h+b*4+(r.stage||0)*2)%BAND_SETS.length]}
function bandApply(r){const b=bandOf(r),s=bandSet(r,b);r.band=b;r.bgSet=s?[s[0],s[1]]:(r.bgSet0||pickBgSet(r));return s}
function bandTick(dt){const r=R;if(r.bandFlash>0)r.bandFlash-=dt;if(r.hid||r.met||!r.origin)return;const b=bandOf(r);if(b===r.band)return;const s=bandApply(r);r.bandFlash=.8;const km=(Math.hypot(r.p.x-r.origin.x,r.p.y-r.origin.y)/1000).toFixed(1);
  warn(s?`새 지대 · ${s[2]} · ${km}km`:`출격 지점 부근 · ${km}km`,s?`New region · ${s[3]} · ${km}km`:`Near launch point · ${km}km`);sfx('pick')}
function bandFav(r){const s=r&&!r.hid&&bandSet(r,r.band||0);return s?s[4]:null}
{const base=spawn3;spawn3=function(type=0,...a){const e=base(type,...a);const r=R;if(!e||type!==0||drill)return e;
  if(r.hid){if(Math.random()<.65){const ks=['laser','missile','fog','flame','gatling'];nkMake(e,ks[Math.floor(rand(5))]);e.hidden=true}return e}
  const s=r.band&&bandSet(r,r.band);if(s&&s[4]==='forge'&&r.t>=120&&Math.random()<.06&&r.foes.filter(o=>o.nk).length<8)nkMake(e,'flame');return e}}
/* 풍경 종류를 지대에 맞게 치우침 */
{const base=scenery;scenery=function(ox,oy){const fav=bandFav(R);if(!fav)return base(ox,oy);const keep=SCN_TYPES.slice();for(const t of keep)if(t[0]===fav)SCN_TYPES.push(t,t,t);try{base(ox,oy)}finally{SCN_TYPES.length=keep.length}}}
/* --- 7) 숨겨진 통로: 가끔 신호가 잡히는 포탈 → 배경·몬스터가 다른 숨겨진 구역(45초) → 출구 포탈 또는 시간 종료로 귀환 --- */
const HID_SET=['a5','t9'],HID_OFF=90000,HID_DUR=45;
function portalSpawn(){const r=R,p=r.p,a=rand(T),d=750+rand(350);r.portal={x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d,until:r.t+70};warn('? 숨겨진 통로 신호 감지 · 화면 가장자리 표시를 따라가세요','? Hidden passage signal · follow the edge marker')}
function portalTick(dt){const r=R,p=r.p;
  if(r.portal){if(r.t>r.portal.until||r.t>bossT()-30){r.portal=null}else if(distance(p,r.portal)<38&&!r.cmdId&&!r.met){hidEnter();return}}
  if(r.hid){const h=r.hid;if(r.t>=h.until||r.t>bossT()-8||distance(p,h.exit)<38&&r.t>h.t0+3)hidLeave()}}
function hidEnter(){const r=R,p=r.p,pt=r.portal;r.portal=null;const back={x:pt.x,y:pt.y};p.x+=HID_OFF;p.y+=HID_OFF;
  r.foes=r.foes.filter(e=>e.b||e.legend);for(const e of r.foes){e.x+=HID_OFF;e.y+=HID_OFF}r.haz=[];r.marks=[];
  r.hid={back,prev:r.bgSet,t0:r.t,until:r.t+HID_DUR,exit:{x:p.x,y:p.y-320}};{const cur=(r.bgSet||[])[0],pool=BAND_SETS.filter(s=>s[0]!==cur);const s=pool[Math.floor(rand(pool.length))];r.bgSet=[s[0],s[1]];r.hid.set=s[0]}r.anchor=null;
  for(const [dx,dy] of [[-230,60],[230,60]])drop(p.x+dx,p.y+dy,5);for(let k=0;k<14;k++){const a=rand(T),d=120+rand(260);drop(p.x+Math.cos(a)*d,p.y+Math.sin(a)*d,1)}
  r.spawn=.3;r.bandFlash=1;warn('숨겨진 구역 · 보물상자 2개 · 출구 포탈로 귀환','Hidden sector · 2 vaults · exit portal returns you');play('Rare_Reward',.45,.3)}
function hidLeave(){const r=R,p=r.p,h=r.hid;r.hid=null;p.x=h.back.x+40;p.y=h.back.y;r.foes=r.foes.filter(e=>e.b||e.legend);for(const e of r.foes){e.x-=HID_OFF;e.y-=HID_OFF}r.haz=[];r.loot=r.loot.filter(v=>Math.abs(v.x-p.x)<HID_OFF/2);
  bandApply(r);r.anchor=null;r.bandFlash=1;warn('본래 항로로 귀환','Back on the main route')}
function portalDraw(x,y,col,label){const t=R.t;c.save();for(let k=0;k<3;k++){c.save();c.translate(x,y);c.rotate(t*(1.2+k*.5)*(k%2?-1:1));c.strokeStyle=col;c.globalAlpha=.85-k*.2;c.lineWidth=4-k;c.beginPath();c.ellipse(0,0,30+k*8,16+k*6,0,0,T);c.stroke();c.restore()}
  const g=c.createRadialGradient(x,y,2,x,y,26);g.addColorStop(0,'#ffffff');g.addColorStop(1,col+'00');c.fillStyle=g;c.globalAlpha=.8;c.beginPath();c.arc(x,y,26,0,T);c.fill();c.globalAlpha=1;c.fillStyle=col;c.font='bold 13px system-ui';c.textAlign='center';c.fillText(label,x,y-46);c.restore()}
function evWorldDraw(){const r=R;if(!r)return;metDraw();cmdWorldDraw();if(r.portal)portalDraw(r.portal.x,r.portal.y,'#7fb4ff',L('? 숨겨진 통로','? Hidden passage'));if(r.hid)portalDraw(r.hid.exit.x,r.hid.exit.y,'#5ff3d6',L('출구','Exit'))}
{const base=warningArt;warningArt=function(){evWorldDraw();base()}}
/* 숨겨진 구역: 배경 위에 보라빛 장막 + 가장자리 어둡게 → 본래 항로와 한눈에 구별 */
{const base=landscape;landscape=function(ox,oy){base(ox,oy);const r=R;if(!r||!r.hid)return;c.save();c.fillStyle='#4a138a';c.globalAlpha=.28;c.fillRect(0,0,W,H);const g=c.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.max(W,H)*.7);g.addColorStop(0,'#0000');g.addColorStop(1,'#14002ccc');c.globalAlpha=1;c.fillStyle=g;c.fillRect(0,0,W,H);c.restore()}}
function evHud(){const r=R;if(!r||mode!=='play'&&mode!=='pause')return;const mob=isMob();c.save();
  if(r.bandFlash>0){c.globalAlpha=Math.min(.55,r.bandFlash*.7);c.fillStyle='#dff6ff';c.fillRect(0,0,W,H);c.globalAlpha=1}
  if(r.met){const m=r.met;c.textAlign='center';c.fillStyle='#ffcf8a';c.font=`900 ${mob?15:19}px system-ui`;c.fillText(m.t<0?L('운석 지대 진입 준비','Meteor field ahead'):L(`운석 지대 · ${Math.max(0,Math.ceil(MET_DUR-m.t))}초 · 충돌 ${m.hits}`,`METEOR FIELD · ${Math.max(0,Math.ceil(MET_DUR-m.t))}s · hits ${m.hits}`),W/2,mob?112:92);
    const vz=typeof VZ!=='undefined'?VZ:1,ex=W/2-m.dir.x*(W/2-40),ey=H/2-m.dir.y*(H/2-40);
    if(m.t<1){c.globalAlpha=Math.min(1,(1-m.t)/1.2);c.font=`900 ${mob?24:38}px system-ui`;c.fillStyle='#fff1d6';c.strokeStyle='#5a1a00';c.lineWidth=5;const tx=L('운석 지대 — 빈 항로로 이동!','Meteor field — fly through the open lane!');c.strokeText(tx,W/2,H*.4);c.fillText(tx,W/2,H*.4);
      /* 운석이 들어올 방향: 그쪽 가장자리에 큰 화살표 3개 */
      c.globalAlpha=.6+.4*Math.sin(r.t*10);c.fillStyle='#ff9a4a';for(const k of [-1,0,1]){const px=ex+m.dir.y*k*120,py=ey+m.dir.x*k*80;c.save();c.translate(px,py);c.rotate(Math.atan2(m.dir.y,m.dir.x));c.beginPath();c.moveTo(18,0);c.lineTo(-10,-14);c.lineTo(-4,0);c.lineTo(-10,14);c.closePath();c.fill();c.restore()}c.globalAlpha=1}
    for(const b of m.big){const off=(b.u-mdot(r.p,m.perp))*vz,bx=ex+m.perp.x*off,by=ey+m.perp.y*off;c.save();c.translate(cl(bx,26,W-26),cl(by,26,H-26));c.fillStyle='#ff3b30';c.globalAlpha=.7+.3*Math.sin(r.t*16);c.beginPath();c.arc(0,0,20,0,T);c.fill();c.fillStyle='#fff';c.font='bold 13px system-ui';c.fillText(L('대형','BIG'),0,-1);c.fillText(b.warn.toFixed(1),0,13);c.restore()}}
  if(r.hid){c.textAlign='center';c.fillStyle='#c9a6ff';c.font=`bold ${mob?14:17}px system-ui`;c.fillText(L(`숨겨진 구역 · ${Math.ceil(r.hid.until-r.t)}초 · 출구 포탈로 귀환`,`Hidden sector · ${Math.ceil(r.hid.until-r.t)}s · exit portal`),W/2,mob?112:92)}
  const tgt=r.portal||(r.hid&&r.hid.exit);if(tgt){const dx=tgt.x-r.p.x,dy=tgt.y-r.p.y,vz=typeof VZ!=='undefined'?VZ:1;if(Math.abs(dx)*vz>W/2-30||Math.abs(dy)*vz>H/2-30){const a=Math.atan2(dy,dx),ex=W/2+Math.cos(a)*(W/2-34),ey=H/2+Math.sin(a)*(H/2-34);
    c.translate(cl(ex,30,W-30),cl(ey,30,H-30));c.fillStyle=r.portal?'#7fb4ff':'#5ff3d6';c.globalAlpha=.55+.35*Math.sin(r.t*5);c.beginPath();c.arc(0,0,14,0,T);c.fill();c.fillStyle='#061226';c.font='bold 15px system-ui';c.textAlign='center';c.fillText('?',0,5)}}
  c.restore();cmdHud()}
{const base=alertBanner;alertBanner=function(){base();evHud()}}
/* 숨겨진 구역의 적: 같은 종류라도 금빛 테두리로 구별 */
{const base=drawFoeArt;drawFoeArt=function(e,p){const ok=base(e,p);if(e.hidden){c.save();c.strokeStyle='#ffd76a';c.globalAlpha=.7;c.lineWidth=2;c.beginPath();c.arc(e.x,e.y,e.r*1.3,0,T);c.stroke();c.restore()}return ok}}
/* ===== END EVENT BLOCK ===== */
