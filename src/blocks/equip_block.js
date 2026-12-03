
/* ===== 장비 선택·교체 : 보물상자 장비 보상도 레벨업처럼 카드에서 선택 / 슬롯이 가득 차면 같은 종류만 교체 =====
   - 이미 가진 장비 → 슬롯과 무관하게 레벨업. 최대 레벨은 후보 제외.
   - 새 장비는 슬롯이 가득 차도 후보에 남김(교체 가능). 확정 전에는 아무것도 지우거나 소모하지 않음.
   - 버린 장비는 그 출격에서 Lv0으로 초기화 → 다시 얻으면 Lv1 (이전 레벨·진화 복원 없음).
   - 진화는 기존 무기 자리를 쓰므로 교체를 묻지 않음. 기체 전용 무기는 기존처럼 다른 경로로 얻을 수 없어 버리기 불가. */
const EXCL=i=>i>=28&&i<36; // 28~35 기체 전용 (36번 장갑 판금은 일반 액세서리)
const boundEvo=i=>{if(!isAcc(i))return null;const f=formula.find(([w,a,e])=>a===i&&R.lv[e]>0);return f?f[2]:null}; // 진화에 쓰인 액세서리 → 그 진화 무기에 귀속
const NODROP=i=>EXCL(i)||EVO.includes(i)||boundEvo(i)!=null; // 기체 전용·진화 무기·귀속 액세서리는 버릴 수 없음
const dropA=()=>ACC.filter(j=>R.lv[j]>0&&!NODROP(j)).length;
const dropW=()=>[...WPN,...EVO].filter(j=>R.lv[j]>0&&!NODROP(j)).length;
const eul=n=>'을를을을를를을을을를'[n%10]; // Lv 숫자 발음에 맞는 조사 (Lv7을, Lv2를) // 기체 전용 무기(28~31)와 그 진화(32~35)
function equipCands(source){const out=[],ws=slot(WPN)+slot(EVO),as=slot(ACC);
  for(let i=0;i<R.lv.length;i++){const v=R.lv[i];if(i===PHX&&R.phxSpent)continue;
    if(v>0){if(v<maxLv(i))out.push({i,from:v,to:v+1,isNew:false,full:false});continue}
    if(EXCL(i))continue;
    if(isAcc(i)){if((source!=='draft'||i===ARMOR||formula.some(([w,a,e])=>a===i&&R.lv[w]>0&&!R.lv[e]))&&(as<5||dropA()>0))out.push({i,from:0,to:1,isNew:true,full:as>=5});continue} // 새 액세서리: 지도·상자, 또는 이미 가진 무기의 짝이면 레벨업에도
    if(WPN.includes(i)&&!R.lv[EVO[WPN.indexOf(i)]]&&(source!=='draft'||!MAPONLY.includes(i))&&(ws<6||dropW()>0))out.push({i,from:0,to:1,isNew:true,full:ws>=6})}
  return out}
function equipCard(parent,i,fn,source){const c=equipCands(source||'draft').find(x=>x.i===i),v=R.lv[i];
  const lvTxt=c&&c.isNew?L('신규 · Lv1','New · Lv1'):`Lv${v} → Lv${v+1}`,kind=isAcc(i)?L('액세서리','Accessory'):L('무기','Weapon');
  return card(parent,i,`${nm(names[i])} · ${lvTxt}`,`${kind} · ${nm(desc[i])}`+(c&&c.full?' · '+L('슬롯 가득: 고르면 교체할 장비를 선택','Slots full: choose one to replace'):''),fn)}
