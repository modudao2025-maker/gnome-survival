
/* ===== G (테스트 GNOT 표시 단위) · 데모 파밍 · 계정 상점 v2 =====
   - 게임 안의 G = Onyx 테스트 GNOT 표시 단위 (1 G = 1,000,000 ugnot). 메인넷 미지원.
   - 계정 잔액은 realm이 두 칸으로 관리: 입금액(사용·출금 가능) / 검증된 파밍 보상(사용 가능·출금 잠금).
   - 이 빌드에는 파밍 검증 서비스가 없음 → 게임에서 주운 G 코인·한정 교환권은 [데모] 발견 기록이며 로컬 JSON으로 지급하지 않음.
   - 가격·차감 내역·잔액·소유권·횟수·한정 수량은 realm이 결정. 브라우저는 요청하고 다시 읽어 표시만 함. */
const VAULT=21,UG=1e6,VAULT_UG=1e6,REVIVE_UG=2e5,REVIVE_MAX=2;
const fmtG=u=>(u/UG).toFixed(3).replace(/\.?0+$/,'')+' G'; // 1 G · 0.2 G · 0.05 G 처럼 읽기 쉽게 (내부는 정수 ugnot)
const LIMITED=[{id:'chicken_demo',ko:'치킨 교환권 [데모]',en:'Chicken voucher [demo]',supply:10}]; // 피자·제휴 코인은 같은 형식으로 나중에 추가 가능 (실제 제휴·교환·출금 약속 없음)
const G_NOTE=['G는 게임 안에서 Onyx 테스트 GNOT를 표시하는 단위입니다 (1 G = 1,000,000 ugnot). 메인넷은 지원하지 않습니다.','G is the in-game unit for Onyx test GNOT (1 G = 1,000,000 ugnot). Mainnet is not supported.'];
const FARM_NOTE=['이 빌드에는 파밍 검증 서비스가 없어, 게임에서 주운 G 코인과 교환권은 [데모] 발견 기록이며 지급되지 않습니다.','This build has no farming verification service: G coins and vouchers found in play are [demo] records and are not paid out.'];
const DEMO_NOTE=['해커톤 데모 전용 · 현금 가치 없음 · 실제 제휴·교환·출금 약속 없음','Hackathon demo only · no cash value · no real partner, exchange or withdrawal promise'];
lootInfo[6][0]='₿';lootInfo[6][1]='#ffd24a';lootInfo[6][2]='골드';lootInfo[6][3]='Gold';lootInfo.push(['G','#34dec4','G 코인 [데모]','G coin [demo]'],['🍗','#ffc45c','치킨 교환권 [데모]','Chicken voucher [demo]']);
Object.assign(P,{gGuest:Number.isInteger(P.gGuest)&&P.gGuest>=0?P.gGuest:0});
ships.push(['프리즘 금고선','Prism Vault']);spec.push(['기본 HP 120 · 속도 205 · 계정 구매 기체','Base HP 120 · speed 205 · account hull']);palette.push('#3fe6c8');shipPath.push(shipPath[0]);fixed.push(0);
/* ---- 게임 안 발견 (데모) ---- */
let chickenLeft=null; // realm에서 읽은 남은 수량 (모르면 null)
function gcoinPick(){const r=R;r.gRun=(r.gRun||0)+1;if(!drill){P.gGuest=(P.gGuest||0)+1;save()}r.notice=L('희귀 G 코인 발견 [데모]','Rare G coin found [demo]');r.until=r.t+2;sfx('coin')}
function chickenPick(){const r=R;if(r.chicken)return;r.chicken=true;r.notice=L('치킨 교환권 [데모] 발견! 결과 화면에서 수령 시도','Chicken voucher [demo] found! Try claiming on the result screen');r.until=r.t+4;play('Rare_Reward',.5,.3)}
const chickenAllowed=()=>!!R&&!R.chicken&&!R.chickenDrop&&chickenLeft!==0;
function gDrops(e,boss){if(boss){for(let i=0;i<3;i++)drop(e.x+(i-1)*14,e.y+8,7)}else drop(e.x+10,e.y,7);if(chickenAllowed()&&Math.random()<(boss?.5:e.m?.02:.0003)){R.chickenDrop=true;drop(e.x-10,e.y,8)}}
function rareDrop(e){if(Math.random()<.0015)drop(e.x+10,e.y,7);if(chickenAllowed()&&Math.random()<.0003){R.chickenDrop=true;drop(e.x-10,e.y,8)}}
function resultExtra(d){if(!R)return;const p=document.createElement('p'),n=R.gRun||0;
  p.innerHTML=`<b style="color:#4ff0d0">${L('이번 출격 G','G this flight')}: +${fmtG(R.gRunU||n*G_COIN_U)}${R.gSpentU?L(` · 이어하기 사용 -${fmtG(R.gSpentU)}`,` · continues -${fmtG(R.gSpentU)}`):''}</b> · `+(drill?L('훈련·데모 출격의 G는 저장하지 않습니다.','G from training/demo flights is not saved.'):L(`이 기기 G 잔액 ${fmtG(gLocal())} (주운 즉시 반영 · 이어하기·기체·정비 상점에 사용 · 출금 불가)`,`device G balance ${fmtG(gLocal())} (added on pickup · continues, hulls, upgrades · not withdrawable)`))+
   (R.revived?`<br><span style="color:#ffd27a">${L(`긴급 재출격 사용 기록 (${R.reviveCount||1}회) · 경쟁 순위·최고 기록에서 제외`,`Emergency revive used (${R.reviveCount||1}) · excluded from competitive best`)}</span>`:'')+`<br><small>${L(...FARM_NOTE)}</small>`;d.append(p);
  if(R.chicken&&!drill)chickenClaimUI(d)}
