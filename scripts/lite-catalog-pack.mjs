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
export function liteCataloguePlugin(){
 const allowed=new Set(liteReadingCatalogues.map(p=>path.resolve(p)));
 return {name:'lite-lossless-reading-catalogue',setup(api){
  api.onResolve({filter:/^\.\/public-(?:reconstructed-body-catalog|technical-phrase-pack)\.json$/},args=>{
   const target=path.resolve(args.resolveDir,args.path);
   if(!allowed.has(target))return;
   return {path:target,namespace:'lite-reading-catalogue'};
  });
  api.onLoad({filter:/.*/,namespace:'lite-reading-catalogue'},async args=>{
   if(!allowed.has(args.path))throw Error('Lite reading catalogue scope mismatch');
   const packed=encodeLiteReadingCatalogue(await readFile(args.path,'utf8'));
   return {loader:'js',resolveDir:path.resolve('.'),contents:'import {gunzipSync,strFromU8} from "fflate";export default JSON.parse(strFromU8(gunzipSync(Uint8Array.from(atob('+JSON.stringify(packed)+'),c=>c.charCodeAt(0)))));'};
  });
 }};
}
