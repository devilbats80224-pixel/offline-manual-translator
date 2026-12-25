// Exact authorized original source proof only; no page raster, browser,
// model, output publication or assertion that a translated PDF was produced.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {PDFDocument,PDFName,PDFArray,PDFDict,PDFRef} from 'pdf-lib';
import {readFile} from 'node:fs/promises';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {prepareAtomicPrimaryNativeSource,atomicPrimaryNativeSourceCurrent} from '../src/pdf-native-primary-group-source.mjs';
import {readNativePageResourceWitness,sameAtomicPrimaryNonselectedPages,sameAtomicPrimaryResourceSubset} from '../src/pdf-native-resource-witness.mjs';
import {prepareDisplayBoundPageOmission,prepareAtomicPrimarySourceOmission} from '../src/pdf-native-scoped-omission.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),N=PDFName.of;
const open=(data,extra={})=>getDocument({data,isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS,...extra});
// Structural regression only: actual exact original resource graph and
// independently embedded invented 1x1 images. No page/native pixel render.
async function verifyAtomicPrimaryResourceProjection(source,omitted){
 const original=await PDFDocument.load(source),d=await PDFDocument.load(omitted),p=d.getPage(6);
 const code=await readFile(new URL('../src/pdf-native-mixed-primary-carrier.mjs',import.meta.url),'utf8');
 const extract=(start,end,keys,values)=>new Function(...keys,code.slice(code.indexOf(start),code.indexOf(end))+'return '+start.split('(')[0].replace('function ','')+';')(...values);
 const restore=extract('function restoreGeneratedEmptyAtomicAnnots(','// This is candidate construction',['PDFArray','N'],[PDFArray,N]);
 const attach=extract('function attachMixedOccurrenceCarrier(','// Raw independently reopened proof',['PDFDict','N','hex'],[PDFDict,N,(v,n)=>v.toString(16).toUpperCase().padStart(n,'0')]);
 assert.equal(p.node.has(N('Annots')),false);
 const props=p.node.Resources().clone(d.context);props.set(N('XObject'),d.context.obj({}));p.node.set(N('Resources'),props);
 const lines=[];
 for(let i=0;i<3;i++){
  const img=await d.embedPng(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aN1sAAAAASUVORK5CYII=','base64'));
  p.drawImage(img,{x:20,y:30+i,width:1,height:1});
  lines.push({box:[20,30+i,20.25,30.25+i],localized:'A中',glyphs:[{text:'A',advance:400},{text:'中',advance:1000}],placement:{x:20,y:30+i,size:10}});
 }
 const generated=p.node.get(N('Annots'));assert.ok(generated instanceof PDFArray);assert.equal(generated.size(),0);
 const oldVisible=await PDFDocument.load(await d.save({useObjectStreams:false}));
 assert.equal(await sameAtomicPrimaryResourceSubset(original,oldVisible,7,lines),false,'prior real PDF-lib empty annotation normalization remains forbidden in output');
 // A genuine annotation or even indirect empty array is never deleted.
 const invalid=await PDFDocument.load(await d.save({useObjectStreams:false})),invalidPage=invalid.getPage(6);invalidPage.node.set(N('Annots'),invalid.context.obj([invalid.context.register(invalid.context.obj({Type:'Annot',Subtype:'Text',Rect:[1,1,3,3]}))]));
 const annot=invalidPage.node.get(N('Annots'));assert.equal(restore(invalidPage),false);assert.equal(invalidPage.node.get(N('Annots')),annot);
 invalidPage.node.set(N('Annots'),invalid.context.register(invalid.context.obj([])));const indirect=invalidPage.node.get(N('Annots'));assert.equal(restore(invalidPage),false);assert.equal(invalidPage.node.get(N('Annots')),indirect);
 assert.equal(restore(p),true);assert.equal(p.node.has(N('Annots')),false);
 const visibleBytes=await d.save({useObjectStreams:false}),visible=await PDFDocument.load(visibleBytes),page=visible.getPage(6),r=page.node.Resources(),origin=original.getPage(6).node.Resources();
 for(const key of ['Font','ExtGState']){assert.ok(origin.get(N(key)) instanceof PDFRef);assert.ok(r.get(N(key)) instanceof PDFDict);assert.equal(String(visible.context.lookup(origin.get(N(key)))),String(r.get(N(key))));}
 assert.equal(await sameAtomicPrimaryResourceSubset(original,visible,7,lines),true,'exact retained original reference graph');
 assert.equal(await sameAtomicPrimaryNonselectedPages(original,visible,7),true);
 const contents=page.node.get(N('Contents')),refs=contents instanceof PDFArray?contents.asArray():[contents],codes=lines.map((l,i)=>attach(visible,page,l,i));assert.ok(codes.every(Boolean));
 page.node.set(N('Contents'),visible.context.obj([...refs,visible.context.register(visible.context.flateStream(codes.join('')))]));
 const finalBytes=await visible.save({useObjectStreams:false}),final=await PDFDocument.load(finalBytes);
 assert.equal(await sameAtomicPrimaryResourceSubset(original,final,7,lines,true),true);assert.equal(await sameAtomicPrimaryNonselectedPages(original,final,7),true);
 for(const mutate of [
  (x,q)=>x.context.lookup(origin.get(N('Font'))).delete(N('R12')),
  (x,q)=>q.lookup(N('Font')).delete(N('R12')),
  (x,q)=>q.set(N('Font'),x.context.register(q.lookup(N('Font')).clone(x.context))),
  (x,q)=>q.lookup(N('ExtGState')).set(N('Foreign'),x.context.register(x.context.obj({Type:'ExtGState',ca:0,CA:0}))),
  (x,q)=>x.context.lookup(origin.get(N('ExtGState'))).set(N('Unknown'),x.context.obj(1)),
  (x,q)=>q.lookup(N('Font')).set(N('R12'),x.context.register(x.context.obj({Type:'Font',Subtype:'Type1'}))),
 ]){
  const changed=await PDFDocument.load(finalBytes);mutate(changed,changed.getPage(6).node.Resources());
  assert.equal(await sameAtomicPrimaryResourceSubset(original,changed,7,lines,true),false);
 }
 return {resourceProjection:2,resourceProjectionNegatives:9};
}
export async function verifyAtomicPrimaryNativeSource({args,entry}){
 if(entry?.semanticRole!=='reticle-unload-ui-pair-v1')return {groups:0,negatives:0};
 const source=new Uint8Array(args.source),sourceSha=entry.edition,section=args.section;
 const request={pageNumber:section.p,view:section.view.viewBox.slice(),rows:entry.primaryGroups[0].rows.map(r=>({rowIndex:r.index,original:section.units[r.index].orig,localized:r.target,boxes:section.units[r.index].boxes.map(({x,y,w,h})=>({x,y,w,h}))}))};
 const input={source,sourceSha,request,open,OPS};
 const plan=await prepareAtomicPrimaryNativeSource(input);assert.ok(plan,'exact complete group native source omission + mixed native style');
 assert.equal(plan.paintAuthority,false);assert.equal(plan.visualAccepted,false);assert.equal(plan.sourceOnly,true);assert.equal(H(source),sourceSha);
 assert.deepEqual(plan.omitted.binding.soleOverprintModeResourceClosure,{digest:'eab1dec4551afc01e6ee9cea4e187fa3d8112b3decabd07319965909b23b7a83',refs:18,bytes:17535});
 assert.deepEqual(plan.omitted.binding.sourceStyles.map(g=>g.map(r=>r.operatorIndex)),[[170,172,175,178,181],[186,189,192,195],[200,202]]);
 assert.equal(plan.omitted.binding.operators,11);assert.equal(H(plan.omitted.bytes),plan.omitted.binding.sha);
 assert.deepEqual(plan.members.map(m=>[m.rowIndex,m.sourceSHA,m.targetSHA,m.scopes.length]),entry.primaryGroups[0].rows.map((r,i)=>[r.index,r.sourceSHA,r.targetSHA,i+1]));
 assert.deepEqual(plan.members.map(m=>m.spans.map(s=>[s.start,s.end,s.sourceSHA.slice(0,8)])),[[[22,31,'35f9896e'],[40,47,'d440eff3']],[[13,37,'61f32a51'],[56,62,'4ac709aa']]]);
 for(const m of plan.members)for(const span of m.spans){assert.equal(H(m.target.slice(span.start,span.end)),span.sourceSHA);assert.equal(span.bold,true);assert.equal(span.italic,false);}
 const projection=await verifyAtomicPrimaryResourceProjection(source,plan.omitted.bytes);
 const rest=await readNativePageResourceWitness({document:await PDFDocument.load(plan.omitted.bytes),pageNumber:7,ordered:true,soleOverprintModeResources:true});assert.deepEqual(rest.soleOverprintModeResourceClosure,plan.omitted.binding.soleOverprintModeResourceClosure);
 assert.equal(await sameAtomicPrimaryNonselectedPages(await PDFDocument.load(source),await PDFDocument.load(plan.omitted.bytes),7),true);
 const badOther=await PDFDocument.load(plan.omitted.bytes),other=badOther.getPage(0);other.node.set(N('Contents'),badOther.context.register(badOther.context.flateStream('q Q')));
 assert.equal(await sameAtomicPrimaryNonselectedPages(await PDFDocument.load(source),badOther,7),false);
 assert.equal(atomicPrimaryNativeSourceCurrent(plan),true);const byte=plan.omitted.bytes[0];plan.omitted.bytes[0]^=1;assert.equal(atomicPrimaryNativeSourceCurrent(plan),false);plan.omitted.bytes[0]=byte;assert.equal(atomicPrimaryNativeSourceCurrent(plan),false);
 const changed=mutate=>{const r=structuredClone(request);mutate(r);return r;};let negatives=2;
 for(const r of [changed(r=>r.rows.pop()),changed(r=>r.rows.reverse()),changed(r=>r.rows[1].localized=r.rows[0].localized),changed(r=>r.rows[0].original+='x'),changed(r=>r.rows[0].boxes[0].x+=.01),changed(r=>r.rows[1].boxes.pop()),changed(r=>r.pageNumber=6),changed(r=>r.view[2]+=1)]){assert.equal(await prepareAtomicPrimaryNativeSource({...input,request:r}),null);negatives++;}
 const bad=source.slice();bad[0]^=1;assert.equal(await prepareAtomicPrimaryNativeSource({...input,source:bad}),null);negatives++;
 let calls=0;const getter=changed(()=>{});Object.defineProperty(getter.rows[0].boxes[0],'x',{get(){calls++;return 0;},enumerable:true});assert.equal(await prepareAtomicPrimaryNativeSource({...input,request:getter}),null);assert.equal(calls,0);negatives++;
 const live=changed(()=>{}),pending=prepareAtomicPrimaryNativeSource({...input,request:live});live.rows[0].boxes[0]={...live.rows[0].boxes[0]};assert.equal(await pending,null);negatives++;
 const sourceLive=source.slice(),stale=prepareAtomicPrimaryNativeSource({...input,source:sourceLive});sourceLive[0]^=1;assert.equal(await stale,null);negatives++;
 // A read-only source proof from exact direct graphics defaults is not an
 // unknown ExtGState exemption. Verify representative actual resource drift
 // in memory, without rewriting the original or any private data.
 for(const mutation of [
  (d,p,s)=>s.set(N('OP'),d.context.obj(true)),(d,p,s)=>s.set(N('ca'),d.context.obj(.5)),(d,p,s)=>s.set(N('OPM'),d.context.obj(0)),
  (d,p,s)=>p.node.Resources().lookup(N('ExtGState')).set(N('Extra'),d.context.register(s)),
  (d,p)=>p.node.Resources().set(N('XObject'),d.context.obj({})),(d,p)=>p.node.set(N('Group'),d.context.obj({S:'Transparency'})),
  (d,p)=>p.node.set(N('Annots'),d.context.obj([]))]){
  const d=await PDFDocument.load(source),p=d.getPage(6),s=p.node.Resources().lookup(N('ExtGState')).lookup(N('R7'));mutation(d,p,s);
  assert.equal(await readNativePageResourceWitness({document:d,pageNumber:7,ordered:true,soleOverprintModeResources:true}),null);negatives++;
 }
 // Preserve all blank quote operands; nonblank quote, arbitrary Tr and
 // source resource drift cannot borrow the actual numeric omission proof.
 const original=await PDFDocument.load(source),w=await readNativePageResourceWitness({document:original,pageNumber:7,ordered:true,soleOverprintModeResources:true});
 const raw=Array.from(w.decodedBytes,b=>String.fromCharCode(b)).join('');
 const scopes=plan.omitted.binding.scopes,targets=section.units.slice(16,18).flatMap(u=>u.boxes.map(b=>b.text)).map((original,i)=>({original,scope:scopes[i]}));
 assert.equal(await prepareDisplayBoundPageOmission({source,sourceSha,pageNumber:7,displayRotation:0,targets,open,OPS}),null,'old generic source route remains held');negatives++;
 assert.equal(await readNativePageResourceWitness({document:original,pageNumber:7,ordered:true}),null,'old generic resource witness remains held');negatives++;
 for(const modify of [t=>t.replace("( )'","(X)'"),t=>t.replace("( )'",'0 Tr ( ) Tj')]){
  const d=await PDFDocument.load(source),p=d.getPage(6),text=modify(raw);assert.notEqual(text,raw);
  p.node.set(N('Contents'),d.context.register(d.context.flateStream(Uint8Array.from(text,c=>c.charCodeAt(0)))));
  const b=await d.save({useObjectStreams:false});assert.equal(await prepareAtomicPrimarySourceOmission({source:b,sourceSha:H(b),pageNumber:7,displayRotation:0,targets,open,OPS}),null);negatives++;
 }
 return {groups:1,negatives,...projection};
}
