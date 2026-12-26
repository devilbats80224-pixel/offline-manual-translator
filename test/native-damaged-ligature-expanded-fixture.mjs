import assert from 'node:assert/strict';
import {readFile,realpath} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {captureSplitClipNativePage,bindSplitClipNativePage,prepareSplitClipNativeInputs,readSplitClipNativeInput,translateSplitClipLogicalInput,readSplitClipLogicalOutcome} from '../src/native-split-clip-runtime.mjs';
import {verifiedEmbeddedBoldTi} from '../src/native-embedded-ti-constituent.mjs';
import {recoveredMaintenanceReading} from '../src/recovered-maintenance-reading.mjs';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {expandedDamagedGlyphRows} from './native-damaged-ligature-expanded-pins.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');

export async function verifyExpandedDamagedGlyphFixture(root){
 assert.equal(H(await readFile(path.join(root,'manifest.json'))),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');
 let sourceRows=0,translated=0,opens=0,closes=0,providerCalls=0,negatives=0;
 const terms=parseGlossary(defaultTerms('fab'));
 for(const [id,edition,records] of expandedDamagedGlyphRows){
  const file=path.join(root,'fixtures',id+'.pdf');assert.equal(await realpath(file),file);
  const bytes=new Uint8Array(await readFile(file));assert.equal(H(bytes),edition);
  const base={useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS};
  const active=getDocument({...base,data:bytes.slice()}),sections=[],candidates=new Map();
  try{
   const pdf=await active.promise;
   for(let p=1;p<=pdf.numPages;p++){
    const pg=await pdf.getPage(p),raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS});
    sections.push(section);
    if(records.some(r=>r[0]===p))candidates.set(p,captureSplitClipNativePage({section,items:raw.items,list:await pg.getOperatorList(),OPS}));
    pg.cleanup();
   }
   const doc={fileDigest:edition,sections},revision=['exact'];
   for(const [p,candidate] of candidates){
    assert.ok(candidate&&bindSplitClipNativePage(candidate,doc,edition));
    const tokens=await prepareSplitClipNativeInputs({candidate,doc,section:sections[p-1],edition,source:bytes,OPS,revision,readRevision:()=>revision,current:()=>true,open(data,extra){
     assert.equal(extra.fontExtraProperties,true);opens++;
     const task=getDocument({...base,...extra,data});
     return {promise:task.promise,destroy(){closes++;return task.destroy();}};
    }});
    for(const [_,ordinal,original,recovered,expected] of records.filter(r=>r[0]===p)){
     const unit=sections[p-1].units[ordinal-1];assert.equal(H(unit.orig),original);
     const matches=tokens.filter(t=>readSplitClipNativeInput(t,doc,p,unit));
     assert.equal(matches.length,1,'unique reconstructed source required');
     const proof=readSplitClipNativeInput(matches[0],doc,p,unit);
     assert.equal(proof.sourceSHA,recovered);assert.equal(H(proof.source),recovered);
     assert.equal(proof.sourceOnly,true);assert.equal(proof.paintAuthority,false);assert.equal(proof.automaticStore,false);
     assert.ok(!proof.source.includes('\ufffd')&&unit.orig.includes('\ufffd'));sourceRows++;
     if(expected===null){assert.equal(recoveredMaintenanceReading(proof.source),null);continue;}
     const context={documentDigest:edition,sourcePage:p,nativePageLines:sections[p-1].units.map(u=>u.text),nativeDocumentLines:sections.slice(0,2).flatMap(s=>s.units.map(u=>u.text)),maintenanceContext:true};
     const reading=await translateSplitClipLogicalInput(matches[0],doc,p,unit,{terms,context,current:()=>true,translate:async()=>{providerCalls++;throw Error('deterministic reading must not invoke provider');}});
     assert.equal(reading?.targetSHA,expected);assert.equal(H(reading.text),expected);assert.equal(readSplitClipLogicalOutcome(matches[0],doc,p,unit)?.state,'screened');
     assert.ok(reading.sourceOnly&&!reading.paintAuthority&&!reading.automaticStore&&!reading.semanticAccepted);assert.equal(unit.tr,null);translated++;
    }
   }
  }finally{await active.destroy();}
  // Original embedded Bold proof uses a real font from the independently
  // opened source, then refuses wrong actual CID, absent data/map, and
  // single-byte mutation of an authenticated glyph. No font bytes printed.
  if(negatives===0){
   const isolated=getDocument({...base,data:bytes.slice(),disableFontFace:true,fontExtraProperties:true});
   try{const page=await (await isolated.promise).getPage(1),list=await page.getOperatorList();let current=null,selected=null;
    for(const [i,op] of list.fnArray.entries()){
     const args=list.argsArray[i];if(op===OPS.setFont)current=args[0];
     if(op===OPS.showText){const g=args[0].find(g=>g?.unicode==='\ufffd'&&g.width===585);if(g){selected={g,font:page.commonObjs.get(current)};break;}}
    }
    assert.ok(selected&&verifiedEmbeddedBoldTi(selected.font,selected.g));
    const {font,g}=selected,proxy={fontExtraProperties:true,data:font.data,toFontChar:font.toFontChar};
    const badMap=new Map(font.toFontChar);badMap.set(0x19a,badMap.get(0x15d));
    for(const [f,bad] of [[{...proxy,fontExtraProperties:false},g],[{...proxy,data:null},g],[{...proxy,toFontChar:badMap},g],[proxy,{...g,originalCharCode:0x19a}],[proxy,{...g,fontChar:'i'}]]){
     assert.equal(verifiedEmbeddedBoldTi(f,bad),false);negatives++;
    }
    const bytes=font.data.slice(),v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),tables=new Map();
    for(let i=0;i<v.getUint16(4);i++){const a=12+16*i;tables.set(String.fromCharCode(...bytes.slice(a,a+4)),v.getUint32(a+8));}
    const a=tables.get('glyf')+v.getUint32(tables.get('loca')+0x19a*4);bytes[a+20]^=1;
    assert.equal(verifiedEmbeddedBoldTi({...proxy,data:bytes},g),false);negatives++;
   }finally{await isolated.destroy();}
  }
 }
 assert.equal(sourceRows,67);assert.equal(translated,47);assert.equal(opens,15);assert.equal(closes,opens);assert.equal(providerCalls,0);assert.equal(negatives,6);
 return {sourceRows,translated,providerCalls,opens,closes,negatives,sourceOnly:true,paintAuthority:false,automaticStore:false};
}
