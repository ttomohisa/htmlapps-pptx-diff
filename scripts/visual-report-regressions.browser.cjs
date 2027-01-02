'use strict';
const assert=require('node:assert/strict'), path=require('node:path'), fs=require('node:fs'), os=require('node:os');
const {pathToFileURL}=require('node:url');
const {gunzipSync}=require('node:zlib');
const {makeZip,slideXml,screenshotPixel}=require('./first-slide.browser.cjs');

function deck(revised){
  const rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const ns='http://schemas.openxmlformats.org/package/2006/relationships';
  const shape='<p:sp><p:nvSpPr><p:cNvPr id="8" name="Approval stamp"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="2743200" y="5669280"/><a:ext cx="2743200" cy="731520"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="FA0000"/></a:solidFill><a:ln><a:noFill/></a:ln></p:spPr><p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:t>APPROVED</a:t></a:r></a:p></p:txBody></p:sp>';
  const image='<p:pic><p:nvPicPr><p:cNvPr id="7" name="Logo picture"/><p:cNvPicPr/><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="rIdPic"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr><a:xfrm><a:off x="400000" y="1800000"/><a:ext cx="1600000" cy="800000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>';
  const filename=revised?'new-logo.png':'old-logo.png';
  // Two valid differently colored one-pixel PNG images.
  const png=revised?'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGNg+M8AAAICAQB7CYF4AAAAAElFTkSuQmCC':'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGP438AAAAQBAYDFKhhdAAAAAElFTkSuQmCC';
  const parts={
    '[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/><Override PartName="/ppt/slides/slide1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/></Types>',
    '_rels/.rels':'<Relationships xmlns="'+ns+'"><Relationship Id="rId1" Type="'+rel+'/officeDocument" Target="ppt/presentation.xml"/></Relationships>',
    'ppt/presentation.xml':'<p:presentation xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:r="'+rel+'"><p:sldIdLst><p:sldId id="256" r:id="rId1"/></p:sldIdLst><p:sldSz cx="9144000" cy="'+(revised?'6858000':'5143500')+'"/></p:presentation>',
    'ppt/_rels/presentation.xml.rels':'<Relationships xmlns="'+ns+'"><Relationship Id="rId1" Type="'+rel+'/slide" Target="slides/slide1.xml"/></Relationships>',
    'ppt/slides/slide1.xml':slideXml('Weekly status').replace('<p:sld ','<p:sld xmlns:r="'+rel+'" ').replace('</p:spTree>',image+(revised?shape:'')+'</p:spTree>'),
    'ppt/slides/_rels/slide1.xml.rels':'<Relationships xmlns="'+ns+'"><Relationship Id="rIdPic" Type="'+rel+'/image" Target="../media/'+filename+'"/></Relationships>'
  };
  parts['ppt/media/'+filename]=Buffer.from(png,'base64');
  return makeZip(parts);
}
async function main(engine=require('playwright').chromium,opts={}){
  const browser=await engine.launch(opts.launchOptions), work=fs.mkdtempSync(path.join(os.tmpdir(),'pptx-visual-regressions-'));
  try{
    for(const [filename,width,lang] of opts.matrix||[['index.html',1360,'en'],['index.self-extract.html',320,'ja']]){
      const context=await browser.newContext({locale:lang,viewport:{width,height:width===320?568:900},reducedMotion:'reduce',hasTouch:width===320,acceptDownloads:true});
      const page=await context.newPage(),errors=[],requests=[];
      try{
        page.setDefaultTimeout(15000);page.on('pageerror',e=>errors.push(e.message));context.on('request',r=>{if(/^https?:/.test(r.url())) requests.push(r.url());});
        if(!opts.preview)await context.route(/^https?:/,r=>r.abort());
        await page.goto(opts.preview?new URL(filename==='index.html'?'':filename,opts.preview).href:pathToFileURL(path.resolve(opts.dist||'dist',filename)).href);
        await page.locator('#helpButton').waitFor();
        const initialNetwork=requests.length;
        if(await page.locator('html').getAttribute('lang')!==lang)await page.locator('#languageButton').click();
        for(const slot of ['original','revised'])await page.locator('#'+slot+'Input').setInputFiles({name:slot+'.pptx',mimeType:'application/vnd.openxmlformats-officedocument.presentationml.presentation',buffer:deck(slot==='revised')});
        await page.locator('#analyzeButton').click();
        await page.locator('#visualCompareStage .pptx-render-frame').last().waitFor({timeout:40000});
        const stack=page.locator('.visual-stack');
        const inspectGeometry=async()=>{
          const [stage,higher]=await Promise.all([stack.boundingBox(),page.locator('.visual-stack .slide-canvas[data-render-side=revised]').boundingBox()]);
          assert.ok(stage.height>=higher.height-1,'full revised slide fits layered extent');
          assert.ok(stage.y+stage.height>=higher.y+higher.height-1);
          assert.ok(await page.locator('#visualAspectNote').isVisible());
        };
        await page.locator('[data-visual-mode=overlay]').click();await inspectGeometry();
        await page.locator('#visualOpacity').fill('100');
        await page.locator('#visualOpacity').dispatchEvent('input');
        await page.locator('#visualCompareStage .pptx-render-frame').last().waitFor();
        // Pixel inside the new object was outside Original's shorter bounds.
        const red=screenshotPixel(await stack.screenshot(),.35,.88);
        assert.ok(red[0]>200&&red[1]<100&&red[2]<100,'bottom-edge object visible at 100%: '+red);
        await page.locator('[data-visual-mode=split]').click();await inspectGeometry();
        await page.locator('[data-visual-mode=blink]').click();await inspectGeometry();
        const layer=page.locator('.blink-layer'), toggle=page.locator('#visualBlinkToggle');
        assert.equal(await toggle.isVisible(),true);
        assert.equal(await layer.evaluate(el=>getComputedStyle(el).animationName),'none');
        assert.equal(await layer.evaluate(el=>getComputedStyle(el).opacity),'1');
        await toggle.press('Enter');
        await page.waitForFunction(()=>getComputedStyle(document.querySelector('.blink-layer')).opacity==='0');
        await toggle.press('Enter');
        await page.waitForFunction(()=>getComputedStyle(document.querySelector('.blink-layer')).opacity==='1');
        await page.emulateMedia({reducedMotion:'no-preference'});
        await toggle.waitFor({state:'hidden'});assert.equal(await layer.evaluate(el=>getComputedStyle(el).animationName),'visual-blink');
        await page.emulateMedia({reducedMotion:'reduce'});
        await page.locator('[data-visual-mode=side]').click();
        if(width===320){
          await page.locator('#reviewListTab').click();
          const row=page.locator('#matchList .match-row').first();await row.focus();await page.keyboard.press('Enter');
          assert.equal(await page.evaluate(()=>document.activeElement.id),'reviewPreviewTab');
          await page.keyboard.press('Tab');assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('data-visual-mode')),'side');
        }
        await page.locator('#saveReportButton').click();
        const [download]=await Promise.all([page.waitForEvent('download',{timeout:40000}),page.locator('#appConfirmOk').click()]);
        const saved=path.join(work,filename+'-'+width+'.html');await download.saveAs(saved);
        const wrapper=fs.readFileSync(saved,'utf8'), payload=wrapper.match(/<script id="payload" type="application\/octet-stream">([\s\S]*?)<\/script>/);
        const html=payload?gunzipSync(Buffer.from(payload[1],'base64')).toString('utf8'):wrapper;
        const report=await context.newPage();await report.goto(pathToFileURL(saved).href);
        const previews=report.locator('.report-preview.hf');
        await previews.last().waitFor();
        assert.equal(await previews.count(),2);
        const text=await report.locator('.slide-body').innerText();
        assert.ok(text.includes('Approval stamp')&&text.includes('Logo picture'),'localized report retains object names');
        assert.ok(text.includes('old-logo.png')&&text.includes('new-logo.png'),'report retains original/revised resources');
        assert.match(text,lang==='ja'?/追加|置換|差し替え/:/Added|Replaced/i);
        assert.doesNotMatch(text,/\n(added|replaced|review)\n/i);
        const revised=screenshotPixel(await previews.nth(1).screenshot(),.35,.88);
        assert.ok(revised[0]>200&&revised[1]<100&&revised[2]<100,'saved static preview keeps bottom-edge object: '+revised);
        assert.ok(html.length<350000,'static report should not duplicate full computed style for every node: '+html.length);
        assert.deepEqual(requests.slice(initialNetwork),[]);
        assert.deepEqual(errors,[]);
        console.log('PASS visual report regressions:',filename,width,lang,html.length);
      }finally{await context.close();}
    }
  }finally{await browser.close();fs.rmSync(work,{recursive:true,force:true});}
}
module.exports={main};
if(require.main===module)main().catch(error=>{console.error(error);process.exitCode=1;});