let equipTok=0;
/* 교체할 장비 고르기 (레벨업·보물상자·지도 공통): 같은 종류 5개만 · 짝 상태 표시 · [교체하기]를 확정할 때만 버림 · [그대로 두기]는 아무것도 바꾸지 않음 */
const shortNm=i=>P.lang==='ko'?names[i][0].split(' ').at(-1):names[i][1];
const lvOf=i=>`${nm(names[i])} Lv${R.lv[i]}/${maxLv(i)}`;
function pairInfo(i){const be=boundEvo(i);if(be!=null)return {tag:L('버릴 수 없음','Locked'),cls:'t-lock',locked:true,detail:L(`${lvOf(i)} · ${nm(names[be])} 진화에 쓰여 귀속됨`,`${lvOf(i)} · bound to ${nm(names[be])} (used for its evolution)`)};
  if(i===ARMOR)return {tag:L('단독 장비','Standalone'),cls:'t-none',detail:L(`${lvOf(i)} · 받는 피해 -${6*R.lv[i]}% · 진화 조합 없음`,`${lvOf(i)} · damage taken -${6*R.lv[i]}% · no evolution`)};
  if(NODROP(i))return {tag:L('버릴 수 없음','Locked'),cls:'t-lock',locked:true,detail:EVO.includes(i)?L('진화 무기','Evolved weapon'):L('기체 전용 무기','Hull-exclusive weapon')};
  const rows=formula.filter(([w,a])=>a>=0&&(w===i||a===i));let best=null;for(const f of rows){const [w,a,e]=f;if(R.lv[e])continue;if(R.lv[w===i?a:w]>0){best=f;break}}
  if(best){const [w,a,e]=best,o=w===i?a:w,need=[w,a].filter(k=>R.lv[k]<maxLv(k)).map(k=>L(`${shortNm(k)} ${maxLv(k)-R.lv[k]}레벨`,`${shortNm(k)} +${maxLv(k)-R.lv[k]} lv`));
    return {tag:need.length?L('조합 진행 중','Combo in progress'):L('진화 준비','Evolution ready'),cls:need.length?'t-prog':'t-ready',detail:`${lvOf(i)} · ${lvOf(o)} ${L('보유','owned')} · `+(need.length?need.join(', ')+L(' 더 필요',' to go'):L('보물상자에서 진화 가능','evolve from a vault'))+` → ${nm(names[e])}`}}
  const r0=rows.find(([w,a,e])=>!R.lv[e]);return {tag:L('현재 짝 없음','No pair yet'),cls:'t-none',detail:`${lvOf(i)} · `+(r0?L(`짝: ${nm(names[r0[0]===i?r0[1]:r0[0]])} (미보유)`,`Pair: ${nm(names[r0[0]===i?r0[1]:r0[0]])} (not owned)`):(()=>{const f=rows.find(([w,a,e])=>R.lv[e]);return f?L(`이미 ${nm(names[f[2]])}(으)로 진화 · 진화에 더 쓰이지 않음`,`already evolved into ${nm(names[f[2]])} · no further use for evolution`):L('짝 없음','no pair')})())}}
function newPreview(id){const out=[];for(const [w,a,e] of formula){if(a<0||R.lv[e]||(w!==id&&a!==id))continue;const o=w===id?a:w;if(!(R.lv[o]>0))continue;
    const need=[[w,w===id?1:R.lv[w]],[a,a===id?1:R.lv[a]]].filter(([k,v])=>v<maxLv(k)).map(([k,v])=>L(`${shortNm(k)} ${maxLv(k)-v}레벨`,`${shortNm(k)} +${maxLv(k)-v} lv`));
    out.push(L(`조합 완성: ${nm(names[w])} + ${nm(names[a])} → ${nm(names[e])}`,`Completes combo: ${nm(names[w])} + ${nm(names[a])} → ${nm(names[e])}`)+` (${lvOf(o)} ${L('보유','owned')}`+(need.length?' · '+need.join(', ')+L(' 더 필요',' to go'):'')+')')}
  return out}
function replaceFlow(newId,back,apply){const tok=++equipTok,isA=isAcc(newId),list=(isA?ACC:[...WPN,...EVO]).filter(i=>R.lv[i]>0);
  const d=modal(isA?L('액세서리 5칸 가득 · 교체할 액세서리 선택','Accessory slots full · choose one to replace'):L('무기 6칸 가득 · 교체할 무기 선택','Weapon slots full · choose one to replace'),
    L(`새 장비: ${nm(names[newId])} Lv1. [교체하기]를 눌러야만 버립니다. 버린 장비는 나중에 다시 얻으면 Lv1부터 시작합니다.`,`New: ${nm(names[newId])} Lv1. Nothing is dropped until you press [Replace]. Dropped gear restarts at Lv1 if found again.`));
  const pv=newPreview(newId),np=document.createElement('p');np.className='swapnew';np.innerHTML=icon(newId)+`<span><b>${nm(names[newId])} · ${L('신규 Lv1','new Lv1')}</b><small>${pv.length?pv.join('<br>'):L('보유 중인 짝 없음 · 새로 조합을 시작합니다','No owned pair · starts a new combo')}</small></span>`;d.append(np);
  const st=document.createElement('div');st.className='vertical swaplist';d.append(st);let sel=-1;
  const bar=document.createElement('div');bar.className='swapbar';
  for(const i of list){const f=pairInfo(i);const b=card(st,i,`${nm(names[i])} Lv${R.lv[i]}/${maxLv(i)}`+(isA?'':` <b class="atk">⚔ ${fmtAtk(wDmg(i,R.lv[i]))}</b>`),`<em class="tag ${f.cls}">${f.tag}</em> ${f.detail}`,()=>{if(tok!==equipTok||f.locked)return;sel=i;[...st.children].forEach(x=>x.classList.toggle('sel',x===b));upd()});b.disabled=!!f.locked;if(f.locked)b.classList.add('locked')}
  if(!list.some(i=>!NODROP(i))){const p=document.createElement('p');p.className='why';p.textContent=L('버릴 수 있는 장비가 없습니다 (진화·기체 전용 장비는 잠김).','Nothing can be dropped (evolved / hull-exclusive gear is locked).');d.append(p)}
  d.append(bar);const go=button(bar,L('교체하기','Replace'),()=>{if(tok!==equipTok||sel<0||NODROP(sel)||!(R.lv[sel]>0))return;equipTok++;apply(sel)},'go');go.disabled=true;
  button(bar,L('그대로 두기','Keep as is'),()=>{if(tok!==equipTok)return;equipTok++;back()});
  function upd(){go.disabled=sel<0;go.textContent=L(`교체하기 · ${nm(names[sel])} Lv${R.lv[sel]} 버리고 ${nm(names[newId])} Lv1 장착`,`Replace · drop ${nm(names[sel])} Lv${R.lv[sel]}, equip ${nm(names[newId])} Lv1`)}
  stamp()}
