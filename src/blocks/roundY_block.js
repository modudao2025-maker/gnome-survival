
/* ===== ROUND Y : 플레이 보상 (riftreward realm) — 주간 할당 안에서 테스트 GNOT 보상 · 1 G 이상 출금 =====
   · 출격할 때: 랭킹 StartRun + 보상 StartRun 을 한 번의 지갑 승인으로 묶음
   · 결과창: [G 보상 받기] → 체인이 시간·한도를 확인해 배정
   · G 상점: 모은 보상 · 내 주간 한도 · 이번 주 남은 전체 할당 · [출금]
   체인에서 확인된 값만 보여줌. 조회 실패·미배포면 기능을 숨김 */
const RW_REALM='gno.land/r/g1xdgaqylxtq8jzjc2dfr5vfttcyg53np6tmjxx4/riftreward',RW_G=1e6,RW_MIN=1e6,RW_RUNCAP=1e5;
let rwOK=null,rwInfo=null,rwMsg='',rwAt=0;
const rwFmt=u=>(u/RW_G).toFixed(3).replace(/0+$/,'').replace(/\.$/,'')+' G';
async function rwQ(expr){return await chainQ('vm/qeval',RW_REALM+'.'+expr)}
async function rwCheck(){try{await rwQ('Pool()');rwOK=true}catch{rwOK=false}return rwOK}
async function rwLoad(){if(!acct.addr)return null;const s=lbStr((await rwQ(`Info(${JSON.stringify(acct.addr)})`)).trim()),f=s.split('|').map(Number);if(f.length<5||f.some(n=>!Number.isFinite(n)))throw Error('BAD_RESPONSE');rwInfo={earned:f[0],wallet:f[1],week:f[2],pool:f[3],run:f[4]};rwAt=Date.now();return rwInfo}
setTimeout(()=>{rwCheck()},2500);
function chainGuard(){if(!window.adena||!acct.addr)throw Error('NO_WALLET');if(acct.chain==='gnoland-1')throw Error('MAINNET');if(acct.chain&&acct.chain!=='onyx-1')throw Error(L('Adena 네트워크를 Onyx(onyx-1)로 바꿔주세요','Switch Adena to Onyx (onyx-1)'))}
async function chainTxN(msgs){chainGuard();const r=await adena.DoContract({messages:msgs.map(([pkg,func,args])=>({type:'/vm.m_call',value:{caller:acct.addr,send:'',pkg_path:pkg,func,args}})),gasFee:1000000,gasWanted:20000000*Math.max(1,msgs.length)});
  if(!r||r.status!=='success')throw Error(r&&/REJECT/i.test((r.type||'')+(r.message||''))?'REJECTED':(r&&(r.message||r.type))||'TX_FAILED');return r}
