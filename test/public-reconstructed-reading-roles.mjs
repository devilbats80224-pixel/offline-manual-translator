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
// The same exact role census is required in both source tests and the actual
// ordinary/SOP browser lane. Prior p1/p5 objects remain byte-value identical;
// p7 remains an exact source-only addition; p2 now has an independently
// admitted optional native primary role, pending the actual current body.
export function exactFoam10ReconstructedRoles(groups){
 const edition='e0d1ddd1ce70631d6b9eec37859238098472c962a8028444de849a10c5d07acf';
 const pins=new Map([[1,'7eee085a65c3335c8a059bfe3ec39f2a2b1916db45c40374f07d88ba8c2cfa14'],[5,'71ca54d2c1ccfa178ec8a34a02bca33daac6b3b2f2e67fe80f1117bb0bcafb3a'],[7,'7f991c1c3d24665385585668aafaaf96f1d74b1295de1532a9d489b01d86a1dc'],[2,'dfa6e6290f511b47a72afa28d49acd7150080242c5d1ef3c020be48f7f9f8eff']]);
 need(Array.isArray(groups)&&groups.length===pins.size&&new Set(groups.map(g=>g.page)).size===pins.size&&groups.every(g=>g.edition===edition&&H(JSON.stringify(g))===pins.get(g.page)),'Foam10 exact reviewed page identities');
 const plan=reconstructedReadingRoles(groups);
 need(plan.members===17&&plan.primary.length===1&&plan.primary[0].page===5&&plan.primary[0].index===4&&
  plan.primary[0].sourceSHA==='b9ca42d0d48d396d82ea045f3d6eedf300684ecdb3d21c364987b9895b9b3154'&&plan.primary[0].targetSHA==='76907a1ac23764bfefce11a1ec022662d44df7d2461e97482fd73cdfd326db2b'&&
  plan.supplemental.length===3&&JSON.stringify(plan.supplemental.map(g=>[g.page,g.members.length]).sort((a,b)=>a[0]-b[0]))==='[[1,13],[2,1],[7,2]]','Foam10 exact reconstructed roles');
 // The runtime-only source reconstruction is not a catalogue member or
 // new primary. Its independently proved exact source/target pair must
 // appear once at the end of p1 in BOTH ordinary/SOP card and download.
 const duration=Object.freeze({sourceSHA:'a1137cdae452b4d2df749464dd5a73de74d5fcf3c17fb2ff839350a536ebc580',targetSHA:'d42617a58d67f90d92f8f8c8e4b4c7657fe2a02a2e61b91de85383c16d128247'});
 const p2=groups.find(g=>g.page===2),conditional=p2.legacyCompletePrimary?.[0],member=p2.members[0];
 need(p2.legacyCompletePrimary?.length===1&&conditional.member===0&&member.index===12&&conditional.sourceSHA===member.sourceSHA&&conditional.targetSHA===member.targetSHA&&
  conditional.ownerSHA==='d53743086320b469ea9896f5f00e6af3d34baa6ceab6a946be1b2becc613bbb0'&&conditional.fontPartitionSHA==='ef6c282aa20bc6f391ffe657ee6d870cece6d0eda8c2736aba5d9b48ab0aa2e5','Foam10 exact conditional native role');
 return {...plan,members:plan.members+1,conditional:Object.freeze({page:2,index:member.index,sourceSHA:member.sourceSHA,targetSHA:member.targetSHA}),supplemental:plan.supplemental.map(g=>g.page===1?{...g,members:[...g.members,duration]}:g)};
}
// Exact one reading route, determined from the actual current body pair,
// not from catalogue eligibility or an inferred native paint result.
export function resolveReconstructedReadingRoles(plan,body){
 const row=plan.conditional;if(!row)return plan;
 const p=body[row.page],group=plan.supplemental.filter(g=>g.page===row.page);
 need(group.length===1&&group[0].members.length===1&&group[0].members[0].sourceSHA===row.sourceSHA&&group[0].members[0].targetSHA===row.targetSHA,'exact conditional supplemental identity');
 need(p&&p.source.length===p.target.length&&typeof p.source[row.index]==='string'&&typeof p.target[row.index]==='string'&&H(p.source[row.index])===row.sourceSHA,'exact conditional current native source missing');
 if(H(p.target[row.index])!==row.targetSHA){need(p.target[row.index]===p.source[row.index],'conditional body target is neither exact current reading nor original');return plan;}
 return {...plan,primary:[...plan.primary,row],supplemental:plan.supplemental.filter(g=>g.page!==row.page)};
}
export const reconstructedRoleStamp=plan=>JSON.stringify({primary:plan.primary.map(r=>[r.page,r.index,r.sourceSHA,r.targetSHA]).sort(),supplemental:plan.supplemental.map(g=>[g.page,g.members.map(r=>[r.sourceSHA,r.targetSHA])]).sort()});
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
