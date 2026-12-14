// Only short facts independently confirmed by the OEM. This is a local index,
// not an open-web search query and not an authorization to re-use SOP steps.
const catalog=[
 {id:'cmp',vendor:'AMAT',title:'應用材料 CMP',description:'化學機械平坦化；研磨液、拋光頭與拋光墊各自有不同作用。',url:'https://www.appliedmaterials.com/us/en/semiconductor/products/shape/cmp.html',
  matches:[/^(?:applied materials|amat) cmp(?:\b|$)/iu]},
 {id:'duv',vendor:'ASML',title:'ASML TWINSCAN NXT',description:'深紫外光（DUV）光刻設備系列。型號不同，不共用保養規格。',url:'https://www.asml.com/en/products/duv-lithography-systems',
  matches:[/^(?:asml )?twinscan nxt\s*:\s*(?:2000i|2050i|2100i|2150i|1980fi)(?![a-z0-9])/iu]},
 {id:'electroplating',vendor:'LAM',title:'Lam SABRE 3D',description:'晶圓級先進封裝的電化學沉積設備；不把 SABRE NEXT 套成 SABRE 3D。',url:'https://www.lamresearch.com/product/sabre-3d/',
  matches:[/^(?:lam(?: research)? )?sabre 3d(?![a-z0-9])/iu]},
 {id:'stylus',vendor:'KLA',title:'KLA 接觸式輪廓儀',description:'以觸針量測表面輪廓；探針規格依實際型號與樣品區分。',url:'https://www.kla.com/wp-content/uploads/KLA_AppNote_Stylus_Profiler_Styli.pdf',
  matches:[/^(?:kla )stylus profil(?:er|ometer)(?![a-z0-9])/iu]},
 {id:'coat-develop',vendor:'TEL',title:'TEL CLEAN TRACK LITHIUS',description:'光阻塗佈與顯影設備系列；不把其他 CLEAN TRACK 機型視作同一台。',url:'https://www.tel.com/product/lithius.html',
  matches:[/^(?:(?:tel|tokyo electron) )?clean track lithius(?![a-z0-9])/iu]}
];
export const builtInOemSources=()=>[...new Set(catalog.map(row=>row.vendor))];
export function researchOemContext(sections){
 const lines=(sections?.[0]?.units??[]).slice(0,8).map(u=>String(u?.text??'').normalize('NFKC').replace(/[®™]/gu,'').replace(/\s+/gu,' ').trim());
 const found=catalog.filter(row=>lines.some(x=>x.length<=130&&row.matches.some(pattern=>pattern.test(x))));
 if(found.length!==1)return [];
 const {matches,...record}=found[0];
 return [record];
}
