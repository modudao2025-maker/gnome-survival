
/* ===== TUNE BLOCK : 위협도 재조정 · 진화 규칙(무기 Lv8 + 액세서리 Lv5, 진화 Lv5) · 만렙 강화 · 건너뛰기 · 상자 먹통 수정 · 맵 장비 · 이 기기 G 사용처 · 배경 풍경 ===== */
/* --- 1) 적 공격력: 시간(진행도)·성계에 따라 커짐. 기존 고정 12 → 10:30 무렵 약 21, 15:00 약 26 (1성계 기준) --- */
function atkMul(){const r=R;if(!r||drill)return 1;return (1+1.2*prog(r.t))*(1+.15*(r.stage||0))}
const BUL_DMG={ember:12,mage:15,warden:20,hole:22,boss:16};
function foeDmg(kind,src){let n=12;
  if(kind==='bullet')n=BUL_DMG[src]||14;
  else if(kind==='contact'&&src)n=src.b?24:src.role==='warden'?28:src.legend?26:src.m?18:(src.role==='tank'||src.role==='plate')?15:12;
  else if(kind==='bomb'||kind==='mark')n=24;
  return Math.round(n*atkMul()*armorMul())}
function armorMul(){const r=R;return r&&r.lv[ARMOR]?1-.06*r.lv[ARMOR]:1}
/* 피격 후 보호 시간: 예전 1.35 + 0.3×위상 베어링(최대 3.75초) → 0.95 + 0.1×위상 베어링, 상한 1.8초(+만렙 강화분) */
function hitInv(){const r=R;return Math.min(1.8+(r.bInv||0),.95+.06*(r.mods[12]||0)+.1*(r.lv[17]||0)+(r.bInv||0))}
/* 무적 중에는 탄환을 흡수(소멸)하지 않고 통과 — 예전에는 무적 중 닿은 탄이 피해 없이 사라졌음 */
absorb=function(){const r=R;if(r.p.inv>0)return false;let kind=false;r.haz=r.haz.filter(b=>{if(distance(b,r.p)>=14)return true;const k=b.kind||'boss';if(!kind||(BUL_DMG[k]||14)>(BUL_DMG[kind]||14))kind=k;return false});if(kind)effect(r.p.x,r.p.y,17,'#ffc48a');return kind};
{const base=pHit;pHit=function(n,...a){return base(Math.round(n*atkMul()*armorMul()),...a)}}
/* --- 2) 보호막·수리 캡슐 드롭 간격 제한: 대량 처치 중 보호막(6초)이 몇 초마다 떨어져 사실상 계속 무적이던 문제 --- */
{const base=drop;drop=function(x,y,k){const r=R;if(r&&!drill){if(k===3){if(r.t<(r.shDropT||0))k=1;else r.shDropT=r.t+45}else if(k===2&&!r.rpBypass){if(r.t<(r.rpDropT||0))k=1;else r.rpDropT=r.t+12}}return base(x,y,k)}}
/* --- 3) 정박 감시자·최종 보스 체력/장갑 --- */
{const base=breed;breed=function(type){base(type);const r=R;if(!r||drill)return;const e=r.foes.at(-1);if(!e)return;const st=r.stage||0,f=prog(r.t);
  if(e.role==='warden'){e.hp=e.max=Math.round(1700*(1+4*f)*(1+.3*st));e.armor=.62;e.s=165}
  else if(type===2&&e.role==='boss'){e.hp=e.max=Math.round(16000*(1+.3*st));e.armor=.45}}}
/* 순간 화력 상한(보스·감시자): 1초 동안 받은 피해가 상한을 넘으면 넘친 만큼의 70%를 장갑이 흡수. 약점 노출 중에는 상한 ×1.6 */
function soakCap(e){return e.b?e.max*.014*(e.weak>0?1.6:1):e.role==='warden'||e.cmd?e.max*.03:0}
{const base=hit;hit=function(e,n,...a){const cap=e&&R&&!drill?soakCap(e):0;if(!cap)return base(e,n,...a);const h0=e.hp,r=R;base(e,n,...a);const dealt=h0-e.hp;if(!(dealt>0))return;
  if(!(r.t-(e.bt??-9)<1)){e.bt=r.t;e.bd=0}e.bd+=dealt;const over=Math.min(dealt,e.bd-cap);if(over>0){e.hp+=over*.7;e.bd-=over*.7}}}
