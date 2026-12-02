/* ===== DECK PATCH : 모바일 격납고 2열 · 출격 버튼 · 결합/진화 표식 · 회수 블랙홀 · 필드 아이템 도감 · 게스트 G 이어하기 ===== */
/* --- 필드 아이템 이름표: 배열 순서가 드롭 번호(k)와 어긋나 있던 7·8·9번을 실제 줍기 처리(collect)와 맞춤 --- */
{const find=s=>lootInfo.find(x=>x&&x[2]&&x[2].startsWith(s));const gc=find('G 코인'),ch=find('치킨'),zp=find('라이트닝');
 lootInfo[1]=['◆','#b07cff','보라 경험 코어','Violet XP core'];lootInfo.length=7;
 lootInfo.push(gc||['G','#34dec4','G 코인','G coin'],ch||['🍗','#ffb36b','치킨 교환권 [데모]','Chicken voucher [demo]'],zp||['⚡','#bfe8ff','라이트닝','Lightning'],['◉','#b98bff','회수 블랙홀','Recall black hole'])}
const G_COIN_U=100000; // G 코인 1개 = 0.1 G (정수 ugnot). 제안값
const FIELD=[ // k: [효과 한 줄 ko, en]
 ['경험치 +1','+1 XP'],['경험치 +3','+3 XP'],['체력 +40 (정비 강화로 증가)','Restore 40 HP (more with refits)'],['6초 무적','6 s invulnerability'],
 ['화면 안 모든 적에게 피해 (보스는 일부)','Damages every enemy on screen (bosses partly)'],['진화·장비·보급 중 선택','Pick an evolution, gear or supplies'],
 ['골드 +2 ₿ (영구 재화)','+2 ₿ gold (permanent)'],['+0.1 G · 이 기기에서 이어하기·기체·정비 상점에 사용','+0.1 G · continues, hulls & upgrades on this device'],
 ['결과 화면에서 수령 시도 · 현금 가치 없음','Claim attempt on the result screen · no cash value'],['15초 동안 주변 적에게 연쇄 번개','Chain lightning on nearby enemies for 15 s'],
 ['2.5초 동안 주변 드롭을 기체 쪽으로 끌어옴 (복제 아님)','Pulls nearby drops to you for 2.5 s (no duplication)']];
/* --- 회수 블랙홀 그림: 중력 자석(장비)·종말 특이점(보스)과 구별되는 청록 고리 + 안쪽 화살표 --- */
const BH_ART=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d');x.translate(32,32);
  const g=x.createRadialGradient(0,0,2,0,0,30);g.addColorStop(0,'#000');g.addColorStop(.45,'#120624');g.addColorStop(.7,'#5d2fb0');g.addColorStop(1,'#5d2fb000');x.fillStyle=g;x.beginPath();x.arc(0,0,30,0,7);x.fill();
  x.strokeStyle='#5ff3d6';x.lineWidth=3;x.beginPath();x.ellipse(0,0,24,10,-.5,0,7);x.stroke();x.fillStyle='#000';x.beginPath();x.arc(0,0,9,0,7);x.fill();
  x.fillStyle='#e9fffb';for(let i=0;i<4;i++){x.save();x.rotate(i*Math.PI/2+.6);x.beginPath();x.moveTo(13,0);x.lineTo(20,-4);x.lineTo(20,4);x.closePath();x.fill();x.restore()}return cv})();
{const base=lootArt;lootArt=function(k){return k===10?BH_ART:base(k)}}
function vacDrop(e){if(Math.random()/(1+modv(2)*.2)<.0006)drop(e.x+12,e.y-6,10)} // 성계 펄스·라이트닝과 같은 확률
function vacStart(){const r=R;r.vac=Math.max(r.vac||0,r.t)+2.5;effect(r.p.x,r.p.y,260,'#5ff3d6');play('Rare_Reward',.4,.3)}
function vacTick(dt){const r=R;if(!(r.vac>r.t))return;const p=r.p;for(const v of r.loot){const d=distance(p,v);if(d<10||d>1600)continue;const m=Math.min(d-8,Math.max(560,d*2.4)*dt);v.x+=(p.x-v.x)/d*m;v.y+=(p.y-v.y)/d*m}}
/* --- 처음 주운 아이템: "이름 — 효과" 잠깐 표시 (이 기기 기준, 세이브와 별도 키) --- */
let seenLoot=[];try{seenLoot=JSON.parse(localStorage.getItem('gnome.rift.seen')||'[]')}catch{}
function lootName(k){return lootInfo[k]?lootInfo[k][P.lang==='ko'?2:3]:''}
{const base=collect;collect=function(k){if(k===10){vacStart()}else base(k);if(!R)return;
  if(!seenLoot.includes(k)){seenLoot.push(k);try{localStorage.setItem('gnome.rift.seen',JSON.stringify(seenLoot))}catch{}if(FIELD[k]){R.notice=lootName(k)+' — '+L(...FIELD[k]);R.until=R.t+3.2}}
  else if(k===10){R.notice=lootName(10)+'!';R.until=R.t+2}}}
