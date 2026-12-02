
/* ===== GNO MODE : 보물상자의 '펄서 창 + 프리즘 렌즈' 진화 가능 여부를 실제 Gno realm의 CanEvolve()로 판정 =====
   - 읽기 전용 질의(abci_query vm/qeval). 지갑·서명·송금 없음. 다른 진화 규칙은 그대로.
   - 응답이 없거나 실패하면 '조회 실패'로 따로 처리(진화 불가로 취급하지 않음). */
const GNO_SRC={
  onyx:{rpc:'https://rpc.onyx.testnets.gno.land',realm:'gno.land/r/g18c4h2v6pa78pqk2kyvcrm633lty2fxddem4mz6/evolution',ko:'Onyx 테스트넷 (onyx-1)',en:'Onyx testnet (onyx-1)'},
  node:{rpc:'http://127.0.0.1:26657',realm:'gno.land/r/demo/evolution',ko:'내 PC의 Gno 노드',en:'Gno node on my PC'}};
const PAGE_LOCAL=location.protocol==='file:'||['localhost','127.0.0.1','[::1]'].includes(location.hostname);
let gnoMode='off';try{gnoMode=localStorage.getItem('gnome.rift.gnomode')||'off';const u=localStorage.getItem('gnome.rift.gnonode');if(u&&/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(u))GNO_SRC.node.rpc=u}catch{}
if(!['off','onyx','node'].includes(gnoMode)||(gnoMode==='node'&&!PAGE_LOCAL))gnoMode='off';
let chestSeq=1,gq={chest:0,state:'idle'},gnoPanelMsg='';
const hexOf=s=>[...new TextEncoder().encode(s)].map(b=>b.toString(16).padStart(2,'0')).join('');
function gnoExpr(src,wl,al){return `${GNO_SRC[src].realm}.CanEvolve("pulsar_lance",${wl|0},"prism_lens",${al|0})`}
async function gnoQuery(src,wl,al,signal){const g=GNO_SRC[src];
  const r=await fetch(`${g.rpc}/abci_query?path=%22vm%2Fqeval%22&data=0x${hexOf(gnoExpr(src,wl,al))}`,{signal,cache:'no-store'});
  if(!r.ok)throw Error('HTTP '+r.status);const j=await r.json();if(j.error)throw Error('RPC '+(j.error.message||'')+' '+String(j.error.data||'').slice(0,100));
  const res=j.result&&j.result.response,rb=res&&res.ResponseBase;if(!rb)throw Error('BAD_RESPONSE');
  if(rb.Error){const t=JSON.stringify(rb.Error)+' '+(rb.Log||'');throw Error(/InvalidPackage|not available|invalid package/i.test(t)?'REALM_UNAVAILABLE':'VM_ERROR '+((rb.Error['@type']||'')+' '+String(rb.Log||'').split('\n')[0]).slice(0,140))}
  let txt='';try{txt=atob(rb.Data||'').trim()}catch{}const m=/^\((true|false) bool\)$/.exec(txt);if(!m)throw Error('UNEXPECTED '+txt.slice(0,80));
  return {value:m[1]==='true',raw:txt,height:res.Height}}
function gnoWhy(e){return e==='TIMEOUT'?L('응답 시간 초과(7초)','Timed out (7 s)'):e==='REALM_UNAVAILABLE'?L('realm을 찾을 수 없음 · 아직 미승인(Not Yet Enabled)이거나 경로가 다름','Realm unavailable · not yet enabled or wrong path'):/Failed to fetch|NetworkError|Load failed|TypeError/i.test(e)?L('네트워크 오류 또는 브라우저 차단(CORS·노드 꺼짐)','Network error or blocked by browser (CORS / node offline)'):e}
const pulsarRow=f=>f[0]===0&&f[1]===3&&f[2]===6;
function gnoApplies(){return gnoMode!=='off'&&!!R&&!!R.gnoDemo&&R.lv[0]>0&&!R.lv[6]} // 일반 플레이는 항상 로컬 규칙(무료·오프라인)
function chestEligible(){const base=eligible();if(gnoMode==='off'||!gnoApplies())return base;if(gq.chest===chestSeq&&gq.state==='fallback')return base;
  const rest=base.filter(f=>!pulsarRow(f));if(gq.chest===chestSeq&&gq.state==='done'&&gq.value)rest.unshift([0,3,6]);return rest}
