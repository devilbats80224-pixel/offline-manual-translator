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
const compositedCatalogue='src/public-composited-source-claims.mjs';
export function packLiteImageReadingCatalogue(raw){
 const literal=/^export const publicImageReadingCatalog=freeze\(\[\.\.\.(\[.*\]),\.\.\.publicCompositedSourceClaims\]\);$/gmu;
 const matches=[...raw.matchAll(literal)];if(matches.length!==1)throw Error('Lite image reading catalogue literal shape changed');
 const packed=encodeLiteReadingCatalogue(matches[0][1]);
 const decode='JSON.parse(strFromU8(gunzipSync(Uint8Array.from(atob('+JSON.stringify(packed)+'),c=>c.charCodeAt(0)))))';
 return 'import {gunzipSync,strFromU8} from "fflate";\n'+raw.replace(literal,()=> 'export const publicImageReadingCatalog=freeze([...'+decode+',...publicCompositedSourceClaims]);');
}
export function packLiteCompositedCatalogue(raw){
 const literal=/^export const publicCompositedSourceGroups=freeze\((\[.*\])\);$/gmu;
 const matches=[...raw.matchAll(literal)];if(matches.length!==1)throw Error('Lite composited source literal shape changed');
 const packed=encodeLiteReadingCatalogue(matches[0][1]);
 const decode='JSON.parse(strFromU8(gunzipSync(Uint8Array.from(atob('+JSON.stringify(packed)+'),c=>c.charCodeAt(0)))))';
 return 'import {gunzipSync,strFromU8} from "fflate";\n'+raw.replace(literal,()=> 'export const publicCompositedSourceGroups=freeze('+decode+');');
}
export function liteCataloguePlugin(){
 const image=path.resolve(imageReadingCatalogue),composited=path.resolve(compositedCatalogue),allowed=new Set([...liteReadingCatalogues.map(p=>path.resolve(p)),image,composited]);
 return {name:'lite-lossless-reading-catalogue',setup(api){
  api.onResolve({filter:/^\.\/public-(?:(?:reconstructed-body-catalog|technical-phrase-pack)\.json|(?:technical-image-reading-catalog|composited-source-claims)\.mjs)$/},args=>{
   const target=path.resolve(args.resolveDir,args.path);
   if(!allowed.has(target))return;
   return {path:target,namespace:'lite-reading-catalogue'};
  });
  api.onLoad({filter:/.*/,namespace:'lite-reading-catalogue'},async args=>{
   if(!allowed.has(args.path))throw Error('Lite reading catalogue scope mismatch');
   const raw=await readFile(args.path,'utf8');
   if(args.path===composited)return {loader:'js',resolveDir:path.dirname(args.path),contents:packLiteCompositedCatalogue(raw)};
   if(args.path===image)return {loader:'js',resolveDir:path.dirname(args.path),contents:packLiteImageReadingCatalogue(raw)};
   const packed=encodeLiteReadingCatalogue(raw);
   return {loader:'js',resolveDir:path.resolve('.'),contents:'import {gunzipSync,strFromU8} from "fflate";export default JSON.parse(strFromU8(gunzipSync(Uint8Array.from(atob('+JSON.stringify(packed)+'),c=>c.charCodeAt(0)))));'};
  });
 }};
}
