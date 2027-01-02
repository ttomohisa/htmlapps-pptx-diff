import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import zlib from 'node:zlib';

// Exercise the production matcher/differ, not a reimplementation.
for (const target of ['src/index.template.html','dist/index.html','pptx-diff.html','dist/index.self-extract.html']) {
  let html=fs.readFileSync(target,'utf8');
  if(target.includes('self-extract')){
    const payload=html.match(/<script id="self-extract-payload" type="application\/octet-stream">([\s\S]*?)<\/script>/);
    assert.ok(payload,'self-extract payload');
    html=zlib.gunzipSync(Buffer.from(payload[1],'base64')).toString('utf8');
  }
  const from=html.indexOf('      function normalizeMatchText(');
  const until=html.indexOf('      async function analyze(',from);
  assert.ok(from>=0&&until>from, 'matcher source extraction');
  const ctx=vm.createContext({state:{layoutTolerance:'auto'},Map,Set,Intl});
  vm.runInContext(html.slice(from,until),ctx);

  const shape=(id,text='Example',props={})=>({
    id:String(id),name:'Object '+id,type:'shape',placeholder:'',text,
    x:100000,y:100000,width:600000,height:400000,rotation:0,shapePreset:'rect',
    formatting:{},detailSignature:'shape',resource:null,...props
  });
  const slide=(objects=[],props={})=>({
    id:'256',index:1,title:objects.find(o=>o.text)?.text||'',text:objects.filter(o=>o.text).map(o=>o.text),
    objects,notesText:'',backgroundSignature:'',slideWidth:12192000,slideHeight:6858000,...props
  });
  const compare=(a,b)=>ctx.attachSemanticDiff(ctx.matchSlides({slides:[a]},{slides:[b]}));
  const paired=(a,b)=>{const result=compare(a,b);assert.equal(result.rows.length,1);assert.equal(result.summary.added,0);assert.equal(result.summary.removed,0);return result.rows[0];};

  test(target+': identical blank slides are matched',()=>{
    const row=paired(slide(),slide());
    assert.equal(row.semanticChanged,false);
    assert.equal(row.reviewRequired,false);
  });
  test(target+': rewritten one-slide deck is conservatively paired for review',()=>{
    const row=paired(slide([shape(1,'Alpha Alpha Alpha')]),slide([shape(1,'Zulu Zulu Zulu')]));
    assert.equal(row.confidence,'low');
    assert.equal(row.reviewRequired,true);
    assert.equal(row.semantic.textChanges.length,1);
  });
  test(target+': shape kind change is not silently unchanged',()=>{
    const row=paired(slide([shape(1)]),slide([shape(1,'Example',{shapePreset:'ellipse'})]));
    assert.equal(row.reviewRequired,true);
    assert.ok(row.semantic.objectChanges.some(c=>c.review));
  });
  test(target+': same image bytes with new crop require review',()=>{
    const picture=detail=>shape(5,'',{type:'image',resource:{signature:'same:300',path:'ppt/media/image1.png'},detailSignature:detail});
    const row=paired(slide([picture('crop-a')]),slide([picture('crop-b')]));
    assert.equal(row.reviewRequired,true);
    assert.equal(row.semantic.imageChanges.length,1);
  });
  test(target+': identical image repositioning is layout-only',()=>{
    const picture=x=>shape(5,'',{type:'image',x,resource:{signature:'same:300',path:'ppt/media/image1.png'},detailSignature:'unchanged'});
    const row=paired(slide([picture(100000)]),slide([picture(200000)]));
    assert.equal(row.semantic.imageChanges.length,0);
    assert.equal(row.semantic.layoutChanges.length,1);
  });
  test(target+': reversing overlapping shape paint order requests review',()=>{
    const a=shape(1,'A'),b=shape(2,'B',{x:200000,y:200000});
    const row=paired(slide([a,b]),slide([b,a]));
    assert.equal(row.reviewRequired,true);
    assert.ok(row.semantic.objectChanges.length>=1);
  });
  test(target+': case and whitespace edits are meaningful',()=>{
    const row=paired(slide([shape(1,'API')]),slide([shape(1,'api')]));
    assert.equal(row.semantic.textChanges.length,1);
    assert.equal(row.semanticChanged,true);
  });
  test(target+': speaker note case changes are meaningful',()=>{
    const row=paired(slide([shape(1)],{notesText:'Important'}),slide([shape(1)],{notesText:'important'}));
    assert.equal(row.semantic.notesChanges.length,1);
  });
  test(target+': background edit requires review',()=>{
    const row=paired(slide([shape(1)],{backgroundSignature:'bg-red'}),slide([shape(1)],{backgroundSignature:'bg-blue'}));
    assert.equal(row.reviewRequired,true);
    assert.ok(row.semantic.objectChanges.length>=1);
  });
  test(target+': slide dimension edit produces layout diff',()=>{
    const row=paired(slide([shape(1)]),slide([shape(1)],{slideWidth:10000000}));
    assert.equal(row.semantic.layoutChanges.length,1);
    assert.equal(row.semantic.layoutChanges[0].changes[0].key,'slideWidth');
  });
  test(target+': picture background with changed embedded data is Review in Images',()=>{
    const row=paired(slide([shape(1)],{backgroundSignature:'old',backgroundResource:{signature:'old'}}),slide([shape(1)],{backgroundSignature:'new',backgroundResource:{signature:'new'}}));
    assert.equal(row.reviewRequired,true);
    assert.equal(row.semantic.imageChanges.length,1);
  });
  test(target+': both flip flags and slide visibility are layout changes',()=>{
    const row=paired(slide([shape(1)]),slide([shape(1,'Example',{flipH:true,flipV:true})],{hidden:true}));
    assert.deepEqual(Array.from(row.semantic.layoutChanges.flatMap(c=>c.changes.map(p=>p.key))),['flipH','flipV','slideVisibility']);
  });
  test(target+': mixed run positions differ but adjacent equal runs do not',()=>{
    const s=(start,end,bold)=>({start,end,style:{bold}});
    const a=shape(1,'Start stop',{formatting:{bold:'mixed:false|true'},runStyles:[s(0,6,true),s(6,10,false)]});
    const b=shape(1,'Start stop',{formatting:{bold:'mixed:false|true'},runStyles:[s(0,6,false),s(6,10,true)]});
    assert.equal(paired(slide([a]),slide([b])).semantic.formattingChanges[0].changes[0].kind,'styleRanges');
    const split={...a,runStyles:[s(0,3,true),s(3,6,true),s(6,10,false)]};
    assert.equal(paired(slide([a]),slide([split])).semanticChanged,false);
  });
  test(target+': unchanged text style across text insertion remains unchanged formatting',()=>{
    const a=shape(1,'Start stop',{formatting:{bold:true},runStyles:[{start:0,end:10,style:{bold:true}}]});
    const b=shape(1,'Start here stop',{formatting:{bold:true},runStyles:[{start:0,end:15,style:{bold:true}}]});
    assert.equal(paired(slide([a]),slide([b])).semantic.formattingChanges.length,0);
  });
  test(target+': basic alignment and added blank paragraph are detected',()=>{
    const a=shape(1,'First\nSecond',{paragraphAlignments:['l','r']});
    const b=shape(1,'First\n\nSecond',{paragraphAlignments:['l','l','ctr']});
    const row=paired(slide([a]),slide([b]));
    assert.equal(row.semantic.textChanges.length,1);
    assert.equal(row.semantic.formattingChanges[0].changes[0].key,'paragraphAlignment');
  });
  test(target+': same-target split links are stable but changed target is Review',()=>{
    const link=(target,text)=>({kind:'hlinkClick',target,text,action:''});
    const a=shape(1,'Read the handbook',{links:[link('https://example.org/old','Read the handbook')]});
    const b={...a,links:[link('https://example.org/old','Read the '),link('https://example.org/old','handbook')]};
    const c={...a,links:[link('https://example.org/new','Read the handbook')]};
    assert.equal(paired(slide([a]),slide([b])).semanticChanged,false);
    const row=paired(slide([a]),slide([c]));
    assert.equal(row.reviewRequired,true);
    assert.equal(row.semantic.objectChanges[0].links.revised[0].target,'https://example.org/new');
  });
  test(target+': currency change is a number change',()=>{
    const row=paired(slide([shape(1,'Invoice total $100')]),slide([shape(1,'Invoice total €100')]));
    assert.equal(row.semantic.numberChanges.length,1);
  });
  test(target+': same-looking slides are reordered by notes and ID rather than position',()=>{
    const a=slide([shape(1,'Common slide title')],{id:'256',index:1,notesText:'Discuss'});
    const b=slide([shape(1,'Common slide title')],{id:'257',index:2,notesText:'Announce'});
    const result=ctx.attachSemanticDiff(ctx.matchSlides({slides:[a,b]},{slides:[{...b,index:1},{...a,index:2}]}));
    assert.equal(result.summary.changed,0);
    assert.equal(result.summary.moved,1);
    assert.equal(result.semanticSummary.notes,0);
  });
  test(target+': conflicting duplicate notes and IDs stay tentative without corroboration',()=>{
    const a=slide([shape(1,'Common slide title')],{id:'256',index:1,notesText:'Discuss'});
    const b=slide([shape(1,'Common slide title')],{id:'257',index:2,notesText:'Announce'});
    const revised=[{...a,notesText:b.notesText},{...b,notesText:a.notesText}];
    const ambiguous=ctx.attachSemanticDiff(ctx.matchSlides({slides:[a,b]},{slides:revised}));
    assert.equal(ambiguous.summary.moved,0);
    assert.equal(ambiguous.summary.review,2);
    const anchorSlide=slide([shape(2,'Distinct slide content')],{id:'258',index:3});
    const confirmed=ctx.attachSemanticDiff(ctx.matchSlides({slides:[a,b,anchorSlide]},{slides:[...revised,anchorSlide]}));
    assert.equal(confirmed.summary.moved,0);
    assert.equal(confirmed.summary.changed,2);
    assert.equal(confirmed.semanticSummary.notes,2);
  });
  test(target+': report includes object changes in its summary',()=>{
    assert.match(html,/\['semanticObject',matching\.semanticSummary\.object\]/);
  });
  test(target+': reject oversized ZIP directory claims before extraction',()=>{
    const zipSource=html.slice(html.indexOf('      class PptxError extends Error'),html.indexOf('      async function readZipEntry('));
    const zipCtx=vm.createContext({TextDecoder,DataView,Uint8Array,Map});
    vm.runInContext(zipSource,zipCtx);
    const zip=new Uint8Array(22),view=new DataView(zip.buffer);
    view.setUint32(0,0x06054b50,true);
    view.setUint16(10,10001,true);
    assert.throws(()=>zipCtx.readZipDirectory(zip.buffer),e=>e.code==='pptxTooLarge');
  });
}
