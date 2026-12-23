// Four short, independently reviewed source groups from the exact public
// AMAT Centura 5200 etch-chamber slides. The relation is a scoped group, not a
// generic translation of individual ambiguous fragments. Original split
// caption rows receive the ordered Chinese segments; joined source gets the
// complete reviewed reading. Placement still requires independent validation.
// Public provenance: https://www.foamtecintlwcc.com/wp-content/uploads/2022/10/amat-centura-5200-etch-chamber-slides.pdf
export const fo04PublicEdition='d321224692b53902043c190366a761ac219177a4acf0c178db9c4462c36efc9c';
const groups=[
 {page:4,prior:'from wet',source:['cleaning','half of','chamber.'],parts:['清潔','半個','Chamber。'],whole:'清潔 Chamber 的一半範圍'},
 {page:7,source:['Slit valve','area before','wet clean.'],parts:['狹縫閥','區域（','濕式清潔前）'],whole:'濕式清潔前的狹縫閥區域'},
 {page:10,source:['Total','amount of','waste'],parts:['廢棄物','總','量'],whole:'廢棄物總量'},
 {page:10,prior:'products for',source:['entire','chamber','clean.'],parts:['整個','Chamber','的清潔作業'],whole:'整個 Chamber 的清潔作業'},
];
const normalize=s=>s.trim().replace(/\s+/gu,' ');
const domainEquipment=/\b(?:AMAT|Applied Materials|LAM|TEL|Centura|etch chamber|vacuum chamber|PVD|CVD)\b/iu;
const domainMaintenance=/\b(?:PM technique|preventive maintenance|equipment maintenance|wet clean(?:ing)?|ScrubPAD|Foamtec)\b/iu;
// A low-resource request can use only a complete independently reviewed
// source-bound visible group, never an arbitrary subset or any unproved
// edition. Add future exact scoped evidence to this registry, not a CPU exception.
export function lowCoreCaptionPages(edition){
 return edition===fo04PublicEdition?[...new Set(groups.map(g=>g.page))]:[];
}
export function lowCoreCaptionScope(edition,page){
 if(!lowCoreCaptionPages(edition).includes(page))return null;
 const rows=groups.filter(g=>g.page===page).flatMap(g=>g.source.map((source,i)=>({source,target:g.parts[i]}))).filter(r=>/\p{Script=Han}/u.test(r.target));
 return rows.length?rows:null;
}
export function fo04CaptionEditionCandidate(source,page){
 return typeof source==='string'&&groups.some(g=>g.page===page&&(g.source.includes(normalize(source))||normalize(source)===g.source.join(' ')));
}
export function readFo04CaptionContext(source,lines,context={}){
 if(typeof source!=='string'||!Array.isArray(lines)||lines.some(x=>typeof x!=='string'))return null;
 const exactEdition=context.documentDigest===fo04PublicEdition&&Number.isInteger(context.sourcePage);
 const text=normalize(source),rows=lines.map(normalize).filter(r=>!exactEdition||r.length>0);
 // The exact old printed overlapping cluster is one semantic group only.
 // No individual overlapping row or unseen malformed spelling is admitted.
 if(exactEdition&&context.sourcePage===9&&text==='resultlts are a'){
  const pin=['pads. The','result','lts are a','cleaner','chamber','containing'];
  const matches=rows.map((_,i)=>i).filter(i=>pin.every((part,j)=>rows[i+j]===part));
  return matches.length===1?'結果是':null;
 }
 if(rows.filter(r=>r===text).length!==1)return null;
 const matches=[];
 for(const g of groups){
  const known=exactEdition&&g.page===context.sourcePage;
  const reusable=!exactEdition&&rows.some(r=>domainEquipment.test(r))&&rows.some(r=>domainMaintenance.test(r));
  if(!known&&!reusable)continue;
  const joined=g.source.join(' '),at=rows.indexOf(text);
  if(text===joined){
   if(g.prior&&rows[at-1]!==g.prior)continue;
   matches.push(g.whole);continue;
  }
  const row=g.source.indexOf(text);if(row<0)continue;
  const start=at-row;
  if(start<0||g.source.some((item,i)=>rows[start+i]!==item||rows.filter(r=>r===item).length!==1))continue;
  if(g.prior&&rows[start-1]!==g.prior)continue;
  matches.push(g.parts[row]);
 }
 return matches.length===1?matches[0]:null;
}

export function publicCaptionChain(links,sourceSha,pageNumber){
 if(!Array.isArray(links)||links.length>10)return null;
 let previous=fo04PublicEdition;const pages=new Set();
 for(const x of links){if(!x||Object.keys(x).sort().join()!=='finalSha,pageNumber,sourceSha'||x.sourceSha!==previous||! /^[a-f0-9]{64}$/u.test(x.finalSha)||x.finalSha===previous||!Number.isInteger(x.pageNumber)||x.pageNumber<1||x.pageNumber>11||pages.has(x.pageNumber)||x.pageNumber===pageNumber)return null;pages.add(x.pageNumber);previous=x.finalSha;}
 return previous===sourceSha?{pages,links:links.map(x=>({...x}))}:null;
}
