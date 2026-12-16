'use strict';
const assert=require('node:assert/strict');
const path=require('node:path'), fs=require('node:fs'), os=require('node:os'), {pathToFileURL}=require('node:url'), {gunzipSync}=require('node:zlib');

function revisionDeck(revised) {
  const {makeZip,slideXml}=require('./first-slide.browser.cjs');
  const ns='http://schemas.openxmlformats.org/package/2006/relationships';
  const rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const presentations={
    A:['Quarterly sales 120','Quarterly sales 150','PRIVATE_VISIBLE_NOTE_BEFORE','PRIVATE_VISIBLE_NOTE_AFTER'],
    B:['Customer delivery milestones','Customer delivery milestones','PRIVATE_UNCHANGED_SLIDE_BEFORE','PRIVATE_UNCHANGED_SLIDE_AFTER'],
    C:['Supply agreement signed','Supply agreement signed'],
    D:['Warehouse relocation report','Warehouse relocation report'],
    O:['Obsolete filing procedure','Obsolete filing procedure', 'PRIVATE_REMOVED_NOTE'],
    N:['Regional product demonstration','Regional product demonstration',null,'PRIVATE_ADDED_NOTE'],
  };
  const sequence=revised?['C','A','N','B','D']:['A','B','C','D','O'];
  const parts={};
  const side=revised?1:0;
  parts['[Content_Types].xml']='<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>'+sequence.map(key=>'<Override PartName="/ppt/slides/slide'+key+'.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>').join('')+'</Types>';
  parts['_rels/.rels']='<Relationships xmlns="'+ns+'"><Relationship Id="rId1" Type="'+rel+'/officeDocument" Target="ppt/presentation.xml"/></Relationships>';
  parts['ppt/presentation.xml']='<p:presentation xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:r="'+rel+'"><p:sldIdLst>'+sequence.map(key=>'<p:sldId id="'+(256+Object.keys(presentations).indexOf(key))+'" r:id="rId'+key+'"/>').join('')+'</p:sldIdLst><p:sldSz cx="9144000" cy="6858000"/></p:presentation>';
  parts['ppt/_rels/presentation.xml.rels']='<Relationships xmlns="'+ns+'">'+sequence.map(key=>'<Relationship Id="rId'+key+'" Type="'+rel+'/slide" Target="slides/slide'+key+'.xml"/>').join('')+'</Relationships>';
  for(const key of sequence){
    parts['ppt/slides/slide'+key+'.xml']=slideXml(presentations[key][side]);
    // Different structures prevent the matching engine from pairing the two
    // unrelated added/removed slides in this intentionally small fixture.
    if(key==='N') parts['ppt/slides/slideN.xml']=parts['ppt/slides/slideN.xml'].replace(/<p:sp>[\s\S]*?<\/p:sp>/,'');
    const notes=presentations[key][2+side];
    if(notes){
      parts['ppt/slides/_rels/slide'+key+'.xml.rels']='<Relationships xmlns="'+ns+'"><Relationship Id="rIdNote" Type="'+rel+'/notesSlide" Target="../notesSlides/note'+key+'.xml"/></Relationships>';
      parts['ppt/notesSlides/note'+key+'.xml']=slideXml(notes).replaceAll('p:sld','p:notes');
    }
  }
  return parts;
}
const htmlPayload=html=>{
  const payload=html.match(/<script id="payload" type="application\/octet-stream">([\s\S]*?)<\/script>/);
  return payload?gunzipSync(Buffer.from(payload[1],'base64')).toString('utf8'):html;
};
async function main(engine=require('playwright').chromium,opts={}) {
  const {makeZip}=require('./first-slide.browser.cjs');
  const browser=await engine.launch(opts.launchOptions);
  const work=fs.mkdtempSync(path.join(os.tmpdir(),'pptx-diff-report-'));
  const widths=opts.widths||[320,1360],langs=opts.langs||['ja','en'];
  const files=opts.files||['index.html','index.self-extract.html'];
  try{
   for(const entry of files)for(const lang of langs)for(const width of widths){
      const height=width===320?568:900, context=await browser.newContext({locale:lang,viewport:{width,height},hasTouch:width===320,reducedMotion:'reduce',acceptDownloads:true});
      try{
        const page=await context.newPage(), errors=[], requests=[];
        page.setDefaultTimeout(12000);
        page.on('pageerror',e=>errors.push(e.message));
        context.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
        if(!opts.preview) await context.route(/^https?:/,r=>r.abort());
        const url=opts.preview?new URL((entry==='index.html'?'':entry)+'?ui='+opts.sha,opts.preview).href:pathToFileURL(path.resolve(opts.dist||'dist',entry)).href;
        await page.goto(url,{timeout:45000}); await page.locator('#helpButton').waitFor();
        const initialNetwork=requests.length;
        if(await page.locator('html').getAttribute('lang')!==lang)await page.locator('#languageButton').click();
        const el=s=>page.locator(s), click=s=>width===320?el(s).tap():el(s).click();
        for(const [slot,isRevised] of [['original',false],['revised',true]]){
          const [picker]=await Promise.all([page.waitForEvent('filechooser'),click('#'+slot+'Pick')]);
          assert.equal(await picker.element().getAttribute('id'),slot+'Input');
          await picker.setFiles({name:slot+'.pptx',mimeType:'application/vnd.openxmlformats-officedocument.presentationml.presentation',buffer:makeZip(revisionDeck(isRevised))});
        }
        await click('#analyzeButton');
        await el('#visualCompareStage .pptx-render-frame').first().waitFor({timeout:30000});
        for(const status of ['moved','added','removed']){
          const button=el('#matchSummary button[data-status="'+status+'"]');
          assert.equal(await button.count(),1,'existing '+status+' metric acts as a button');
          assert.equal(await button.locator('.match-summary-value').innerText(),'1',status+' fixture');
          if(status==='moved'&&width!==320){await button.focus();await button.press('Enter');}else await click('#matchSummary button[data-status="'+status+'"]');
          await el('#activeStatusFilter').waitFor();
          assert.equal(await button.getAttribute('aria-pressed'),'true');
          assert.equal(await el('#matchList .match-row').count(),1);
          if(status!=='moved') assert.equal(await el('#matchList .status-chip').getAttribute('data-status'),status);
        }
        // The filters remain in force when a direct jump cannot be made.
        if(width===320)await click('#reviewPreviewTab');
        await click('#visualNavPosition');
        await el('#slideJumpSide').selectOption('revised');
        await el('#slideJumpNumber').fill('1');await el('#slideJumpNumber').press('Enter');
        await el('#slideJumpError').waitFor();
        assert.equal(await el('#slideJumpDialog').isVisible(),true);
        assert.match(await el('#slideJumpError').innerText(),/絞り込み|filter/i);
        await el('#slideJumpNumber').press('Escape');
        await el('#slideJumpDialog').waitFor({state:'hidden'});
        assert.equal(await el('#visualNavPosition').evaluate(e=>e===document.activeElement),true);
        await click('[data-diff-filter="all"]');
        await click('#visualNavPosition');
        await el('#slideJumpSide').selectOption('original');
        await el('#slideJumpNumber').fill('９９');
        await el('#slideJumpNumber').press('Enter');
        await el('#slideJumpError').waitFor();
        assert.match(await el('#slideJumpError').innerText(),/1.*5/);
        await el('#slideJumpNumber').fill('３');
        await el('#slideJumpNumber').press('Enter');
        assert.match(await el('#visualCompareSelection').innerText(),/3.*Supply agreement signed.*1.*Supply agreement signed/);
        const pair=await el('#matchList .match-row[aria-current=true]').getAttribute('data-pair-id');
        await click('#visualNavPosition');
        await el('#slideJumpSide').selectOption('revised');
        await el('#slideJumpNumber').fill('1');await el('#slideJumpNumber').press('Enter');
        assert.equal(await el('#matchList .match-row[aria-current=true]').getAttribute('data-pair-id'),pair);
        await el('#slideSearch').fill('Quarterly sales');
        await page.waitForFunction(()=>document.querySelectorAll('#matchList .match-row').length===1);
        const open=async()=>{await click('#saveReportButton');await el('#appConfirmDialog').waitFor();};
        const save=async(name)=>{
          await el('#reportFilename').fill(name);const [d]=await Promise.all([page.waitForEvent('download',{timeout:55000}),click('#appConfirmOk')]);
          assert.equal(d.suggestedFilename(),name+'.html');
          const filename=path.join(work,name+'.html');await d.saveAs(filename);
          return {filename,wrapper:fs.readFileSync(filename,'utf8')};
        };
        await open();
        assert.equal(await el('#reportScope').inputValue(),'all');
        assert.equal(await el('#reportIncludeNotes').isChecked(),true);
        await el('#reportScope').selectOption('visible');await el('#reportIncludeNotes').uncheck();
        assert.ok(await el('#appConfirmOk').isEnabled());
        const filtered=await save('filtered-report');
        const html=htmlPayload(filtered.wrapper);
        assert.equal((html.match(/<details class="slide"/g)||[]).length,1);
        assert.equal((html.match(/report-preview hf/g)||[]).length,2);
        assert.match(html,/Quarterly sales 150/);
        assert.ok(!html.includes(lang==='ja'?'<span>発表者ノート</span>':'<span>Speaker notes</span>'),'the notes category is absent');
        assert.match(html,lang==='ja'?/発表者ノートの変更を含まない/:/Speaker note changes omitted/);
        assert.doesNotMatch(filtered.wrapper,/PRIVATE_(VISIBLE|UNCHANGED|REMOVED|ADDED)/);
        assert.doesNotMatch(html.replace(/<[^>]*>/g,''),/PRIVATE_(VISIBLE|UNCHANGED|REMOVED|ADDED)|Customer delivery milestones/);
        const report=await context.newPage(); await report.goto(pathToFileURL(filtered.filename).href);
        await report.locator('details.slide').waitFor();assert.equal(await report.locator('details.slide').count(),1);
        assert.doesNotMatch(await report.locator('body').innerText(),/PRIVATE_/);
        await report.close();
        await el('#slideSearch').fill('NO_MATCH_9352');
        await page.waitForFunction(()=>document.querySelectorAll('#matchList .match-row').length===0);
        assert.ok(await el('#visualNavPosition').isDisabled());
        await open();assert.ok(await el('#reportScopeVisible').isDisabled());
        assert.equal(await el('#reportScope').inputValue(),'all','all slides can still be saved');
        assert.equal(await el('#reportIncludeNotes').isChecked(),true,'each new report has the original defaults');
        await click('#appConfirmCancel');
        await el('#slideSearch').fill('Customer delivery milestones');await page.waitForFunction(()=>document.querySelectorAll('#matchList .match-row').length===1);
        // With notes excluded, this note-only comparison becomes unchanged in
        // the report without changing the source comparison or its filters.
        await open();await el('#reportScope').selectOption('visible');await el('#reportIncludeNotes').uncheck();
        if(lang==='en')await page.evaluate(()=>Object.defineProperty(window,'CompressionStream',{value:undefined,configurable:true}));
        const noteOnly=await save('note-free-report');
        const plain=htmlPayload(noteOnly.wrapper);
        assert.doesNotMatch(plain.replace(/<[^>]*>/g,''),/PRIVATE_/);
        assert.match(plain,lang==='ja'?/<span class="slide-status">変更なし<\/span>/:/<span class="slide-status">Unchanged<\/span>/);
        await open();const withNotes=htmlPayload((await save('all-with-notes')).wrapper);
        const notesText=withNotes.replace(/<[^>]*>/g,'');
        assert.match(notesText,/PRIVATE_VISIBLE_NOTE_BEFORE/);
        assert.match(notesText,/PRIVATE_UNCHANGED_SLIDE_AFTER/);
        assert.match(notesText,/PRIVATE_REMOVED_NOTE/);
        assert.match(notesText,/PRIVATE_ADDED_NOTE/);
        assert.equal((withNotes.match(/<details class="slide"/g)||[]).length,6);
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
        assert.deepEqual(errors,[]);
        assert.deepEqual(requests.slice(initialNetwork),[]);
        console.log('PASS report and filters:',entry,lang,width);
      }finally{await context.close();}
   }
  }finally{await browser.close();fs.rmSync(work,{recursive:true,force:true});}
}
module.exports={main,revisionDeck};
if(require.main===module)main().catch(error=>{console.error(error);process.exitCode=1;});
