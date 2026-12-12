import {detectCorrectionScope} from './translation-memory.mjs';

const degas='fab:amat-endura-degas',preclean='fab:amat-endura-preclean';
export const chamberContexts=Object.freeze([
 Object.freeze({scope:degas,machine:'AMAT Endura PVD',module:'除氣腔室（Degas Chamber）',
  role:'鍍膜前先把晶圓上的水分等揮發物去除；不把除氣翻成去氧化層。',
  boundary:'同一腔室的保養手冊可能提到加熱器、升降環與清潔耗材；清零件和處理晶圓不是同一件事。',
  source:'Applied Materials 的除濕／除氣專利',
  url:'https://patents.google.com/patent/US20150204606A1/en'}),
 Object.freeze({scope:preclean,machine:'AMAT Endura PVD',module:'預清洗腔室（Preclean Chamber）',
  role:'鍍膜前先去除晶圓表面自然形成的氧化層；不是除氣腔室的乾燥步驟。',
  boundary:'某些構型會用電漿處理晶圓；線圈、氣體、功率及配方必須照原文，不從其他版本或除氣程序推入。',
  source:'Applied Materials 官方 Endura PVD',
  url:'https://www.appliedmaterials.com/eu/en/product-library/endura-pvd.html'}),
]);
const byScope=new Map(chamberContexts.map(row=>[row.scope,row]));
// A model mention, filename or mixed-module handbook alone is not enough.
export function detectDocumentChamber(sections,profile){
 const scope=detectCorrectionScope(sections,profile);
 if(!byScope.has(scope))return null;
 for(const s of sections){
   const local=detectCorrectionScope([s],profile);
   if(local.includes(':')&&local!==scope)return null;
   if(s.units.slice(0,35).map(x=>x.text.normalize('NFKC')).some(text=>text.split(/\n/u).some(line=>{
    const m=line.trim().match(/^(?:(?:AMAT|Applied Materials)[®™*]?\s+)?Endura[®™*]*(?:\s+PVD)?\s+(Degas|Preclean|Transfer|Buffer)\s+Chamber\b/iu);
    return m&&scope!=='fab:amat-endura-'+m[1].toLowerCase();
   })))return null;
 }
 return byScope.get(scope);
}
// Machine context disambiguates a clause; it never supplies a missing action,
// a liquid, a tool choice or a process setting.
export function chamberProcessWording(source,scope){
 const clean=source.trim().replace(/\s+/gu,' ').replace(/[.]$/u,'');
 if(scope===degas&&/^heat the (?:wafer|substrate) to remove adsorbed moisture before deposition$/iu.test(clean)){
  const noun=/^heat the wafer\b/iu.test(clean)?'晶圓':'基板';
  return '鍍膜前，先加熱'+noun+'，把吸附在上面的水分去除。';
 }
 if(scope===preclean&&/^remove native oxide from the (?:wafer|substrate) surface before deposition$/iu.test(clean)){
  const noun=/from the wafer\b/iu.test(clean)?'晶圓':'基板';
  return '鍍膜前，先把'+noun+'表面自然形成的氧化層去除。';
 }
 return null;
}