function chestNeedsMenu(){return true}
function gnoStart(){const seq=chestSeq,src=gnoMode,wl=R.lv[0],al=R.lv[3],ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),7000);
  gq={chest:seq,state:'loading',src,wl,al,abort:()=>ctl.abort()};
  gnoQuery(src,wl,al,ctl.signal).then(res=>{if(gq.chest===seq&&chestSeq===seq)Object.assign(gq,{state:'done',value:res.value,raw:res.raw,height:res.height,at:new Date().toLocaleTimeString()})},
    err=>{if(gq.chest===seq&&chestSeq===seq)Object.assign(gq,{state:'error',err:err&&err.name==='AbortError'?'TIMEOUT':String(err&&err.message||err)})})
   .finally(()=>{clearTimeout(tm);if(gq.chest===seq&&chestSeq===seq&&R&&R.chest&&mode==='chest')chestMenu()})}
function gnoChestUI(d){if(!gnoApplies())return;const src=GNO_SRC[gq.src||gnoMode],box=document.createElement('div');box.className='gnobox';
  const need=8/* 배포된 realm 규칙(Lv10+Lv8) 기준 */,lens=gq.al??R.lv[3];let line='';
  if(gq.state==='loading')line=`<p class="gq-wait">${L('진화 조건 확인 중…','Checking evolution…')}</p>`;
  else if(gq.state==='done'&&!gq.value)line=`<p class="gq-info">${L(`프리즘 렌즈가 Lv${need}이 되면 퀘이사 삼지창으로 진화할 수 있어요 (지금 Lv${lens}).`,`Quasar trident unlocks when Prism lens reaches Lv${need} (now Lv${lens}).`)}</p>`;
  else if(gq.state==='error')line=`<p class="gq-err">${L('온라인 판정에 연결하지 못했습니다. 조건 미충족이 아니라 연결 문제입니다.','Could not reach the online check. This is a connection problem, not a failed condition.')}</p>`;
  else if(gq.state==='fallback')line=`<p class="gq-wait">${L('이번 상자는 기본 규칙으로 판정했습니다.','This vault used the built-in rule.')}</p>`;
  box.innerHTML=line;
  if(gq.state==='error'){const row=document.createElement('div');box.append(row);button(row,L('다시 시도','Retry'),()=>{if(R&&R.chest){gnoStart();chestMenu()}});button(row,L('기본 규칙으로 진행','Use built-in rule'),()=>{if(R&&R.chest&&gq.chest===chestSeq){gq.state='fallback';chestMenu()}})}
  const det=document.createElement('details');det.className='gdetail';
  const ans=gq.state==='done'?`<code>${gq.raw}</code> · ${L('블록 높이','height')} ${gq.height} · ${gq.at}`:gq.state==='error'?gnoWhy(gq.err):gq.state==='fallback'?L('Gno 응답 아님 (로컬 규칙)','not a Gno answer (local rule)'):L('대기 중','pending');
  det.innerHTML=`<summary>${L('판정 상세','Check details')}</summary><small>${L('출처','Source')}: ${L(src.ko,src.en)}<br><code>${src.realm}</code><br><code>CanEvolve("pulsar_lance", ${gq.wl}, "prism_lens", ${gq.al})</code><br>${L('응답','Answer')}: ${ans}<br>${L('읽기 전용 조회 · 지갑·서명·결제 없음','Read-only query · no wallet, signature or payment')}</small>`;
  box.append(det);d.append(box)}
