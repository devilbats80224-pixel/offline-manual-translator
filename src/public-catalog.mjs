import {boundedSourceSHA256} from './bounded-source-sha.mjs';
import {readTypedCatalogueProduct,typedCatalogueProductCurrent} from './public-catalog-product-types.mjs';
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
const materialName=m=>m.toLowerCase()==='sic'?'silicon carbide':m.toLowerCase();
const kindOf=row=>row.kind??'PAD';
const label=(n,m,kind='PAD')=>n+' Grit '+labels[m]+(kind==='TIP'?'研磨頭':'研磨墊');
// Only exact already-verified legacy spelling is migratable; not a new material, grade, or family.
const legacyLabel=(n,m,kind='PAD')=>n+' 號'+labels[m]+(kind==='TIP'?'研磨頭':'研磨墊');
async function json(request, fetcher, signal){
 const aborter=new AbortController(), stop=()=>aborter.abort(),timer=setTimeout(stop,10000);
 if(signal?.aborted)stop();
 else signal?.addEventListener('abort',stop,{once:true});
 try{
  if(aborter.signal.aborted)throw new DOMException('Lookup cancelled','AbortError');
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
 }finally{clearTimeout(timer);signal?.removeEventListener('abort',stop);}
}
export async function searchPublicCatalog({sku,approved,signal},fetcher=globalThis.fetch){
 sku=validSku(sku);
 if(approved!==true||!sku)throw Error('approved public SKU required');
 const link=productLink(sku), qs=new URLSearchParams({search:sku,per_page:'30',_fields:'id,title,url,subtype'});
 const hits=await json(base+'search?'+qs,fetcher,signal);
 if(!Array.isArray(hits))throw Error('public catalog response');
 const exact=hits.filter(h=>h?.title===sku&&h.subtype==='product'&&h.url===link&&Number.isSafeInteger(h.id)&&h.id>0);
 if(exact.length!==1)return null;
 const row=await json(base+'product/'+exact[0].id+'?_fields=id,link,title,content',fetcher,signal);
 if(row?.id!==exact[0].id||row.link!==link||row.title?.rendered!==sku||row.content?.protected!==false)return null;
 const desc=typeof row.content.rendered==='string'?row.content.rendered.trim():'';
 const pad=desc.match(/^<p>(\d{2,4}) (Diamond|Silicon Carbide|Aluminum Oxide) Grit<\/p>$/i);
 // Explicit tip, handle and abrasive in the exact manufacturer product row.
 // Never infer the product family or material from the SKU suffix.
 const tip=desc.match(/^<p>(?:Rigid|Semi-Flexible|Flexible) (?:[A-Za-z][A-Za-z -]{0,64} )?Tip(?: with Angle)?,? (?:\d{1,2}(?:\.\d{1,2})? inch Handle) (\d{2,4}) (Diamond|SiC|Silicon Carbide|Aluminum Oxide) Grit<\/p>$/i);
 const spec=pad??tip;
 if(!spec){const typed=readTypedCatalogueProduct(desc);return typed?{sku,source:link,...typed,productId:row.id,sourceRecordSHA:boundedSourceSHA256(JSON.stringify([sku,link,row.id,typed.sourceSHA]))}:null;}
 const grit=Number(spec[1]),material=materialName(spec[2]),kind=tip?'TIP':'PAD';
 return {sku,grit,material,zh:label(grit,material,kind),source:link,...(kind==='TIP'?{kind}:{})};
}
export function renderablePublicRows(rows){
 if(!Array.isArray(rows))return [];
 const out=new Map();
 for(const x of rows.slice(-100)){
  if(!x||validSku(x.sku)!==x.sku||!x.sku||x.source!==productLink(x.sku))continue;
  if(['KIT','DISK'].includes(x.kind)){const typed=typedCatalogueProductCurrent(x);if(typed)out.set(x.sku,{sku:x.sku,source:x.source,...typed});continue;}
  if(['sourceEvidence','sourceSHA','productId','sourceRecordSHA','scope','family'].some(k=>Object.hasOwn(x,k)))continue;
  if(!Number.isInteger(x.grit)||x.grit<10||x.grit>9999||!Object.hasOwn(labels,x.material)||!['TIP','PAD'].includes(kindOf(x))||![label(x.grit,x.material,kindOf(x)),legacyLabel(x.grit,x.material,kindOf(x))].includes(x.zh))continue;
  const {sku,grit,material,source}=x;out.set(sku,{sku,grit,material,zh:label(grit,material,kindOf(x)),source,...(kindOf(x)==='TIP'?{kind:'TIP'}:{})});
 }
 return [...out.values()];
}
export function mergeVerifiedCatalog(rows,row){
 const clean=renderablePublicRows(rows), fresh=renderablePublicRows([row])[0];
 if(!fresh)return clean;
 const prev=clean.find(x=>x.sku===fresh.sku);
 if(prev&&(prev.grit!==fresh.grit||prev.material!==fresh.material||kindOf(prev)!==kindOf(fresh)||(['KIT','DISK'].includes(prev.kind)&&prev.sourceSHA!==fresh.sourceSHA)))throw Error('public catalog conflict');
 return renderablePublicRows([...clean.filter(x=>x.sku!==fresh.sku),fresh]);
}
// Supplier catalogue individually verifies both complete SKUs. These first
// translate offline, so a delayed network response cannot miss the conflict
// on the first PDF page. Catalog identities do not authorize the procedure.
// https://www.foamtecintlwcc.com/products/vacuum-chamber-cleaning/abrasive-pads-and-accessories/scrubtip/
const bundledTipRecords=Object.freeze([
 ['HT179080','silicon carbide'],['HT179080D','diamond'],
].map(([sku,material])=>Object.freeze({sku,material,grit:800,zh:label(800,material,'TIP'),source:productLink(sku),kind:'TIP'})));
const catalogueReadingRecords=new WeakMap();
// Exact records admitted by the current document's manufacturer, SKU and family.
export function verifiedCatalogReadingRecords(terms){const held=catalogueReadingRecords.get(terms);return held?new Map([...held].filter(([key,row])=>!terms.conflicts?.has(key)&&terms.get(key)===row.zh+'（'+row.sku+'）')):new Map();}
const localPair=/(?<![A-Z0-9-])(HT\d[A-Z0-9]*(?:-[A-Z0-9]+)*)[ \t]+(?:(\d{2,4})[ \t]+Grit[ \t]+(Diamond|SiC|Silicon Carbide|Aluminum Oxide)[ \t]+)?Scrub(PAD|BELT|TIP|DISK)\b/gi;
const genericKitPair=/^(HT\d[A-Z0-9]*(?:-[A-Z0-9]+)*)[ \t]+Maintenance Kit$/i;
const typedKitPair=/(?<![A-Z0-9])(HT\d[A-Z0-9]*(?:-[A-Z0-9]+)*)[ \t]+Scrub(DISK|PAD)[®™]?[ \t]+Maintenance Kit\b/gi;
export function applyCatalogFacts(original,sections,records){
 const out=new Map(original),readings=new Map();
 catalogueReadingRecords.set(out,readings);
 Object.defineProperty(out,'conflicts',{value:new Set(original.conflicts??[])});
 Object.defineProperty(out,'identityBySku',{value:new Map(original.identityBySku??[])});
 const foamtec=sections.slice(0,3).some(s=>s.units.some(u=>/\b(?:foamtec international|foamtecintlwcc\.com)\b/i.test(u.text)));
 if(!foamtec)return out;
 const observations=new Map();
 for(const section of sections)for(const unit of section.units){
  // Consume a complete printed kit identity before the shorter disk family.
  // The same SKU cannot be both a kit and a standalone disc.
  const generic=unit.text.trim().match(genericKitPair);
  if(generic){const sku=generic[1].toUpperCase();if(!observations.has(sku))observations.set(sku,new Set());observations.get(sku).add('KIT:generic');}
  const kitMatches=[...unit.text.matchAll(typedKitPair)];
  for(const m of kitMatches){const sku=m[1].toUpperCase();if(!observations.has(sku))observations.set(sku,new Set());observations.get(sku).add('KIT:'+m[2].toUpperCase());}
  for(const m of unit.text.matchAll(localPair)){
   if(kitMatches.some(k=>k.index===m.index&&k[1].toUpperCase()===m[1].toUpperCase()))continue;
   const sku=m[1].toUpperCase();
   if(!observations.has(sku))observations.set(sku,new Set());
   observations.get(sku).add(m[2]?[Number(m[2]),materialName(m[3]),m[4].toUpperCase()].join(':'):m[4].toUpperCase());
  }
 }
 let catalog=renderablePublicRows(records);
 for(const bundled of bundledTipRecords){
  try{catalog=mergeVerifiedCatalog(catalog,bundled);}
  catch{const key=bundled.sku.toLowerCase();
   if(observations.has(bundled.sku)){out.delete(key);out.conflicts.add(key);}
  }
 }
 for(const x of catalog){
  const obs=observations.get(x.sku), key=x.sku.toLowerCase();
  if(!obs?.size)continue;
  const kind=x.kind==='KIT'?'KIT:'+x.family:kindOf(x);
  if([...obs].some(o=>o!==kind&&!(x.kind==='KIT'&&o==='KIT:generic')&&o!==[x.grit,x.material,kind].join(':'))){out.delete(key);out.conflicts.add(key);continue;}
  if(!out.conflicts.has(key)){out.set(key,x.zh+'（'+x.sku+'）');readings.set(key,Object.freeze({...x}));}
 }
 return out;
}


