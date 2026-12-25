// Exact authorized original source proof only; no page raster, browser,
// model, output publication or assertion that a translated PDF was produced.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {PDFDocument,PDFName} from 'pdf-lib';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {prepareAtomicPrimaryNativeSource,atomicPrimaryNativeSourceCurrent} from '../src/pdf-native-primary-group-source.mjs';
import {readNativePageResourceWitness,sameAtomicPrimaryNonselectedPages} from '../src/pdf-native-resource-witness.mjs';
import {prepareDisplayBoundPageOmission,prepareAtomicPrimarySourceOmission} from '../src/pdf-native-scoped-omission.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),N=PDFName.of;
const open=(data,extra={})=>getDocument({data,isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:VerbosityLevel.ERRORS,...extra});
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
 return {groups:1,negatives};
}
