import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
const H=x=>createHash('sha256').update(x).digest('hex');
const attrKey=a=>Object.entries(a).map(([k,v])=>v===''?k:k+'="'+v+'"').join(' ');
// Reconstruct from already verified shared wire bytes and the exact small
// unmatched original syntax. No second full HTML is staged with frame assets.
export function buildSharedOfflineRecipe(original,frames,runtime){
 if(!Buffer.isBuffer(original)||!(frames?.entries instanceof Map)||!runtime?.assets)throw Error('Expected current shared offline source');
 const intervals=[],records=new Map();
 for(const rows of Object.values(runtime.groups))for(const r of rows){const key=attrKey(r.attrs);if(records.has(key))throw Error('Duplicate runtime role');records.set(key,r);}
 const prefix='<script type="application/octet-stream" ',close='</script>';let pos=0;
 const frameRecords=new Set();
 for(;;){const start=original.indexOf(prefix,pos);if(start<0)break;const open=original.indexOf('>',start),end=original.indexOf(close,open+1);if(open<0||end<open)throw Error('Incomplete original offline asset');
  const attrs=original.toString('utf8',start+prefix.length,open),frame=/^data-core-frame-edition="([a-f0-9]{64})"$/u.exec(attrs),r=records.get(attrs);
  if(frame){const f=frames.entries.get(frame[1]);if(!f||frameRecords.has(frame[1]))throw Error('Original frame recipe mismatch');frameRecords.add(frame[1]);intervals.push({start:open+1,end,path:'assets/core-frames/'+f.name,wire:f.payload,kind:'base64'});}
  else if(r){const entry=runtime.entries.get(r.name);if(!entry)throw Error('Original runtime recipe mismatch');records.delete(attrs);intervals.push({start:open+1,end,path:'assets/runtime/'+r.name,wire:entry.value,kind:r.kind==='utf8'?'raw':r.kind==='gzip-utf8'?'gzip':'base64'});}
  pos=end+close.length;
 }
 if(records.size||frameRecords.size!==frames.entries.size)throw Error('Missing shared offline roles');
 const title=original.indexOf('<template id="title-surprise-data">'),boundary=original.indexOf('</template>',title)+11,appStart=original.indexOf('<script>',boundary),appEnd=original.indexOf('</script>',appStart);
 if(title<0||appStart<boundary||appEnd<appStart)throw Error('Original app recipe missing');
 const app=original.subarray(appStart+8,appEnd),appName=H(app)+'.js',entry=runtime.entries.get(appName);
 if(!entry||!entry.value.equals(app))throw Error('Original app bytes mismatch');
 intervals.push({start:appStart+8,end:appEnd,path:'assets/runtime/'+appName,wire:entry.value,kind:'raw'});
 intervals.sort((a,b)=>a.start-b.start);
 const parts=[],assembled=createHash('sha256');let offset=0,outputBytes=0;
 const append=(part,source)=>{const decoded=part.kind==='raw'?part.wire:part.kind==='gzip'?gunzipSync(part.wire):Buffer.from(part.wire.toString('base64'),'ascii');if(!decoded.equals(source))throw Error('Reconstructed offline source bytes mismatch');assembled.update(decoded);outputBytes+=decoded.length;parts.push({path:part.path,kind:part.kind,wireSHA:H(part.wire),wireBytes:part.wire.length,sha256:H(decoded),bytes:decoded.length});};
 const literal=(start,end)=>{if(end<=start)return;const wire=original.subarray(start,end),sha256=H(wire),name=sha256+'.bin';if(!runtime.entries.has(name))runtime.entries.set(name,{name,sha256,bytes:wire.length,value:wire});runtime.assets[name]={sha256,bytes:wire.length};append({path:'assets/runtime/'+name,wire,kind:'raw'},wire);};
 for(const part of intervals){if(part.start<offset||part.end<=part.start)throw Error('Overlapping offline recipe');literal(offset,part.start);append(part,original.subarray(part.start,part.end));offset=part.end;}
 literal(offset,original.length);
 const sha256=assembled.digest('hex');if(outputBytes!==original.length||sha256!==H(original))throw Error('Exact offline recipe mismatch');
 return {schema:'paperflow-offline-assembled-v1',sha256,bytes:outputBytes,parts};
}
