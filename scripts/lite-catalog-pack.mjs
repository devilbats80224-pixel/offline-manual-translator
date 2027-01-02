// Lite-only lossless transport for reviewed public reading catalogues.
// Full uses its original JSON modules. Neither their contents nor any
// source/reading/placement checks change; all imports share one decoded module.
import path from 'node:path';
import {readFile} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
export const liteReadingCatalogues=Object.freeze([
 'src/public-reconstructed-body-catalog.json',
 'src/public-technical-phrase-pack.json',
]);
export function encodeLiteReadingCatalogue(raw){
 const minified=JSON.stringify(JSON.parse(raw));
 return gzipSync(Buffer.from(minified),{level:9}).toString('base64');
}
// Keep the source module and freeze/composited semantics untouched. Only its
// generated JSON array literal uses the same existing Lite data transport.
const imageReadingCatalogue='src/public-technical-image-reading-catalog.mjs';
export function packLiteImageReadingCatalogue(raw){
 const literal=/^export const publicImageReadingCatalog=freeze\(\[\.\.\.(\[.*\]),\.\.\.publicCompositedSourceClaims\]\);$/gmu;
 const matches=[...raw.matchAll(literal)];if(matches.length!==1)throw Error('Lite image reading catalogue literal shape changed');
 // Core's internal no-model fixture may contain several generated exact JSON
 // arrays. Parse the top-level arrays without touching string contents or the
 // frozen composited suffix; reject all non-JSON or unexpected source syntax.
 const input=matches[0][1],rows=[];let offset=0;
 while(offset<input.length){
  if(input[offset]!=='[')throw Error('Lite image reading catalogue array expected');
  let depth=0,quoted=false,escaped=false,end=offset;
  for(;end<input.length;end++){
   const ch=input[end];
   if(quoted){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch==='"')quoted=false;continue;}
   if(ch==='"'){quoted=true;continue;}
   if(ch==='[')depth++;else if(ch===']'&&!--depth){end++;break;}
  }
  if(depth!==0||quoted||end<=offset)throw Error('Lite image reading catalogue array incomplete');
  const data=JSON.parse(input.slice(offset,end));if(!Array.isArray(data))throw Error('Lite image reading catalogue array expected');
  rows.push(...data);offset=end;
  if(offset<input.length){if(input.slice(offset,offset+4)!==',...')throw Error('Lite image reading catalogue spread changed');offset+=4;if(offset===input.length)throw Error('Lite image reading catalogue spread incomplete');}
 }
 const packed=encodeLiteReadingCatalogue(JSON.stringify(rows));
 const decode='JSON.parse(strFromU8(gunzipSync(Uint8Array.from(atob('+JSON.stringify(packed)+'),c=>c.charCodeAt(0)))))';
 return 'import {gunzipSync,strFromU8} from "fflate";\n'+raw.replace(literal,()=> 'export const publicImageReadingCatalog=freeze([...'+decode+',...publicCompositedSourceClaims]);');
}
export function liteCataloguePlugin(){
 const image=path.resolve(imageReadingCatalogue),allowed=new Set([...liteReadingCatalogues.map(p=>path.resolve(p)),image]);
 return {name:'lite-lossless-reading-catalogue',setup(api){
  api.onResolve({filter:/^\.\/public-(?:(?:reconstructed-body-catalog|technical-phrase-pack)\.json|technical-image-reading-catalog\.mjs)$/},args=>{
   const target=path.resolve(args.resolveDir,args.path);
   if(!allowed.has(target))return;
   return {path:target,namespace:'lite-reading-catalogue'};
  });
  api.onLoad({filter:/.*/,namespace:'lite-reading-catalogue'},async args=>{
   if(!allowed.has(args.path))throw Error('Lite reading catalogue scope mismatch');
   const raw=await readFile(args.path,'utf8');
   if(args.path===image)return {loader:'js',resolveDir:path.dirname(args.path),contents:packLiteImageReadingCatalogue(raw)};
   const packed=encodeLiteReadingCatalogue(raw);
   return {loader:'js',resolveDir:path.resolve('.'),contents:'import {gunzipSync,strFromU8} from "fflate";export default JSON.parse(strFromU8(gunzipSync(Uint8Array.from(atob('+JSON.stringify(packed)+'),c=>c.charCodeAt(0)))));'};
  });
 }};
}
