import json,sys
from playwright.sync_api import sync_playwright
U='file:///home/claude/web/gnome-survival-web/index.html'
BOT="""(n)=>{const out=[];let stuck=0;
for(let i=0;i<n;i++){const r=R;if(!r||r.ended)return{done:true,out};
 if(mode==='play'){stuck=0;const p=r.p;let ax=0,ay=0;for(const e of r.foes){const dx=p.x-e.x,dy=p.y-e.y,d2=dx*dx+dy*dy+1;if(d2<260*260){const w=(e.b||e.m?4:1)/d2;ax+=dx*w;ay+=dy*w}}
   // 약하게 원 그리며 이동 + 회피
   const t=r.t;ax+=Math.cos(t*.25)*2e-5;ay+=Math.sin(t*.25)*2e-5;keys.clear();if(Math.abs(ax)>1e-6)keys.add(ax>0?'KeyD':'KeyA');if(Math.abs(ay)>1e-6)keys.add(ay>0?'KeyS':'KeyW');
   step(.05);if(Math.floor(r.t/30)!==Math.floor((r.t-.05)/30))out.push({t:Math.round(r.t),hp:Math.round(p.hp),mx:Math.round(p.max||0),lv:r.lvl||r.level||0,k:r.kills,foes:r.foes.length,w:(r.inv||[]).length});}
 else{stuck++;const d=$('dlg');const bs=d&&d.open?[...document.querySelectorAll('#pop button')].filter(b=>!b.disabled):[];
   const pick=bs.find(b=>/게임 종료|받기|계속|닫기|확인|선택/.test(b.textContent))||bs[0];if(pick&&stuck%3===1)pick.click();
   if(stuck>60){try{close()}catch{}mode='play';try{resumePlay()}catch{}stuck=0}}
}return{done:false,out}}"""
res=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True)
    for run in range(int(sys.argv[1]) if len(sys.argv)>1 else 2):
        pg=b.new_page(viewport={'width':1280,'height':800});pg.on('dialog',lambda d:d.accept())
        pg.goto(U);pg.wait_for_timeout(1200);pg.evaluate("()=>{launch(false)}");pg.wait_for_timeout(300)
        rows=[]
        for chunk in range(80):
            r=pg.evaluate(BOT,500);rows+=r['out']
            if r['done']:break
        print('DEATH',pg.evaluate("()=>{const r=R,p=r.p;const near=r.foes.map(e=>({d:Math.hypot(e.x-p.x,e.y-p.y),k:Object.keys(e).filter(k=>['b','m','cmd','elite','frt','carrier','escort','legend','portalLord','ringA','chg','psn'].includes(k)&&e[k]).join('+')||'-',hp:Math.round(e.hp),sz:e.r||e.sz})).sort((a,b)=>a.d-b.d).slice(0,8);return JSON.stringify({near,blt:(r.ebul||r.eb||r.shots||[]).length,keys:Object.keys(r).filter(k=>r[k]&&typeof r[k]==='object'&&!Array.isArray(r[k])).slice(0,30)})}"))
        end=pg.evaluate("()=>({t:R?Math.round(R.t):null,k:R&&R.kills,ended:R&&R.ended,hp:R&&Math.round(R.p.hp),stage:R&&R.stage,win:R&&R.win})")
        print('RUN',run,json.dumps(end));print(' '.join(f"{x['t']}s:hp{x['hp']}/{x['mx']} k{x['k']} f{x['foes']}" for x in rows));sys.stdout.flush()
        pg.close()