/* ---- realm 조회 ---- */
let shopNet='onyx';try{shopNet=localStorage.getItem('gnome.rift.shopnet')||(PAGE_LOCAL?'node':'onyx')}catch{}if(shopNet==='node'&&!PAGE_LOCAL)shopNet='onyx';
const SHOP={node:{realm:'gno.land/r/demo/gnomeshop',chain:'dev',ko:'로컬 개발 노드 (테스트용)',en:'Local dev node (testing)'},onyx:{realm:'gno.land/r/g1xdgaqylxtq8jzjc2dfr5vfttcyg53np6tmjxx4/gnomeshop',chain:'onyx-1',ko:'Onyx 테스트넷',en:'Onyx testnet'}};
try{const v=localStorage.getItem('gnome.rift.shoprealm');if(v&&/^gno\.land\/r\/[a-z0-9_\/]+$/.test(v))SHOP.onyx.realm=v}catch{}
const shopRealm=()=>SHOP[shopNet].realm,shopRpc=()=>GNO_SRC[shopNet].rpc;
async function rpcGet(path,data,ms=8000){const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),ms);try{
  const r=await fetch(`${shopRpc()}/abci_query?path=%22${encodeURIComponent(path)}%22&data=0x${hexOf(data)}`,{signal:ctl.signal,cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);const j=await r.json();if(j.error)throw Error('RPC '+(j.error.message||''));
  const rb=j.result&&j.result.response&&j.result.response.ResponseBase;if(!rb)throw Error('BAD_RESPONSE');if(rb.Error){const t=JSON.stringify(rb.Error)+' '+(rb.Log||'');throw Error(/InvalidPackage|not available|invalid package/i.test(t)?'REALM_UNAVAILABLE':'VM_ERROR '+String(rb.Log||'').split('\n')[0].slice(0,120))}
  let s='';try{s=atob(rb.Data||'').trim()}catch{}return s}catch(e){throw Error(e&&e.name==='AbortError'?'TIMEOUT':String(e&&e.message||e))}finally{clearTimeout(tm)}}
const qs=s=>JSON.stringify(String(s));
async function qeval(expr){if(!shopRealm())throw Error('NO_REALM');return rpcGet('vm/qeval',`${shopRealm()}.${expr}`)}
const asInt=s=>{const m=/^\((-?\d+) (int|int64)\)$/.exec(s);if(!m)throw Error('UNEXPECTED '+s.slice(0,60));return +m[1]},asBool=s=>{const m=/^\((true|false) bool\)$/.exec(s);if(!m)throw Error('UNEXPECTED '+s.slice(0,60));return m[1]==='true'},
  asStr=s=>{const m=/^\((".*") string\)$/.exec(s);if(!m)throw Error('UNEXPECTED '+s.slice(0,60));return JSON.parse(m[1])};
