import {sha,geometricMatch,classifyDraft,projectBox} from './public-source-group-proof.mjs';
import {exactOwnerCandidate} from './public-owner-gap-proof.mjs';
const sourceSHA='e0d1ddd1ce70631d6b9eec37859238098472c962a8028444de849a10c5d07acf';
export function proveFo10ColumnContext(primary,independent,group,viewport,documentSHA){
 if(documentSHA!==sourceSHA||!['1:3','1:38','1:80'].includes(group.id)||!Array.isArray(group.members)||group.members.length<2||group.members.length>5||!/^[a-f0-9]{64}$/u.test(group.sourceGroupSHA))return null;
 const target=group.members.find(x=>x.id===group.id);
 if(!target||target.sourceSHA!==group.targetSourceSHA||new Set(group.members.map(m=>m.id)).size!==group.members.length)return null;
 const lane=group.columnLane;if(!Array.isArray(lane)||lane.length!==2||!lane.every(Number.isFinite)||lane[1]-lane[0]>80)return null;
 let previous=null;const texts=[];
 for(const m of group.members){
  if(!/^1:[0-9]+$/u.test(m.id)||!Array.isArray(m.rawBoxes)||!m.rawBoxes.length)return null;
  const index=Number(m.id.split(':')[1]),top=Math.max(...m.rawBoxes.map(b=>b[1]+b[3])),bottom=Math.min(...m.rawBoxes.map(b=>b[1]));
  if(m.rawBoxes.some(b=>b[0]<lane[0]-.12||b[0]+b[2]>lane[1]+.12))return null;
  if(previous&&(index!==previous.index+1||top>previous.bottom+.12||previous.bottom-top>44))return null;
  previous={index,bottom};
  const a=exactOwnerCandidate(primary,m,viewport),b=exactOwnerCandidate(independent,m,viewport);
  if(!a||!b||a.text!==b.text||!a.boxes.every((x,i)=>geometricMatch(x,b.boxes[i])))return null;
  texts.push(a.text);
 }
 const text=texts.join('\n');if(text.length>400||sha(text)!==group.sourceGroupSHA)return null;
 return {id:group.id,sourceSHA:group.targetSourceSHA,candidateSourceSHA:group.sourceGroupSHA,candidateScope:'pinned-same-column-context',candidateText:text};
}
const validHash=s=>typeof s==='string'&&/^[a-f0-9]{64}$/u.test(s);
const validDraft=s=>typeof s==='string'&&[...s].length>0&&[...s].length<=200&&!/[\p{Cc}\p{Cf}]/u.test(s.replace(/\n/gu,''))&&/[\p{Script=Han}]/u.test(s);
export function boundedFo10Draft(candidate,draft){
 if(!['1:3','1:38','1:80'].includes(candidate.id)||candidate.candidateScope!=='pinned-same-column-context'||!validHash(candidate.sourceSHA)||!validHash(candidate.candidateSourceSHA)||typeof candidate.candidateText!=='string'||sha(candidate.candidateText)!==candidate.candidateSourceSHA||!validDraft(draft)||classifyDraft(draft,candidate.candidateText)!=='candidate-only')return null;
 return {target:candidate.id,targetSourceSHA:candidate.sourceSHA,sourceGroupSHA:candidate.candidateSourceSHA,scope:candidate.candidateScope,draftSHA:sha(draft),draft,semanticAccepted:false,visualAccepted:false};
}
function reviewPayload(records){
 if(!Array.isArray(records)||records.length<1||records.length>3||new Set(records.map(x=>x.target)).size!==records.length)throw Error('review scope');
 const keys=['target','targetSourceSHA','sourceGroupSHA','scope','draftSHA','draft','semanticAccepted','visualAccepted'].sort().join(',');
 if(records.some(x=>Object.keys(x).sort().join(',')!==keys||!['1:3','1:38','1:80'].includes(x.target)||x.scope!=='pinned-same-column-context'||!validHash(x.targetSourceSHA)||!validHash(x.sourceGroupSHA)||!validDraft(x.draft)||sha(x.draft)!==x.draftSHA||x.semanticAccepted!==false||x.visualAccepted!==false))throw Error('review record');
 return {schema:'public-fo10-bounded-candidate-review-v1',sourceDocumentSHA:sourceSHA,records};
}
export async function publishFo10Drafts(records,dir,ops,mark){
 const payload=JSON.stringify(reviewPayload(records))+'\n',file=dir+'/candidate.json';
 await ops.mkdir(dir,{mode:0o700});await ops.writeFile(file,payload,{flag:'wx',mode:0o600});
 const read=await ops.readFile(file,'utf8'),parsed=JSON.parse(read);
 if(payload!==read||sha(payload)!==sha(read)||JSON.stringify(reviewPayload(parsed.records))!==JSON.stringify(parsed))throw Error('review readback');
 await mark(sha(read));
}

export function regionHashWitness(lines,target,viewport){
 const boxes=target.rawBoxes.map(b=>projectBox(b,viewport));
 return boxes.map(b=>{
  const e=[b[0],b[1],b[0]+b[2],b[1]+b[3]];let overlapCount=0;const items=[];
  for(const row of lines)for(const item of row){
   const x=item.box,i=[x[0],x[1],x[0]+x[2],x[1]+x[3]];
   if(Math.min(i[2],e[2])-Math.max(i[0],e[0])<=0||Math.min(i[3],e[3])-Math.max(i[1],e[1])<=0)continue;
   overlapCount++;if(items.length<8)items.push({sha:sha(item.text.trim()),length:item.text.trim().length,relativeEdges:i.map((v,k)=>Math.round((v-e[k])*100)/100)});
  }
  return {overlapCount,items};
 });
}
