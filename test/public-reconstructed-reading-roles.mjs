import {createHash} from 'node:crypto';
const H=x=>createHash('sha256').update(x).digest('hex');
const need=(v,why)=>{if(!v)throw Error(why);};
export function reconstructedReadingRoles(groups){
 const primary=[],supplemental=[],pages=new Set();let members=0;
 for(const g of groups){
  need(Number.isSafeInteger(g.page)&&!pages.has(g.page)&&Array.isArray(g.members)&&g.members.length,'invalid reconstructed page');
  pages.add(g.page);members+=g.members.length;
  const committed=new Set();
  for(const p of g.primaryGroups??[]){
   need(Number.isSafeInteger(p.member)&&p.member>=0&&p.member<g.members.length&&!committed.has(p.member)&&Array.isArray(p.rows)&&p.rows.length,'invalid primary member');
   committed.add(p.member);
   for(const r of p.rows){
    need(Number.isSafeInteger(r.index)&&r.index>=0&&/^[a-f0-9]{64}$/u.test(r.sourceSHA)&&/^[a-f0-9]{64}$/u.test(r.targetSHA),'invalid primary row');
    need(!primary.some(x=>x.page===g.page&&x.index===r.index),'duplicate primary row');
    primary.push({...r,page:g.page});
   }
  }
  const remaining=g.members.filter((_,i)=>!committed.has(i));
  if(remaining.length)supplemental.push({page:g.page,members:remaining});
 }
 return {primary,supplemental,members};
}
export function verifyReconstructedPrimaryRows(plan,body){
 for(const r of plan.primary){
  const p=body[r.page];
  need(p&&p.source.length===p.target.length&&typeof p.source[r.index]==='string'&&typeof p.target[r.index]==='string'&&H(p.source[r.index])===r.sourceSHA&&H(p.target[r.index])===r.targetSHA,'exact primary source/target row missing');
 }
 return plan.primary.length;
}
export function verifyReconstructedSupplementalRows(plan,cards){
 need(cards.length===plan.supplemental.length,'exact source-only card count');
 let count=0;
 for(const g of plan.supplemental){
  const found=cards.filter(x=>x.page===g.page);need(found.length===1,'exact source-only page card');
  const {source,target}=found[0];need(source.length===g.members.length&&target.length===g.members.length,'source-only reconstructed group incomplete');
  for(const [i,r] of g.members.entries()){
   need(typeof source[i]==='string'&&typeof target[i]==='string'&&H(source[i])===r.sourceSHA&&H(target[i])===r.targetSHA,'exact source-only reading mismatch');count++;
  }
 }
 return count;
}

export function collectReconstructedExportSections(sections){
 const body={},cards=[];
 for(const {label,source,target} of sections){
  const normal=label.match(/^PDF 第 (\d+) 頁$/u),supplemental=label.match(/^PDF 第 (\d+) 頁 · 核對來源閱讀（原圖未覆蓋）$/u);
  if(normal){
   need(!Object.hasOwn(body,normal[1]),'duplicate reading download body page');
   body[normal[1]]={source,target};
  }
  if(supplemental)cards.push({page:Number(supplemental[1]),source,target});
 }
 return {body,cards};
}