/* 격납고 패널: 모드 선택 · 연결 확인 · 심사용 데모(세이브에 기록 안 함) */
function gnoPanel(h){if(!h)return;let s=document.createElement('section');s.id='gnopanel';h.append(s);
  const opt=(v,ko,en,dis)=>`<label style="margin-right:12px${dis?';opacity:.5':''}"><input type="radio" name="gnomode" value="${v}" ${gnoMode===v?'checked':''} ${dis?'disabled':''}> ${L(ko,en)}</label>`;
  s.innerHTML=`<b>${L('Gno 판정 모드 (선택)','Gno check mode (optional)')}</b> <small>${L('— 펄서 창 + 프리즘 렌즈 → 퀘이사 삼지창 조합 하나에만 적용. 지갑·결제 없음, 읽기 전용 조회.','— applies only to Pulsar lance + Prism lens → Quasar trident. No wallet or payment; read-only query.')}</small><br>`+
   opt('off','끄기 · 브라우저 로컬 판정','Off · local browser rule')+opt('onyx','Onyx 테스트넷','Onyx testnet')+opt('node','내 PC Gno 노드','Gno node on my PC',!PAGE_LOCAL)+
   (PAGE_LOCAL?`<label>RPC <input id="gnonode" value="${GNO_SRC.node.rpc}" size="22"></label>`:`<br><small>${L('공개 웹판에서는 내 PC 노드를 쓸 수 없습니다 (내려받은 HTML을 PC에서 열 때만).','The PC node option is disabled on the public web build (only when opened from a file on your PC).')}</small>`)+
   `<div id="gnobtns"></div><small id="gnomsg">${gnoPanelMsg}</small>`;
  s.querySelectorAll('input[name=gnomode]').forEach(i=>i.onchange=()=>{gnoMode=i.value;try{localStorage.setItem('gnome.rift.gnomode',gnoMode)}catch{}gnoPanelMsg='';gnoDemoMenu()});
  const ni=$('gnonode');if(ni)ni.onchange=()=>{const v=ni.value.trim();if(/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(v)){GNO_SRC.node.rpc=v;try{localStorage.setItem('gnome.rift.gnonode',v)}catch{}}else ni.value=GNO_SRC.node.rpc};
  const b=$('gnobtns');
  if(gnoMode!=='off')button(b,L('연결 확인 (Lv10 + Lv8 질의)','Test connection (Lv10 + Lv8)'),async()=>{const m=$('gnomsg');m.textContent=L('조회 중…','Querying…');const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),7000);
    try{const r=await gnoQuery(gnoMode,10,8,ctl.signal);gnoPanelMsg=`${L('연결됨','Connected')} · ${L(GNO_SRC[gnoMode].ko,GNO_SRC[gnoMode].en)} · ${r.raw} · ${L('블록 높이','height')} ${r.height} · ${L('연결 확인용 질의이며 게임 판정과 무관','connection test only')}`}
    catch(e){gnoPanelMsg='⚠ '+L('연결 실패','Failed')+' — '+gnoWhy(e&&e.name==='AbortError'?'TIMEOUT':String(e&&e.message||e))}finally{clearTimeout(tm);if($('gnomsg'))$('gnomsg').textContent=gnoPanelMsg}});
  button(b,L('데모 · 펄서 Lv10 + 렌즈 Lv7','Demo · Pulsar Lv10 + Lens Lv7'),()=>{close();gnoDemo(7)});
  button(b,L('데모 · 펄서 Lv10 + 렌즈 Lv8','Demo · Pulsar Lv10 + Lens Lv8'),()=>{close();gnoDemo(8)})}
function gnoDemo(lens){launch(true);R.gnoDemo=true;R.foes=[];R.lv.fill(0);R.lv[0]=10;R.lv[3]=lens;R.xp=0;R.xpReady=R.t+40;R.nextMini=1e9;
  R.sites.push({id:-1,x:R.p.x,y:R.p.y-90,used:false});R.angle=-Math.PI/2;
  warn(`데모(기록 안 함): 위쪽 상자로 이동 · 렌즈 Lv${lens}`,`Demo (not saved): fly to the vault above · Lens Lv${lens}`);R.until=R.t+8;ui()}