async function quoteOf(item){const [p,fl,fd,ok]=asStr(await qeval(`Quote(${qs(acct.addr)},${qs(item)})`)).split(' ');return {price:+p,fromLocked:+fl,fromDeposit:+fd,ok:ok==='true'}}
/* ---- 지갑 (Adena): 연결과 결제 승인은 별개 ---- */
let acct={addr:'',chain:'',state:'none',err:''},shopInfo={},shopBusy=false;
const short=a=>a?a.slice(0,8)+'…'+a.slice(-4):'';
function shopErr(e){e=String(e&&e.message||e);return e==='NO_WALLET'?L('Adena 지갑이 설치되지 않았거나 이 브라우저에서 지원되지 않습니다','Adena wallet not installed or not supported in this browser'):e==='REJECTED'?L('지갑에서 취소했습니다 (차감 없음)','Cancelled in wallet (nothing charged)'):e==='NO_REALM'?L('이 네트워크에는 상점 realm이 아직 배포되지 않았습니다','No shop realm deployed on this network yet'):e==='MAINNET'?L('메인넷은 지원하지 않습니다','Mainnet is not supported'):e==='CHAIN'?L(`지갑 네트워크를 ${SHOP[shopNet].chain}로 바꿔주세요`,`Switch the wallet network to ${SHOP[shopNet].chain}`):e==='NOT_CONFIRMED'?L('체인에서 결과가 확인되지 않았습니다 (적용 안 함)','Not confirmed on chain (not applied)'):e==='AMOUNT'?L('금액을 확인해주세요','Check the amount'):/sold out/i.test(e)?L('매진 — 전체 수량이 모두 수령되었습니다','Sold out — all units have been claimed'):/already claimed/i.test(e)?L('이 계정은 이미 수령했습니다','This account already claimed it'):/reserve is empty/i.test(e)?L('보상 준비금이 비어 있어 지급할 수 없습니다','Reward reserve is empty'):/insufficient/i.test(e)?L('잔액이 부족합니다 (차감 없음)','Insufficient balance (nothing charged)'):gnoWhy(e)}
async function walletConnect(silent){if(!window.adena){acct.state='nowallet';acct.err='NO_WALLET';return}acct.state='connecting';acct.err='';
  try{if(!silent){const e=await adena.AddEstablish('GNOME SURVIVAL');if(e&&e.status!=='success'&&!/ALREADY/i.test(e.type||''))throw Error(/REJECT/i.test((e.type||'')+(e.message||''))?'REJECTED':(e.message||'CONNECT_FAILED'))}
   const a=await adena.GetAccount();if(!a||a.status!=='success'||!a.data||!a.data.address)throw Error((a&&a.message)||'GET_ACCOUNT_FAILED');
   acct.addr=a.data.address;acct.chain=a.data.chainId||'';acct.state='ok';try{localStorage.setItem('gnome.rift.wallet','adena')}catch{}}
  catch(e){acct.state='error';acct.err=String(e.message||e);acct.addr=''}}
function chainOk(){if(acct.chain==='gnoland-1')throw Error('MAINNET');if(acct.chain&&acct.chain!==SHOP[shopNet].chain)throw Error('CHAIN')}
/* 체인 반영 대기: 승인 직후엔 조회 노드가 몇 초 늦을 수 있어 최대 ~25초 재확인 */
async function chainWait(check){for(let k=0;k<12;k++){try{if(await check())return true}catch(e){}await new Promise(r=>setTimeout(r,k<3?1500:2500))}return false}
async function shopTx(fn,args,send=''){if(!window.adena||!acct.addr)throw Error('NO_WALLET');if(!shopRealm())throw Error('NO_REALM');chainOk();
  const r=await adena.DoContract({messages:[{type:'/vm.m_call',value:{caller:acct.addr,send,pkg_path:shopRealm(),func:fn,args}}],gasFee:1000000,gasWanted:20000000});
  if(!r||r.status!=='success')throw Error(r&&/REJECT/i.test((r.type||'')+(r.message||''))?'REJECTED':(r&&(r.message||r.type))||'TX_FAILED');return r.data||{}}
