import {createHash} from 'node:crypto';
export const sha = value => createHash('sha256').update(value).digest('hex');
const edges=b=>[b[0],b[1],b[0]+b[2],b[1]+b[3]];
const boxOK=b=>Array.isArray(b)&&b.length===4&&b.every(Number.isFinite)&&b[2]>0&&b[3]>0;
const union=(a,b)=>{const x=edges(a),y=edges(b),l=Math.min(x[0],y[0]),t=Math.min(x[1],y[1]);return [l,t,Math.max(x[2],y[2])-l,Math.max(x[3],y[3])-t]};
export function projectBox(box,viewport){
 if(!boxOK(box))throw Error('invalid source box');
 const [x,y,w,h]=box;const points=[[x,y],[x+w,y],[x,y+h],[x+w,y+h]].map(([a,b])=>viewport.convertToViewportPoint(a,b));
 const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
 const out=[Math.min(...xs),Math.min(...ys),Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys)];
 if(!boxOK(out))throw Error('invalid projected box');return out;
}
// Compare glyph ink vs font box with a bounded difference; no arbitrary nearest match.
export function geometricMatch(a,b){
 if(!boxOK(a)||!boxOK(b))return false;
 const x=edges(a),y=edges(b);
 const overlapX=Math.min(x[2],y[2])-Math.max(x[0],y[0]),overlapY=Math.min(x[3],y[3])-Math.max(x[1],y[1]);
 return overlapX>=.8*Math.min(a[2],b[2])&&overlapY>=.8*Math.min(a[3],b[3])&&
  x.every((v,i)=>Math.abs(v-y[i])<=4);
}
function connected(a,b){
 // Display-oriented page rows only; no jumping columns or unrelated lines.
 const x=edges(a),y=edges(b),overlap=Math.min(x[3],y[3])-Math.max(x[1],y[1]);
 return overlap>=.75*Math.min(a[3],b[3])&&y[0]>=x[0]&&y[0]-x[2]<=6&&y[0]-x[2]>=-2;
}
export function findSourceGroup(lines,target,box){
 if(!/^[a-f0-9]{64}$/u.test(target.sourceSHA)||!Number.isInteger(target.sourceLength)||target.sourceLength<1||target.sourceLength>200)throw Error('invalid target pin');
 const hits=[];
 for(const line of lines){
  if(!Array.isArray(line)||line.length>500)throw Error('invalid source line');
  for(let i=0;i<line.length;i++){
   let groupBox=null,variants=[''];
   for(let j=i;j<Math.min(line.length,i+12);j++){
    const item=line[j];if(!boxOK(item.box)||typeof item.text!=='string'||!item.text.trim())break;
    if(j>i&&!connected(line[j-1].box,item.box))break;
    groupBox=groupBox?union(groupBox,item.box):item.box;
    const s=item.text.trim();variants=j===i?[s]:[...new Set(variants.flatMap(v=>[v+s,v+' '+s]))].filter(v=>v.length<=target.sourceLength);
    if(!variants.length)break;
    if(geometricMatch(groupBox,box)&&variants.some(v=>v.length===target.sourceLength&&sha(v)===target.sourceSHA))
      hits.push({i,j,box:groupBox,text:variants.find(v=>v.length===target.sourceLength&&sha(v)===target.sourceSHA),line});
   }
  }
 }
 // Duplicate same text at different geometry never silently selects one.
 return hits.length===1?hits[0]:null;
}
function connectedContext(hit){
 let left=hit.i,right=hit.j;
 while(left>0&&connected(hit.line[left-1].box,hit.line[left].box))left--;
 while(right+1<hit.line.length&&connected(hit.line[right].box,hit.line[right+1].box))right++;
 const items=hit.line.slice(left,right+1);
 return {text:items.map(x=>x.text.trim()).join(' '),box:items.slice(1).reduce((b,x)=>union(b,x.box),items[0].box),items};
}
export function proveTarget(primary,independent,target,displayBox){
 const a=findSourceGroup(primary,target,displayBox),b=findSourceGroup(independent,target,displayBox);
 if(!a||!b||a.text!==b.text||!geometricMatch(a.box,b.box))return null;
 const complete=target.kind==='exact-full-native-reading-group';
 const ca=connectedContext(a),cb=connectedContext(b),contextA=ca.text,contextB=cb.text;
 // The two pinned full groups can translate as themselves. A short span may
 // translate only its larger, independently matching whole displayed line.
 // This is a context candidate, not a per-span translation or render proof.
 const contextual=!complete&&contextA===contextB&&geometricMatch(ca.box,cb.box)&&contextA.length>a.text.length&&contextA.length<=400;
 const candidateText=complete?a.text:contextual?contextA:null;
 return {text:a.text,sourceSHA:target.sourceSHA,contextHash:sha(contextA),complete,candidateText,
  candidateScope:complete?'pinned-full-group':contextual?'independent-whole-line':'context-held',
  candidateSourceSHA:candidateText?sha(candidateText):null};
}
export function classifyDraft(text,source){
 if(typeof text!=='string'||!/[\p{Script=Han}]/u.test(text))return 'missing-han';
 if(JSON.stringify(source.match(/\d+(?:\.\d+)?/gu)??[])!==JSON.stringify(text.match(/\d+(?:\.\d+)?/gu)??[]))return 'numeric-mismatch';
 return 'candidate-only';
}

