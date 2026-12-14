export const activePublicCatalog=Object.freeze({name:'Foamtec',origin:'https://www.foamtecintlwcc.com'});
const {origin}=activePublicCatalog,base=origin+'/wp-json/wp/v2/';
const labels={diamond:'鑽石','silicon carbide':'碳化矽','aluminum oxide':'氧化鋁'};
export const publicCatalogKey='paperflow.verified-public-catalog.v1';
export const publicManualHistoryKey='paperflow.public-manual-sources.v1';
const publicModelVariants=new Set(['AMAT 5500 TXZ']);
const modelSlug=model=>model.toLowerCase().replaceAll(' ','-');
export function validSku(s){
 if(typeof s!=='string'||s.length>25||/[^A-Z0-9-]/i.test(s)||!/^HT\d[A-Z0-9]*(?:-[A-Z0-9]+)*$/i.test(s))return null;
 return s.toUpperCase();
}
const productLink=s=>origin+'/product/'+s.toLowerCase()+'/';
const label=(n,m)=>n+' 號'+labels[m]+'研磨墊';
async function json(request, fetcher){
 const aborter=new AbortController(), timer=setTimeout(()=>aborter.abort(),10000);
 try{
  const response=await fetcher(request,{method:'GET',mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store',signal:aborter.signal});
  if(!response.ok||!/^application\/json\b/i.test(response.headers.get('content-type')||''))throw Error('public catalog response');
  const reader=response.body.getReader(), chunks=[];let size=0;
  while(true){
   const {value,done}=await reader.read();
   if(done) break;
   size+=value.length;
   if(size>96000){await reader.cancel();throw Error('public catalog size');}
   chunks.push(value);
  }
  const bytes=new Uint8Array(size);let offset=0;
  for(const c of chunks){bytes.set(c,offset);offset+=c.length;}
  return JSON.parse(new TextDecoder().decode(bytes));
 }finally{clearTimeout(timer);}
}
export async function searchPublicCatalog({sku,approved},fetcher=globalThis.fetch){
 sku=validSku(sku);
 if(approved!==true||!sku)throw Error('approved public SKU required');
 const link=productLink(sku), qs=new URLSearchParams({search:sku,per_page:'30',_fields:'id,title,url,subtype'});
 const hits=await json(base+'search?'+qs,fetcher);
 if(!Array.isArray(hits))throw Error('public catalog response');
 const exact=hits.filter(h=>h?.title===sku&&h.subtype==='product'&&h.url===link&&Number.isSafeInteger(h.id)&&h.id>0);
 if(exact.length!==1)return null;
 const row=await json(base+'product/'+exact[0].id+'?_fields=id,link,title,content',fetcher);
 if(row?.id!==exact[0].id||row.link!==link||row.title?.rendered!==sku||row.content?.protected!==false)return null;
 const spec=typeof row.content.rendered==='string'&&row.content.rendered.trim().match(/^<p>(\d{2,4}) (Diamond|Silicon Carbide|Aluminum Oxide) Grit<\/p>$/i);
 if(!spec)return null;
 const grit=Number(spec[1]),material=spec[2].toLowerCase();
 return {sku,grit,material,zh:label(grit,material),source:link};
}
export function renderablePublicRows(rows){
 if(!Array.isArray(rows))return [];
 const out=new Map();
 for(const x of rows.slice(-100)){
  if(!x||validSku(x.sku)!==x.sku||!x.sku||x.source!==productLink(x.sku)||!Number.isInteger(x.grit)||x.grit<10||x.grit>9999||!Object.hasOwn(labels,x.material)||x.zh!==label(x.grit,x.material))continue;
  const {sku,grit,material,zh,source}=x;out.set(sku,{sku,grit,material,zh,source});
 }
 return [...out.values()];
}
export function mergeVerifiedCatalog(rows,row){
 const clean=renderablePublicRows(rows), fresh=renderablePublicRows([row])[0];
 if(!fresh)return clean;
 const prev=clean.find(x=>x.sku===fresh.sku);
 if(prev&&(prev.grit!==fresh.grit||prev.material!==fresh.material))throw Error('public catalog conflict');
 return renderablePublicRows([...clean.filter(x=>x.sku!==fresh.sku),fresh]);
}
const localPair=/(?<![A-Z0-9-])(HT\d[A-Z0-9]*(?:-[A-Z0-9]+)*)[ \t]+(?:(\d{2,4})[ \t]+Grit[ \t]+(Diamond|Silicon Carbide|Aluminum Oxide)[ \t]+)?Scrub(PAD|BELT)\b/gi;
export function applyCatalogFacts(original,sections,records){
 const out=new Map(original);
 Object.defineProperty(out,'conflicts',{value:new Set(original.conflicts??[])});
 const foamtec=sections.slice(0,3).some(s=>s.units.some(u=>/\b(?:foamtec international|foamtecintlwcc\.com)\b/i.test(u.text)));
 if(!foamtec)return out;
 const observations=new Map();
 for(const section of sections)for(const unit of section.units)for(const m of unit.text.matchAll(localPair)){
  const sku=m[1].toUpperCase();
  if(!observations.has(sku))observations.set(sku,new Set());
  observations.get(sku).add(m[2]?[Number(m[2]),m[3].toLowerCase(),m[4].toUpperCase()].join(':'):m[4].toUpperCase());
 }
 for(const x of renderablePublicRows(records)){
  const obs=observations.get(x.sku), key=x.sku.toLowerCase();
  if(!obs?.size)continue;
  if([...obs].some(o=>o!=='PAD'&&o!==[x.grit,x.material,'PAD'].join(':'))){out.delete(key);out.conflicts.add(key);continue;}
  if(!out.conflicts.has(key))out.set(key,x.zh+'（'+x.sku+'）');
 }
 return out;
}


export function validModel(s){
 if(typeof s!=='string'||s.length>28||/[^A-Z0-9 -]/i.test(s)||!(/^(?:LAM|AMAT|TEL|ASML|KLA) [A-Z0-9]+(?:-[A-Z0-9]+)*$/i.test(s)||publicModelVariants.has(s.toUpperCase())))return null;
 return s.toUpperCase();
}
export async function discoverPublicManuals({model,approved},fetcher=globalThis.fetch){
 model=validModel(model);
 if(approved!==true||!model)throw Error('approved public model required');
 const slug=modelSlug(model);
 const qs=new URLSearchParams({search:slug,per_page:'20',_fields:'slug,source_url,mime_type'});
 const hits=await json(base+'media?'+qs,fetcher);
 if(!Array.isArray(hits))throw Error('public library response');
 const out=new Map();
 for(const hit of hits){
  const name=hit?.slug,url=hit?.source_url;
  if(hit?.mime_type!=='application/pdf'||!allowedManualLink(slug,{name,url}))continue;
  out.set(url,{name,url});
 }
 return [...out.values()].slice(0,8);
}

function allowedManualLink(slug,{name,url}={}){
 return typeof name==='string'&&/^[-a-z0-9]{3,130}$/.test(name)&&(name===slug||name.startsWith(slug+'-'))&&
  typeof url==='string'&&/^https:\/\/www\.foamtecintlwcc\.com\/wp-content\/uploads\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+\.pdf$/i.test(url)&&new URL(url).origin===origin;
}
export function renderablePublicManualHistory(rows,now=Date.now()){
 if(!Array.isArray(rows))return [];
 const out=new Map();
 for(const row of rows.slice(-50)){
  const model=validModel(row?.model),checkedAt=row?.checkedAt;
  if(!model||model!==row.model||!Number.isSafeInteger(checkedAt)||checkedAt<now-7*86400000||checkedAt>now||!Array.isArray(row.links))continue;
  const links=new Map();
  for(const x of row.links.slice(0,8))if(x&&allowedManualLink(modelSlug(model),x))links.set(x.url,{name:x.name,url:x.url});
  if(links.size&&(!out.has(model)||out.get(model).checkedAt<=checkedAt))out.set(model,{model,checkedAt,links:[...links.values()]});
 }
 return [...out.values()];
}

export function suggestPublicQueries(sections,known=[]){
 if(!Array.isArray(sections))return {models:[],skus:[]};
 const textOf=s=>(s?.units??[]).slice(0,2000).map(u=>String(u?.text??'').slice(0,500)).join(' ');
 const header=sections.slice(0,2).map(textOf).join(' ').slice(0,16000);
 if(!/\b(?:Foamtec International|(?:www\.)?foamtecintlwcc\.com)\b/i.test(header))return {models:[],skus:[]};
 const models=new Set(),skus=new Set(),existing=new Set(known);
 for(const m of header.matchAll(/\b(LAM|AMAT|TEL|ASML|KLA)[ \t]+([A-Z0-9]+(?:-[A-Z0-9]+)*)(?![A-Z0-9-])/gi)){
  if(/\d/.test(m[2])&&!/^\d+(?:MM|CM|NM)$/i.test(m[2])){
   const base=(m[1]+' '+m[2]).toUpperCase();
   const next=header.slice(m.index+m[0].length).match(/^[ \t]+([A-Z0-9]+)(?![A-Z0-9-])/i)?.[1];
   const variant=next?base+' '+next.toUpperCase():'';
   const code=validModel(publicModelVariants.has(variant)?variant:base);if(code)models.add(code);
  }
  if(models.size>=6)break;
 }
 for(const section of sections.slice(0,50)){
  for(const m of textOf(section).matchAll(localPair)){
   const code=validSku(m[1]);
   if(code&&m[4].toUpperCase()==='PAD'&&!existing.has(code))skus.add(code);
   if(skus.size>=14)break;
  }
  if(skus.size>=14)break;
 }
 return {models:[...models],skus:[...skus]};
}
