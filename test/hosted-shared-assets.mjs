import {createReadStream} from 'node:fs';
import {join} from 'node:path';
export function stagedSharedPaths(manifest){
 return new Map([...Object.entries(manifest.shared_frame_assets??{}).map(([n,v])=>['/offline-manual-translator/assets/core-frames/'+n,{name:'assets/core-frames/'+n,...v}]),...Object.entries(manifest.shared_runtime_assets??{}).map(([n,v])=>['/offline-manual-translator/assets/runtime/'+n,{name:'assets/runtime/'+n,...v}])]);
}
export function serveStagedShared(paths,root,req,res){
 const item=req.method==='GET'&&paths.get(req.url);if(!item)return false;
 res.writeHead(200,{'Content-Type':item.name.endsWith('.js')?'text/javascript':'application/octet-stream','Content-Length':item.bytes,'Cache-Control':'public, max-age=31536000, immutable'});createReadStream(join(root,item.name)).pipe(res);return true;
}