// Poppler's printDocBBox writes unrotated media/crop dimensions, then
// displayPage renders text with the page rotation. Its words use display
// coordinates; do not rotate them again. Require exact independently bound
// anchors before selecting this convention, not a per-target transform guess.
export function orientIndependentPage(independent,primary,viewport,rawView,targets,documentSHA){
 const [x0,y0,x1,y1]=rawView,rawW=x1-x0,rawH=y1-y0;
 const same=(w,h)=>Math.abs(independent.width-w)<=.5&&Math.abs(independent.height-h)<=.5;
 const rawHeader=same(rawW,rawH),displayHeader=same(viewport.width,viewport.height);
 if(!rawHeader&&!displayHeader)return {orientation:'header-mismatch',lines:null,matched:[]};
 const within=box=>boxOK(box)&&box[0]>=-.5&&box[1]>=-.5&&box[0]+box[2]<=viewport.width+.5&&box[1]+box[3]<=viewport.height+.5;
 if(!independent.lines.every(line=>line.every(i=>within(i.box))))return {orientation:'display-bounds-mismatch',lines:null,matched:[]};
 const matched=targets.filter(t=>{const b=projectBox(t.rawBox,viewport);return proveTarget(primary,independent.lines,t,b)||proveFo04PinnedBaseline(primary,independent.lines,t,b,documentSHA)||proveFo04FullRegion(primary,independent.lines,t,b,documentSHA);}).map(t=>t.id);
 return {orientation:matched.length?'display-coordinates':'no-exact-anchor',lines:matched.length?independent.lines:null,
  header:rawHeader?'unrotated':'display',matched};
}
// Diagnostic only: count exact source-hash observations independently from
// geometry. Nothing here is used by proveTarget or model candidate admission.
export function inspectSourceCandidates(lines,target,expectedBox){
 if(!Number.isInteger(target.sourceLength)||target.sourceLength<1||target.sourceLength>200||!boxOK(expectedBox))throw Error('diagnostic target pin');
 let single=0,connectedGroup=0,unconnectedGroup=0,substring=0,geometry=0;const deltas=[];
 const same=s=>s.length===target.sourceLength&&sha(s)===target.sourceSHA;
 const countSub=s=>{let n=0;for(let i=0;i+target.sourceLength<=s.length&&i<1200;i++)if(same(s.slice(i,i+target.sourceLength)))n++;return n;};
 for(const line of lines){
  if(!Array.isArray(line)||line.length>500)throw Error('diagnostic source line limit');
  for(const item of line)if(typeof item.text==='string')substring+=countSub(item.text.trim());
  for(let i=0;i<line.length;i++){
   let b=null,variants=[''],joined=true;
   for(let j=i;j<Math.min(line.length,i+12);j++){
    const item=line[j];if(!boxOK(item.box)||typeof item.text!=='string'||!item.text.trim())break;
    if(j>i&&!connected(line[j-1].box,item.box))joined=false;
    b=b?union(b,item.box):item.box;const s=item.text.trim();
    variants=j===i?[s]:[...new Set(variants.flatMap(v=>[v+s,v+' '+s]))].filter(v=>v.length<=target.sourceLength);
    if(!variants.length)break;
    if(variants.some(same)){
     if(j===i)single++;else if(joined)connectedGroup++;else unconnectedGroup++;
     if(geometricMatch(b,expectedBox))geometry++;
     if(deltas.length<4)deltas.push(edges(b).map((v,k)=>Math.round((v-edges(expectedBox)[k])*100)/100));
    }
   }
  }
 }
 return {single,connectedGroup,unconnectedGroup,substring,geometry,deltas};
}
export function inspectRawTextHashes(items,target){
 const same=s=>s.length===target.sourceLength&&sha(s)===target.sourceSHA;let exact=0,substring=0;
 for(const x of items){if(typeof x.str!=='string')continue;const s=x.str.trim();if(same(s))exact++;for(let i=0;i+target.sourceLength<=s.length&&i<1200;i++)if(same(s.slice(i,i+target.sourceLength)))substring++;}
 return {exact,substring};
}