async function shopRefresh(){if(!acct.addr||!shopRealm()){shopInfo={};chickenLeft=null;return}const a=qs(acct.addr);
  try{const [dep,lck,att,own,left,has]=await Promise.all([qeval(`DepositOf(${a})`).then(asInt),qeval(`LockedOf(${a})`).then(asInt),qeval(`AttendedToday(${a})`).then(asBool),qeval(`Owns(${a},"prism_vault")`).then(asBool),qeval(`LimitedLeft("chicken_demo")`).then(asInt),qeval(`HasLimited(${a},"chicken_demo")`).then(asBool)]);
    shopInfo={dep,lck,att,own,left,has,at:new Date().toLocaleTimeString(),err:''};chickenLeft=left}
  catch(e){shopInfo={err:String(e.message||e)}}
  try{const s=await rpcGet('bank/balances/'+acct.addr,'');const m=/(\d+)ugnot/.exec(s);shopInfo.ugnot=m?+m[1]:0}catch{shopInfo.ugnot=null}}
const vaultOwned=()=>!!acct.addr&&shopInfo.own===true;
const busyWrap=(st,after,f)=>async()=>{if(shopBusy)return;shopBusy=true;try{await f()}catch(e){st.textContent='⚠ '+shopErr(e)}finally{shopBusy=false;await shopRefresh();after&&after()}};
/* ---- 격납고 패널 ---- */
function gcoinPanel(){const h=$('home');if(!h)return;{const l=$('launch'),g=l&&[...l.children].find(x=>x.textContent.startsWith('▶'));if(g){l.prepend(g);g.style.cssText='font-size:18px;padding:12px 22px'}}
  const s=document.createElement('section');s.id='gpanel';h.insertBefore(s,h.firstChild.nextSibling);gRender()}
