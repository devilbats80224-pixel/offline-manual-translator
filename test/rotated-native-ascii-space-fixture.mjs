// Actual fixed original source only: normalization is lexical, never a
// claim that a decoded space has no visible ink. The hosted physical Save
// must still execute independent original/omitted/pixel/fit protections.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,realpath} from 'node:fs/promises';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {rotatedNativeFrame,sameRotatedAsciiSpaceSource,rotatedInheritedNativeFrame,sameRotatedInheritedNativeFrame,verifyRotatedInheritedNumericSource,rotatedInheritedNumericSourceCurrent} from '../src/rotated-native-frame.mjs';
import {createCanvas} from '@napi-rs/canvas';
import {rotatedNativeAsciiSpaceSource} from '../src/native-artwork-source.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const edition='d321224692b53902043c190366a761ac219177a4acf0c178db9c4462c36efc9c';
const cases=[
 [9,10,'acc4a8f3c58ba6ed93c377b78e5279898dc4f2feea69f3a77408e8dfa450d9e4',[203,206,209]],
 [11,8,'78cbce623ec351c3dcffd76e09b983c4cd731ba3d686270c90b8a3974bed88e7',[157]],
 [4,6,'02685356b42f8aa916dace8bd2d836b0631f868aba770c9d8fd3a4ce6210771b',null],
 [5,3,'6fc2fa934faece7b507d3af0a16dec82dac924ec61d3cc03204405791c19dcd6',null],
 [5,6,'a24e10fde71a121ae709d6d866e36dfce91ce464e196f718721d848cbd56d24d',null],
 [8,5,'0695b563acde461fc2f8d9aebccf35c7596ac458b8d8e067c602fb7b4e5f1578',null],
 [9,20,'994a1fdd1b4bf4e160975cb8e4fdb24b97c8a8cdcbb080e464b7ea0f507e242c',null],
];
export async function verifyRotatedNativeAsciiSpaceFixture(root){
 const file=path.join(root,'fixtures','foamtec-04.pdf');assert.equal(await realpath(file),file);
 const bytes=await readFile(file),manifest=await readFile(path.join(root,'manifest.json'));assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');assert.equal(H(bytes),edition);
 const task=getDocument({data:new Uint8Array(bytes),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});let admitted=0,held=0,negatives=0,inheritedSource=0,inheritedNegatives=0;
 try{const doc=await task.promise;for(const [p,ordinal,sourceSHA,expected] of cases){
  const pg=await doc.getPage(p),raw=await pg.getTextContent(),list=await pg.getOperatorList(),viewport=pg.getViewport({scale:2.7});assert.equal(pg.rotate,90);
  const {section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS}),u=section.units[ordinal-1];assert.equal(H(u.orig),sourceSHA);
  const read=(l=list,items=raw.items)=>rotatedNativeAsciiSpaceSource(u.orig,items,l,OPS,viewport,pg.rotate);
  assert.equal(rotatedNativeFrame(u.orig,raw.items,list,OPS,viewport,pg.rotate),null);
  const frame=read();if(!expected){assert.equal(frame,null);held++;
   if(p===9&&ordinal===20){
    // Exact held source: the old classifier has no local font, even though
    // the earlier balanced graphics state's font, native width and next TD
    // reset are independently recoverable. Use actual bounded display list,
    // never an equivalence between analysis and display image identifiers.
    const resolveFont=id=>pg.commonObjs.has(id)?pg.commonObjs.get(id):null;
    const inherited=(l=list,items=raw.items)=>rotatedInheritedNativeFrame(u.orig,items,l,OPS,viewport,pg.rotate,resolveFont);
    const exact=inherited();assert.ok(exact?.inheritedFont&&exact.only===290);assert.deepEqual(exact.rect,[439,1498,1766,1559]);
    const unknown=list.argsArray[290][0].filter(g=>g.isInFont===false);assert.equal(unknown.length,8);assert.ok(unknown.every(g=>g.unicode===' '&&g.isSpace===false&&typeof g.fontChar==='string'&&g.fontChar.trim()));
    const changed=(i,v)=>{const a=list.argsArray.slice();a[i]=v;return {...list,argsArray:a};};
    const owner=raw.items.find(i=>i.str===u.orig),glyphs=list.argsArray[290][0];
    for(const [l,items] of [[changed(176,[list.argsArray[176][0],17]),raw.items],[changed(292,[0,-22]),raw.items],[changed(290,[[{...glyphs[0],isInFont:false},...glyphs.slice(1)]]),raw.items],[list,[...raw.items,owner]],[list,raw.items.map(v=>v===owner?{...v,width:v.width+.001}:v)]]){assert.equal(inherited(l,items),null);inheritedNegatives++;}
    const foreign=changed(31,['foreign']);assert.equal(sameRotatedInheritedNativeFrame(exact,list,foreign),false);assert.equal(sameRotatedInheritedNativeFrame({...exact},list,list),false);const priorWidth=owner.width;try{owner.width+=.001;assert.equal(sameRotatedInheritedNativeFrame(exact,list,list),false);}finally{owner.width=priorWidth;}inheritedNegatives+=3;
    for(const change of ['missing','replacement','vertical','type3','matrix']){
     const font=resolveFont(owner.fontName),controlled={vertical:font.vertical,isType3Font:font.isType3Font,fontMatrix:[...font.fontMatrix]};
     let resolved=change==='missing'||change==='replacement'?font:controlled;
     const resolver=id=>id===owner.fontName?resolved:resolveFont(id),candidate=rotatedInheritedNativeFrame(u.orig,raw.items,list,OPS,viewport,pg.rotate,resolver);assert.ok(candidate);
     if(change==='missing')resolved=null;
     else if(change==='replacement')resolved={vertical:false,isType3Font:false,fontMatrix:[...font.fontMatrix]};
     else if(change==='vertical')controlled.vertical=true;
     else if(change==='type3')controlled.isType3Font=true;
     else controlled.fontMatrix[0]=.002;
     assert.equal(sameRotatedInheritedNativeFrame(candidate,list,list),false);
     resolved=change==='missing'||change==='replacement'?font:controlled;controlled.vertical=false;controlled.isType3Font=false;controlled.fontMatrix[0]=.001;
     assert.equal(sameRotatedInheritedNativeFrame(candidate,list,list),false);inheritedNegatives++;
    }
    const [l,t,r,b]=exact.rect,c=createCanvas(r-l+16,b-t+16);let display=null;
    try{await pg.render({canvas:c,viewport,transform:[1,0,0,1,8-l,8-t],background:'white',operationsFilter:(i,actual)=>{if(i===290)display=actual;return true;}}).promise;}finally{c.width=c.height=0;}
    assert.ok(display?.lastChunk);const selected=inherited(display);assert.ok(selected?.inheritedFont&&selected.only===exact.only);
    let current=true;const open=(data,extra={})=>getDocument({data,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS,...extra});
    const receipt=await verifyRotatedInheritedNumericSource({frame:selected,source:new Uint8Array(bytes),sourceSha:edition,page:pg,items:raw.items,list:display,ops:OPS,open,createCanvas,current:()=>current,resolveFont});
    assert.ok(receipt?.sourceOnly&&receipt.paintAuthority===false);assert.deepEqual(receipt.scales,[1,1.8,2.7,4,5]);assert.equal(receipt.numericSHA,'b0a05e63ff02790cce21504e6f5f096989b81f707e8e78eac8aa24c50b09c86a');
    assert.equal(rotatedInheritedNumericSourceCurrent(receipt,selected,display),true);assert.equal(rotatedInheritedNumericSourceCurrent({...receipt},selected,display),false);current=false;assert.equal(rotatedInheritedNumericSourceCurrent(receipt,selected,display),false);current=true;assert.equal(rotatedInheritedNumericSourceCurrent(receipt,selected,display),false);inheritedNegatives+=3;inheritedSource++;
   }
   continue;}
  assert.ok(frame?.normalizedAsciiSpaces&&frame.stateBound);assert.deepEqual(frame.group??[frame.only],expected);admitted++;
  const glyphs=expected.flatMap(i=>list.argsArray[i][0]).filter(x=>typeof x!=='number');assert.ok(glyphs.some(x=>x.unicode===' '&&x.isSpace===false&&x.isInFont===false));
  assert.equal(glyphs.map(x=>x.unicode).join('').trim().replace(/ {2,}/gu,' '),u.orig);
  const owner=raw.items.find(x=>x.str?.trim()===u.orig);assert.ok(owner);assert.equal(read(list,[...raw.items,owner]),null);negatives++;
  const drift=structuredClone(list);drift.argsArray[expected[0]][0][0].width+=1;assert.equal(sameRotatedAsciiSpaceSource(frame,list,drift),false);negatives++;
  const clipped=structuredClone(list);clipped.fnArray.splice(expected[0],0,OPS.clip);clipped.argsArray.splice(expected[0],0,[]);assert.equal(read(clipped),null);negatives++;
  pg.cleanup();
 }}finally{await task.destroy();}
 assert.equal(admitted,2);assert.equal(held,5);assert.equal(negatives,6);assert.equal(inheritedSource,1);assert.equal(inheritedNegatives,16);return {edition,admitted,held,negatives,inheritedSource,inheritedNegatives,inheritedActualSourceCrop:true,sourceOnly:true,actualInk:false,actualPaint:false};
}