// Source-specific cross-reader witness: the exact public rotated slides use
// PDF.js 18pt baseline-height spans, while Poppler's pinned font-height box
// is 24.57pt. Hosted nine-page differential measured these edge offsets on
// all eleven exact short source pins. This is not general geometry tolerance.
const fo04SHA='d321224692b53902043c190366a761ac219177a4acf0c178db9c4462c36efc9c';
const exactEdges=(a,b,t=.12)=>boxOK(a)&&boxOK(b)&&edges(a).every((x,i)=>Math.abs(x-edges(b)[i])<=t);
const baselineBox=b=>[b[0],b[1]+.72,b[2],b[3]-.72-5.85];
export function proveFo04PinnedBaseline(primary,independent,target,displayBox,documentSHA){
 if(documentSHA!==fo04SHA||target.kind!=='exact-single-source-span'||Math.abs(displayBox[3]-24.57)>.12)return null;
 const b=findSourceGroup(independent,target,displayBox);
 if(!b||!exactEdges(b.box,displayBox))return null;
 const hits=[];
 for(const line of primary)for(const [i,item] of line.entries()){
  if(Math.abs(item.fontSize-18)>.01||!Number.isFinite(item.fontSize)||!exactEdges(item.box,baselineBox(b.box)))continue;
  const text=item.text.trim();if(text.length===target.sourceLength&&sha(text)===target.sourceSHA)hits.push({i,j:i,box:item.box,text,line});
 }
 if(hits.length!==1||hits[0].text!==b.text)return null;
 const a=hits[0],ca=connectedContext(a),cb=connectedContext(b);
 const contextual=ca.text===cb.text&&ca.text.length>a.text.length&&ca.text.length<=400&&
  ca.items.every(item=>Number.isFinite(item.fontSize)&&Math.abs(item.fontSize-18)<=.01)&&exactEdges(ca.box,baselineBox(cb.box));
 const candidateText=contextual?ca.text:null;
 return {text:a.text,sourceSHA:target.sourceSHA,contextHash:sha(ca.text),complete:false,candidateText,
  candidateScope:contextual?'independent-whole-line':'context-held',
  candidateSourceSHA:candidateText?sha(candidateText):null,binding:'fo04-18pt-cross-reader-baseline'};
}

