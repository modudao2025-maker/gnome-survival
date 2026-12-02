
/* ===== ART4 BLOCK : 새 시트 연결 — 일반 적(9번)·정예/지휘관(1·7·10번 뼈 갑옷)·무기 아이콘(8번)·전투 효과(2·4·5번)·지대 풍경(1·7·10번)·배경(6번) ===== */
const A4=g=>ART2_IMG[g]||{};
/* --- 일반 적: 역할별 9번 개체 묶음 (해파리형=마법탄, 주황 갑각=화염탄, 구근형=자폭, 박쥐형=돌격, 장갑/벌레=장갑형) --- */
const FOE4_POOL={swarm:['00','01','04','16','21','22','23','24','25','26','27','36','38','46','52','53','55','56','61','62','63','65','66','67','68','72','73','74'],
  runner:['50','51','54','22','63','55','52'],bomb:['32','33','34','59','58'],ember:['02','07','31','35','64','71','28'],mage:['08','09','10','11','44','45','18'],
  plate:['03','05','06','17','37','39','41','43','47','29','30','49w','70','75','76','13','15','40']};
const ELITE4=['u1_00','u1_01','u1_02','u1_03','u1_07','u1_08','u1_09','u1_10','u1_12','u1_13','u1_15','u7_00','u7_02','u7_03','u7_04','u7_06','u7_08','u7_10','u7_11','u7_12','u7_14','u7_15','u10_01','u10_02','u10_03','u10_04','u10_06','u10_08','u10_09','u10_10','u10_13','u10_14'];
const CMD4=['u7_00','u1_05','u10_07','u7_05','u10_15'];
function pick4(e,list){if(e.a4==null)e.a4=Math.floor(Math.random()*list.length);return list[e.a4%list.length]}
function drawCreature(cv,e,size,t){const b=Math.sin(t*5+e.x*.05);c.save();c.translate(e.x,e.y);c.scale(1+.03*b,1-.03*b);fitDraw(cv,0,0,size);c.restore()}
{const base=drawFoeArt;drawFoeArt=function(e,p){const r=R;
  if(e.cmd){const cv=A4('elite4')[CMD4[(e.cmdName??0)%5]];if(cv){drawCreature(cv,e,e.r*3.9,r.t);return true}return base(e,p)}
  if(e.b||e.legend||e.nk||e.role==='warden'||e.role==='hole')return base(e,p);
  if(e.m||e.escort){const cv=A4('elite4')[pick4(e,ELITE4)];if(cv){drawCreature(cv,e,e.r*3.3,r.t);return true}return base(e,p)}
  const pool=FOE4_POOL[e.role]||FOE4_POOL.swarm,cv=A4('foe4')['u9_'+pick4(e,pool)];if(cv){drawCreature(cv,e,e.r*3.1,r.t);return true}return base(e,p)}}