/* --- 게스트 G: 주운 순간 이 기기 G 잔액(정수 ugnot)에 더함 → 결과 화면에서 다시 적립하지 않음 --- */
gcoinPick=function(){const r=R;r.gRun=(r.gRun||0)+1;r.gRunU=(r.gRunU||0)+G_COIN_U;if(!drill){P.gGuest=(P.gGuest||0)+1;P.gLocalU=(P.gLocalU||0)+G_COIN_U;save()}
  if(seenLoot.includes(7)){r.notice=L('G 코인 +0.1 G','G coin +0.1 G');r.until=r.t+2}sfx('coin')};
const gLocal=()=>Number.isInteger(P.gLocalU)&&P.gLocalU>0?P.gLocalU:0;
function guestReviveUI(d,info,st,end){const used=R.localRevives||0,left=Math.max(0,REVIVE_MAX-used),bal=gLocal(),price=REVIVE_UG,can=left>0&&bal>=price;
  info.innerHTML=`<b>${L('이 기기 G로 이어하기 · 남은 횟수','Continue with device G · left')} ${left}/${REVIVE_MAX}</b> · ${L('가격','price')} ${fmtG(price)}<br>`+
    L(`보유 ${fmtG(bal)}`,`Balance ${fmtG(bal)}`)+(can?L(` → 이어하면 ${fmtG(bal-price)}`,` → after continuing ${fmtG(bal-price)}`):'')+
    `<br><small>${L('게스트 G는 이 기기에서만 씁니다(이어하기·기체·정비 상점) · 지갑 입금·출금이나 계정 소유의 증거가 아닙니다 · 사용하면 경쟁 기록에서 제외','Guest G is usable on this device only (continues, hulls, upgrades) · not a wallet deposit/withdrawal or proof of account ownership · using it excludes this flight from competitive records')}</small>`;
  if(!can)st.textContent=left<=0?L('이 출격의 이어하기를 모두 사용했습니다 (0/2).','No continues left for this flight (0/2).'):L(`G가 부족합니다 (${fmtG(price)} 필요).`,`Not enough G (${fmtG(price)} needed).`);
  let busy=false;const go=button(d,L(`${fmtG(price)}로 이어하기 (${left}/${REVIVE_MAX})`,`Continue for ${fmtG(price)} (${left}/${REVIVE_MAX})`),()=>{if(busy||mode!=='revive')return;busy=true;
    const b2=gLocal();if(b2<price||(R.localRevives||0)>=REVIVE_MAX){busy=false;return}P.gLocalU=b2-price;R.localRevives=(R.localRevives||0)+1;R.gSpentU=(R.gSpentU||0)+price;save();doRevive(R.localRevives)},'go');
  go.disabled=!can;button(d,L('게임 종료','End flight'),end)}
