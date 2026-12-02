from playwright.sync_api import sync_playwright
NEW='file:///home/claude/work/gnome-survival-art.html'; OLD='file:///mnt/user-data/uploads/c2191559-gnome-survival-hull.html'
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',headless=True); pg=b.new_page()
    pg.goto(OLD); pg.wait_for_timeout(300)
    raw=pg.evaluate("()=>{P.cash=777;save();return pack()}")
    print('old raw pack -> old unpack:', pg.evaluate("t=>{try{return unpack(t).cash}catch{return 'FAIL'}}",raw))
    exp=pg.evaluate("()=>{mods();return pack()}")   # exportGame()과 같은 순서 (mods() 후 pack())
    print('old export -> old unpack:', pg.evaluate("t=>{try{return unpack(t).cash}catch{return 'FAIL'}}",exp))
    open('/home/claude/work/old-export.json','w').write(exp)
    pg.goto(NEW); pg.wait_for_timeout(500)
    print('old export -> NEW unpack:', pg.evaluate("t=>{try{return unpack(t).cash}catch{return 'FAIL'}}",exp))
    # 실제 '세이브 불러오기' 버튼 + 파일 선택 흐름
    pg.evaluate("()=>{localStorage.removeItem('gnome.rift.v6');P.cash=0;save();home()}")
    pg.on('dialog', lambda d: d.accept())
    with pg.expect_file_chooser() as fc: pg.get_by_text('세이브 불러오기').click()
    fc.value.set_files('/home/claude/work/old-export.json'); pg.wait_for_timeout(500)
    print('import button flow cash:', pg.evaluate("()=>[P.cash,JSON.parse(localStorage.getItem('gnome.rift.v6')).cash]"))
    with pg.expect_download() as dl: pg.get_by_text('세이브 내보내기').first.click()
    dl.value.save_as('/home/claude/work/new-export.json')
    pg.goto(OLD); pg.wait_for_timeout(300)
    print('NEW export -> old unpack:', pg.evaluate("t=>{try{return unpack(t).cash}catch{return 'FAIL'}}",open('/home/claude/work/new-export.json').read()))
    b.close()