// The two authority-pinned full source regions are disjoint from token-span
// claims. Recover every word/line inside the exact region, then compare the
// complete known hash in both readers. Do not bridge arbitrary columns.
const fullFo04=Object.freeze({
 'p1:whole-title-source':{sha:'bb9c4ae2e065bd1556247b7f375006569c905ddcfe4b9e257c087ebaf300af08',font:44,delta:[0,1.76,.08,-14.29]},
 'p9:whole-label-source':{sha:'4545352989c0b8fe0824759398920e7271eb3407303d33eac2b8d8998c1c103b',font:18,delta:[0,.72,0,-5.85]},
});
export function collectFullRegion(lines,box,target){
 const e=edges(box),items=[];
 for(const line of lines)for(const item of line){
  if(!boxOK(item.box)||typeof item.text!=='string'||!item.text.trim())continue;
  const i=edges(item.box),intersects=Math.min(i[2],e[2])-Math.max(i[0],e[0])>0&&Math.min(i[3],e[3])-Math.max(i[1],e[1])>0;
  if(!intersects)continue;
  if(i[0]<e[0]-.12||i[1]<e[1]-.12||i[2]>e[2]+.12||i[3]>e[3]+.12)return null;
  items.push(item);
 }
 if(!items.length||items.length>24)return null;
 const rows=[];
 for(const item of items.sort((a,b)=>a.box[1]-b.box[1]||a.box[0]-b.box[0])){
  const i=edges(item.box);
  const candidates=rows.filter(row=>{const j=edges(row.box);return Math.min(i[3],j[3])-Math.max(i[1],j[1])>=.75*Math.min(item.box[3],row.box[3]);});
  if(candidates.length>1)return null;
  if(candidates.length){candidates[0].items.push(item);candidates[0].box=union(candidates[0].box,item.box);}
  else rows.push({box:item.box,items:[item]});
 }
 rows.sort((a,b)=>a.box[1]-b.box[1]);
 let variants=[''];
 for(const [ri,row] of rows.entries()){
  row.items.sort((a,b)=>a.box[0]-b.box[0]);
  for(const [ii,item] of row.items.entries()){
   if(ii>0&&row.items[ii-1].box[0]+row.items[ii-1].box[2]>item.box[0]+.12)return null;
   const delimiters=ii===0&&ri>0?[' ','\n']:['',' '],text=item.text.trim();
   variants=[...new Set(variants.flatMap(v=>v?delimiters.map(d=>v+d+text):[text]))].filter(v=>v.length<=target.sourceLength);
   if(!variants.length||variants.length>2048)return null;
  }
 }
 const exact=variants.filter(s=>s.length===target.sourceLength&&sha(s)===target.sourceSHA);
 return exact.length===1?{text:exact[0],items,box:items.slice(1).reduce((x,i)=>union(x,i.box),items[0].box)}:null;
}
export function proveFo04FullRegion(primary,independent,target,displayBox,documentSHA){
 const sequence=proveFo04PinnedP9(primary,independent,target,displayBox,documentSHA);if(sequence)return sequence;
 const profile=fullFo04[target.id];
 if(documentSHA!==fo04SHA||target.kind!=='exact-full-native-reading-group'||!profile||target.sourceSHA!==profile.sha)return null;
 const b=collectFullRegion(independent,displayBox,target),a=collectFullRegion(primary,displayBox,target);
 if(!a||!b||a.text!==b.text||!exactEdges(b.box,displayBox)||a.items.some(i=>!Number.isFinite(i.fontSize)||Math.abs(i.fontSize-profile.font)>.01))return null;
 const q=edges(b.box).map((x,i)=>x+profile.delta[i]),expected=[q[0],q[1],q[2]-q[0],q[3]-q[1]];
 if(!exactEdges(a.box,expected))return null;
 return {text:a.text,sourceSHA:target.sourceSHA,contextHash:target.sourceSHA,complete:true,candidateText:a.text,
  candidateScope:'pinned-full-group',candidateSourceSHA:target.sourceSHA,binding:'fo04-full-region-cross-reader'};
}

// Independently bind every adjacent source label to its exact source hash,
// geometry, and contiguous native-span order. The observed 18pt label pitch
// is 21.6pt; distant footer/title labels are not contextual alternatives.
export function proveFo04AdjacentGroup(primary,independent,target,viewport,documentSHA){
 if(documentSHA!==fo04SHA||target.kind!=='exact-single-source-span'||!Array.isArray(target.adjacent)||target.adjacent.length<1||target.adjacent.length>4||!/^[a-f0-9]{64}$/u.test(target.sourceGroupSHA))return null;
 const targets=[target,...target.adjacent.map(t=>({...t,kind:'exact-single-source-span'}))].sort((a,b)=>a.nativeSpan-b.nativeSpan);
 if(targets.some(t=>!Number.isInteger(t.nativeSpan))||new Set(targets.map(t=>t.nativeSpan)).size!==targets.length)return null;
 const boxes=targets.map(t=>projectBox(t.rawBox,viewport));
 for(let i=1;i<targets.length;i++)if(targets[i].nativeSpan!==targets[i-1].nativeSpan+1||Math.abs(boxes[i][1]-boxes[i-1][1]-21.6)>.2)return null;
 const matches=targets.map((t,i)=>proveFo04PinnedBaseline(primary,independent,t,boxes[i],documentSHA));
 if(matches.some(p=>!p))return null;
 const text=matches.map(p=>p.text).join('\n');
 if(sha(text)!==target.sourceGroupSHA||text.length>400)return null;
 const exact=matches[targets.indexOf(target)];
 return {...exact,contextHash:target.sourceGroupSHA,candidateText:text,candidateScope:'pinned-adjacent-source-context',candidateSourceSHA:target.sourceGroupSHA,binding:'fo04-18pt-cross-reader-baseline-with-adjacent'};
}
// Diagnostic only: fully contained / partial words, their hashes, lengths and
// numeric coordinates. A missing exact group never acquires a model candidate.
export function inspectRegionItems(lines,box){
 const e=edges(box),inside=[],partial=[];let insideCount=0,partialCount=0;
 for(const row of lines)for(const item of row){
  if(!boxOK(item.box)||typeof item.text!=='string'||!item.text.trim())continue;
  const i=edges(item.box);if(Math.min(i[2],e[2])-Math.max(i[0],e[0])<=0||Math.min(i[3],e[3])-Math.max(i[1],e[1])<=0)continue;
  const full=i[0]>=e[0]-.12&&i[1]>=e[1]-.12&&i[2]<=e[2]+.12&&i[3]<=e[3]+.12;
  const target=full?inside:partial;if(full)insideCount++;else partialCount++;
  if(target.length<24)target.push({sha:sha(item.text.trim()),length:item.text.trim().length,relativeEdges:i.map((v,k)=>Math.round((v-e[k])*100)/100),fontSize:Number.isFinite(item.fontSize)?item.fontSize:undefined});
 }
 return {insideCount,partialCount,inside,partial};
}