/* 출격 기록: 랭킹 v2 + 보상을 한 번에 */
{const base=lbStartRun;lbStartRun=async function(){if(!rwOK)await rwCheck();if(!rwOK)return base();
  await lbQ('Count()');const msgs=[];if(lbV2())msgs.push([LB_REALM,'StartRun',[]]);msgs.push([RW_REALM,'StartRun',[]]);
  const runOf=async()=>{const m=/^\((-?\d+)/.exec((await rwQ(`RunOf(${JSON.stringify(acct.addr)})`)).trim());return m?+m[1]:0};const before=await runOf().catch(()=>0);
  await chainTxN(msgs);let now=0;if(!await chainWait(async()=>(now=await runOf())>0&&now!==before))throw Error('NOT_CONFIRMED');setTimeout(()=>{if(R&&R.t<3)R.rwRun=true},60);return lbV2()?now:'v1'}}
async function rwClaim(r){const sec=Math.floor(r.t),before=(await rwLoad()).earned;await chainTxN([[RW_REALM,'Claim',[String(sec),String(RW_RUNCAP)]]]);
  let info=null;if(!await chainWait(async()=>{info=await rwLoad();return info.run===0}))throw Error('NOT_CONFIRMED');return {got:info.earned-before,info}}
async function rwWithdraw(){const before=(await rwLoad()).earned;if(before<RW_MIN)throw Error(L('1 G 이상 모여야 출금할 수 있어요','You need at least 1 G to withdraw'));await chainTxN([[RW_REALM,'Withdraw',[]]]);let info=null;if(!await chainWait(async()=>{info=await rwLoad();return info.earned===0}))throw Error('NOT_CONFIRMED');return before}
const rwWhy=e=>{const s=String(e&&e.message||e);if(/no open run/i.test(s))return L('체인에 출격 기록이 없어요','No on-chain run');if(/claimed time/i.test(s))return L('체인 시간보다 긴 기록이라 거절됐어요','Rejected: longer than the real run');if(/below the withdraw/i.test(s))return L('1 G 이상 모여야 출금할 수 있어요','Need at least 1 G');return lbWhy(e)};
/* 결과창: G 보상 받기 */
{const base=finish;finish=function(...a){const res=base(...a);try{const r=R;if(r&&r.ended&&r.rwRun&&rwOK&&!r.rwShown&&window.adena&&!COARSE&&!r.revived){r.rwShown=true;const d=$('pop');if(d&&$('dlg').open){const w=document.createElement('div');w.className='rk-end rw-end';
    const est=Math.min(RW_RUNCAP,Math.floor(r.t)*10000/60);w.innerHTML=`💰 ${L('플레이 보상','Play reward')} <small>${L(`생존 1분당 0.01 G · 한 판 최대 0.1 G · 예상 ${rwFmt(Math.floor(est))} (주간 할당이 남아 있을 때)`,`0.01 G per minute · max 0.1 G per run · est. ${rwFmt(Math.floor(est))} (while the weekly pool lasts)`)}</small><span class="rk-m"></span>`;d.append(w);const m=w.querySelector('.rk-m');
    button(w,L('💰 G 보상 받기','💰 Claim G reward'),async ev=>{const bt=ev&&ev.target;if(bt)bt.disabled=true;try{m.textContent=' · '+L('지갑 승인 대기…','Waiting for wallet…');const {got,info}=await rwClaim(r);m.textContent=' · ✅ '+(got>0?L(`+${rwFmt(got)} 배정 · 모은 보상 ${rwFmt(info.earned)}`,`+${rwFmt(got)} granted · total ${rwFmt(info.earned)}`):L('이번 주 할당이 모두 소진됐어요 (0 G)','This week\'s allocation is used up (0 G)'))+L(` · 이번 주 남은 전체 할당 ${rwFmt(info.week)}`,` · pool left this week ${rwFmt(info.week)}`)}catch(err){m.textContent=' · ⚠ '+rwWhy(err);if(bt)bt.disabled=false}})}}}catch(err){console.error(err)}return res}}
/* G 상점: 보상 현황 + 출금 */
function rwPanel(){const s=$('gpanel');if(!s||!rwOK)return;let box=s.querySelector('#rwbox');if(!box){box=document.createElement('div');box.id='rwbox';const g=s.querySelector('#gbtns');(g?g.parentNode:s).insertBefore(box,g?g.nextSibling:null)}
  const i=rwInfo,con=!!acct.addr;box.innerHTML=`<b>💰 ${L('플레이 보상 (테스트 GNOT)','Play rewards (test GNOT)')}</b> <a class="onc" href="${CHAIN_WEB+RW_REALM.replace(/^gno\.land/,'')}" target="_blank" rel="noopener">⛓ ${L('온체인','on-chain')}</a>
   <small>${L('⛓ 온체인 랭킹 도전을 켜고 출격 → 결과창에서 [G 보상 받기]. 생존 1분당 0.01 G · 한 판 0.1 G · 지갑당 주 0.5 G · 전체 주 20 G 한도. 1 G 이상 모이면 출금. 테스트넷 데모 · 현금 가치 없음.','Turn on the on-chain run → claim on the results screen. 0.01 G per minute · 0.1 G per run · 0.5 G per wallet per week · 20 G per week in total. Withdraw from 1 G. Testnet demo · no cash value.')}</small>
   ${con&&i?`<div class="rw-row"><span>${L('모은 보상','Earned')} <b>${rwFmt(i.earned)}</b></span><span>${L('내 주간 한도 남음','My week left')} <b>${rwFmt(i.wallet)}</b></span><span>${L('이번 주 남은 전체 할당','Pool left this week')} <b>${rwFmt(i.week)}</b></span></div>`:`<div class="rw-row"><span>${con?L('⏳ 체인에서 읽는 중…','⏳ Reading chain…'):L('지갑을 연결하면 내 보상이 보여요','Connect a wallet to see your rewards')}</span></div>`}<span class="rw-m">${rwMsg}</span>`;
  if(con&&i){const b=button(box,L(`출금 (1 G 이상) · ${rwFmt(i.earned)}`,`Withdraw (min 1 G) · ${rwFmt(i.earned)}`),async()=>{b.disabled=true;try{rwMsg=L('지갑 승인 대기…','Waiting for wallet…');rwPanel();const v=await rwWithdraw();rwMsg='✅ '+L(`${rwFmt(v)} 출금 확인됨 (지갑으로 전송)`,`${rwFmt(v)} withdrawn to your wallet`)}catch(err){rwMsg='⚠ '+rwWhy(err)}rwPanel()});b.disabled=i.earned<RW_MIN}
  if(con&&(!i||Date.now()-rwAt>20000)&&!rwPanel.busy){rwPanel.busy=true;rwLoad().then(()=>{rwPanel.busy=false;rwPanel()}).catch(()=>{rwPanel.busy=false})}}
{const base=gRender;gRender=function(...a){const res=base(...a);try{rwPanel()}catch(err){console.error(err)}return res}}
try{CHAIN_PKGS.push(['rw','💰',()=>RW_REALM,L('플레이 보상','Play rewards'),L('주간 할당 안에서 테스트 GNOT 보상 · 체인 시간으로 검증 · 1 G 이상 출금','Test-GNOT rewards within a weekly allocation · checked against chain time · withdraw from 1 G'),'WeekLeft()'])}catch{}
{const base=chainBox;chainBox=function(box,force){const res=base(box,force);try{const st=chainSt.rw;if(st&&st.ok&&typeof st.v==='string'&&/^\d+$/.test(st.v)){st.v=L(`이번 주 남은 할당 ${rwFmt(+st.v)}`,`left this week ${rwFmt(+st.v)}`);base(box)}}catch{}return res}}
{const st=document.createElement('style');st.textContent=`#rwbox{margin:10px 0;padding:9px 11px;border-radius:12px;border:1px solid #6a5a2f;background:linear-gradient(135deg,#2a210d,#0b1630)}#rwbox>b{color:#ffe7a0}#rwbox small{display:block;color:#b9c6dd;margin:3px 0 6px;line-height:1.4}
.rw-row{display:flex;flex-wrap:wrap;gap:6px 16px;color:#e8f1ff;font-size:14px;margin-bottom:6px}.rw-row b{color:#ffd24a}.rw-m{display:block;color:#bfe9ff;font-size:13px;margin:2px 0}.rw-end small{color:#c9b98a}`;document.head.append(st)}
/* ===== END ROUND Y BLOCK ===== */
