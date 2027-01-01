// Fixture-only lifecycle observation. No networking, origin or worker policy
// changes: wrap the existing native methods and discard all URL/text content.
export function installChemicalLocalBlobWitness(realm=globalThis){
 const url=realm.URL,origin=realm.location?.origin,issued=new Map(),typeOf=value=>{
  const type=typeof value?.type==='string'?value.type:'';
  if(['text/javascript','application/javascript'].includes(type))return 'script';
  if(type==='application/wasm')return 'wasm';
  if(type==='application/pdf')return 'pdf';
  if(type.startsWith('image/'))return 'image';
  return 'other';
 };
 const create=url.createObjectURL,revoke=url.revokeObjectURL;
 url.createObjectURL=function(value,...args){
  const result=Reflect.apply(create,this,[value,...args]);
  try{if(typeof result==='string'&&result.startsWith('blob:')&&new url(result).origin===origin)issued.set(result,{type:typeOf(value),revoked:false});}catch{}
  return result;
 };
 url.revokeObjectURL=function(value,...args){
  const result=Reflect.apply(revoke,this,[value,...args]);
  try{if(typeof value==='string'&&issued.has(value))issued.get(value).revoked=true;}catch{}
  return result;
 };
 realm.__qaChemicalBlobFailure=message=>{
  try{
   const text=typeof message==='string'?message:'',access=/access control checks|cross-origin|not allowed to load/iu.test(text),matched=[...issued].filter(([v])=>text.includes(v)||text.includes(v.slice(5)));
   const local=matched.length===1?matched[0][1]:null;
   return {kind:access?'access-control':'page-error',localBlob:!!local,...(local?{type:local.type,revoked:local.revoked}:{})};
  }catch{return {kind:'page-error',localBlob:false};}
 };
}