let gMsg='';
function gRender(){const s=$('gpanel');if(!s)return;const net=SHOP[shopNet],sel=(v,ko,en,dis)=>`<label style="margin-right:10px${dis?';opacity:.5':''}"><input type="radio" name="shopnet" value="${v}" ${shopNet===v?'checked':''} ${dis?'disabled':''}> ${L(ko,en)}</label>`,i=shopInfo;
  let acc='';
  if(acct.state==='ok'){acc=`<p>${L('연결된 지갑','Wallet')}: <code>${short(acct.addr)}</code> · ${L('네트워크','network')} <code>${acct.chain||'?'}</code>${acct.chain==='gnoland-1'?' ⛔ '+shopErr('MAINNET'):acct.chain&&acct.chain!==net.chain?' ⚠ '+shopErr('CHAIN'):''}</p>`+
    (!shopRealm()?`<p class="gq-err">⚠ ${shopErr('NO_REALM')} · ${L('계정 기능 사용 불가','account features unavailable')}</p>`:i.err?`<p class="gq-err">⚠ ${L('realm 조회 실패','realm query failed')} — ${shopErr(i.err)}</p>`:i.dep==null?`<p class="gq-wait">⏳ ${L('realm에서 계정 정보를 읽는 중…','Reading account from realm…')}</p>`:
     `<table class="gtab"><tr><td>${L('입금액','Deposit')}</td><td><b>${fmtG(i.dep)}</b></td><td>${L('사용·출금 가능','spendable · withdrawable')}</td></tr><tr><td>${L('검증된 파밍 보상','Verified farming reward')}</td><td><b>${fmtG(i.lck)}</b></td><td>${L('사용 가능 · 출금 잠금','spendable · withdrawal locked')}</td></tr>${i.ugnot!=null?`<tr><td>${L('지갑의 테스트 GNOT','Wallet test GNOT')}</td><td>${fmtG(i.ugnot)}</td><td>${L('지갑 잔액 (게임 잔액 아님)','wallet balance (not a game balance)')}</td></tr>`:''}</table>`+
     `<small>${L('출석','Attendance')}: ${i.att?L('오늘 수령함 (UTC)','claimed today (UTC)'):L('오늘 가능 · +0.050 G (잠금 보상)','available today · +0.050 G (locked reward)')} · ${L('프리즘 금고선','Prism Vault')}: ${i.own?L('보유','owned'):L('미보유','not owned')} · ${L(LIMITED[0].ko,LIMITED[0].en)}: ${L('남은 수량','left')} ${i.left}/${LIMITED[0].supply}${i.has?' · '+L('보유','owned'):''} · ${L('조회','read')} ${i.at} · <code>${shopRealm()}</code></small>`)}
  else if(acct.state==='connecting')acc=`<p class="gq-wait">⏳ ${L('지갑 연결 대기…','Waiting for wallet…')}</p>`;
  else if(acct.state==='nowallet'||acct.state==='error')acc=`<p class="gq-err">⚠ ${shopErr(acct.err)} · ${L('게스트 기록은 그대로입니다.','Your guest progress is unchanged.')}</p>`;
  s.innerHTML=`<b>G · ${L('계정 상점','account shop')}</b> <small style="color:#ffd27a">${L('해커톤 데모 전용 · 현금 가치 없음','Hackathon demo only · no cash value')}</small>`+
   `<p class="gguest"><span style="color:#4ff0d0">● ${L('이 기기 G (게스트)','Device G (guest)')}: <b>${fmtG(gLocal())}</b></span> <small>${L('지갑 없이 이 기기에서 바로 사용','Use on this device, no wallet needed')}</small></p>`+
   `<div><b>${L('지갑으로 시작하기','Start with a wallet')}</b> <small>${L('선택 · 플레이엔 필요 없음 · Onyx 입금·구매 실테스트 완료 (출금은 미검증)','Optional · not needed to play · Onyx deposit & purchase tested (withdraw not yet)')}</small>`+(typeof shopGuide==='function'?shopGuide(i):'')+
   acc+`<div id="gbtns"></div>`+
   `<details class="gmore"><summary>${L('자세한 설명 · 네트워크 설정','Details · network settings')}</summary><p><small>${L(...DEMO_NOTE)} ${L(...G_NOTE)} ${L('골드(₿)는 게임 내 재화이며 실제 비트코인이 아닙니다.','Gold (₿) is an in-game currency, not real Bitcoin.')} ${L('게스트 G: 이어하기·기체 구매·정비 상점에 사용 · 출금·지갑 입금·계정 이관 불가 · 이전 G 코인 발견 기록 ','Guest G: continues, hulls and fleet upgrades · no withdrawal, wallet deposit or account transfer · earlier G coin finds ')}${P.gGuest}${L('개는 잔액으로 바꾸지 않음',' not converted')}</small></p>`+
   sel('node','로컬 개발 노드','Local dev node',!PAGE_LOCAL)+sel('onyx','Onyx 테스트넷','Onyx testnet')+(shopNet==='onyx'?`<label>${L('상점 realm','shop realm')} <input id="shoprealm" size="38" placeholder="${L('배포 후 입력 (미배포)','enter after deploy (not deployed)')}" value="${SHOP.onyx.realm}"></label>`:'')+`</details></div>`;
  s.querySelectorAll('input[name=shopnet]').forEach(x=>x.onchange=()=>{shopNet=x.value;try{localStorage.setItem('gnome.rift.shopnet',shopNet)}catch{}shopInfo={};gRender();if(acct.addr)shopRefresh().then(gRender)});
  const ri=$('shoprealm');if(ri)ri.onchange=()=>{const v=ri.value.trim();if(!v||/^gno\.land\/r\/[a-z0-9_\/]+$/.test(v)){SHOP.onyx.realm=v;try{localStorage.setItem('gnome.rift.shoprealm',v)}catch{}shopInfo={};if(acct.addr)shopRefresh().then(gRender);gRender()}else ri.value=SHOP.onyx.realm};
  const b=$('gbtns'),m=document.createElement('small');m.id='gmsg';m.textContent=gMsg;gMsg='';
  const redo=()=>{gMsg=$('gmsg')?$('gmsg').textContent:'';if(mode==='home')home();else gRender()};
  if(acct.state!=='ok')button(b,L('지갑 연결','Connect wallet'),async()=>{await walletConnect(false);gRender();if(acct.addr){await shopRefresh();redo()}});
  else{const ready=!!shopRealm()&&i.dep!=null;
    button(b,L('새로고침','Refresh'),async()=>{await shopRefresh();redo()});
    const at=button(b,L('출석 보상 (+0.050 G 잠금)','Attendance (+0.050 G locked)'),busyWrap(m,redo,async()=>{at.disabled=true;m.textContent=L('지갑 승인 대기…','Waiting for wallet approval…');await shopTx('Attend',[]);m.textContent=L('전송됨 · realm 재조회','Sent · re-reading realm')}));at.disabled=!ready||i.att!==false;
    const amt=document.createElement('input');amt.id='gamt';amt.type='number';amt.min='0.001';amt.step='0.001';amt.value='1';amt.style.width='90px';b.append(amt,document.createTextNode(' G '));
    const ug=()=>{const v=Math.round(parseFloat(amt.value)*UG);if(!(v>0))throw Error('AMOUNT');return v};
    const dp=button(b,L('입금','Deposit'),busyWrap(m,redo,async()=>{const v=ug();m.textContent=L(`입금 ${fmtG(v)} · 네트워크 ${net.chain} · 지갑 승인 대기…`,`Deposit ${fmtG(v)} · ${net.chain} · waiting for wallet…`);const before=i.dep;await shopTx('Deposit',[],v+'ugnot');if(!await chainWait(async()=>(await qeval(`DepositOf(${qs(acct.addr)})`).then(asInt))>=before+v))throw Error('NOT_CONFIRMED');m.textContent='✅ '+L('입금 확인됨 (realm 기록)','Deposit confirmed (realm record)')}));dp.disabled=!ready;
    const wd=button(b,L('출금 (입금액에서만)','Withdraw (deposit only)'),busyWrap(m,redo,async()=>{const v=ug();if(v>i.dep)throw Error(L('입금액보다 많이 출금할 수 없습니다 (잠긴 보상은 출금 불가)','Cannot withdraw more than the deposit (locked rewards cannot be withdrawn)'));m.textContent=L('지갑 승인 대기…','Waiting for wallet approval…');await shopTx('Withdraw',[String(v)]);if(!await chainWait(async()=>(await qeval(`DepositOf(${qs(acct.addr)})`).then(asInt))<=i.dep-v))throw Error('NOT_CONFIRMED');m.textContent='✅ '+L('출금 처리 확인 (realm 입금액 감소)','Withdrawal confirmed (realm deposit reduced)')}));wd.disabled=!ready||!(i.dep>0);
    button(b,L('프리즘 금고선 보기','View Prism Vault'),vaultPreview)}
  b.append(m)}
