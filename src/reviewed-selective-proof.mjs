// Pattern match only publisher opt-in independent pages. This returns a
// candidate, not an authorization to display any translated operation.
const key=/^[a-f0-9]{64}$/u;
export function selectReviewedPageCandidate(proofs,packs){
 if(!Array.isArray(proofs)||proofs.length<8||proofs.length>120||proofs.some(v=>typeof v!=='string'||!key.test(v))||
    !Array.isArray(packs))return null;
 let selected=null;
 for(const pack of packs){
  if(pack?.distribution!=='approved'||typeof pack.edition!=='string'||!key.test(pack.edition)||!Array.isArray(pack.isolatedPages)||
     !Array.isArray(pack.pages)||pack.pages.length!==proofs.length||pack.pages.some(p=>typeof p?.visual!=='string'||!key.test(p.visual)))continue;
  const misses=[],reused=[];
  for(const [i,v] of proofs.entries())(v===pack.pages[i].visual?reused:misses).push(i+1);
  if(misses.length!==1||misses[0]===1||!pack.isolatedPages.includes(misses[0]))continue;
  if(selected)return null;
  selected={pack,changed:misses[0],reused};
 }
 return selected;
}