// Short candidate artifact for independent human semantic review. The
// producer independently rechecks candidate source hash, Han and digit order,
// then emits only a bounded Chinese draft, never source text or a full PDF.
const reviewScopes=new Set(['pinned-adjacent-source-context','pinned-full-group','independent-whole-line']);
const validHash=s=>typeof s==='string'&&/^[a-f0-9]{64}$/u.test(s);
const validID=s=>typeof s==='string'&&/^([1-9][0-9]?:[1-9][0-9]?|p[1-9][0-9]?:whole-[a-z]+-source)$/u.test(s);
const validDraft=s=>typeof s==='string'&&[...s].length>=1&&[...s].length<=200&&!/[\p{Cc}\p{Cf}]/u.test(s.replace(/\n/gu,''))&&/[\p{Script=Han}]/u.test(s);
export function boundedPublicDraftRecord(candidate,draft){
 if(!reviewScopes.has(candidate.candidateScope)||!validID(candidate.id)||!validHash(candidate.sourceSHA)||!validHash(candidate.candidateSourceSHA)||
 typeof candidate.candidateText!=='string'||sha(candidate.candidateText)!==candidate.candidateSourceSHA||!validDraft(draft)||classifyDraft(draft,candidate.candidateText)!=='candidate-only')return null;
 return {target:candidate.id,targetSourceSHA:candidate.sourceSHA,sourceGroupSHA:candidate.candidateSourceSHA,scope:candidate.candidateScope,draftSHA:sha(draft),draft,
  semanticAccepted:false,visualAccepted:false};
}
export function publicDraftArtifact(records){
 if(!Array.isArray(records)||records.length<1||records.length>13||new Set(records.map(x=>x.target)).size!==records.length)throw Error('draft review artifact scope');
 const allowed=['target','targetSourceSHA','sourceGroupSHA','scope','draftSHA','draft','semanticAccepted','visualAccepted'].sort().join(',');
 if(records.some(x=>Object.keys(x).sort().join(',')!==allowed||x.semanticAccepted!==false||x.visualAccepted!==false||
  !reviewScopes.has(x.scope)||!validID(x.target)||!validHash(x.targetSourceSHA)||!validHash(x.sourceGroupSHA)||!validDraft(x.draft)||sha(x.draft)!==x.draftSHA))throw Error('draft review record rejected');
 return {schema:'public-fo04-bounded-candidate-review-v1',sourceDocumentSHA:fo04SHA,records};
}
// Fresh private runner directory; no stale file can acquire a success marker.
// Mark only after exclusive creation, byte digest and strict schema readback.
export async function publishPublicDraftArtifact(records,dir,ops,mark){
 const payload=JSON.stringify(publicDraftArtifact(records))+'\n',file=dir+'/candidate.json';
 await ops.mkdir(dir,{mode:0o700});
 await ops.writeFile(file,payload,{flag:'wx',mode:0o600});
 const readback=await ops.readFile(file,'utf8'),decoded=JSON.parse(readback);
 if(readback!==payload||sha(readback)!==sha(payload)||JSON.stringify(publicDraftArtifact(decoded.records))!==JSON.stringify(decoded))throw Error('candidate artifact readback mismatch');
 await mark(sha(readback));
 return sha(readback);
}

