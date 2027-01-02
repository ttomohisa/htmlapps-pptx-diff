'use strict';
// Focused native layout test. Only synthetic data; no clipboard/camera/permission use.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const cfg={"slug": "pptx-diff", "bp": 760, "nav": null};
const evidence=path.resolve('test-results/mobile-layout');
async function bounds(locator,width,height,label,vertical=true){const r=await locator.boundingBox();assert.ok(r&&r.x>=-1&&r.x+r.width<=width+1&&(!vertical||(r.y>=-1&&r.y+r.height<=height+1)),label+': bounds '+JSON.stringify(r));}
// Check rendered geometry, including clipping by an ancestor (isVisible alone misses it).
async function auditHeader(page, label) {
  assert.equal(await page.locator('header #versionBadge').count(), 0, label + ': no header version');
  assert.equal(await page.locator('#footerVersion').textContent(), 'v' + require('../app.config.json').version);
  const title = page.locator('header #brandName');
  assert.equal(await title.isVisible(), true, label + ': name visible');
  const clipped = await title.evaluate(el => {
    const r = el.getBoundingClientRect(), problems = [];
    if (r.width <= 0 || r.height <= 0 || r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1) problems.push('outside viewport');
    if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1) problems.push('name clipped');
    for (let p = el.parentElement; p; p = p.parentElement) {
      const s = getComputedStyle(p), b = p.getBoundingClientRect();
      if (/hidden|clip|auto|scroll/.test(s.overflowX) && (r.left < b.left - 1 || r.right > b.right + 1)) problems.push('ancestor clips x: ' + p.className);
      if (/hidden|clip|auto|scroll/.test(s.overflowY) && (r.top < b.top - 1 || r.bottom > b.bottom + 1)) problems.push('ancestor clips y: ' + p.className);
    }
    return problems;
  });
  assert.deepEqual(clipped, [], label + ': complete header name remains readable');
  const help = page.locator('#helpButton svg');
  assert.equal(await help.isVisible(), true, label + ': Help icon visible');
  assert.ok(await help.evaluate(svg => {
    const paths = [...svg.querySelectorAll('path')], shape = paths.map(p => p.getAttribute('d')).join(' ');
    return /[aAcC]/.test(shape) && paths.some(p => /[hH]\.01/.test(p.getAttribute('d')) && getComputedStyle(p).strokeLinecap === 'round') && svg.getBBox().width > 0;
  }), label + ': question-mark curve and painted dot, not information icon');
  const shield = page.locator('.local-badge svg');
  if (await shield.count()) {
    assert.ok(await shield.evaluate(svg => [...svg.querySelectorAll('path')].some(p => /^M12 3 5 6/.test(p.getAttribute('d')))), label + ': local-processing shield');
  }
}