/* --- 4) 레벨업: 건너뛰기 · 모든 장비가 최대면 이번 출격 강화 카드 --- */
xpAdd=function(n){const r=R;r.xp=Math.min(needs(),r.xp+n)};
function skipPick(){if(!R||!R.choice||mode!=='pick')return;R.offers=null;R.choice=false;close();mode='play';stamp();ui()}
const BOOSTS=[['dmg','✸','무기 공격력 +8%','Weapon damage +8%'],['hp','✚','최대 HP +20 · 즉시 20 회복','Max HP +20 · heal 20'],['inv','◇','피격 보호 시간 +0.1초','Hit protection +0.1 s'],['crit','⌖','추가 치명타 확률 +3%','Extra crit chance +3%']];
function boostMenu(){mode='pick';R.choice=true;const r=R;r.boostOffer=r.boostOffer&&r.boostOffer.length?r.boostOffer:BOOSTS.map(b=>b[0]).sort(()=>Math.random()-.5).slice(0,3);
  const d=modal(L('출격 강화','Flight boost'),L('모든 장비가 최대 레벨입니다. 이번 출격에만 적용되는 강화를 고르세요.','All gear is at max level. Pick a boost for this flight only.'));
  const st=document.createElement('div');st.className='vertical';d.append(st);
  for(const k of r.boostOffer){const b=BOOSTS.find(x=>x[0]===k),n=(r.boosts&&r.boosts[k])||0;button(st,`<span class="sicon">${b[1]}</span><span><b>${L(b[2],b[3])}</b><small>${L('보유','owned')} ${n}</small></span>`,()=>takeBoost(k),'card')}
  button(d,L('건너뛰기','Skip'),()=>{r.boostOffer=null;skipPick()});stamp()}
