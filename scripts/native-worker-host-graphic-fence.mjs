// Fresh graphic source receipts are registered in a private host WeakMap.
// Workers only receive structured-cloned PDF requests and can never possess
// one of those identities. Do not duplicate the host-only source catalogue
// into each isolated native worker; fail closed with read-only null proofs.
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../src/',import.meta.url));
const readers=new Set(['layout.mjs','ordinary-adjacent-wordmark-visual.mjs','ordinary-visual-completion.mjs','upload-coverage.mjs','ordinary-reviewed-ui-source-visual.mjs'].map(f=>path.resolve(root,f)));
const host=path.resolve(root,'fresh-reviewed-graphic-source.mjs');
const denied=path.resolve(root,'native-worker-host-graphic-unavailable.mjs');
export function nativeWorkerHostGraphicFence(){
 return {name:'native-worker-host-graphic-fence',setup(builder){
  builder.onResolve({filter:/(?:image-document-layout|epub-document-layout)\.mjs$/},args=>{
   const resolved=path.resolve(args.resolveDir,args.path);
   if(!['image-document-layout.mjs','epub-document-layout.mjs'].some(file=>resolved===path.resolve(root,file)))return;
   if(args.importer!==path.resolve(root,'layout.mjs'))return {errors:[{text:'Native PDF worker cannot import host non-PDF document rendering'}]};
   return {path:path.resolve(root,'native-worker-local-document-unavailable.mjs')};
  });
  builder.onResolve({filter:/legacy-office-layout\.mjs$/},args=>{
   if(path.resolve(args.resolveDir,args.path)!==path.resolve(root,'legacy-office-layout.mjs'))return;
   if(args.importer!==path.resolve(root,'layout.mjs'))return {errors:[{text:'Native PDF worker cannot import host legacy Office conversion'}]};
   return {path:path.resolve(root,'native-worker-legacy-office-unavailable.mjs')};
  });

  builder.onResolve({filter:/ordinary-reviewed-ui-source-visual\.mjs$/},args=>{
   if(path.resolve(args.resolveDir,args.path)!==path.resolve(root,'ordinary-reviewed-ui-source-visual.mjs'))return;
   if(args.importer!==path.resolve(root,'layout.mjs'))return {errors:[{text:'Native PDF worker cannot import host UI source-cell painting'}]};
   return {path:denied};
  });
  builder.onResolve({filter:/fresh-reviewed-graphic-source\.mjs$/},args=>{
   if(path.resolve(args.resolveDir,args.path)!==host)return;
   if(!readers.has(args.importer))return {errors:[{text:'Native worker cannot import the host graphic source producer'}]};
   return {path:denied};
  });
 }};
}
