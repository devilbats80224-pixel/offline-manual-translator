// Original fixture source geometry/ordered transcript only; not ink or paint evidence.
import assert from 'node:assert/strict';
import {readFile,realpath} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel,version} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {nativeOwnedLineIndicesForPage} from '../src/native-item-ownership.mjs';
import {rasterBounds} from '../src/pdf-image-bounds.mjs';
import {pdfFontTraits,pdfVectorMarks} from '../src/pdf-style.mjs';
import {yaleAlphaCases,coverYaleOwnedProbe} from './yale-alpha-ink-probe.mjs';
import {planNeutralNativeInk} from '../src/pdf-native-neutral-ink.mjs';
import {sourceInkFont} from '../src/native-artwork-source.mjs';
import {indexPdfPageFonts} from '../src/pdf-preview-fonts.mjs';
const H=v=>createHash('sha256').update(v).digest('hex');
const rows=[[1,5,"1f9abac3aa12c68c703d6732f8035c31f8f467ac4ed31da14fe555019940edf2"],[1,14,"055df592a1a9e52006d98e69bde34071d6cd37560ebcd9366386f361a39e5de5"],[2,22,"5f5bab56b14e1d0622c46000a9939b69b196dde5a5b2f3a14c43cd28bf413b07"],[3,19,"3e2b1e6268b944f97efdccd18b07f737fceab481ecd3ac8f9eb735773caa3ebb"],[3,29,"f62c3036f6f9bbb21e178ab581f51b0d15e5141a298fcceed6084d4f485ae115"],[3,30,"017adcb58439cd600c0feefa22d331b0ddaab24b25d2f2c38dd7453349e9acd4"],[4,13,"0d180ec8749ee61f59f9f60b4354265d6a0d303e9e8055f3ef2b6103227622d4"],[4,18,"6e260cf127f2823c612e8ee6396fa7e2aa9d174961af9594ee7e2f672401f41a"],[4,21,"5ef2df64d54f2e9e464061cb82ae3e7b1d82df713c0eeac5bdc82e310361a8c9"],[4,24,"ba3fda9afd795dfca56a6b2dd12861ebd43b5fd5a486a7525e6d1d97394cdd65"],[4,25,"6b4506d562b5018c0fb78c9993e7a2b3882dffa813911bc681c82992d314f968"],[5,17,"f1190661a50364143fd4ad20757082bd3f442c02b18d14da88762c847f7d64f0"],[5,21,"3ece59cae8b66b56a9b84986d7a4f5ebbf3db0612a736188693a47c9d2400a7c"],[6,16,"252fd26b82d5f73f344ea9b96587f4d69e53150035f57bdcde4bf41c09278644"],[7,25,"05dbebd874df092d6bca462943641c94d14ebfaf8d5effb1502a3ae1f788a3cc"],[7,28,"95d5e4d059909141f952b861b1eadaf310e3e16c82f452fcce13a14b57b0015c"],[7,30,"3902280e7e52156c553d0a97f8b1506d01114b9be788c749408f74b07ab36284"],[7,32,"bf9bf3668efce04d16987057a975454d4ebaf28316e7d9d41b3fe35a714b0b2b"],[7,35,"d4cddf5510f40eba7b3282b99570c7ca933b47d456d027d1b6b39a45e14255b7"],[7,36,"0c00147072afacdab142274fd481cb7ef448b231105e8db5c609588ad30c5b54"],[7,39,"04e626fd5e566b9825463481cae740e80d024e8c754fa84ab2bb081c7a34950c"]];
// The current extractor joins authored continuation lines into larger reading
// owners. The diagnostic still tests the same exact physical source spans;
// it does not grant the containing paragraph any ink or paint authority.
// [page, former physical-row pin, current owner, first box, exclusive end]
const currentSpans=[
 [1,5,5,0,1],[1,14,13,6,8],[2,22,21,0,1],
 [3,19,18,0,1],[3,29,23,0,1],[3,30,24,0,1],
 [4,13,13,0,1],[4,18,17,0,1],[4,21,19,0,1],[4,24,21,0,1],[4,25,21,1,2],
 [5,17,17,0,1],[5,21,21,0,1],[6,16,16,0,2],
 [7,25,24,1,2],[7,28,27,0,1],[7,30,29,0,1],[7,32,31,0,1],[7,35,34,0,1],[7,36,35,0,1],[7,39,38,0,2]
];
function physicalSpan(section,raw,p,ordinal){
 const pin=rows.find(r=>r[0]===p&&r[1]===ordinal),span=currentSpans.find(r=>r[0]===p&&r[1]===ordinal);assert.ok(pin&&span);
 const [, ,owner,start,end]=span,unit=section.units[owner-1],boxes=unit.boxes.slice(start,end),orig=boxes.map(b=>b.text).join(' ');
 assert.equal(boxes.length,end-start);assert.equal(H(orig),pin[2]);
 const lines=nativeOwnedLineIndicesForPage(section,owner-1,raw);assert.equal(lines.length,unit.boxes.length);
 assert.ok(lines.slice(start,end).every(line=>line.length&&line.every(Number.isSafeInteger)));
 // Require unique unchanged physical span, not a hash collision or a
 // replacement by a different owner. Include all other lines in protection.
 const matches=section.units.flatMap((u,i)=>u.boxes.flatMap((_,a)=>u.boxes.slice(a).flatMap((__,k)=>H(u.boxes.slice(a,a+k+1).map(b=>b.text).join(' '))===pin[2]?[[i+1,a,a+k+1]]:[])));
 assert.deepEqual(matches,[[owner,start,end]]);
 return {orig,boxes};
}
const trim=s=>s.replace(/\s/gu,'');
const rect=b=>[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.9];
const cross=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
// Current exact typed source-only owners with paired-label refusal. This is
// a native operator proof, not a claim of recovered ink or target placement.
const relativeCases=[
 [1,5,0,[105,109,113]],[6,16,0,[462]],[6,16,1,[465]],[7,36,0,[627,631]],
 [1,14,0,null],[4,24,0,null],[7,35,0,null]
];
function verifyRelativeLines(pg,raw,list,section,p){
 let admitted=0,held=0;
 for(const [,ordinal,k,expected] of relativeCases.filter(c=>c[0]===p)){
  const u=physicalSpan(section,raw,p,ordinal),box=u.boxes[k],v=pg.getViewport({scale:2.7});
  assert.ok(box);if(expected){assert.equal(box.styleRuns.length,1);assert.equal(box.styleRuns[0].text,box.text);}
  const low=box.y-box.h*.22,high=low+Math.ceil(box.h*1.12*2.7)/2.7,[l,t]=v.convertToViewportPoint(box.x,high),[r,b]=v.convertToViewportPoint(box.x+box.w+.4,low);
  const cfg={source:box.text,box,items:raw.items,list,ops:OPS,viewport:v,probe:[Math.floor(l),Math.floor(t),Math.ceil(r)-Math.floor(l),Math.ceil(b)-Math.floor(t)],top:t,bottom:b,width:Math.ceil(v.width),height:Math.ceil(v.height),resolveFont:name=>pg.commonObjs.get(name),rendererVersion:version};
  const plan=planNeutralNativeInk(cfg);
  if(!expected){assert.equal(plan,null);held++;continue;}
  assert.ok(plan);assert.deepEqual(list.fnArray.map((_,i)=>i).filter(i=>!plan.filter(i,list)),expected);assert.equal(plan.selected(),true);
  if(!(p===6&&k===1)){
   const terminal=list.argsArray[expected.at(-1)][0].at(-1),font=pg.commonObjs.get(sourceInkFont(list,expected,OPS).font);
   assert.equal(version,'6.5.438');assert.equal(terminal.unicode,' ');assert.equal(terminal.fontChar,' ');assert.equal(terminal.isSpace,true);assert.equal(terminal.isInFont,false);
   assert.equal(terminal.accent,null);assert.equal(terminal.isRotated,false);assert.equal(terminal.vmetric,undefined);assert.ok(Number.isFinite(terminal.width)&&terminal.width>=0);
   for(const key of ['missingFile','isInvalidPDFjsFont','isType3Font','vertical'])assert.equal(font[key],false);
   assert.equal(planNeutralNativeInk({...cfg,resolveFont:()=>null}),null);
   let staleFont=false;const fontPlan=planNeutralNativeInk({...cfg,resolveFont:name=>staleFont?null:pg.commonObjs.get(name)});
   assert.ok(fontPlan);staleFont=true;assert.equal(fontPlan.filter(expected[0],list),true);assert.equal(fontPlan.selected(),false);
  }
  const changed=structuredClone(list);changed.argsArray[expected[0]][0].find(x=>typeof x?.unicode==='string').unicode='X';
  const stale=planNeutralNativeInk(cfg);assert.equal(stale.filter(expected[0],changed),true);assert.equal(stale.selected(),false);admitted++;
 }return {admitted,held};
}
export async function verifyYaleInkDiagnosticSource(root){
 const filename=path.join(root,'fixtures','yale-kla-p7.pdf');assert.equal(await realpath(filename),filename);
 const bytes=await readFile(filename);assert.equal(H(bytes),'74d40a3588a7d5680a89357920155c187bb904dede174113593b8ba2abbe0a7c');
 const task=getDocument({data:new Uint8Array(bytes),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
 let native=0,blackTranscript=0,held=0,modeZero=0,alphaOldHeld=0,alphaOldReady=0,alphaPlanReady=0,alphaExpanded=0,relativeAdmitted=0,relativeHeld=0;
 try{const doc=await task.promise;for(let p=1;p<=7;p++){
  const pg=await doc.getPage(p),raw=await pg.getTextContent(),list=await pg.getOperatorList();
  const {section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS});
  const relative=verifyRelativeLines(pg,raw,list,section,p);relativeAdmitted+=relative.admitted;relativeHeld+=relative.held;
  const raster=rasterBounds(list,OPS),marks=pdfVectorMarks(list,OPS),lookup=indexPdfPageFonts(raw.items);
  for(const r of yaleAlphaCases.filter(r=>r.page===p)){
   const itemMatches=raw.items.filter(i=>typeof i.str==='string'&&H(i.str)===r.source);assert.equal(itemMatches.length,1);
   const i=itemMatches[0],v=pg.getViewport({scale:2.7}),width=Math.ceil(v.width),height=Math.ceil(v.height),box={text:i.str,x:i.transform[4],y:i.transform[5],w:i.width,h:i.height};
   const low=box.y-box.h*.22,high=low+Math.ceil(box.h*1.12*2.7)/2.7,[left,top]=v.convertToViewportPoint(box.x,high),[right,bottom]=v.convertToViewportPoint(box.x+box.w,low);
   const owned=[Math.floor(left),Math.floor(top),Math.ceil(right)-Math.floor(left),Math.ceil(bottom)-Math.floor(top)];assert.deepEqual(owned,r.owned);
   const probe=coverYaleOwnedProbe(r.probe,owned,width,height);assert.ok(probe);
   const cfg={source:i.str,box,items:raw.items,list,ops:OPS,viewport:v,top,bottom,width,height};
   const old=planNeutralNativeInk({...cfg,probe:r.probe}),expanded=planNeutralNativeInk({...cfg,probe});
   if(JSON.stringify(probe)!==JSON.stringify(r.probe)){alphaExpanded++;assert.equal(old,null);alphaOldHeld++;}
   else{assert.ok(old);alphaOldReady++;}
   assert.ok(expanded);assert.deepEqual(expanded.owned,owned);alphaPlanReady++;
  }

  let color='#000000',mode=0,stack=[],shows=[];
  for(let i=0;i<list.fnArray.length;i++){
   const op=list.fnArray[i],arg=list.argsArray[i];
   if(op===OPS.save)stack.push([color,mode]);
   else if(op===OPS.restore){assert.ok(stack.length);[color,mode]=stack.pop();}
   else if(op===OPS.setFillRGBColor)color=arg[0];
   else if(op===OPS.setTextRenderingMode)mode=arg[0];
   else if(op===OPS.showText){const text=trim(arg[0].map(x=>x?.unicode||'').join(''));if(text)shows.push({color,mode,text});}
  }
  for(const [,ordinal,digest] of rows.filter(r=>r[0]===p)){
   const unit=physicalSpan(section,raw,p,ordinal);assert.equal(H(unit.orig),digest);
   for(const b of unit.boxes){assert.equal(!!b.noOverlay,false);assert.ok(b.styleRuns.length);
    for(const run of b.styleRuns){assert.deepEqual(pdfFontTraits(pg.commonObjs.get(lookup(run))),{bold:false,italic:false});}
    const mask=rect(b);assert.ok(!raster.some(r=>cross(mask,r)));assert.ok(!marks.some(r=>cross(mask,r.box)));
    assert.ok(!section.units.flatMap(u=>u.boxes.filter(other=>!unit.boxes.includes(other)).map(rect)).some(r=>cross(mask,r)));
   }
   native++;const needle=trim(unit.orig),matches=[];
   for(let a=0;a<shows.length;a++){let text='';for(let z=a;z<Math.min(a+20,shows.length);z++){
    text+=shows[z].text;
    if(text===needle){matches.push(shows.slice(a,z+1));break;}
    if(!needle.startsWith(text))break;
   }}
   if(matches.length===1&&matches[0].every(r=>r.color==='#000000')){
    blackTranscript++;if(matches[0].every(r=>r.mode===0))modeZero++;
   }else{assert.ok((p===1&&ordinal===14)||(p===4&&ordinal===13));held++;}
  }pg.cleanup();
 }}finally{await task.destroy();}
 assert.equal(native,21);assert.equal(blackTranscript,19);assert.equal(held,2);
 assert.equal(alphaOldHeld,1);assert.equal(alphaOldReady,2);assert.equal(alphaPlanReady,3);assert.equal(alphaExpanded,1);
 assert.equal(relativeAdmitted,4);assert.equal(relativeHeld,3);
 return {relativeAdmitted,relativeHeld,native,blackTranscript,held,modeZero,alphaOldHeld,alphaOldReady,alphaPlanReady,alphaExpanded,sourceOnly:true,actualInk:false,actualPaint:false};
}