/* --- 무기 아이콘: 8번 시트 (기존 무기 ID 20종 — 기본형/진화형) --- */
{const base=iconArt;iconArt=function(i){return A4('icon4')[i]||base(i)}}
{const base=icon2;icon2=function(i,ship){const a=!ship&&ART2.icon4&&ART2.icon4[i];return a?`<img class="icon" alt="" src="${a.src}" style="object-fit:contain;background:#081123;border-radius:10px;padding:5px">`:base(i,ship)}}
/* --- 전투 효과: 발사 중인 무기를 표시해 두고, 그 순간 생긴 효과에 무기별(진화 전/후) 그림을 입힘 --- */
let CUR4=null;
const VFX_OF={9:'chain',10:'harp',11:'sick',12:'cryo',13:'scat',14:'drone',28:'flame',29:'mag',30:'clock',31:'grav'};
const HIT_OF={chain:'h_spark',harp:'h_star',sick:'h_slash',cryo:'h_ice',scat:'h_gold',drone:'h_teal',flame:'h_fire',mag:'h_burst',clock:'h_spin',grav:'h_nova'};
{const base=extraFire;extraFire=function(j){const r=R,w=WPN[j],ev=r&&r.lv[EVO[j]]>0;CUR4=VFX_OF[w]?{k:VFX_OF[w],ev,hits:0}:null;try{return base(j)}finally{CUR4=null}}}
{const base=sig;sig=function(j){const r=R,i=special[j-9],ev=r&&r.lv[i+4]>0,cd0=r&&r.cd[j];CUR4=VFX_OF[i]?{k:VFX_OF[i],ev,hits:0}:null;let res;try{res=base(j)}catch(err){CUR4=null;throw err}
  const fired=r&&r.cd[j]!==cd0&&(r.lv[i]>0||r.lv[i+4]>0);if(CUR4&&fired&&j===9&&r.foes.length){const a=bearing(),rad=ev?205:142;r.fx.push({x:r.p.x+Math.cos(a)*rad*.5,y:r.p.y+Math.sin(a)*rad*.5,r:rad,col:'#ff8a3a',kind:'spr',spr:ev?'flame1':'flame0',ang:a+Math.PI/2,life:.3})}CUR4=null;return res}}
{const base=effect;effect=function(x,y,rr,col,kind='ring',x2=0,y2=0){base(x,y,rr,col,kind,x2,y2);const cu=CUR4;if(!cu||!R)return;const v=R.fx[R.fx.length-1];v.spr=cu.k+(cu.ev?'1':'0');v.sk=cu.k;v.ev=cu.ev}}
{const base=hit;hit=function(e,n,...a){const cu=CUR4;const res=base(e,n,...a);if(cu&&R&&cu.hits<3&&R.fx.length<220){cu.hits++;R.fx.push({x:e.x,y:e.y,r:e.r,col:'#fff',kind:'hit',spr:HIT_OF[cu.k],ev:cu.ev,life:.22})}return res}}
function sprFx(v){if(!v.spr)return false;const im=A4('vfx4')[v.spr];if(!im)return false;const r=R,f=cl(v.life/.3,0,1);c.save();
  if(v.kind==='hit'){c.globalAlpha=Math.min(1,v.life/.12);c.globalCompositeOperation='lighter';const s=(v.ev?1.6:1.1)*Math.max(26,v.r*2.4);c.translate(v.x,v.y);c.rotate(v.x*.37);fitDraw(im,0,0,s);c.restore();return true}
  if(v.kind==='spr'){c.globalAlpha=.4+.6*f;c.translate(v.x,v.y);c.rotate(v.ang||0);fitDraw(im,0,0,v.r*1.15);c.restore();return true}
  const line=v.kind==='line'||v.kind==='evoline';
  if(line){const dx=v.x2-v.x,dy=v.y2-v.y,len=Math.hypot(dx,dy)||1,a=Math.atan2(dy,dx);c.globalAlpha=.35+.65*f;
    if(v.sk==='chain'){c.translate(v.x,v.y);c.rotate(a);const h=v.ev?30:22;c.drawImage(A4('vfx4').chain0||im,0,-h/2,len,h);c.restore();if(v.ev&&A4('vfx4').chain1){c.save();c.globalAlpha=.4+.6*f;fitDraw(A4('vfx4').chain1,v.x2,v.y2,52);c.restore()}return true}
    const u=1-f,px=v.x+dx*u,py=v.y+dy*u;c.translate(px,py);c.rotate(a+Math.PI/2);fitDraw(im,0,0,v.sk==='harp'?(v.ev?96:70):(v.ev?56:40));c.restore();
    c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.25*f;c.strokeStyle=v.col;c.lineWidth=Math.max(2,v.r*.8);c.beginPath();c.moveTo(v.x,v.y);c.lineTo(v.x2,v.y2);c.stroke();c.restore();return true}
  c.globalAlpha=.25+.5*f;c.translate(v.x,v.y);
  if(v.sk==='sick'||v.sk==='clock')c.rotate(r.t*(v.sk==='clock'?14:9));
  const size=v.sk==='drone'?(v.ev?62:38):Math.max(34,v.r*(v.ev?1.8:2.1));fitDraw(im,0,0,size);c.restore();return true}