// Exact public p9 source operators observed in the hosted independent audit.
// Their font boxes overlap a neighboring baseline; only the exact, known
// partial neighbor items may be excluded. This is source reconstruction, not
// proof that separate PDF paint slots can be replaced.
const p9PDF={
 inside:[
 ['f6a214f7a5fcda0c2cee9660b7fc29f5649e3c68aad48e20e950137c98913a68',6,[0,.72,-54.92,-5.85],18],
 ['089202df429f2f8ace326e2346af10fe56bbd82f4b551a7590beaf99499daf17',9,[35.03,.72,0,-5.85],18]],
 partial:[['11336bc0d91358ca2d117e81fc24e61304d90b7e86139e0fb2fb7ced2ff9535b',7,[19.94,22.32,-19.95,15.75],18]]
};
const p9Poppler={
 inside:[
 ['f6a214f7a5fcda0c2cee9660b7fc29f5649e3c68aad48e20e950137c98913a68',6,[0,0,-54.92,0]],
 ['2315397aa84e34057cef4b466c1a75068ba65931ef2640b829ea783ac768ecf3',3,[35.03,0,-45.9,0]],
 ['ba78973ddcf98d4e5369f5e722d681d94f5106895e5d6cf6fa3ca8240fabdc14',3,[58,0,-14.95,0]],
 ['ca978112ca1bbdcafac231b39a23dc4da786eff8147c4e72b9807785afee48bb',1,[88.96,0,0,0]]],
 partial:[
 ['d1fcd704601a0320969d1f91e23ccb2c8e7c5a183acbf5c5255add93cc664e54',5,[7.16,-21.6,-47.78,-21.6]],
 ['b344d80e24a3679999fa964450b34bc24d1578a35509f934c1418b0a20d21a67',3,[60.79,-21.6,-7.16,-21.6]],
 ['11336bc0d91358ca2d117e81fc24e61304d90b7e86139e0fb2fb7ced2ff9535b',7,[19.94,21.6,-19.95,21.6]]]
};
function pinnedRegionSequence(lines,box,pins){
 const e=edges(box),inside=[],partial=[];
 for(const row of lines)for(const item of row){
  if(!boxOK(item.box)||typeof item.text!=='string'||!item.text.trim())continue;
  const i=edges(item.box);if(Math.min(i[2],e[2])-Math.max(i[0],e[0])<=0||Math.min(i[3],e[3])-Math.max(i[1],e[1])<=0)continue;
  const rel=i.map((v,k)=>v-e[k]),text=item.text.trim();
  const full=i[0]>=e[0]-.12&&i[1]>=e[1]-.12&&i[2]<=e[2]+.12&&i[3]<=e[3]+.12;
  (full?inside:partial).push({text,sha:sha(text),rel,fontSize:item.fontSize});
 }
 const matches=(got,want)=>got.length===want.length&&got.every((item,i)=>{const [hash,n,rel,font]=want[i];return item.sha===hash&&item.text.length===n&&item.rel.every((v,k)=>Math.abs(v-rel[k])<=.12)&&(font===undefined||Math.abs(item.fontSize-font)<=.01);});
 if(!matches(inside,pins.inside)||!matches(partial,pins.partial))return null;
 return inside;
}
export function matchPinnedRegionSequence(lines,box,pins,target){
 const inside=pinnedRegionSequence(lines,box,pins);if(!inside)return null;
 // Order is the exact hosted independently observed sequence, not a guess
 // based on overlapping ink rectangles.
 let variants=[''];
 for(const item of inside)variants=[...new Set(variants.flatMap(v=>v?[v+item.text,v+' '+item.text]:[item.text]))].filter(v=>v.length<=target.sourceLength);
 const exact=variants.filter(v=>v.length===target.sourceLength&&sha(v)===target.sourceSHA);
 return exact.length===1?exact[0]:null;
}
function proveFo04PinnedP9(primary,independent,target,displayBox,documentSHA){
 if(documentSHA!==fo04SHA||target.id!=='p9:whole-label-source'||target.kind!=='exact-full-native-reading-group'||target.sourceSHA!==fullFo04[target.id].sha)return null;
 const a=matchPinnedRegionSequence(primary,displayBox,p9PDF,target),b=matchPinnedRegionSequence(independent,displayBox,p9Poppler,target);
 if(!a||a!==b)return null;
 return {text:a,sourceSHA:target.sourceSHA,contextHash:target.sourceSHA,complete:true,candidateText:a,
  candidateScope:'pinned-full-group',candidateSourceSHA:target.sourceSHA,binding:'fo04-p9-exact-overlap-source-sequence'};
}
export function inspectRawOrderGroup(raw,target){
 if(typeof raw!=='string'||raw.length>32768)return {candidateCount:0,inputHeld:true};
 const words=raw.trim().split(/\s+/u).filter(Boolean);if(words.length>512)return {candidateCount:0,inputHeld:true};
 let candidateCount=0;const uniqueStarts=[];
 for(let i=0;i<words.length;i++){
  let variants=[''];
  for(let j=i;j<Math.min(words.length,i+12);j++){
   variants=[...new Set(variants.flatMap(v=>v?[v+words[j],v+' '+words[j]]:[words[j]]))].filter(v=>v.length<=target.sourceLength);
   if(!variants.length)break;
   if(variants.some(v=>v.length===target.sourceLength&&sha(v)===target.sourceSHA)){candidateCount++;if(uniqueStarts.length<4)uniqueStarts.push([i,j]);}
  }
 }
 return {candidateCount,uniqueStarts,inputHeld:false};
}