function takeBoost(k){const r=R;if(!r||!r.choice||mode!=='pick')return;r.boosts??={};r.boosts[k]=(r.boosts[k]||0)+1;
  if(k==='dmg')r.bDmg=(r.bDmg||0)+.08;else if(k==='hp'){r.p.max+=20;r.p.hp=Math.min(r.p.max,r.p.hp+20);healLog(L('출격 강화','Boost'),20)}else if(k==='inv')r.bInv=Math.min(.5,(r.bInv||0)+.1);else if(k==='crit')r.bCrit=Math.min(.3,(r.bCrit||0)+.03);
  const b=BOOSTS.find(x=>x[0]===k);r.boostOffer=null;r.offers=null;r.choice=false;close();mode='play';r.notice=L(b[2],b[3]);r.until=r.t+3;play('Weapon_Level_Up',.4,.1)||sfx('pick');stamp();ui()}
{const base=upgrade;upgrade=function(){if(R&&!equipCands('draft').length)return boostMenu();base();button($('pop'),L('건너뛰기','Skip'),skipPick)}}
{const base=hit;hit=function(e,n,raw=false,...a){const r=R;if(r&&!raw){if(r.bDmg)n*=1+r.bDmg;if(r.bCrit&&Math.random()<r.bCrit)n*=1.8}return base(e,n,raw,...a)}}
/* --- 5) 보물상자 먹통: 상자는 지도 보상과 같은 규칙(지도 전용 무기 허용)으로 지급 --- */
{const base=grant;grant=function(i,src='draft'){return base(i,src==='loot'?'map':src)}}
/* --- 6) 지도 장비: 출격 시작 무기 5 + 액세서리 5(기존 3+3), 무기 신호도 주기적으로 --- */
function weaponSupply(){const r=R;if(drill||r.ended||!r.sites)return;r.wpnT??=95;if(r.t<r.wpnT)return;r.wpnT=r.t+80;
  const owned=slot(WPN)+slot(EVO),onMap=new Set(r.sites.filter(s=>!s.used&&s.id>=0).map(s=>s.id));
  if(owned>=6||r.sites.filter(s=>!s.used&&s.id>=0&&!isAcc(s.id)&&distance(s,r.p)<700).length>=2)return;
  const pool=WPN.filter(i=>i<28&&!r.lv[i]&&!r.lv[EVO[WPN.indexOf(i)]]&&!onMap.has(i));if(!pool.length)return;
  const id=pool[Math.floor(rand(pool.length))],a=rand(T),d=300+rand(220);r.sites.push({id,x:r.p.x+Math.cos(a)*d,y:r.p.y+Math.sin(a)*d,used:false,fresh:r.t});warn(`무기 신호: ${names[id][0]}`,`Weapon signal: ${names[id][1]}`)}
{const base=battleTick;battleTick=function(dt){base(dt);weaponSupply()}}
/* --- 7) 이 기기 G: 출격 밖에서도 기체 구매·정비 상점에 사용 (출금·지갑 입금·계정 이관은 불가) --- */
const G_RATE=500; // 1 G ≈ 500 ₿ 가치로 환산한 가격 (0.1 G 단위 올림)
const gPrice=b=>Math.max(1,Math.ceil(b*10/G_RATE))*UG/10;
function payG(u){const b=gLocal();if(b<u)return false;P.gLocalU=b-u;P.gSpentU=(P.gSpentU||0)+u;save();return true}
{const base=deck;deck=function(){base();const info=$('hullInfo');if(!info)return;const i=hullView>=0?hullView:P.ship,s=hullState(i);if(!(s.buy&&!s.ok)||i===VAULT)return;
  const u=gPrice(s.buy),bal=gLocal(),gb=button(info,L(`G로 구매 · ${fmtG(u)}`,`Buy with G · ${fmtG(u)}`),()=>{if(gLocal()<u||!confirm(L(`${nm(ships[i])}을(를) 이 기기 G ${fmtG(u)}로 구매할까요?`,`Buy ${nm(ships[i])} for ${fmtG(u)} of device G?`)))return;if(!payG(u))return;P.bought.push(i);P.ship=i;flashLaunch=true;save();home()});
  gb.disabled=bal<u;info.insertAdjacentHTML('beforeend',`<small> ${L('이 기기 G','Device G')} ${fmtG(bal)}</small>`)}}
{const base=shop;shop=function(){base();if(shopView<0)return;const info=$('pop').querySelector('#hullInfo');if(!info)return;const v=mods()[shopView]||0;if(v>=5)return;
  const u=gPrice(priceOf(shopView,v)),bal=gLocal(),gb=button(info,L(`G로 강화 · ${fmtG(u)}`,`Upgrade with G · ${fmtG(u)}`),()=>{const vv=mods()[shopView]||0;if(vv>=5)return;const uu=gPrice(priceOf(shopView,vv));if(!payG(uu))return;mods()[shopView]=vv+1;save();shop()});
  gb.disabled=bal<u;info.insertAdjacentHTML('beforeend',`<small> ${L('이 기기 G','Device G')} ${fmtG(bal)} · ${L('출금 불가','not withdrawable')}</small>`)}}
