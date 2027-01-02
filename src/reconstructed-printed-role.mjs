// Closed, complete printed semantic roles. These narrow grammar rules
// screen ordinary new documents and independently reconstructed logical
// sources; they do not grant source repair, owner, translation or storage
// authority, and do not guess missing words in a raw extraction.
function sourceRole(source){
 if(typeof source!=='string')return null;
 const x=source.trim().replace(/\s+/gu,' ');
 const field=x.match(/^(?:Part (?:Number|No\.?)|P\/N)\s*[:：]\s*([A-Z][A-Z0-9]*(?:-[A-Z0-9]+){0,4})$/iu);
 if(field&&/\d/u.test(field[1])&&field[1].length<=25)return Object.freeze({role:'part-number-field-v1',id:field[1]});
 if(/^new procedure\s*[:：]?$/iu.test(x))return Object.freeze({role:'new-procedure-heading-v1',colon:/[:：]$/u.test(x)});
 if(/^(?:this|the) document(?: is)?(?: for)? reference only\s*[.]?$/iu.test(x))return Object.freeze({role:'document-reference-only-v1',colon:false});
 return null;
}
export function reconstructedPrintedRoleScreen(source,target){
 const shape=sourceRole(source);if(!shape)return null;
 const x=typeof target==='string'?target.trim().replace(/\s+/gu,''):'';
 if(shape.role==='part-number-field-v1'){const accepted=x==='料號：'+shape.id||x==='料號:'+shape.id;return Object.freeze({role:shape.role,accepted,reason:accepted?null:'printed-role-meaning',sourceOnly:true,paintAuthority:false,automaticStore:false});}
 let accepted=false,reason='printed-role-meaning';
 if(!x||/[A-Za-z\d]/u.test(x))reason='printed-role-foreign-or-missing';
 else if(shape.role==='new-procedure-heading-v1'){
  const colon=/[:：]$/u.test(x),body=x.replace(/[:：]$/u,'');
  accepted=colon===shape.colon&&/^(?:新版流程|新(?:的)?(?:操作程序|作業程序|程序|流程|步驟))$/u.test(body);
  if(!accepted&&colon!==shape.colon)reason='printed-role-punctuation';
 }else{
  accepted=/^(?:本文件|此文件|這份文件|該文件|本文)(?:僅供|只供|僅作為|只作為|僅做為|只做為|僅作|只作|僅用於|只用於|僅可供|只可供)(?:參考|參照)(?:之用|用)?[。.]?$/u.test(x);
 }
 return Object.freeze({role:shape.role,accepted,reason:accepted?null:reason,sourceOnly:true,paintAuthority:false,automaticStore:false});
}

// The exact closed grammatical roles are independently approved readings,
// not learned occurrence keys. No damaged text or broader instruction enters.
export function resolveClosedPrintedRole(source,terms=new Map()){
 const shape=sourceRole(source);if(!shape)return null;
 const held=()=>Object.freeze({role:shape.role,text:null});
 try{
  if(!(terms instanceof Map))return held();
  const norm=s=>s.trim().toLowerCase().replace(/\s+/gu,' '),key=norm(source).replace(/\s*[:：.]$/u,'');
  const relevant=k=>{if(typeof k!=='string'||!k.trim())return false;const v=norm(k).replace(/\s*[:：.]$/u,'');
   // A Part Number field is an exact printed identifier, not a product
   // description. A newly verified SKU term may enrich other source rows,
   // but must not force its product definition into this literal value.
   if(shape.role==='part-number-field-v1'){if(v===norm(shape.id))return false;if(v===norm(source.split(/[:：]/u)[0]))return true;}
   return !!v&&(' '+key+' ').includes(' '+v+' ');};
  const meta=name=>{const d=Object.getOwnPropertyDescriptor(terms,name);if(!d)return new Set();return Object.hasOwn(d,'value')&&d.value instanceof Set?d.value:null;};
  const users=meta('userKeys'),conflicts=meta('conflicts');
  if(!users||!conflicts||[...conflicts].some(relevant))return held();
  // Actual app termsFor stores scoped lexical conflicts in its own symbol
  // receipt rather than on Map.conflicts. Require that exact map binding.
  const scoped=Object.getOwnPropertySymbols(terms).filter(k=>k.description==='document-scoped-terms');
  if(scoped.length){
   if(scoped.length!==1)return held();
   const d=Object.getOwnPropertyDescriptor(terms,scoped[0]),v=d?.value;
   const own=k=>{const q=Object.getOwnPropertyDescriptor(v??{},k);return q&&Object.hasOwn(q,'value')?q.value:null;};
   if(!d||!Object.hasOwn(d,'value')||own('terms')!==terms||own('userKeys')!==users||!(own('conflicts') instanceof Set)||[...own('conflicts')].some(relevant))return held();
  }
  const entries=[...Map.prototype.entries.call(terms)],exact=[],required=[];
  for(const k of new Set([...entries.map(e=>e[0]),...users])){
   if(!relevant(k))continue;
   const v=Map.prototype.get.call(terms,k);if(typeof v!=='string'||!v.trim())return held();
   const raw=v.trim();
   if(norm(k).replace(/\s*[:：.]$/u,'')===key)exact.push(raw);
   else required.push(raw);
  }
  const punct=t=>shape.role==='new-procedure-heading-v1'&&shape.colon&&!/[:：]$/u.test(t)?t+'：':t;
  const candidates=shape.role==='new-procedure-heading-v1'?
   ['新版流程','新程序','新操作程序','新作業程序','新流程','新步驟']:['本文件僅供參考','此文件僅供參考','本文件只供參考','本文件僅作為參考','本文件僅供參照'];
  if(shape.role==='part-number-field-v1'){const text='料號：'+shape.id;return required.every(v=>text.includes(v))&&!exact.length?Object.freeze({role:shape.role,text}):held();}
  const choices=exact.length?[...new Set(exact.map(punct))]:candidates.map(punct);
  if(exact.length&&choices.length!==1)return held();
  const text=choices.find(t=>required.every(v=>t.includes(v))&&reconstructedPrintedRoleScreen(source,t)?.accepted);
  return text?Object.freeze({role:shape.role,text}):held();
 }catch{return held();}
}
