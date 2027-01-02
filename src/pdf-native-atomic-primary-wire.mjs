// Typed private-worker contract. Canonical native-only groups may be proposed;
// the source, style, omission, pixels and current host are independently proved.
import catalog from './public-reconstructed-body-catalog.json' with {type:'json'};
import {exactSourceSHA256 as sha} from './bounded-source-sha.mjs';
const data=(o,keys)=>o&&Object.getPrototypeOf(o)===Object.prototype&&Reflect.ownKeys(o).length===keys.length&&keys.every(k=>Object.hasOwn(Object.getOwnPropertyDescriptor(o,k)??{},'value'));
const dense=(a,min,max=min)=>Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&a.length>=min&&a.length<=max&&Reflect.ownKeys(a).length===a.length+1&&Array.from({length:a.length},(_,i)=>Object.getOwnPropertyDescriptor(a,String(i))).every(d=>d&&Object.hasOwn(d,'value'));
const num=n=>typeof n==='number'&&Number.isFinite(n);
const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
const hash=s=>typeof s==='string'&&/^[a-f0-9]{64}$/u.test(s);
const box=q=>dense(q,4)&&q.every(num)&&q[0]<q[2]&&q[1]<q[3];
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const scope=b=>[b.x,b.y-b.h*.22,b.x+b.w,b.y+b.h*.88];
const overlap=(a,b)=>Math.min(a[2],b[2])>Math.max(a[0],b[0])&&Math.min(a[3],b[3])>Math.max(a[1],b[1]);
export function atomicPrimaryWireRequest(edition,p){
 try{
  if(!hash(edition)||!data(p,['pageNumber','view','displayRotation','atomicPrimary','rows'])||!int(p.pageNumber,1,Number.MAX_SAFE_INTEGER)||p.displayRotation!==0||!box(p.view)||
   !data(p.atomicPrimary,['group','revision'])||!int(p.atomicPrimary.revision,0,Number.MAX_SAFE_INTEGER)||!dense(p.rows,2,Number.MAX_SAFE_INTEGER))return null;
  const matched=catalog.filter(e=>e.edition===edition&&e.page===p.pageNumber&&['reticle-unload-ui-pair-v1','reticle-unload-ui-whole-v1'].includes(e.semanticRole))
    .flatMap(e=>(e.primaryGroups??[]).map((g,i)=>({g,id:'public-primary-'+edition+':'+p.pageNumber+':'+i}))).filter(x=>x.id===p.atomicPrimary.group);
  if(matched.length!==1||matched[0].g.rows.length!==p.rows.length)return null;
  const rows=[],scopes=[];
  for(const [i,r] of p.rows.entries()){
   const expected=matched[0].g.rows[i];
   if(!data(r,['rowIndex','original','localized','boxes'])||r.rowIndex!==expected.index||expected.literal!==false||typeof r.original!=='string'||!r.original.length||
    typeof r.localized!=='string'||!r.localized.length||sha(r.original)!==expected.sourceSHA||sha(r.localized)!==expected.targetSHA||r.localized!==expected.target||!dense(r.boxes,1,Number.MAX_SAFE_INTEGER))return null;
   const boxes=[];
   for(const b of r.boxes){if(!data(b,['x','y','w','h'])||![b.x,b.y,b.w,b.h,b.x+b.w,b.y+b.h].every(num)||b.w<=0||b.h<=0)return null;
    const q=scope(b);if(!box(q)||q[0]<p.view[0]||q[1]<p.view[1]||q[2]>p.view[2]||q[3]>p.view[3]||scopes.some(t=>overlap(t,q)))return null;scopes.push(q);boxes.push({x:b.x,y:b.y,w:b.w,h:b.h});}
   rows.push({rowIndex:r.rowIndex,original:r.original,localized:r.localized,boxes});
  }
  return {request:{pageNumber:p.pageNumber,view:p.view.slice(),rows},scopes,atomicPrimary:{group:p.atomicPrimary.group,revision:p.atomicPrimary.revision}};
 }catch{return null;}
}
export function atomicPrimaryWireProof(p,edition,scopes,proofs,receipt){
 try{
  const wire=atomicPrimaryWireRequest(edition,p);if(!wire||!dense(scopes,wire.scopes.length)||scopes.some(q=>!box(q))||!same(scopes,wire.scopes)||
   !data(receipt,['group','revision','members','lines','sourceOnly','hostAdmitted','paintAuthority'])||receipt.group!==wire.atomicPrimary.group||receipt.revision!==wire.atomicPrimary.revision||receipt.sourceOnly!==true||receipt.hostAdmitted!==false||receipt.paintAuthority!==false||
   !dense(receipt.members,p.rows.length)||!dense(receipt.lines,scopes.length)||!dense(proofs,2))return null;
  let ix=0;for(const [i,r] of p.rows.entries()){
   const m=receipt.members[i];if(!data(m,['rowIndex','sourceSHA','targetSHA','scopes','boldSpans'])||m.rowIndex!==r.rowIndex||m.sourceSHA!==sha(r.original)||m.targetSHA!==sha(r.localized)||m.scopes!==r.boxes.length||!int(m.boldSpans,1,r.localized.length))return null;
   let offset=0;for(const b of r.boxes){
    const l=receipt.lines[ix++];if(!data(l,['rowIndex','targetSHA','chars','width','placement','advances'])||l.rowIndex!==r.rowIndex||!int(l.chars,1,r.localized.length-offset)||!hash(l.targetSHA)||sha(r.localized.slice(offset,offset+l.chars))!==l.targetSHA||
     !num(l.width)||l.width<=0||!data(l.placement,['x','y','size'])||![l.placement.x,l.placement.y,l.placement.size].every(num)||l.placement.size<=0||!dense(l.advances,l.chars)||l.advances.some(x=>!int(x,0,Number.MAX_SAFE_INTEGER)))return null;
    const q=scope(b),{x,y,size}=l.placement;if(x<q[0]||x+l.width>q[2]||y-size*.2<q[1]||y+size*.9>q[3]||Math.abs(l.width-l.advances.reduce((a,v)=>a+v,0)*size/1000)>1e-6)return null;offset+=l.chars;
   }
   if(offset!==r.localized.length)return null;
  }
  for(const [i,q] of proofs.entries())if(!data(q,['scale','removed','written','finalDelta'])||q.scale!==[1,1.5][i]||['removed','written','finalDelta'].some(k=>!dense(q[k],scopes.length)||q[k].some((n,j)=>!int(n,1,(Math.ceil((scopes[j][2]-scopes[j][0])*q.scale)+2)*(Math.ceil((scopes[j][3]-scopes[j][1])*q.scale)+2)))))return null;
  return JSON.parse(JSON.stringify(receipt));
 }catch{return null;}
}

