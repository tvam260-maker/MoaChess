import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),headless=True,args=['--no-sandbox'])
    ctx=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    page=ctx.new_page()
    errors=[]
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda e: print('CONSOLE',e.text) if e.type=='error' else None)
    page.goto('http://127.0.0.1:8765/')
    page.wait_for_selector('.sq')
    def click(s): page.locator(f'[data-square="{s}"]').click()
    def count(n): page.wait_for_function(f"document.querySelector('#moveCount').textContent === '{n}수'",timeout=30000)
    assert page.locator('.sq').count()==64
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    click('e2');click('e4');count(2)
    print('CPU 응수 성공',page.locator('#moves').inner_text())
    page.locator('#hint').click();page.wait_for_function("document.querySelector('#analysis').textContent.startsWith('추천:')",timeout=30000)
    print('분석 성공',page.locator('#analysis').inner_text())
    ctx.grant_permissions(['clipboard-read','clipboard-write'])
    page.locator('#aiQuestion').fill('왜 이 수인가요?')
    page.locator('#aiCopy').click()
    prompt=page.locator('#aiPreview').input_value()
    assert '현재 FEN:' in prompt and '왜 이 수인가요?' in prompt and '추천:' in prompt
    assert page.evaluate('navigator.clipboard.readText()')==prompt
    page.locator('#first').click()
    page.locator('#aiCopy').click()
    assert '엔진 분석 없음' in page.locator('#aiPreview').input_value()
    print('AI 질문 복사, 사용자 질문, 이전 국면 분석 제외 성공')
    page.locator('#first').click();assert '복기' in page.locator('#status').inner_text();page.locator('#branch').click();click('d2');click('d4');assert '가상 1수' in page.locator('#moveCount').inner_text();page.locator('#branch').click();page.locator('#last').click();count(2)
    page.reload();count(2)
    page.wait_for_function("document.querySelector('#offline').textContent==='오프라인 준비 완료'",timeout=40000)
    ctx.set_offline(True);page.reload();count(2);page.locator('#hint').click();page.wait_for_function("document.querySelector('#analysis').textContent.startsWith('추천:')",timeout=30000)
    print('오프라인 엔진 성공')
    ctx.set_offline(False)
    page.on('dialog',lambda d:d.accept())
    page.locator('#mode').select_option('local');page.locator('#newGame').click();count(0);click('e2');click('e4');click('e7');click('e5');count(2);page.locator('#undo').click();count(1)
    page.locator('#file').set_input_files({'name':'mate.pgn','mimeType':'text/plain','buffer':b'1. f3 e5 2. g4 Qh4# 0-1'});count(4);assert '체크메이트' in page.locator('#status').inner_text()
    with page.expect_download() as d: page.locator('#save').click()
    assert d.value.suggested_filename.endswith('.pgn')
    page.screenshot(path='/tmp/moachess-mobile.png',full_page=True)
    assert not errors,errors
    print('모바일 크기 CPU, 추천 분석, 복기, 분기, 복원, 오프라인, 2인, 무르기, PGN 열기·저장 성공')
    b.close()
