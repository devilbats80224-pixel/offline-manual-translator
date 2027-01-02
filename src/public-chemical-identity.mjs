// Public CAS identifiers and identity anchors independently checked against NIH PubChem.
// A confirmed chemical identity is not a claim about concentration, use, or interchangeability.
const source='https://pubchem.ncbi.nlm.nih.gov';
const registry=new Map([
 ['67-63-0',{cid:3776,formula:'C3H8O',title:'Isopropanol',zh:'異丙醇',aliases:['isopropanol','isopropyl alcohol']}],
 ['64-17-5',{cid:702,formula:'C2H6O',title:'Ethanol',zh:'乙醇',aliases:['ethanol','ethyl alcohol']}],
 ['141-43-5',{cid:700,formula:'C2H7NO',title:'Ethanolamine',zh:'單乙醇胺',aliases:['ethanolamine','monoethanolamine']}],
]);
export const publicChemicalKey='paperflow.verified-public-chemical-identity.v1';
const evidenceUrl=cid=>source+'/compound/'+cid;
export function approvedChemicalIds(sections,known=[]){
 const checked=new Set(known),ids=new Set();
 for(const section of (Array.isArray(sections)?sections:[])){
  for(const unit of (section.units??[])){
   const text=String(unit?.text??'').normalize('NFKC');
   for(const match of text.matchAll(/\bCAS(?:[ \t]+(?:RN|No\.?))?[ \t]*[:#]?[ \t]*(\d{2,7}-\d{2}-\d)(?![\w-])/gi)){
    const id=match[1];if(registry.has(id)&&!checked.has(id))ids.add(id);
   }
  }
 }
 return [...ids];
}
// Fallback-only chemical evidence. A printed public CAS and its exact
// failed chemical-name owner must share the actual source section. A normal
// approved identifier or unrelated failed sentence does not request PubChem.
export function failedChemicalBindings(sections,failedUnits,known=[]){
 const unresolved=new Set(failedUnits),result=[];
 for(const [si,section] of (Array.isArray(sections)?sections:[]).entries()){
  const ids=approvedChemicalIds([section],known);
  for(const [ui,unit] of (section.units??[]).entries()){
   if(!unresolved.has(unit)||typeof unit.text!=='string')continue;
   const text=unit.text.normalize('NFKC').toLowerCase();
   for(const cas of ids){
    const aliases=registry.get(cas).aliases;
    if(!aliases.some(alias=>new RegExp('(?<![a-z0-9])'+alias+'(?![a-z0-9])','u').test(text))&&!approvedChemicalIds([{units:[unit]}]).includes(cas))continue;
    result.push({cas,si,ui,section,unit,text:unit.text});
   }
  }
 }
 return result;
}
export function currentFailedChemicalBinding(sections,b){
 try{return sections[b.si]===b.section&&b.section.units[b.ui]===b.unit&&b.unit.text===b.text&&failedChemicalBindings(sections,[b.unit]).some(x=>x.cas===b.cas&&x.unit===b.unit);}
 catch{return false;}
}
function publicIdentity(cas,item){
 const anchor=registry.get(cas);
 if(!anchor||item?.CID!==anchor.cid||item?.MolecularFormula!==anchor.formula||item?.Title!==anchor.title)return null;
 return {cas,cid:anchor.cid,formula:anchor.formula,title:anchor.title,zh:anchor.zh,source:evidenceUrl(anchor.cid)};
}
export function cleanChemicalIdentities(rows){
 const unique=new Map();
 for(const row of (Array.isArray(rows)?rows:[]).slice(-30)){
  const value=publicIdentity(row?.cas,{CID:row?.cid,MolecularFormula:row?.formula,Title:row?.title});
  if(value&&row.source===value.source)unique.set(value.cas,value);
 }
 return [...unique.values()];
}
export async function lookupChemicalIdentity(cas,fetcher=globalThis.fetch){
 if(!registry.has(cas))throw Error('not a pre-verified public CAS identifier');
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6000);
 try{
  const url=source+'/rest/pug/compound/name/'+cas+'/property/Title,MolecularFormula/JSON';
  const res=await fetcher(url,{method:'GET',mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',signal:controller.signal});
  if(res.status===404)return null;
  if(!res.ok||!/^application\/json\b/i.test(res.headers.get('content-type')??''))throw Error('public chemical identity unavailable');
  const reader=res.body.getReader(),decoder=new TextDecoder();let text='',size=0;
  for(;;){const {done,value}=await reader.read();if(done)break;
   size+=value.length;if(size>12000){await reader.cancel();throw Error('public chemical response too large');}
   text+=decoder.decode(value,{stream:true});
  }
  const rows=JSON.parse(text+decoder.decode())?.PropertyTable?.Properties;
  return Array.isArray(rows)&&rows.length===1?publicIdentity(cas,rows[0]):null;
 }finally{clearTimeout(timer);}
}
export function applyVerifiedChemicalTerms(sections,rows){
 const ids=new Set(approvedChemicalIds(sections)),out=new Map();
 for(const row of cleanChemicalIdentities(rows))if(ids.has(row.cas)){
  for(const alias of registry.get(row.cas).aliases)out.set(alias,row.zh);
 }
 return out;
}