export function validModel(s){
 if(typeof s!=='string'||s.length>28||/[^A-Z0-9 -]/i.test(s)||!(/^(?:LAM|AMAT|TEL|ASML|KLA) [A-Z0-9]+(?:-[A-Z0-9]+)*$/i.test(s)||publicModelVariants.has(s.toUpperCase())))return null;
 return s.toUpperCase();
}
export async function discoverPublicManuals({model,approved,signal},fetcher=globalThis.fetch){
 model=validModel(model);
 if(approved!==true||!model)throw Error('approved public model required');
 const slug=modelSlug(model);
 const qs=new URLSearchParams({search:slug,per_page:'20',_fields:'slug,source_url,mime_type'});
 const hits=await json(base+'media?'+qs,fetcher,signal);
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
  for(const u of section.units??[]){const m=String(u.text??'').trim().match(genericKitPair),code=m&&validSku(m[1]);if(code&&!existing.has(code)&&skus.size<14)skus.add(code);}
  for(const m of textOf(section).matchAll(localPair)){
   const code=validSku(m[1]);
   if(code&&['PAD','TIP','DISK'].includes(m[4].toUpperCase())&&!existing.has(code))skus.add(code);
   if(skus.size>=14)break;
  }
  if(skus.size>=14)break;
 }
 return {models:[...models],skus:[...skus]};
}