/* --- 8) 배경 풍경: 행성·버려진 행성·블랙홀·인공위성·폐우주선·우주선 (출격마다 배치가 달라짐, 시차 배경) --- */
const SCN_CACHE=new Map();
function scnHash(a,b,s){let h=(a*374761393+b*668265263+s*2246822519)|0;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296}
function scnSprite(type,v){const key=type+v;if(SCN_CACHE.has(key))return SCN_CACHE.get(key);const S=type==='planet'||type==='dead'?300:type==='hole'?320:type==='ship'?200:160;
  const cv=document.createElement('canvas');cv.width=cv.height=S;const g=cv.getContext('2d'),m=S/2,rnd=k=>scnHash(v,k,7);
  const hue=[200,20,280,140,40,330][v%6];
  if(type==='planet'||type==='dead'){const rad=S*.36;g.save();g.beginPath();g.arc(m,m,rad,0,T);g.clip();
    const gr=g.createRadialGradient(m-rad*.4,m-rad*.4,rad*.1,m,m,rad);gr.addColorStop(0,type==='dead'?'#8c8f99':`hsl(${hue} 60% 62%)`);gr.addColorStop(1,type==='dead'?'#1c1d24':`hsl(${hue} 55% 18%)`);g.fillStyle=gr;g.fillRect(0,0,S,S);
    if(type==='planet'){g.globalAlpha=.25;for(let k=0;k<6;k++){g.fillStyle=`hsl(${hue+20*k} 50% ${40+5*k}%)`;g.fillRect(0,m-rad+rnd(k)*rad*2,S,4+rnd(k+9)*14)}}
    else{for(let k=0;k<14;k++){const x=m+(rnd(k)-.5)*rad*1.7,y=m+(rnd(k+20)-.5)*rad*1.7,cr=4+rnd(k+40)*rad*.18;g.fillStyle='#00000055';g.beginPath();g.arc(x,y,cr,0,T);g.fill();g.strokeStyle='#ffffff22';g.lineWidth=1.5;g.beginPath();g.arc(x-1,y-1,cr,Math.PI,T*.9);g.stroke()}
      g.strokeStyle='#ff6a3a88';g.lineWidth=2;g.beginPath();let x=m-rad,y=m+(rnd(3)-.5)*rad;g.moveTo(x,y);for(let k=0;k<7;k++){x+=rad*.3;y+=(rnd(k+60)-.5)*rad*.4;g.lineTo(x,y)}g.stroke()}
    const sh=g.createRadialGradient(m+rad*.5,m+rad*.5,rad*.2,m+rad*.3,m+rad*.3,rad*1.3);sh.addColorStop(0,'#0000');sh.addColorStop(1,'#000c');g.fillStyle=sh;g.fillRect(0,0,S,S);g.restore();
    if(type==='planet'&&v%2===0){g.save();g.translate(m,m);g.rotate(-.35);g.scale(1,.28);g.strokeStyle=`hsla(${hue+30} 60% 75% / .6)`;g.lineWidth=12;g.beginPath();g.arc(0,0,rad*1.32,0,Math.PI);g.stroke();g.strokeStyle=`hsla(${hue+30} 60% 75% / .25)`;g.beginPath();g.arc(0,0,rad*1.32,Math.PI,T);g.stroke();g.restore()}
    g.strokeStyle=type==='dead'?'#9aa0ad33':`hsla(${hue} 80% 75% / .35)`;g.lineWidth=3;g.beginPath();g.arc(m,m,rad+1,0,T);g.stroke()}
  else if(type==='hole'){const gr=g.createRadialGradient(m,m,S*.06,m,m,S*.48);gr.addColorStop(0,'#000');gr.addColorStop(.25,'#000');gr.addColorStop(.32,'#ffb34a');gr.addColorStop(.45,'#b03aff88');gr.addColorStop(1,'#0000');g.fillStyle=gr;g.fillRect(0,0,S,S);
    g.save();g.translate(m,m);g.scale(1,.35);for(let k=0;k<3;k++){g.strokeStyle=['#ffd27a','#ff7a3a','#c86bff'][k]+'aa';g.lineWidth=6-k*1.5;g.beginPath();g.arc(0,0,S*(.3+k*.05),0,T);g.stroke()}g.restore();g.fillStyle='#000';g.beginPath();g.arc(m,m,S*.1,0,T);g.fill()}
  else if(type==='sat'){g.translate(m,m);g.rotate(rnd(1)*T);g.fillStyle='#3a5a8c';for(const s of [-1,1]){g.fillRect(s>0?14:-62,-12,48,24);g.strokeStyle='#8fb4ff66';g.lineWidth=1;for(let k=0;k<4;k++){g.beginPath();g.moveTo((s>0?14:-62)+12*k,-12);g.lineTo((s>0?14:-62)+12*k,12);g.stroke()}}
    g.fillStyle='#c7cbd6';g.fillRect(-12,-14,24,28);g.fillStyle='#7b8090';g.fillRect(-14,-3,28,6);g.strokeStyle='#d8dbe4';g.lineWidth=2;g.beginPath();g.moveTo(0,-14);g.lineTo(0,-30);g.stroke();g.beginPath();g.arc(0,-34,6,Math.PI*.1,Math.PI*.9,true);g.stroke();g.fillStyle='#ff5a5a';g.fillRect(-2,8,4,4)}
  else{const dead=type==='wreck';g.translate(m,m);const L2=S*.38;g.fillStyle=dead?'#4a4650':`hsl(${hue} 25% 55%)`;g.beginPath();g.moveTo(L2,0);g.lineTo(L2*.2,-L2*.28);g.lineTo(-L2*.7,-L2*.34);g.lineTo(-L2*.9,0);g.lineTo(-L2*.7,L2*.34);g.lineTo(L2*.2,L2*.28);g.closePath();g.fill();
    g.fillStyle=dead?'#2a272f':`hsl(${hue} 20% 35%)`;g.fillRect(-L2*.5,-L2*.55,L2*.45,L2*.2);g.fillRect(-L2*.5,L2*.35,L2*.45,L2*.2);
    if(dead){g.globalCompositeOperation='destination-out';for(let k=0;k<4;k++){g.beginPath();g.arc((rnd(k+5)-.5)*L2*1.4,(rnd(k+15)-.5)*L2*.5,6+rnd(k+25)*14,0,T);g.fill()}g.globalCompositeOperation='source-over';g.strokeStyle='#ff8a4a55';g.lineWidth=1.5;g.strokeRect(-L2*.3,-4,L2*.5,8)}
    else{g.fillStyle='#bfefff';for(let k=0;k<5;k++)g.fillRect(-L2*.4+k*L2*.15,-2,4,4);g.fillStyle='#62d8ff';g.beginPath();g.arc(-L2*.92,0,6,0,T);g.fill()}}
  SCN_CACHE.set(key,cv);return cv}
