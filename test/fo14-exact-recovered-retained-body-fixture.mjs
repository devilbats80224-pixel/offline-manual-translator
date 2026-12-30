import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {captureSplitClipNativePage,bindSplitClipNativePage,prepareSplitClipNativeInputs,readSplitClipNativeInput} from '../src/native-split-clip-runtime.mjs';
import {prepareExactRecoveredRetainedBodyReading} from '../src/exact-recovered-retained-body-reading.mjs';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
const edition='6b257c08507a149d252142216543f372a3c835b7af2f9fb9fba6625834a596e7',bytes=new Uint8Array(await readFile(process.argv[2])),base={useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS};
assert.equal(createHash('sha256').update(bytes).digest('hex'),edition);
const t=getDocument({...base,data:bytes.slice()});
try{
 const pdf=await t.promise,sections=[];let candidate;
 for(let i=1;i<=pdf.numPages;i++){const pg=await pdf.getPage(i),raw=await pg.getTextContent(),{section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p:i,OPS});sections.push(section);if(i===2)candidate=captureSplitClipNativePage({section,items:raw.items,list:await pg.getOperatorList(),OPS});pg.cleanup();}
 const doc={fileDigest:edition,sections},revision=['exact'],terms=parseGlossary(defaultTerms('fab'));assert.ok(bindSplitClipNativePage(candidate,doc,edition));
 const tokens=await prepareSplitClipNativeInputs({candidate,doc,section:sections[1],edition,source:bytes,OPS,revision,readRevision:()=>revision,current:()=>true,open:(data,extra)=>getDocument({...base,...extra,data})});
 const out=[];for(const i of [5,9,11,12,13]){const unit=sections[1].units[i],token=tokens.find(t=>readSplitClipNativeInput(t,doc,2,unit)),args={token,doc,page:2,unit,terms,current:()=>true,blocked:()=>false};
  const r=prepareExactRecoveredRetainedBodyReading(args);assert.ok(r?.current(),'exact current reading '+i);assert.equal(r.paintAuthority,false);assert.equal(r.saveAuthority,false);assert.ok(!r.source.includes('\ufffd'));assert.ok(prepareExactRecoveredRetainedBodyReading({...args,blocked:()=>true})===null);assert.ok(prepareExactRecoveredRetainedBodyReading({...args,unit:sections[1].units[0]})===null);
  out.push([i,r.sourceSHA,r.targetSHA]);if(i===5)assert.match(r.text,/氣體盒/);
  const prior=terms.get('chamber');terms.set('chamber','其他');assert.equal(r.current(),false);if(prior===undefined)terms.delete('chamber');else terms.set('chamber',prior);assert.equal(r.current(),false);
 }
 console.log(JSON.stringify({sourceSHA:edition,actualRecovered:out,sourceRenders:0,modelCalls:0,paintAuthority:false}));
}finally{await t.destroy();}
