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
 return {text:items.map(x=>x.text.trim()).join(' '),box:items.slice(1).reduce((b,x)=>union(b,x.box),items[0].box)};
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
export function orientIndependentPage(independent,primary,viewport,rawView,targets){
 const [x0,y0,x1,y1]=rawView,rawW=x1-x0,rawH=y1-y0;
 const same=(w,h)=>Math.abs(independent.width-w)<=.5&&Math.abs(independent.height-h)<=.5;
 const rawHeader=same(rawW,rawH),displayHeader=same(viewport.width,viewport.height);
 if(!rawHeader&&!displayHeader)return {orientation:'header-mismatch',lines:null,matched:[]};
 const within=box=>boxOK(box)&&box[0]>=-.5&&box[1]>=-.5&&box[0]+box[2]<=viewport.width+.5&&box[1]+box[3]<=viewport.height+.5;
 if(!independent.lines.every(line=>line.every(i=>within(i.box))))return {orientation:'display-bounds-mismatch',lines:null,matched:[]};
 const matched=targets.filter(t=>proveTarget(primary,independent.lines,t,projectBox(t.rawBox,viewport))).map(t=>t.id);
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