// Passive failure taxonomy only. Never forward raw text, numeric glyph
// metrics, resource names, source hashes or arbitrary exception strings.
const hostStages=new Set(['host-admission','host-admission-held','host-source-plan','host-source-plan-held','host-source-scopes-held','host-carrier-plan','host-carrier-target-held','host-carrier-plan-held','host-carrier-style-held','host-font-fit','host-font-fit-held','host-font-line-held','host-font-placement-held','host-font-advances-held','host-resource-projection','host-resource-projection-held','host-nonselected-pages','host-nonselected-pages-held','host-raw-carrier','host-raw-carrier-held','host-original-render','host-original-render-held','host-clean-render','host-clean-render-held','host-candidate-render','host-candidate-render-held','host-candidate-geometry-held','host-native-transcript','host-native-transcript-held','host-native-carrier-held','host-pixels-one','host-pixels-one-five','host-final-custody-held','host-proved']);
for(const scale of ['one','one-five'])for(const kind of ['omission','foreground','final','protected'])hostStages.add('host-'+kind+'-pixels-'+scale+'-held');
for(const mode of ['original','clean','candidate']){hostStages.add('host-outline-'+mode+'-render');hostStages.add('host-outline-'+mode+'-render-held');}
hostStages.add('host-renderer-transcript-held');
for(const suffix of ['visibility','removal-one','removal-one-five'])for(const end of ['','-held'])hostStages.add('host-source-'+suffix+end);
for(const scale of ['one','one-five'])for(const kind of ['default-final','default-ink','shape'])hostStages.add('host-'+kind+'-pixels-'+scale+'-held');
for(const s of [...hostStages])if(!s.endsWith('-held'))hostStages.add(s+'-exception');
export const atomicPrimaryHostStage=value=>typeof value==='string'&&hostStages.has(value)?value:'unknown';
// Same closed host stages can be observed while the mounted preview is
// pending; no exception payload or source text can enter the scheduler.
export const atomicPrimaryHostPreviewPhases=Object.freeze([...hostStages].map(stage=>'ui-layout-atomic-proof-'+stage));
export const atomicPrimaryHostPreviewPhase=stage=>atomicPrimaryHostStage(stage)==='unknown'?null:'ui-layout-atomic-proof-'+stage;