/* --- 장비 카드 표식: 결합 가능 / 진화 준비 (실제 formula·eligible 규칙 사용, 전용 무기 예외 포함) --- */
function comboTag(i){if(!R)return '';const tags=[];for(const [w,a,e] of formula){if(a<0||R.lv[e])continue;
    if(i===a&&R.lv[w]>0)tags.push(L('결합 가능 · 보유 중: ','Pairs · owned: ')+nm(names[w])+(R.lv[a]+1>=maxLv(a)&&R.lv[w]>=maxLv(w)?L(' → 진화 준비 완성',' → evolution ready'):''));
    if(i===w&&R.lv[a]>0)tags.push(L('결합 가능 · 보유 중: ','Pairs · owned: ')+nm(names[a])+(R.lv[w]+1>=maxLv(w)&&R.lv[a]>=maxLv(a)?L(' → 진화 준비 완성',' → evolution ready'):''))}
  return tags.length?`<em class="tag combo">${tags.join('<br>')}</em>`:''}
{const base=equipCard;equipCard=function(parent,i,fn,source){const b=base(parent,i,fn,source),t=comboTag(i);if(t){const s=b.querySelector('span');if(s)s.insertAdjacentHTML('beforeend',t)}return b}}
function evoReadyList(){return R?eligible().map(([w,a,e])=>L('진화 준비: ','Evolution ready: ')+nm(names[w])+(a<0?'':' + '+nm(names[a]))+' → '+nm(names[e])):[]}
{const base=upgrade;upgrade=function(){base();const l=evoReadyList();if(l.length){const p=document.createElement('p');p.className='evonote';p.textContent='✦ '+l.join(' · ')+L(' · 보물상자에서 무료로 선택',' · choose it free from a treasure vault');$('pop').insertBefore(p,$('pop').children[2]||null)}}}
{const base=ui;ui=function(){base();if(!R)return;const l=evoReadyList();if(l.length)$('gear').textContent+='   ✦ '+l.join(' · ')}}
function evoBadge(){if(!R)return;const r=R,mark=new Set();for(const [w,a] of eligible()){mark.add(w);if(a>=0)mark.add(a)}if(!mark.size)return;c.save();
  for(const group of [false,true]){let idx=0;const y=group?H-58:33;for(const i of (group?ACC:[...WPN,...EVO])){if(!r.lv[i])continue;const x=8+idx++*48;if(!mark.has(i))continue;
    c.strokeStyle='#ffd76a';c.lineWidth=2;c.strokeRect(x-1,y-1,47,27);c.fillStyle='#ffd76a';c.fillRect(x+4,y-9,37,11);c.fillStyle='#2b1d00';c.font='bold 9px system-ui';c.textAlign='center';c.fillText(L('진화 준비','READY'),x+22.5,y-.5)}}c.restore()}
/* --- 격납고: 기체 2열 카드 · 선택 시 상세 · 아래 출격 버튼 · 잠긴 성계는 눌렀을 때만 조건 한 줄 --- */
let hullView=-1,flashLaunch=false;
const ro=s=>{const ch=s.charCodeAt(s.length-1)-44032;if(ch<0||ch>11171)return s+'로';const jong=ch%28;return s+(jong===0||jong===8?'로':'으로')};
function hullState(i){const [ok,why]=requirement(i),pay=costHull[i];
  if(i===VAULT)return ok?{ok,txt:L('계정 보유','Account owned')}:{ok,txt:`<span class="gonly">${L('G 전용','G only')}</span> ${fmtG(VAULT_UG)}`};
  if(ok)return {ok,txt:i<3?L('기본 기체','Starter'):L('보유','Owned')};if(pay)return {ok,buy:pay,txt:pay+' ₿'};return {ok,txt:'🔒 '+why}}
function deck(){const box=$('ships');box.replaceChildren();box.className='cards hulls';
  for(let i=0;i<ships.length;i++){const s=hullState(i),sel=P.ship===i;
    const b=button(box,icon(i,true)+`<span><b>${nm(ships[i])}</b>${sel?`<em class="selok">✓ ${L('선택됨','Selected')}</em>`:''}<small>${nm(names[fixed[i]])}</small><small class="st">${s.txt}</small></span>`,
      ()=>{hullView=i;if(s.ok&&i!==VAULT||i===VAULT&&s.ok){if(P.ship!==i){P.ship=i;save();flashLaunch=true}}home();const v=$('hullInfo');if(v&&!s.ok)v.scrollIntoView({block:'nearest'})},'card'+(sel?' sel':'')+(hullView===i&&!sel?' peek':''))}
  const info=document.createElement('div');info.id='hullInfo';box.after(info);const i=hullView>=0?hullView:P.ship,s=hullState(i);
  info.innerHTML=`<b>${nm(ships[i])}</b> · ${nm(spec[i])}<br><small>${L('시작 무기','Starting weapon')}: ${nm(names[fixed[i]])} — ${nm(desc[fixed[i]])}</small><br><small class="st">${s.txt}</small>`;
  if(i===VAULT&&!s.ok)button(info,L('자세히 보기 · 구매 방법','Details · how to buy'),vaultPreview);
  else if(s.buy&&!s.ok){const bb=button(info,L(`구매 · ${s.buy} ₿`,`Buy · ${s.buy} ₿`),()=>{if(P.cash<s.buy||!confirm(L(`${nm(ships[i])}을(를) ${s.buy} ₿로 구매할까요?`,`Buy ${nm(ships[i])} for ${s.buy} ₿?`)))return;P.cash-=s.buy;P.bought.push(i);P.ship=i;flashLaunch=true;save();home()});bb.disabled=P.cash<s.buy;if(P.cash<s.buy)info.insertAdjacentHTML('beforeend',`<small> ${L('골드 부족','Not enough gold')} (${P.cash} ₿)</small>`)}
  shopLink()}
