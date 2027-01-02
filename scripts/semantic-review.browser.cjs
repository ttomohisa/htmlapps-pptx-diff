'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const {makeZip}=require('./first-slide.browser.cjs');

const p='http://schemas.openxmlformats.org/presentationml/2006/main';
const a='http://schemas.openxmlformats.org/drawingml/2006/main';
const r='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const p14='http://schemas.microsoft.com/office/powerpoint/2010/main';
const relns='http://schemas.openxmlformats.org/package/2006/relationships';
const relationships=entries=>'<Relationships xmlns="'+relns+'">'+entries.map(([id,type,target,external])=>`<Relationship Id="${id}" Type="${r}/${type}" Target="${target}"${external?' TargetMode="External"':''}/>`).join('')+'</Relationships>';
const run=(text,props='')=>`<a:r>${props?'<a:rPr '+props+ '/>':''}<a:t>${text}</a:t></a:r>`;
const linkedRun=(text,rid='rId3')=>`<a:r><a:rPr><a:hlinkClick r:id="${rid}"/></a:rPr><a:t>${text}</a:t></a:r>`;
const para=(content,align='')=>`<a:p>${align?'<a:pPr algn="'+align+'"/>':''}${content}</a:p>`;
function slideXml({text='Quarterly progress summary',paragraphs,flip='',bg='',hidden=false}={}){
  return `<p:sld xmlns:p="${p}" xmlns:a="${a}" xmlns:r="${r}"${hidden?' show="0"':''}>
    <p:cSld>${bg}<p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name="Group"/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>
    <p:sp><p:nvSpPr><p:cNvPr id="2" name="Title"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>
    <p:spPr><a:xfrm${flip?' '+flip:''}><a:off x="600000" y="600000"/><a:ext cx="7900000" cy="2200000"/></a:xfrm><a:prstGeom prst="rightArrow"><a:avLst/></a:prstGeom></p:spPr>
    <p:txBody><a:bodyPr/><a:lstStyle/>${paragraphs??para(run(text))}</p:txBody></p:sp></p:spTree></p:cSld></p:sld>`;
}
function noteXml(text){return `<p:notes xmlns:p="${p}" xmlns:a="${a}"><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name="Group"/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/><p:sp><p:nvSpPr><p:cNvPr id="2" name="Notes"/><p:cNvSpPr/><p:nvPr><p:ph type="body"/></p:nvPr></p:nvSpPr><p:spPr/><p:txBody><a:bodyPr/><a:lstStyle/>${para(run(text))}</p:txBody></p:sp></p:spTree></p:cSld></p:notes>`;}
const png=(base64)=>Buffer.from(base64,'base64');
// Ordinary red and blue PNGs in fixture, only decoded locally.
const red=png('iVBORw0KGgoAAAANSUhEUgAAABQAAAAUCAIAAAAC64paAAAAG0lEQVR4nGP8z0A+YKJA76jmUc2jmkc1U0EzACKcASc1hNCeAAAAAElFTkSuQmCC');
const blue=png('iVBORw0KGgoAAAANSUhEUgAAABQAAAAUCAIAAAAC64paAAAAHUlEQVR4nGNkYPjPQC5gIlvnqOZRzaOaRzVTRTMAIJ4BJ6WiocQAAAAASUVORK5CYII=');
const pictureBackground=(id)=>`<p:bg><p:bgPr><a:blipFill><a:blip r:embed="${id}"/><a:stretch><a:fillRect/></a:stretch></a:blipFill><a:effectLst/></p:bgPr></p:bg>`;
function deck({slides=[{}, {text:'Unchanged control slide'}],section=false,order=[0,1]}={}){
  const list=order.map(i=>`<p:sldId id="${256+i}" r:id="rId${i+1}"/>`).join('');
  const sections=section?`<p:extLst><p:ext uri="{521415D9-36F7-43E2-AB2F-B90AF26B5E84}"><p14:sectionLst xmlns:p14="${p14}"><p14:section name="Introduction" id="{01F07B81-39E6-4BBB-9B89-66EA253FBD29}"><p14:sldIdLst>${order.map(i=>`<p14:sldId id="${256+i}"/>`).join('')}</p14:sldIdLst></p14:section></p14:sectionLst></p:ext></p:extLst>`:'';
  const parts={
    '[Content_Types].xml':`<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>${slides.map((_,i)=>`<Override PartName="/ppt/slides/slide${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`).join('')}</Types>`,
    '_rels/.rels':relationships([['rId1','officeDocument','ppt/presentation.xml']]),
    'ppt/presentation.xml':`<p:presentation xmlns:p="${p}" xmlns:r="${r}"><p:sldIdLst>${list}</p:sldIdLst><p:sldSz cx="9144000" cy="6858000"/><p:notesSz cx="6858000" cy="9144000"/>${sections}</p:presentation>`,
    'ppt/_rels/presentation.xml.rels':relationships(slides.map((_,i)=>[`rId${i+1}`,'slide',`slides/slide${i+1}.xml`]))
  };
  slides.forEach((slide,i)=>{
    const n=i+1,rels=[];
    if(slide.image){const rid=slide.imageRid||'rId2';slide={...slide,bg:pictureBackground(rid)};parts[`ppt/media/image${n}.png`]=slide.image;rels.push([rid,'image',`../media/image${n}.png`]);}
    if(slide.note){parts[`ppt/notesSlides/notesSlide${n}.xml`]=noteXml(slide.note);rels.push(['rId1','notesSlide',`../notesSlides/notesSlide${n}.xml`]);}
    if(slide.link)rels.push([slide.linkRid||'rId3','hyperlink',slide.link,true]);
    parts[`ppt/slides/slide${n}.xml`]=slideXml(slide);
    if(rels.length)parts[`ppt/slides/_rels/slide${n}.xml.rels`]=relationships(rels);
  });
  return makeZip(parts);
}
const pair=(left,right)=>[deck({slides:[left,{text:'Unchanged control slide'}]}),deck({slides:[right,{text:'Unchanged control slide'}]})];
const cases=[
  ['section list',deck({section:true}),deck({section:true}),{unchanged:2}],
  ['background picture bytes',...pair({image:red},{image:blue}),{image:1}],
  ['background relationship renumber',...pair({image:red},{image:red,imageRid:'rId9'}),{unchanged:2}],
  ['horizontal flip',...pair({}, {flip:'flipH="1"'}),{layout:1}],
  ['vertical flip',...pair({}, {flip:'flipV="true"'}),{layout:1}],
  ['ordered bold spans',...pair({paragraphs:para(run('Quarterly ','b="1"')+run('progress summary','b="0"'))},{paragraphs:para(run('Quarterly ','b="0"')+run('progress summary','b="1"'))}),{formatting:1}],
  ['same style split',...pair({paragraphs:para(run('Quarterly progress summary','b="1"'))},{paragraphs:para(run('Quarterly ','b="1"')+run('progress summary','b="1"'))}),{unchanged:2}],
  ['paragraph alignment',...pair({paragraphs:para(run('Approve the budget'),'l')},{paragraphs:para(run('Approve the budget'),'r')}),{formatting:1}],
  ['blank paragraph',...pair({paragraphs:para(run('Quarterly progress'))+para(run('Summary'))},{paragraphs:para(run('Quarterly progress'))+para('')+para(run('Summary'))}),{text:1}],
  ['slide visibility',...pair({}, {hidden:true}),{layout:1}],
  ['link target changed',...pair({paragraphs:para(linkedRun('Read the handbook')),link:'https://example.org/draft'},{paragraphs:para(linkedRun('Read the handbook')),link:'https://example.org/final'}),{object:1}],
  ['same link split',...pair({paragraphs:para(linkedRun('Read the handbook')),link:'https://example.org/draft'},{paragraphs:para(linkedRun('Read the ')+linkedRun('handbook')),link:'https://example.org/draft'}),{unchanged:2}],
  ['currency',...pair({text:'Invoice total $100'},{text:'Invoice total €100'}),{text:1,number:1}],
  ['duplicate reorder',deck({slides:[{text:'Same visible slide title',note:'Facilitate the discussion'},{text:'Same visible slide title',note:'Announce the decision'}]}),deck({slides:[{text:'Same visible slide title',note:'Facilitate the discussion'},{text:'Same visible slide title',note:'Announce the decision'}],order:[1,0]}),{moved:1,notes:0}]
];
async function main(){
  const browser=await chromium.launch(process.env.PPTX_TEST_CHROMIUM?{executablePath:process.env.PPTX_TEST_CHROMIUM}:undefined);
  try{
    for(const target of (process.argv.slice(2).length?process.argv.slice(2):['dist/index.html','dist/index.self-extract.html'])){
      const context=await browser.newContext({offline:true,viewport:{width:1280,height:800},locale:'en-US'});
      const page=await context.newPage(),errors=[],network=[];
      page.on('pageerror',e=>errors.push(e.message));
      page.on('request',request=>{if(/^https?:/.test(request.url()))network.push(request.url());});
      for(const [name,left,right,expect] of cases){
        await page.goto(pathToFileURL(path.resolve(target)).href);
        for(const [slot,buffer] of [['original',left],['revised',right]])await page.locator('#'+slot+'Input').setInputFiles({name:slot+'.pptx',mimeType:'application/vnd.openxmlformats-officedocument.presentationml.presentation',buffer});
        await page.locator('#analyzeButton').click();
        await page.waitForFunction(()=>['success','error'].includes(document.querySelector('#analysisStatus').dataset.tone),{},{timeout:25000});
        const result=await page.evaluate(()=>({
          tone:document.querySelector('#analysisStatus').dataset.tone,message:document.querySelector('#analysisStatus').textContent,
          values:Object.fromEntries([...document.querySelectorAll('#matchSummary [data-status]')].map(el=>[el.dataset.status,parseInt(el.querySelector('.match-summary-value').textContent)]).concat([...document.querySelectorAll('[data-filter-count]')].map(el=>[el.dataset.filterCount,parseInt(el.textContent)])))
        }));
        assert.equal(result.tone,'success',name+' '+result.message);
        assert.equal(result.values.all,2,name+' two rows');
        for(const [key,n] of Object.entries(expect))assert.equal(result.values[key],n,name+' '+key+' '+JSON.stringify(result.values));
        if(name==='link target changed'){
          const texts=await page.locator('.semantic-details .object-resource-value').allTextContents();
          assert.ok(texts.some(x=>x.includes('https://example.org/draft'))&&texts.some(x=>x.includes('https://example.org/final')),'link targets shown as plain text');
          assert.equal(await page.locator('.semantic-details a[href^="https://example.org"]').count(),0,'no active links in details');
        }
        console.log(target,name,'PASS');
      }
      assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
      await context.close();
    }
  }finally{await browser.close();}
}
main().catch(error=>{console.error(error);process.exitCode=1;});
