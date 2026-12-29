// Lossless full-product transport for actual source-only draft data. JSON
// source files remain the evidence authority. This does not change public
// Lite, confirmed targets, or any reading/paint/Save gate.
import path from 'node:path';
import {readFile} from 'node:fs/promises';
import {encodeLiteReadingCatalogue} from './lite-catalog-pack.mjs';
export const coreDraftCatalogues=Object.freeze(['src/public-draft-result-pack.json','src/public-historical-draft-catalog.json','src/public-embedded-image-draft-catalog.json']);
export function coreDraftCataloguePlugin(){
 const allowed=new Set(coreDraftCatalogues.map(p=>path.resolve(p)));
 return {name:'core-lossless-draft-reading-catalogue',setup(api){
  api.onResolve({filter:/^\.\/public-(?:draft-result-pack|historical-draft-catalog|embedded-image-draft-catalog)\.json$/},args=>{const target=path.resolve(args.resolveDir,args.path);return allowed.has(target)?{path:target,namespace:'core-draft-catalog'}:undefined;});
  api.onLoad({filter:/.*/,namespace:'core-draft-catalog'},async args=>{
   if(!allowed.has(args.path))throw Error('Core draft source scope mismatch');
   const encoded=encodeLiteReadingCatalogue(await readFile(args.path,'utf8'));
   return {loader:'js',resolveDir:path.resolve('.'),contents:'import {gunzipSync,strFromU8} from "fflate";export default JSON.parse(strFromU8(gunzipSync(Uint8Array.from(atob('+JSON.stringify(encoded)+'),c=>c.charCodeAt(0)))));'};
  });
 }};
}