/* ---- 결제 전 차감 내역 (realm Quote) ---- */
function breakdownHTML(q,label){return `<b>${L('결제 전 확인','Before paying')}</b><br>${L('네트워크','Network')}: <code>${SHOP[shopNet].chain}</code> · ${L('메인넷 미지원','no mainnet')}<br>${L('상품','Item')}: ${label} · ${L('가격','Price')}: <b>${fmtG(q.price)}</b><br>${L('차감','Charged')}: ${L('검증된 파밍 보상(잠금)에서','from locked reward')} ${fmtG(q.fromLocked)} + ${L('입금액에서','from deposit')} ${fmtG(q.fromDeposit)} <small>(${L('출금 가능액이','withdrawable amount decreases by')} ${fmtG(q.fromDeposit)} ${L('줄어듦','')})</small><br>${L('네트워크 수수료','Network fee')}: ${L('지갑 화면에 표시되는 값 (가스 한도 20,000,000)','as shown in the wallet (gas limit 20,000,000)')}`+(q.ok?'':`<br><span class="gq-err">⚠ ${L('입금액 부족','Not enough deposit')}: ${fmtG(q.fromDeposit-(shopInfo.dep||0))} ${L('더 필요','more needed')}</span>`)}
/* ---- 특별 기체 ---- */
let revTok=0,vaultMsg='';
function vaultPreview(){if(mode!=='home'&&mode!=='vault')return;mode='vault';const d=modal(L('프리즘 금고선','Prism Vault'),L('황동 금고에 청록 G 코어를 실은 특별 기체. 전투 성능은 일반 기체와 같은 수준입니다.','A special hull carrying a teal G core in a brass vault. Combat stats are on par with regular hulls.'));
  const im=document.createElement('img');im.src=ART2.ship[21].src;im.alt='';im.style.cssText='display:block;margin:4px auto;width:150px;image-rendering:pixelated';d.prepend(im);
  const p=document.createElement('p');p.innerHTML=`${L('가격','Price')}: <b>${fmtG(VAULT_UG)}</b> · ${L('기본 HP 120 · 속도 205 · 시작 무기 펄서 창','Base HP 120 · speed 205 · starts with Pulsar lance')}<br>${L('상태','Status')}: <b>${vaultOwned()?L('보유 (realm 확인)','owned (realm verified)'):acct.addr?L('미보유','not owned'):L('지갑 연결 전 · 보유 여부 모름','wallet not connected · ownership unknown')}</b><br><small>${L(...DEMO_NOTE)}</small>`;d.append(p);
  const st=document.createElement('p');st.id='vmsg';st.innerHTML=vaultMsg;vaultMsg='';d.append(st);const again=()=>{vaultMsg=st.innerHTML;if(mode==='vault')vaultPreview()};
  if(vaultOwned())button(d,L('장착하고 격납고로','Equip and return'),()=>{P.ship=VAULT;save();close();home()},'go');
  else{const g=button(d,L(`구매… (${fmtG(VAULT_UG)})`,`Buy… (${fmtG(VAULT_UG)})`),busyWrap(st,null,async()=>{const q=await quoteOf('prism_vault');st.innerHTML=breakdownHTML(q,L('프리즘 금고선','Prism Vault'));
      const ok=button(st,L('결제 확인','Confirm payment'),busyWrap(st,again,async()=>{ok.disabled=true;st.textContent=L('지갑 승인 대기…','Waiting for wallet approval…');await shopTx('Buy',['prism_vault']);if(!await chainWait(async()=>{await shopRefresh();return vaultOwned()}))throw Error('NOT_CONFIRMED');st.textContent='✅ '+L('구매 확인됨 (realm 기록)','Purchase confirmed (realm record)')}),'go');ok.disabled=!q.ok}));
    g.disabled=!acct.addr||!shopRealm()||acct.chain==='gnoland-1'}
  button(d,L('닫기','Close'),()=>{vaultMsg='';close();home()})}