/* 설정 → 해커톤 데모 → Gno로 무기 진화 확인 (기본: 지갑 없는 일반 플레이) */
function settingsMenu(){if(!['home','settings'].includes(mode))return;mode='settings';const d=modal(L('설정','Settings'),'');
  viewSizeUI(d,()=>settingsMenu());
  const det=document.createElement('details');det.className='gdetail';det.innerHTML=`<summary>${L('해커톤 데모','Hackathon demo')}</summary>`;d.append(det);
  const p=document.createElement('p');p.style.fontSize='13px';p.textContent=L('심사·시연용 기능입니다. 일반 플레이의 무기 진화는 항상 무료이고 지갑·인터넷 없이 동작합니다.','For judging and demos. Weapon evolution in normal play is always free and works without a wallet or internet.');det.append(p);
  button(det,L('Gno로 무기 진화 확인','Check weapon evolution with Gno'),gnoDemoMenu);button(d,L('닫기','Close'),()=>{close();home()},'go')}
function gnoDemoMenu(){mode='settings';const d=modal(L('Gno로 무기 진화 확인','Check weapon evolution with Gno'),L('해커톤 데모 기능입니다. 아래 데모 출격의 보물상자에서 펄서 창 + 프리즘 렌즈 → 퀘이사 삼지창 진화 가능 여부를 실제 Gno realm에 물어봅니다. 이 조합 하나에만 적용되며, 일반 출격과 다른 진화는 브라우저 규칙 그대로입니다. 조회 실패는 성공으로 표시하지 않습니다.','Hackathon demo. Asks a real Gno realm whether Pulsar lance + Prism lens → Quasar trident can evolve when a vault opens. Applies to this one combination in the demo flight only; normal flights and other evolutions use the local rule. Failures are never shown as success.'));
  gnoPanel(d);button(d,L('뒤로','Back'),settingsMenu);button(d,L('닫기','Close'),()=>{close();home()})}
function blueprintNote(d){const p=document.createElement('p');p.style.cssText='color:#9fffd8;font-weight:bold';p.textContent=L('예: 펄서 창 Lv8 + 프리즘 렌즈 Lv5 → 보물상자에서 퀘이사 삼지창으로 진화 · 진화 무기는 Lv5까지','e.g. Pulsar lance Lv8 + Prism lens Lv5 → evolves into Quasar trident from a vault · evolved weapons cap at Lv5');d.append(p)}
(()=>{const b=document.createElement('button');b.id='settings';b.textContent='⚙';b.title='Settings';b.onclick=settingsMenu;$('lang').after(b)})();
/* 보물상자: 지금 고를 수 있는 것만. 진화는 무료(무기 최대 Lv + 액세서리 최대 Lv). */
function chestMenu(){if(R&&R.chestOffers&&R.chestOffers.length){chestEquip();return}if(R&&!gnoApplies()&&!chestEligible().length){R.chestOffers=null;chestEquip();return}mode='chest';R.chest=true;if(gnoApplies()&&gq.chest!==chestSeq)gnoStart();
  const evo=chestEligible(),d=modal(L('보물상자','Treasure vault'),evo.length?L('무료 진화를 고르거나 다른 선택지를 보세요.','Pick a free evolution or see the other choices.'):'');
  if(!evo.length)d.querySelector('p').remove();chestPic(d,evo.length>0);
  for(let [w,a,e] of evo)card(d,e,L('진화 · ','Evolve · ')+nm(names[e]),(a<0?nm(names[w])+' Lv'+maxLv(w):nm(names[w])+' Lv'+(gnoApplies()&&w===0?10:maxLv(w))+' + '+nm(names[a])+' Lv'+(gnoApplies()&&a===3?8:maxLv(a)))+' → '+nm(names[e])+L(' · 무료',' · free'),()=>{if(!R.chest||!chestEligible().some(f=>f[0]===w&&f[1]===a))return;R.lv[w]=0;R.lv[e]=1;evoSfx(w,e)||sfx('evolution');endChest(nm(names[e]))});
  button(d,L('장비·보급 선택지 보기','See gear & supply choices'),()=>{if(!R.chest)return;R.chestOffers=null;chestEquip()},evo.length?'':'go');gnoChestUI(d);stamp()}
/* ===== END GNO MODE ===== */