/* --- 적 탄환·공격 예고는 무기 효과 위에 한 번 더 (어두운 테두리 + 밝은 심) --- */
function hazTop(){const r=R,p=r.p,vw=W/2/(VZ||1)+40,vh=H/2/(VZ||1)+40;c.save();
  for(const v of r.haz){if(Math.abs(v.x-p.x)>vw||Math.abs(v.y-p.y)>vh)continue;const fire=v.kind==='ember',col=fire?'#ffb05a':v.kind==='mage'?'#d9b8ff':v.kind==='warden'?'#ff6b6b':'#ffd6c2';
    c.globalAlpha=1;c.fillStyle='#14060c';c.beginPath();c.arc(v.x,v.y,fire?7.5:6.5,0,T);c.fill();c.fillStyle=col;c.beginPath();c.arc(v.x,v.y,fire?4.6:3.8,0,T);c.fill();c.strokeStyle='#fff';c.globalAlpha=.85;c.lineWidth=1.2;c.beginPath();c.arc(v.x,v.y,fire?7.5:6.5,0,T);c.stroke()}
  for(const m of r.marks||[]){c.globalAlpha=1;c.strokeStyle='#1a0006';c.lineWidth=5;c.beginPath();c.arc(m.x,m.y,m.rad,0,T);c.stroke();c.strokeStyle='#ff5a3c';c.lineWidth=2.5;c.setLineDash([8,6]);c.beginPath();c.arc(m.x,m.y,m.rad,0,T);c.stroke();c.setLineDash([])}
  c.restore()}
/* --- 지대(배경 6번 9장): 출격 지점에서 멀어질수록 소행성대 → 수정 지대 → 정거장 항로 … 순서로 바뀜 --- */
const BAND_SEQ=[['n4','t5','푸른 소행성대','Blue asteroid belt','asteroid'],['n1','t1','청록 수정대','Teal crystal field','crystal'],['n3','t3','녹색 폐정거장','Green derelict station','station'],
  ['n5','t4','주황 용광로','Orange forge belt','forge'],['n6','t2','보라 성운','Violet nebula','nebula'],['n8','t8','심우주 정거장 항로','Deep-space station lane','station'],
  ['n7','t6','네온 난파 항로','Neon wreck lane','wreck'],['n9','t9','나선 은하 외곽','Spiral galaxy rim','galaxy'],['n2','t7','보라 수정 협곡','Violet crystal canyon','crystal']];
BAND_SETS.length=0;BAND_SEQ.forEach(s=>BAND_SETS.push(s));
bandSet=function(r,b){if(b===0)return null;return BAND_SEQ[(b-1+(r.stage||0))%BAND_SEQ.length]};
function bandTheme(r){if(!r)return 'asteroid';if(r.hid)return 'galaxy';const s=bandSet(r,r.band||0);return s?s[4]:'asteroid'}
/* --- 풍경: 원경(행성·은하·항성계)·중경(정거장·위성·작은 장식 운석·수정·잔해) · 수송선은 전투 공간의 무인 수송선(별도)으로, 전투기 그림은 격납고 기체로 옮김 --- */
const THEMES={asteroid:{far:['moon','pmoon','moon2','SYS'],mid:['ast1','ast2','ast3','astfield','astfield2','astpurple','ast1'],cargo:['cargo4'],fighter:['fighter','fighter2']},
  crystal:{far:['violet','nebula','pmoon'],mid:['crystal','gem','astpurple','crystal','ast2','gem'],cargo:[],fighter:['fighter3']},
  station:{far:['earth','earth2','moon','SYS'],mid:['st_ring','st_spire','st_hub','st_ring2','st_cross','st_tower','st_spire2','st_core','sat1','sat2','sat3','sat4'],cargo:['cargo','cargo2','cargo3','cargo4'],fighter:['fighter','fighter2','fighter3']},
  forge:{far:['mars','star'],mid:['wreck1','wreck2','ast1','astpurple','st_cube','ast3'],cargo:['cargo4','cargo2'],fighter:['fighter2']},
  nebula:{far:['SYS','nebula','galaxy','galaxy3'],mid:['sat4','ast3','gem','sat1'],cargo:['cargo3'],fighter:['fighter3']},
  wreck:{far:['moon2','ringed'],mid:['wreck1','wreck2','wreck3','st_cube','sat2','wreck3'],cargo:['cargo2'],fighter:['fighter']},
  galaxy:{far:['galaxy2','SYS','bhole','giant'],mid:['ast1','astfield','gem','sat3'],cargo:[],fighter:['fighter','fighter3']}};
