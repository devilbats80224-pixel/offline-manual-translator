// Independent browser fixture oracle. WordPress product metadata is a
// continuation of the exact approved named/SKU query only if that result
// actually returned this same product resource ID. No production authority.
const manufacturer='https://www.foamtecintlwcc.com';
export function manufacturerDetailGrants(search,rows,sku){
 try{
  const url=new URL(search);
  if(url.origin!==manufacturer||url.pathname!=='/wp-json/wp/v2/search'||url.searchParams.get('search')!==sku||!Array.isArray(rows))return [];
  return rows.filter(r=>r?.title===sku&&r.subtype==='product'&&Number.isSafeInteger(r.id)&&r.id>0).map(r=>({search,origin:manufacturer,productId:r.id}));
 }catch{return [];}
}
export function exactNamedLookupRequests(requests,{generic,sku,grants=[]}){
 const prior=new Set();
 for(const raw of requests){
  let u;try{u=new URL(raw);}catch{return false;}
  if(u.username||u.password||u.protocol!=='https:')return false;
  const exact=v=>v===generic||v===sku;
  const ordinary=u.origin==='https://api.crossref.org'&&u.pathname==='/works'&&exact(u.searchParams.get('query.bibliographic'))||
   u.origin==='https://en.wikipedia.org'&&u.pathname==='/w/api.php'&&exact(u.searchParams.get('gsrsearch'))||
   u.origin==='https://api.tavily.com'&&u.pathname==='/search'&&!u.search||
   u.origin===manufacturer&&u.pathname==='/wp-json/wp/v2/search'&&u.searchParams.get('search')===sku;
  const detail=grants.some(g=>prior.has(g.search)&&g.origin===u.origin&&u.origin===manufacturer&&u.pathname==='/wp-json/wp/v2/product/'+g.productId&&
   [...u.searchParams.keys()].join(',')==='_fields'&&u.searchParams.get('_fields')==='id,link,title,content');
  if(!ordinary&&!detail)return false;prior.add(raw);
 }
 return true;
}
