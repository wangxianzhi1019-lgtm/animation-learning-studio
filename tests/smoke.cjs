// Run with Node.js and an installed Playwright. No services or AI calls.
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');
const entry= process.argv[2] || pathToFileURL(path.resolve(__dirname,'../index.html')).href;

async function run() {
  const browser = await chromium.launch({headless:true,channel:process.env.BROWSER_CHANNEL || undefined});
  try {
    const page=await browser.newPage();
    const errors=[];
    page.setDefaultTimeout(3100);
    page.on('pageerror',err=>errors.push(err.message));
    page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())});
    page.on('requestfailed',r=>errors.push(r.url()));
    page.on('request',r=>{if(new URL(r.url()).origin!==new URL(entry).origin)errors.push('External request '+r.url())});
    await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.copied=text}}));
    await page.goto(entry);
    await page.waitForSelector('.cover');
    assert.equal(await page.locator('.cover').count(),3);
    await page.click('.hero a');
    await page.getByRole('heading',{name:'你为什么喜欢这个视频？',exact:true}).waitFor();
    await page.click('a.next[href="#course/0"]');
    await page.fill('#idea','我想在第二镜才看见人。<b>测试</b>');
    await page.click('[value=ask]');
    await page.click('#send');
    assert.match(await page.evaluate(()=>window.copied),/只问我一个具体问题/);
    assert.match(await page.evaluate(()=>window.copied),/<b>测试<\/b>/);
    assert.equal(await page.locator('#task b').count(),0);
    await page.click('[value=write]');
    await page.click('#send');
    assert.match(await page.evaluate(()=>window.copied),/分镜草稿/);
    await page.click('#revise');
    assert.match(await page.evaluate(()=>window.copied),/第二镜才看见人/);
    await page.click('#star');
    await page.reload();
    assert.equal(await page.inputValue('#idea'),'');
    await page.click('nav a[href="#saved"]');
    await page.getByRole('heading',{name:'我的收藏',exact:true}).waitFor();
    await page.click('.docs a');
    await page.waitForSelector('#idea');
    assert.equal(await page.getAttribute('#star','aria-pressed'),'true');
    await page.click('#star');
    await page.click('nav a[href="#all"]');
    await page.fill('input[type=search]','50 种运镜');
    await page.click('.docs a');
    assert.match(await page.innerText('article'),/运镜/);
    await page.click('#star');
    await page.click('nav a[href="#saved"]');
    await page.getByRole('heading',{name:'我的收藏',exact:true}).waitFor();
    assert.equal(await page.locator('.docs a').count(),1);
    await page.click('.docs a');
    await page.waitForSelector('article');
    await page.click('#star');
    await page.click('nav a[href="#all"]');
    await page.fill('input[type=search]','');
    await page.selectOption('select','学习馆手记');
    assert.equal(await page.locator('.docs a').count(),5);
    await page.selectOption('select','');
    assert.equal(await page.locator('.docs a').count(),32);
    const pages=await page.evaluate(()=>['home','saved','resources','about','all',...known]);
    for(const width of [1366,390,320,768]){
      await page.setViewportSize({width,height:880});
      for(const key of pages){
        const actual=await page.evaluate(key=>{
          history.replaceState(null,'','#'+key);
          route();
          return {
            width: document.documentElement.scrollWidth,
            content:document.querySelector('article,main').innerText.trim().length,
            broken:[...document.querySelectorAll('a[href^="#"]')].filter(a=>!known.has(a.hash.slice(1))&&!['#all','#home','#saved','#resources','#about'].includes(a.hash)).length
          };
        },key);
        assert.ok(actual.width<=width, key+' width '+actual.width+' > '+width);
        assert.ok(actual.content>10,key);
        assert.equal(actual.broken,0,key);
      }
    }
    await page.goto(entry+'#doc/watch');
    await page.click('pre button');
    assert.match(await page.evaluate(()=>window.copied),/我喜欢的瞬间/);
    await page.goto(entry+'#course/2');
    await page.click('#revise');
    assert.match(await page.evaluate(()=>window.copied),/纸飞机/);
    await page.evaluate(()=>{
      Object.defineProperty(navigator.clipboard,'writeText',{value:()=>Promise.reject('disabled')});
      document.execCommand=()=>false;
    });
    await page.click('#send');
    assert.match(await page.inputValue('textarea.manual'),/指挥家/);
    await page.goto(entry+'#course/99');
    await page.waitForSelector('.cover');
    assert.deepEqual(errors,[]);
    console.log('OK · '+pages.length+' routes × 4 widths, local storage, filtering, text-only input, copy and fallback');
  } finally {await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