function sh(a,b,s){return scnHash(a,b,s)}
const NOSE={cargo:2.75,cargo2:2.75,cargo3:2.3,cargo4:Math.PI,fighter:-Math.PI/2,fighter2:-Math.PI/2,fighter3:-Math.PI/2}; /* 그림 속 기수 방향 */
const heading=(k,dir)=>(dir>0?0:Math.PI)-(NOSE[k]??0);
/* 통행로: 시차 공간에서 off 위치의 함선을 화면 좌표로 (주기 span마다 반복, 화면에 걸친 것만) */
function laneX(px,span,off){const o=((off%span)+span)%span,base=Math.floor((px-300)/span)*span,out=[];for(let k=0;k<3;k++){const X=base+k*span+o-px;if(X>-260&&X<W+260)out.push(X)}return out}
function drawScn(k,x,y,size,alpha,rot=0){const im=A4('scn4')[k];if(!im)return;if(window.__scnLog)window.__scnLog.push([k,Math.round(x),Math.round(y)]);c.save();c.globalAlpha=alpha;c.translate(x,y);if(rot)c.rotate(rot);fitDraw(im,0,0,size);c.restore()}
function starSystem(x,y,size,t,alpha){drawScn('star',x,y,size*.55,alpha);const a=t*.03;drawScn('ringed2',x+Math.cos(a)*size*.9,y+Math.sin(a)*size*.45,size*.5,alpha*.95);drawScn('giant',x+Math.cos(a+2.4)*size*1.3,y+Math.sin(a+2.4)*size*.6,size*.32,alpha*.9);
  c.save();c.globalAlpha=alpha*.25;c.strokeStyle='#ffd59a';c.lineWidth=1;c.beginPath();c.ellipse(x,y,size*.9,size*.45,0,0,T);c.stroke();c.beginPath();c.ellipse(x,y,size*1.3,size*.6,0,0,T);c.stroke();c.restore()}
scenery=function(ox,oy){const r=R;if(!r)return;const th=THEMES[bandTheme(r)]||THEMES.asteroid,seed=(r.runId??r.bgSeed??(r.bgSeed=Math.floor(Math.random()*1e6)))|0,t=r.t;c.save();
  /* 원경 */{const k=.18,cell=900,px=ox*k,py=oy*k;for(let x=Math.floor((px-400)/cell);x<=Math.floor((px+W+400)/cell);x++)for(let y=Math.floor((py-400)/cell);y<=Math.floor((py+H+400)/cell);y++){
    if(sh(x,y,seed+3)>.5)continue;const key=th.far[Math.floor(sh(x,y,seed+4)*th.far.length)],X=x*cell+cell*(.15+.7*sh(x,y,seed+5))-px,Y=y*cell+cell*(.15+.7*sh(x,y,seed+6))-py,sz=170+140*sh(x,y,seed+7);
    if(key==='SYS')starSystem(X,Y,sz*.9,t,.8);else drawScn(key,X,Y,key==='bhole'?sz*.6:sz,key==='bhole'?.42:.72)}}
  /* 중경 */{const k=.5,cell=430,px=ox*k,py=oy*k;for(let x=Math.floor((px-300)/cell);x<=Math.floor((px+W+300)/cell);x++)for(let y=Math.floor((py-300)/cell);y<=Math.floor((py+H+300)/cell);y++){
    if(sh(x,y,seed+11)>.55)continue;const key=th.mid[Math.floor(sh(x,y,seed+12)*th.mid.length)],X=x*cell+cell*(.2+.6*sh(x,y,seed+13))-px,Y=y*cell+cell*(.2+.6*sh(x,y,seed+14))-py;
    const st=key.startsWith('st_'),deco=!st&&!key.startsWith('sat'),sz=st?150+70*sh(x,y,seed+15):key.startsWith('sat')?80+30*sh(x,y,seed+15):(key.startsWith('astfield')?60:24)+26*sh(x,y,seed+15),spin=st?0:(key.startsWith('ast')||key.startsWith('wreck'))?t*.06*(sh(x,y,seed+16)-.5):0;
    drawScn(key,X,Y,sz,deco?.42:.72,spin+sh(x,y,seed+17)*(st?0:T));
    }}
  c.restore()};
/* ===== END ART4 BLOCK ===== */