// Closed diagnostic only: report counts, never pixel coordinates, colors,
// glyphs, source bytes, arbitrary messages or any new authority.
export function atomicPrimaryHostRasterEvidence(value){
 try{
  if(!dense(value,2))return null;
  const out=[];for(const [i,r] of value.entries()){
   if(!(data(r,['scale','defaultOmission','defaultCandidate'])||data(r,['scale','defaultOmission','defaultCandidate','sourceRemoval']))||r.scale!==[1,1.5][i])return null;
   const safe={scale:r.scale};
   for(const k of ['defaultOmission','defaultCandidate']){
    const d=r[k];if(!data(d,['state','outside','shared','owned'])||!['shape','foreign','shared','ink-count','pass'].includes(d.state)||!int(d.outside,0,2_000_000)||!int(d.shared,0,2_000_000)||!dense(d.owned,d.state==='shape'?0:2,d.state==='shape'?0:12)||d.owned.some(n=>!int(n,0,2_000_000))||d.outside+d.shared+d.owned.reduce((a,b)=>a+b,0)>2_000_000)return null;
    if(d.state==='shape'?(d.outside!==0||d.shared!==0):d.state!==(d.outside?'foreign':d.shared?'shared':d.owned.some(n=>n===0)?'ink-count':'pass'))return null;
    safe[k]={state:d.state,outside:d.outside,shared:d.shared,owned:d.owned.slice()};
   }
   if(Object.hasOwn(r,'sourceRemoval')){
    const e=r.sourceRemoval;
    if(!data(e,['fringe','sourceChroma','unexplainedExterior'])||!dense(e.fringe,safe.defaultCandidate.owned.length)||e.fringe.some(n=>!int(n,0,2_000_000))||!int(e.sourceChroma,0,2_000_000)||e.unexplainedExterior!==0||safe.defaultOmission.shared!==0||safe.defaultCandidate.shared!==0||safe.defaultOmission.owned.length!==safe.defaultCandidate.owned.length||safe.defaultCandidate.owned.some(n=>n===0)||safe.defaultOmission.owned.some(n=>n===0)||e.fringe.reduce((a,b)=>a+b,0)!==safe.defaultCandidate.outside||safe.defaultOmission.outside!==safe.defaultCandidate.outside||(i===1&&safe.defaultCandidate.outside!==0)||e.sourceChroma>safe.defaultOmission.outside+safe.defaultOmission.owned.reduce((a,b)=>a+b,0))return null;
    safe.sourceRemoval={fringe:e.fringe.slice(),sourceChroma:e.sourceChroma,unexplainedExterior:0};
   }out.push(safe);
  }return out;
 }catch{return null;}
}