/* ---- 한정 [데모] 교환권 수령 (결과 화면) ---- */
function chickenClaimUI(d){const box=document.createElement('div');box.className='gnobox';d.append(box);const it=LIMITED[0];
  const draw=msg=>{box.innerHTML=`<b>🍗 ${L(it.ko,it.en)} ${L('발견','found')}</b> · ${L(`전체 ${it.supply}장 · 남은 수량은 realm 기준`,`${it.supply} in total · remaining count is decided by the realm`)}${chickenLeft!=null?` (${chickenLeft}/${it.supply})`:''}<br><small>${L('발견 자체는 검증되지 않은 [데모] 기록입니다. 실제 치킨 교환·제휴·현금 가치 없음.','The find itself is an unverified [demo] record. No real voucher exchange, partnership or cash value.')}</small><p>${msg||''}</p>`;
    if(R.chickenClaimed)return;if(!acct.addr){button(box,L('지갑 연결 후 수령 시도','Connect wallet to try claiming'),async()=>{await walletConnect(false);if(acct.addr)await shopRefresh();draw(acct.addr?'':shopErr(acct.err))});return}
    const c=button(box,L('수령 시도','Try to claim'),async()=>{if(shopBusy||R.chickenClaimed)return;shopBusy=true;c.disabled=true;draw(L('지갑 승인 대기…','Waiting for wallet approval…'));let msg;
      try{await shopTx('ClaimLimitedDemo',[it.id]);if(!await chainWait(async()=>await qeval(`HasLimited(${qs(acct.addr)},${qs(it.id)})`).then(asBool)))throw Error('NOT_CONFIRMED');R.chickenClaimed=true;msg='✅ '+L('수령됨 (realm 기록) · [데모]','Claimed (realm record) · [demo]')}catch(e){msg='⚠ '+shopErr(e)}
      finally{shopBusy=false;await shopRefresh();draw(msg)}},'go');c.disabled=chickenLeft===0};draw()}