function stageWhy(i){return L(`${i+1}. ${stages[i][0]} — ${i}. ${stages[i-1][0]} 본편에서 승리하면 열립니다.`,`${i+1}. ${stages[i][1]} — win the ${stages[i-1][1]} campaign to unlock.`)}
{const base=home;home=function(){base();if(mode!=='home')return;const rec=$('record');if(rec){rec.textContent='';rec.id='stageWhy';rec.className='why'}
  [...$('stages').children].forEach((b,i)=>{if(i>P.open){b.disabled=false;b.classList.add('locked');b.onclick=()=>{const w=$('stageWhy');if(w)w.textContent='🔒 '+stageWhy(i)}}});
  const l=$('launch'),g=l&&[...l.children].find(x=>x.textContent.startsWith('▶'));if(g)g.remove();
  const bar=document.createElement('div');bar.id='golaunch';const go=button(bar,L(`▶ ${ro(nm(ships[P.ship]))} 출격`,`▶ Sortie in ${nm(ships[P.ship])}`),()=>launch(false),'go');
  if(!acct.addr)bar.insertAdjacentHTML('beforeend',`<small>${L('게스트 플레이 · 지갑 없이 진행','Guest play · no wallet needed')}</small>`);
  l.before(bar);if(flashLaunch){flashLaunch=false;go.classList.add('flash');setTimeout(()=>go.classList.remove('flash'),1000)}}}
/* --- 정비 상점: 2열 카드, 누르면 상세 + 강화 버튼 (한 번 눌러 바로 결제하지 않음) --- */
let shopView=-1;
function shop(){mode='shop';const d=modal(L('함대 정비 상점','Fleet upgrades'),L('공용 영구 강화 · 보유 골드 ','Permanent fleet upgrades · gold ')+P.cash+' ₿');const grid=document.createElement('div');grid.className='cards hulls';d.append(grid);
  stock.forEach(([ko,en,stat,g],i)=>{const v=mods()[i]||0,price=priceOf(i,v);button(grid,`<span class="sicon">${g}</span><span><b>${L(ko,en)}</b><small>Lv${v}/5 · ${stat}</small><small class="st">${v>=5?'MAX':price+' ₿'}</small></span>`,()=>{shopView=i;shop()},'card'+(shopView===i?' sel':''))});
  if(shopView>=0){const [ko,en,stat]=stock[shopView],v=mods()[shopView]||0,price=priceOf(shopView,v),info=document.createElement('div');info.id='hullInfo';info.innerHTML=`<b>${L(ko,en)} Lv${v} → Lv${Math.min(5,v+1)}</b><br><small>${stat}</small>`;d.append(info);
    const b=button(info,v>=5?'MAX':L(`강화 · ${price} ₿`,`Upgrade · ${price} ₿`),()=>{const vv=mods()[shopView]||0,pp=priceOf(shopView,vv);if(vv>=5||P.cash<pp)return;P.cash-=pp;mods()[shopView]=vv+1;save();shop()},'go');b.disabled=v>=5||P.cash<price}
  button(d,L('격납고','Hangar'),()=>{close();shopView=-1;home()})}
/* --- 설계도: [진화 설계도 | 필드 아이템] 탭. 그림은 게임이 실제로 그리는 스프라이트(lootArt) 그대로 --- */
let atlasTab='evo';
function lootSrc(k){const a=lootArt(k)||sprite('item',k);try{return a.src||a.toDataURL()}catch{return ''}}
function fieldList(el){el.innerHTML='';for(const k of [0,1,6,7,2,3,4,9,10,5,8]){const row=document.createElement('div');row.className='fitem';
  row.innerHTML=`<img alt="" src="${lootSrc(k)}"><span><b>${lootName(k)}</b><small>${L(...FIELD[k])}</small></span>`;el.append(row)}}
{const base=guide;guide=function(){base();if(mode!=='guide')return;const pop=$('pop'),tabs=document.createElement('div');tabs.className='ftab';
  const body=document.createElement('div');pop.insertBefore(tabs,pop.children[2]||null);
  const show=t=>{atlasTab=t;[...pop.children].forEach(ch=>{if(ch!==tabs&&ch!==body&&ch.tagName==='DIV'&&!ch.classList.contains('ftab'))ch.hidden=t!=='evo'});body.hidden=t!=='field';if(t==='field')fieldList(body);[...tabs.children].forEach((b,i)=>b.classList.toggle('sel',(i===0)===(t==='evo')))};
  button(tabs,L('진화 설계도','Evolution'),()=>show('evo'));button(tabs,L('필드 아이템','Field items'),()=>show('field'));pop.append(body);show(atlasTab)}}
/* ===== END DECK PATCH ===== */