async function main(){fs.mkdirSync(evidence,{recursive:true});const browser=await chromium.launch();
try{const cases=[];for(const language of ['ja','en'])for(const [width,height]of [[1360,900],[cfg.bp+1,568],[cfg.bp,568],[320,568], [360,640], [390,844],[393,252]])cases.push({file:'dist/index.html',language,width,height});cases.push({file:'dist/index.self-extract.html',language:'en',width:360,height:640},{file:cfg.slug+'.html',language:'ja',width:1360,height:900});
for(const {file,language,width,height}of cases){const context=await browser.newContext({viewport:{width,height},locale:language,reducedMotion:'reduce'}),page=await context.newPage(),errors=[],requests=[],label=`${file} ${language} ${width}x${height}`;
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
try{await page.goto(pathToFileURL(path.resolve(file)).href);await page.locator('#helpButton').waitFor();
await page.waitForFunction(()=>/^\d+\.\d+\.\d+$/.test(document.querySelector('#buildVersion').textContent));
if(await page.locator('html').getAttribute('lang')!==language)await page.locator('#languageButton').click();
assert.equal((await page.locator('[data-i18n="localBadge"]').textContent()).trim(),language==='ja'?'完全ローカル処理':'Fully local processing');
const badgeVisible=await page.locator('.local-badge').isVisible();
assert.equal(badgeVisible,width>820,label+': local badge is desktop-only');
if(badgeVisible)await bounds(page.locator('.local-badge'),width,height,label,false);
assert.equal(await page.locator('#heroTitle').count(),0,label+': no redundant hero heading');
assert.equal(await page.locator('body > footer').isVisible(),page.viewportSize().width > 820,label+': informational footer');

if(cfg.nav){assert.equal(await page.locator(cfg.nav).isVisible(),width<=cfg.bp,label+': functional navigation');if(width<=cfg.bp)await bounds(page.locator(cfg.nav),width,height,label);}
for(const w of [821,820,cfg.bp+1,cfg.bp,width]){
  await page.setViewportSize({width:w,height});
  assert.equal(await page.locator('body > footer').isVisible(),w>820,label+': footer at '+w);
  assert.equal(await page.locator('.local-badge').isVisible(),w>820,label+': badge at '+w);
  assert.equal(await page.locator('#originalDrop .drop-zone-title').isVisible(),w>cfg.bp,label+': drop target at '+w);
}
await page.evaluate(()=>scrollTo({left:0,top:0,behavior:'instant'}));await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),label+': page width');if(cfg.nav&&width<=cfg.bp)await bounds(page.locator(cfg.nav),width,height,label);
await auditHeader(page, label);
        const verticalSwap=await page.locator('#swapButton svg').evaluate(el=>{
          const m=new DOMMatrix(getComputedStyle(el).transform==='none'?undefined:getComputedStyle(el).transform);
          return Math.abs(m.b)>.99 && Math.abs(m.a)<.01;
        });
        assert.equal(verticalSwap,width<=cfg.bp,label+': swap direction follows file placement');
        for(const slot of ['original','revised']){
          const drop=page.locator('#'+slot+'Drop');
          assert.equal(await drop.locator('.drop-zone-title').isVisible(),width>cfg.bp,label+': desktop-only drop prompt');
          const chooser=drop.locator('.drop-empty [data-pick]');
          assert.ok(await chooser.isVisible());
          if(width<=cfg.bp)assert.ok((await chooser.boundingBox()).height>=44,label+': touch picker');
          const [picker]=await Promise.all([page.waitForEvent('filechooser'),chooser.click()]);
          assert.equal(await picker.element().getAttribute('id'),slot+'Input');
        }
        await page.mouse.move(1,1);
        await page.evaluate(()=>window.scrollTo({left:0,top:0,behavior:'instant'}));
        if(width<=cfg.bp && height>=568){
          await bounds(page.locator('#analyzeButton'),width,height,label);
        }
        if (file === 'dist/index.html' && [320,360,390,1360].includes(width)) await page.screenshot({path:path.join(evidence, `${language}-${width}-main.png`)});
        await page.locator('#helpButton').click();
        const visibleHelpText = await page.locator('#helpDialog').innerText();
        assert.doesNotMatch(visibleHelpText, /(?:EN\s*\/\s*JA|JA\s*[\/／]\s*EN|ヘッダーのEN|Use EN in the header)/, label + ': redundant language instructions removed');
        assert.doesNotMatch(visibleHelpText, /Browser Kitty/i, label + ': no host name in Help');
        const body=page.locator('#helpDialog .dialog-body');
        const details=page.locator('#helpDialog .build-details');
        const metadata=await page.evaluate(()=>window.StandaloneAssets.manifest);
        assert.equal(await page.locator('#buildVersion').count(),1);
        assert.equal(await page.locator('main #buildVersion').count(),0);
        const summary=details.locator(':scope > summary');
        assert.equal((await summary.innerText()).trim(),language==='ja'?'アプリ情報':'About this app');
        await summary.focus();
        await page.keyboard.press('Enter');
        assert.ok(await details.evaluate(e=>e.open));
        assert.equal(await page.locator('#helpDialog').isVisible(),true);
        assert.equal(await details.locator('#buildVersion').textContent(),metadata.app.version);
        const utc=metadata.generatedAtUtc.slice(0,16).replace('T',' ')+' UTC';
        assert.equal(await details.locator('#builtAt').textContent(),utc);
        assert.ok((await details.locator('.about-list').first().innerText()).includes('MIT License'));
        const licenses=details.locator('.license-details');
        assert.equal(await licenses.count(),2);
        for(const license of await licenses.all()){
          await license.locator(':scope > summary').focus();
          await page.keyboard.press('Space');
          assert.ok(await license.evaluate(e=>e.open));
          await body.evaluate(e=>{e.scrollTop=e.scrollHeight;});
          assert.ok(await body.evaluate(e=>e.scrollWidth<=e.clientWidth+1),label+': Help license width');
        }
        const renderer=licenses.last();
        assert.ok((await renderer.innerText()).includes(metadata.dependencies[0].version));
        assert.equal(await details.locator('pre').count(),5,'one copy of each original license');
        assert.equal(await renderer.locator('#rendererProject').innerText(),metadata.dependencies[0].homepage);
        assert.equal(await renderer.locator('[data-i18n=rendererProject]').innerText(),language==='ja'?'ライブラリの配布元':'Library source');
        const original=file=>fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n').trim();
        assert.equal(await details.locator('#appLicenseText').textContent(),original('LICENSE'));
        assert.equal(await renderer.locator('#rendererLicenseText').textContent(),original(require('../src/app-info.json').bundled[0].file));
        assert.doesNotMatch(await details.innerText(),/# Third-party notices|### Local compatibility patch/);
        for(const [index,id] of ['mplLicenseText','ecmaNoticeText','rendererNoticesText'].entries())
          assert.equal(await renderer.locator('#'+id).textContent(),original(require('../src/app-info.json').bundled[index+1].file));
        assert.ok(await renderer.locator('#rendererLicenseText').isVisible());
        const last=await renderer.locator('#rendererLicenseText').evaluate(el=>{
          el.scrollIntoView({block:'end'});
          const node=el.lastChild;
          const range=document.createRange();
          range.setStart(node,node.textContent.trimEnd().length-1);
          range.setEnd(node,node.textContent.trimEnd().length);
          const r=range.getBoundingClientRect();
          let top=0,bottom=innerHeight;
          for(let p=el.parentElement;p;p=p.parentElement)if(/auto|scroll|hidden|clip/.test(getComputedStyle(p).overflowY)){
            const b=p.getBoundingClientRect();top=Math.max(top,b.top);bottom=Math.min(bottom,b.bottom);
          }
          return {top:r.top,bottom:r.bottom,clipTop:top,clipBottom:bottom};
        });
        assert.ok(last.bottom>last.top && last.top>=last.clipTop-1&&last.bottom<=last.clipBottom+1,label+': renderer license end '+JSON.stringify(last));
        for(const item of ['.dialog-header','.dialog-header h2','#closeHelpButton']){
          await bounds(page.locator('#helpDialog '+item),width,height,label);
        }
        for(const license of (await licenses.all()).reverse())await license.locator(':scope > summary').click();
        await body.evaluate(e=>{e.scrollTop=e.scrollHeight;});
if(file==='dist/index.html'&&[1360,320].includes(width)){await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));await page.screenshot({path:path.join(evidence,`${language}-${width}.png`)});}
const box=await page.locator('#helpDialog').boundingBox(),point=[[1,1],[width-1,1],[1,height-1],[width-1,height-1]].find(([x,y])=>x<box.x||x>box.x+box.width||y<box.y||y>box.y+box.height);assert.ok(point,label+': genuine backdrop');const y=await page.evaluate(()=>scrollY);await page.mouse.move(...point);await page.mouse.wheel(0,400);await page.waitForTimeout(100);assert.equal(await page.evaluate(()=>scrollY),y,label+': background locked');
await page.keyboard.press('Escape');assert.equal(await page.locator('#helpDialog').isVisible(),false);await page.locator('#languageButton').click();await page.locator('#languageButton').click();assert.equal(await page.locator('#buildVersion').count(),1);assert.match(await page.locator('#builtAt').textContent(),/^\d{4}-/);await page.locator('#helpButton').click();
        assert.equal(await body.evaluate(e=>e.scrollTop),0,label+': reopened Help starts with the instructions');
        await page.locator('#closeHelpButton').click();assert.equal(await page.locator('#helpDialog').isVisible(),false);
        await page.locator('#helpButton').click();
        await page.mouse.click(...point);
        assert.equal(await page.locator('#helpDialog').isVisible(),false,label+': backdrop click');
assert.deepEqual(errors,[],label+': console errors');assert.deepEqual(requests,[],label+': runtime requests');console.log('PASS '+label);
}catch(e){await page.screenshot({path:path.join(evidence,'failure.png')}).catch(()=>{});throw new Error(label+': '+e.message,{cause:e});}finally{await context.close();}}
}finally{await browser.close();}}
main().catch(e=>{console.error(e);process.exitCode=1;});