function dropGear(i){R.lv[i]=0;if(i===PHX)R.charges=0} // 그 출격의 장비 상태만 초기화 (영구 해금·도감·구매 기록은 그대로)
/* 레벨업 카드 선택 */
function pick(i){if(!R.choice||mode!=='pick')return;const c=equipCands('draft').find(x=>x.i===i);if(!c)return;
  const done=drop=>{if(!R.choice)return;if(drop!=null)dropGear(drop);if(!grant(i)){if(drop!=null)R.notice='?';return}R.offers=null;R.choice=false;close();mode='play';play('Weapon_Level_Up',.4,.1)||sfx('pick');stamp();ui()};
  if(c.isNew&&c.full)replaceFlow(i,()=>upgrade(),done);else done(null)}
/* 보물상자 장비 보상: 최대 3개 후보 중 선택 */
function chestEquip(){mode='chest';R.chest=true;const cands=equipCands('loot');
  if(R.chestOffers)R.chestOffers=R.chestOffers.filter(i=>cands.some(c=>c.i===i));
  if(!R.chestOffers||!R.chestOffers.length){const pool=cands.map(c=>c.i);R.chestOffers=[];while(pool.length&&R.chestOffers.length<3)R.chestOffers.push(pool.splice(Math.floor(rand(pool.length)),1)[0])}
  const tok=++equipTok,d=modal(L('보물상자 · 선택','Vault · choose one'),L('하나를 고르세요. 가진 장비는 레벨업, 새 장비는 Lv1로 장착됩니다.','Pick one. Owned gear levels up; new gear is equipped at Lv1.'));
  const st=document.createElement('div');st.className='vertical';d.append(st);
  for(const i of R.chestOffers)equipCard(st,i,()=>{if(!R.chest)return;if(tok!==equipTok){chestEquip();return}const c=equipCands('loot').find(x=>x.i===i);if(!c){R.chestOffers=null;chestEquip();return}
    const done=drop=>{if(!R.chest||!R.chestOffers)return;if(drop!=null)dropGear(drop);if(!grant(i,'loot')){R.chestOffers=null;chestEquip();return}R.chestOffers=null;R.chestSupply=null;play('Rare_Reward',.45,.3);endChest(nm(names[i])+' Lv'+R.lv[i])};
    if(c.isNew&&c.full)replaceFlow(i,chestEquip,done);else{equipTok++;done(null)}},'loot');
  /* 무작위로 '지급'하지 않음: 선택지는 항상 4장 (장비 최대 3 + 보급 1장 이상) · 상자마다 다시 뽑기 1회 */
  const need=Math.max(1,4-R.chestOffers.length);if(!R.chestSupply||R.chestSupply.length!==need)R.chestSupply=CHEST_SUPPLY.map(x=>x[0]).sort(()=>Math.random()-.5).slice(0,need);
  for(const k of R.chestSupply){const s=CHEST_SUPPLY.find(x=>x[0]===k);button(st,`<span class="sicon">${s[1]}</span><span><b>${L(s[2],s[3])}</b><small>${L('즉시 사용','Used instantly')}</small></span><span class="kindtag sup">${L('보급','Supply')}</span>`,()=>{if(!R.chest||tok!==equipTok)return;equipTok++;R.chestOffers=null;R.chestSupply=null;endChest(supplyTake(k))},'card tagged')}
  if(!R.chestRerolled)button(d,L('🎲 다시 뽑기 (이 상자 1회 무료)','🎲 Reroll (once per vault, free)'),()=>{if(!R.chest)return;equipTok++;R.chestRerolled=true;R.chestOffers=null;R.chestSupply=null;chestEquip()});
  if(R.chestOffers.length)button(d,L('장비 대신 골드 +30 ₿','Take +30 ₿ instead'),()=>{if(!R.chest)return;equipTok++;R.chestOffers=null;R.chestSupply=null;gain(30);endChest('+30 ₿')});
  button(d,L('설계도 [B]','Blueprints [B]'),guide);stamp()}
/* ===== END 장비 선택·교체 ===== */