const SCN_TYPES=[['planet',.5,1],['dead',.5,1],['hole',.42,1],['sat',.78,1],['wreck',.78,1],['ship',.82,1]];
function scenery(ox,oy){const r=R;if(!r)return;const seed=(r.runId??r.bgSeed??(r.bgSeed=Math.floor(Math.random()*1e6)))|0;c.save();
  for(const layer of [0,1]){const k=layer?.72:.4,cell=layer?620:1100,px=ox*k,py=oy*k;
    for(let x=Math.floor((px-300)/cell);x<=Math.floor((px+W+300)/cell);x++)for(let y=Math.floor((py-300)/cell);y<=Math.floor((py+H+300)/cell);y++){
      const h=scnHash(x,y,seed+layer*31);if(h>(layer?.5:.45))continue;
      const pool=SCN_TYPES.filter(t=>layer?t[1]>.7:t[1]<=.5),t=pool[Math.floor(scnHash(x,y,seed+5)*pool.length)],v=Math.floor(scnHash(x,y,seed+9)*12);
      const X=x*cell+cell*(.2+.6*scnHash(x,y,seed+1))-px,Y=y*cell+cell*(.2+.6*scnHash(x,y,seed+2))-py,sc=(.55+.6*scnHash(x,y,seed+3))*(layer?1:1.3);
      const img=scnSprite(t[0],v),w=img.width*sc;if(X+w<0||X-w>W||Y+w<0||Y-w>H)continue;
      c.globalAlpha=t[2]*(layer?.9:.85);
      if(t[0]==='hole'||t[0]==='sat'||t[0]==='ship'||t[0]==='wreck'){c.save();c.translate(X,Y);const a0=scnHash(x,y,seed+11)*T;if(t[0]==='ship'){c.rotate(a0);c.translate(((r.t*16+v*90)%cell)-cell/2,0)}else c.rotate(t[0]==='hole'?r.t*.25:a0+r.t*.05*(v%2?1:-1));c.drawImage(img,-w/2,-w/2,w,w);c.restore()}
      else c.drawImage(img,X-w/2,Y-w/2,w,w)}}
  c.restore()}
{const base=landscape;landscape=function(ox,oy){base(ox,oy);try{scenery(ox,oy)}catch(e){}}}
/* ===== END TUNE BLOCK ===== */
