import json,sys
from playwright.sync_api import sync_playwright
U=sys.argv[1] if len(sys.argv)>1 else 'file:///home/claude/web/gnome-survival-web/index.html'
SETUP="""(kind)=>{P.ship=0;close();launch(false);close();mode='play';const r=R;r.xpReady=1e9;r.nextMini=1e9;r.spawn=1e9;r.foes=[];r.sites=[];r.loot=[];r.p.inv=0;r.p.max=r.p.hp=1e6;
 window.__cx=r.p.x;window.__cy=r.p.y;window.__ang=0;window.__path=0;window.__dmg={};
 const ph=pHit;pHit=function(n,src,...a){const h=R.p.hp;const ok=ph(n,src,...a);if(ok)__dmg[src]=(__dmg[src]||0)+(h-R.p.hp);return ok};window.__kind=kind;return true}"""
# 정박 지점 주변 반지름 120 원을 기체 속도(약 210/s)로 계속 선회 — 누적 이동거리는 계속 늘어남
CIRCLE="""(secs)=>{const r=R,p=r.p;let n=Math.round(secs*60);for(let i=0;i<n&&mode==='play';i++){r.spawn=1e9;r.foes=r.foes.filter(e=>e.role==='warden');
  if(r.zone&&!r.zone.forced){r.zone.kind=__kind;r.zone.forced=1}
  const ox=p.x,oy=p.y;__ang+=210/120/60;const tx=__cx+Math.cos(__ang)*120,ty=__cy+Math.sin(__ang)*120;p.x=tx;p.y=ty;__path+=Math.hypot(tx-ox,ty-oy);step(1/60)}
 const z=r.zone;return {t:+r.t.toFixed(1),idle:+(r.idle||0).toFixed(1),path:Math.round(__path),fromAnchor:Math.round(Math.hypot(p.x-r.anchor.x,p.y-r.anchor.y)),anchor:[Math.round(r.anchor.x-__cx),Math.round(r.anchor.y-__cy)],warned:!!(z&&z.warned),kind:z&&z.kind,hazR:z?Math.round(z.rad):0,warden:r.foes.some(e=>e.role==='warden'),notice:r.notice,dmg:{...__dmg}}}"""
LEAVE="""(secs)=>{const r=R,p=r.p,a=r.anchor;const out=[];const ang=Math.atan2(p.y-a.y,p.x-a.x);let n=Math.round(secs*60);for(let i=0;i<n;i++){r.spawn=1e9;r.foes=[];
  keys.clear();const dx=Math.cos(ang),dy=Math.sin(ang);if(dx>.38)keys.add('ArrowRight');if(dx<-.38)keys.add('ArrowLeft');if(dy>.38)keys.add('ArrowDown');if(dy<-.38)keys.add('ArrowUp');
  const d0=__dmg[L('구역 불길','Zone fire')]||0,d1=__dmg[L('중력 균열','Gravity rift')]||0;step(1/60);
  if(i%15===0)out.push({d:Math.round(Math.hypot(p.x-__cx,p.y-__cy)),zone:!!r.zone,idle:+(r.idle||0).toFixed(1),hazDmg:(__dmg['구역 불길']||0)+(__dmg['중력 균열']||0)})}
 keys.clear();return out}"""
res={}
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True)
    for kind in ['fire','rift']:
        pg=b.new_page(viewport={'width':1100,'height':800});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.goto(U);pg.wait_for_timeout(900);pg.evaluate(SETUP,kind)
        R={}
        R['t60']=pg.evaluate(CIRCLE,60)
        R['t96_warn']=pg.evaluate(CIRCLE,36);pg.wait_for_timeout(200);pg.screenshot(path=f'/tmp/zone_{kind}_warn.png')
        # 일시정지 중 시간 정지
        i0=pg.evaluate("()=>{pause();return R.idle}");pg.wait_for_timeout(1500);R['pause_idle_same']=pg.evaluate("i0=>({mode,same:R.idle===i0})",i0);pg.evaluate("()=>{close();mode='play'}")
        R['t125_hazard']=pg.evaluate(CIRCLE,29)
        # 비교용 회수 블랙홀 아이템을 기체 근처에 놓고 화면 기록
        pg.evaluate("()=>{R.loot.push({x:R.p.x+60,y:R.p.y-40,k:10})}");pg.wait_for_timeout(250);pg.screenshot(path=f'/tmp/zone_{kind}_haz.png')
        R['t140_still_circling']=pg.evaluate(CIRCLE,15)
        pre=pg.evaluate("()=>(__dmg['구역 불길']||0)+(__dmg['중력 균열']||0)")
        R['leave_trace']=pg.evaluate(LEAVE,3)
        R['after_leave']=pg.evaluate("()=>{const p=R.p;return {zone:R.zone,idle:R.idle,anchorAtExit:Math.round(Math.hypot(R.anchor.x-__cx,R.anchor.y-__cy)),distNow:Math.round(Math.hypot(p.x-__cx,p.y-__cy)),notice:R.notice}}")
        post0=pg.evaluate("()=>(__dmg['구역 불길']||0)+(__dmg['중력 균열']||0)")
        pg.evaluate("()=>{for(let i=0;i<120;i++){R.spawn=1e9;step(1/60)}}")
        R['no_dmg_after_leave']=pg.evaluate("p=>((__dmg['구역 불길']||0)+(__dmg['중력 균열']||0))===p",post0)
        pg.wait_for_timeout(200);pg.screenshot(path=f'/tmp/zone_{kind}_left.png')
        R['errors']=errs;res[kind]=R;pg.close()
    b.close()
print(json.dumps(res,ensure_ascii=False,indent=1))