const p1PDF={inside:[
 ['61c49740560a30d016dd0acaaf50c96ee1be2be1f4da55816c921c1cec4b94f9',4,[0,1.76,-411.48,-14.29],43.98],
 ['035839fcbd5f27816daaa9924aa934a3869c29e668caa27dd5451e0a06efe031',12,[.01,1.76,-242.73,-14.29],43.98],
 ['43db4c7b30b4bef444482a25c256fba2b62538d8aacaf4f023f84279192e49a8',11,[134.45,1.76,-149.09,-14.29],43.98],
 ['95ab32a58fd9587ebdbe86c704dfa47bf34f3c35fe1fc328a6edffc57011804e',7,[352.81,1.76,.08,-14.29],43.98],
 ['d3dd49454777cd920c12d1b271ca54f108604835b1bdf843d809af8a7f62cc84',6,[384.52,1.76,0,-14.29],43.98]],partial:[]};
const p1Poppler={inside:[
 ['61c49740560a30d016dd0acaaf50c96ee1be2be1f4da55816c921c1cec4b94f9',4,[0,0,-411.48,0]],
 ['6c9dbaf786c83cd6b2691a8fc683943f02aecf5e72c9312628c893b2b1e91544',9,[134.45,0,-193.17,0]],
 ['afde15c86c16b45acd7867e4acfb4b4eec576df73ed1d5bba9d7ab40728586fc',7,[134.46,0,-242.73,0]],
 ['6b23c0d5f35d1b11f9b683f0b0a617355deb11277d91ae091d399c655b87940d',1,[352.81,0,-149.11,0]],
 ['d3dd49454777cd920c12d1b271ca54f108604835b1bdf843d809af8a7f62cc84',6,[384.52,0,0,0]]],partial:[]};
// Exact original title edition only. Poppler layout extraction has confirmed
// overlap/truncation; retain its independent exact geometry/raw word sequence
// and require independently extracted raw-order exact unique complete SHA.
export function proveFo04PinnedP1(primary,independent,raw,target,displayBox,documentSHA){
 if(documentSHA!==fo04SHA||target.id!=='p1:whole-title-source'||target.kind!=='exact-full-native-reading-group'||target.sourceSHA!=='bb9c4ae2e065bd1556247b7f375006569c905ddcfe4b9e257c087ebaf300af08')return null;
 const a=matchPinnedRegionSequence(primary,displayBox,p1PDF,target),b=pinnedRegionSequence(independent,displayBox,p1Poppler),order=inspectRawOrderGroup(raw,target);
 if(!a||!b||order.inputHeld||order.candidateCount!==1||JSON.stringify(order.uniqueStarts)!=='[[0,6]]')return null;
 return {text:a,sourceSHA:target.sourceSHA,contextHash:target.sourceSHA,complete:true,candidateText:a,candidateScope:'pinned-full-group',candidateSourceSHA:target.sourceSHA,binding:'fo04-p1-exact-layout-plus-independent-raw-order'};
}