/* ---- 긴급 재출격권 (불사조 코어가 없을 때만) ---- */
function reviveOffer(){if(drill||!R||R.noRevive)return false;if(!R.runId)R.runId='run-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);mode='revive';keys.clear();reviveUI();return true}
async function reviveUI(err){const tok=++revTok,d=modal(L('기체 신호 소실','Flight signal lost'),L('긴급 재출격권 · G로 이어하기','Emergency revive · continue with G'));
  const info=document.createElement('p'),st=document.createElement('p');d.append(info,st);if(err)st.textContent='⚠ '+shopErr(err);
  const end=()=>{if(tok!==revTok)return;revTok++;R.noRevive=true;close();finish(false)};
  if(!acct.addr){guestReviveUI(d,info,st,end);return}
  if(!shopRealm()){info.innerHTML=`${L('G로 이어하기 · 남은 횟수','Continue with G · left')} 2/2 · ${L('가격','price')} ${fmtG(REVIVE_UG)}<br><small>${L('지갑을 연결한 계정 잔액으로만 쓸 수 있습니다. 가격·차감·횟수는 realm이 정합니다.','Uses the connected account balance only. Price, charge and count are set by the realm.')} ${!shopRealm()?shopErr('NO_REALM'):''}</small>`;button(d,L('게임 종료','End flight'),end,'go');return}
  info.textContent=L('realm에서 남은 횟수와 차감 내역 확인 중…','Checking remaining revives and charge on realm…');const endB=button(d,L('게임 종료','End flight'),end);
  let used,q;try{[used,q]=await Promise.all([qeval(`RevivesUsed(${qs(acct.addr)},${qs(R.runId)})`).then(asInt),quoteOf('revive')])}
  catch(e){if(tok!==revTok)return;info.textContent='⚠ '+L('조회 실패','Query failed')+' — '+shopErr(e);button(d,L('다시 조회','Retry'),()=>reviveUI());return}
  if(tok!==revTok||mode!=='revive')return;const left=Math.max(0,REVIVE_MAX-used-(R.localRevives||0)); // 출격당 합계 2회
  info.innerHTML=`<b>${L('G로 이어하기 · 남은 횟수','Continue with G · left')} ${left}/${REVIVE_MAX}</b><br>${breakdownHTML(q,L('긴급 재출격 1회','One emergency revive'))}<br><small>${L('사용하면 이 출격은 경쟁 순위·최고 기록에서 제외됩니다.','Using it excludes this flight from competitive best records.')}</small>`;
  const go=button(d,L(`${fmtG(q.price)}로 이어하기 (${left}/${REVIVE_MAX})`,`Continue for ${fmtG(q.price)} (${left}/${REVIVE_MAX})`),async()=>{if(shopBusy||tok!==revTok)return;shopBusy=true;go.disabled=endB.disabled=true;st.textContent=L('지갑 승인 대기…','Waiting for wallet approval…');
    try{await shopTx('UseRevive',[R.runId]);let u2=used;if(!await chainWait(async()=>(u2=await qeval(`RevivesUsed(${qs(acct.addr)},${qs(R.runId)})`).then(asInt))>used))throw Error('NOT_CONFIRMED');shopBusy=false;if(tok===revTok)doRevive(u2)}
    catch(e){shopBusy=false;if(tok===revTok&&mode==='revive')reviveUI(e)}},'go');
  go.disabled=left<=0||!q.ok;if(left<=0)st.textContent=L('이 출격의 재출격권을 모두 사용했습니다 (0/2).','No revives left for this flight (0/2).')}
function doRevive(used){revTok++;close();const r=R,p=r.p;r.revived=true;r.reviveCount=used;p.hp=p.max;p.inv=4;r.haz=[];r.marks=[];
  for(const e of r.foes)if(!e.b&&!e.legend&&distance(e,p)<230){const a=Math.atan2(e.y-p.y,e.x-p.x);e.x=p.x+Math.cos(a)*480;e.y=p.y+Math.sin(a)*480}
  mode='play';warn(`긴급 재출격 (${REVIVE_MAX-used}/${REVIVE_MAX} 남음)`,`Emergency revive (${REVIVE_MAX-used}/${REVIVE_MAX} left)`);stamp();ui()}
try{if(localStorage.getItem('gnome.rift.wallet')==='adena')setTimeout(async()=>{if(!window.adena)return;await walletConnect(true);if(acct.addr){await shopRefresh();if(mode==='home')home()}},300)}catch{}
/* ===== END G v2 ===== */
