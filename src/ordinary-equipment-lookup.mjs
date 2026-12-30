import {documentDisallowsEgress} from './document-egress-scope.mjs';
import {discoverPublicManuals,searchPublicCatalog,validModel,validSku} from './public-catalog.mjs';
import {researchOrdinaryTechnicalTerm,validOrdinaryTechnicalTerm} from './public-excerpt-research.mjs';

const restrictedField=/\b(?:serial(?: number| no\.?| id)?|s\s*\/\s*n|asset(?: tag| id| number)|unit (?:id|number|no\.)|machine id|device id|inventory(?: id| number)|wafer id|lot id|ticket|employee|operator name|contact|password|passcode|credential|api[- ]?key|private key|access token|account|customer id|user id)\b|序號|序列號|機台編號|資產編號|資產標籤|人員姓名|密碼|登入|權杖/iu;
const knownModel=/\b(?:LAM|AMAT|TEL|ASML|KLA)[ \t]+[A-Z0-9]+(?:-[A-Z0-9]+)*(?:[ \t]+TXZ\b)?/giu;
const generic=/\b(?:vacuum (?:chamber|pump|valve|gauge)|plasma (?:etching|deposition)|wafer (?:handling|transport|cleaning)|optical emission spectroscopy|chamber (?:cleaning|heater)|pressure transducer|silicon carbide abrasive)\b/giu;
const fieldLabel=/^(?:(vendor|oem|manufacturer)\s+)?(p\s*\/\s*n|part (?:number|no\.?)|model(?: number)?|manufacturer|brand|oem|technical term|keyword|原廠料號|廠商|品牌|機型|技術用語)\s*[:：]\s*(.{2,75})$/iu;
const clean=s=>s.trim().replace(/[ \t]+/gu,' ');
const regularPart=s=>s.length<=26&&/^[A-Za-z0-9]+(?:-[A-Za-z0-9]+){0,4}$/u.test(s)&&/\d/u.test(s)&&(/[A-Za-z]/u.test(s)||/^\d{4,6}-\d{4,6}$/u.test(s))&&!/^S(?:N|ERIAL)[-\d]/iu.test(s);
const regularBrand=s=>/^[A-Za-z][A-Za-z&'-]{1,22}(?: [A-Za-z][A-Za-z&'-]{1,21}){0,3}$/u.test(s)&&!restrictedField.test(s);
const regularModel=s=>s.length<=45&&/^[A-Za-z0-9]+(?:[ -][A-Za-z0-9]+){0,5}$/u.test(s)&&/\d/u.test(s)&&(/[A-Za-z]/u.test(s)||/^[1-9]\d{2,4}$/u.test(s))&&!restrictedField.test(s);
const order=['catalog-part','catalog-model','literature','product-search','brand-search','model-search'];
function entry(kind,value){
 const query=clean(value);
 if(!query||query.length>70||restrictedField.test(query))return null;
 return Object.freeze({kind,query});
}
export function ordinaryEquipmentPlan(job){
 if(documentDisallowsEgress(job))return [];
 const out=new Map();
 const add=(kind,query)=>{
  const item=entry(kind,query);
  if(item&&!out.has(item.query.toLowerCase())&&out.size<12)out.set(item.query.toLowerCase(),item);
 };
 for(const section of job?.doc?.sections??[]){
  for(const {text} of section.units??[]){
   if(typeof text!=='string'||text.length>1600||restrictedField.test(text))continue;
   for(const source of text.split(/\r?\n|[;]/u)){
    const line=source.trim();
    if(!line||/[\/][\/]|www\.|[\x00-\x08\x0b-\x1f\x7f-\x9f\u202a-\u202e]|@/iu.test(line))continue;
    for(const m of line.matchAll(knownModel)){
     const model=validModel(clean(m[0]));
     if(model&&/\d/u.test(model))add('catalog-model',model);
    }
    const genericKit=line.match(/^(HT\d[A-Z0-9]*(?:-[A-Z0-9]+)*)[ \t]+Maintenance Kit$/iu);
    if(genericKit){const sku=validSku(genericKit[1]);if(sku)add('catalog-part',sku);}
    // A supplier SKU in its labelled part-number field or Scrub family context
    // is a product class, not an individual tool's serial number.
    for(const m of line.matchAll(/\b(HT[0-9][A-Za-z0-9-]{2,24})\s+(?=(?:\d{2,4} grit [a-z ]{2,25} )?Scrub(?:PAD|TIP|BELT|DISK)\b)/giu)){
     const sku=validSku(m[1]);if(sku)add('catalog-part',sku);
    }
    const field=line.match(fieldLabel);
    if(!field)for(const m of line.matchAll(generic))add('literature',m[0].toLowerCase());
    if(!field)continue;
    let value=clean(field[3].replace(/[.]$/u,'')),tag=field[2].toLowerCase();
    if(/^(?:p\s*\/\s*n|part |原廠料號)/iu.test(tag)&&regularPart(value)){
     const sku=validSku(value);
     if(sku)add('catalog-part',sku);else add('product-search',value);
    }else if(/^(?:model|機型)/iu.test(tag)&&regularModel(value)){
     const model=validModel(value);
     if(model)add('catalog-model',model);else add('model-search',value);
    }else if(/^(?:manufacturer|brand|oem|廠商|品牌)$/iu.test(tag)&&regularBrand(value))add('brand-search',value);
    else if(/^(?:technical term|keyword|技術用語)$/iu.test(tag)&&value===value.toLowerCase()&&validOrdinaryTechnicalTerm(value))add('literature',value);
   }
  }
  if(out.size>=12)break;
 }
 return [...out.values()].sort((a,b)=>order.indexOf(a.kind)-order.indexOf(b.kind)).slice(0,8);
}
export const ordinaryProvider=item=>{
 switch(item?.kind){
  case 'catalog-part':case 'catalog-model':return 'Foamtec 公開型錄';
  case 'literature':return 'Crossref 公開文獻';
  case 'product-search':case 'brand-search':case 'model-search':return 'Google 搜尋';
  default:return null;
 }
};
export const supportsOrdinaryBatch=item=>['catalog-part','catalog-model','literature'].includes(item?.kind);
const matchesPlan=(job,item)=>item&&typeof item==='object'&&Object.isFrozen(item)&&ordinaryEquipmentPlan(job).some(x=>x.query===item.query&&x.kind===item.kind);
export function ordinarySearchLink(job,item){
 if(!matchesPlan(job,item)||ordinaryProvider(item)!=='Google 搜尋')return null;
 const url=new URL('https://www.google.com/search');url.searchParams.set('q',item.query);return url.href;
}
export function createOrdinaryEquipmentLookup({fetcher=globalThis.fetch}={}){
 let current=null,session=null,attempts=0;
 const sent=new WeakMap();
 return {
  select(job){if(current!==job){session?.abort();session=null;current=job;}},
  stop(){session?.abort();session=null;},
  async run({job,item,approved}={}){
   if(approved!==true||!job||job!==current||session||attempts>=16||!matchesPlan(job,item)||
      !supportsOrdinaryBatch(item))return null;
   const list=sent.get(job)??new Set(),key=item.kind+':'+item.query.toLowerCase();
   if(list.has(key)||list.size>=8)return null;
   list.add(key);sent.set(job,list);attempts++;
   const c=new AbortController();session=c;
   try {
    let items=[];
    if(item.kind==='catalog-part'){
     const product=await searchPublicCatalog({sku:item.query,approved:true,signal:c.signal},fetcher);
     if(product)items=[{title:product.sku,url:product.source}];
    }else if(item.kind==='catalog-model'){
     items=(await discoverPublicManuals({model:item.query,approved:true,signal:c.signal},fetcher)).map(r=>({title:r.name,url:r.url}));
    }else items=await researchOrdinaryTechnicalTerm(item.query,fetcher,c.signal);
    return current===job&&session===c&&!c.signal.aborted?{items,provider:ordinaryProvider(item)}:null;
   }catch{
    return current===job&&session===c&&!c.signal.aborted?{items:[],provider:ordinaryProvider(item),unavailable:true}:null;
   }finally{if(session===c)session=null;}
  },
 };
}
