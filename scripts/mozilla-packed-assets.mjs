import {createHash} from 'node:crypto';import {gunzipSync} from 'node:zlib';
import {decodePackedResource} from '../src/packed-resource.mjs';
export function readPackedMozillaAssets(text,pins,serif=null){
 const worker='<script type="application/octet-stream" data-translation-worker>',endMarker='<template data-translation-assets-ready></template>';
 const a=text.indexOf(worker),end=text.indexOf(endMarker);if(a<0||a!==text.lastIndexOf(worker)||end<=a||end!==text.lastIndexOf(endMarker))throw Error('retained package bounds');
 let cursor=text.indexOf('</script>',a+worker.length);if(cursor<0||cursor>=end)throw Error('retained worker boundary');cursor+='</script>'.length;
 const groups=new Map(),prefix='<script type="application/octet-stream" data-resource=';
 while(cursor<end){
  const start=text.indexOf(prefix,cursor);if(start<0||start>=end){
   if(serif){
    for(const style of ['Regular','Bold']){
     const r=serif.faces?.[style];
     if(!r||!Number.isSafeInteger(r.bytes)||r.bytes<12||r.bytes>2*1024*1024)throw Error('retained native serif pin');
     const header='<script type="application/octet-stream" data-native-serif-font="'+style+'" data-native-serif-version="'+serif.schema+'" data-native-serif-scope="'+serif.scopeSHA+'" data-native-serif-alias="'+r.alias+'" data-native-serif-weight="'+r.weight+'" data-native-serif-sha="'+r.sha+'" data-native-serif-bytes="'+r.bytes+'">';
     const at=text.indexOf(header,cursor);
     if(at<cursor||at>=end||text.slice(cursor,at).trim())throw Error('retained native serif header');
     const bodyAt=at+header.length,bodyEnd=bodyAt+4*Math.ceil(r.bytes/3);
     if(bodyEnd>end||!text.startsWith('</script>',bodyEnd))throw Error('retained native serif body');
     const encoded=text.slice(bodyAt,bodyEnd),body=Buffer.from(encoded,'base64');
     if(body.length!==r.bytes||body.toString('base64')!==encoded||createHash('sha256').update(body).digest('hex')!==r.sha)throw Error('retained native serif hash');
     cursor=bodyEnd+'</script>'.length;
    }
   }
   if(text.slice(cursor,end).trim())throw Error('retained resource tail');break;
  }
  if(text.slice(cursor,start).trim())throw Error('retained resource block boundary');
  const tagEnd=text.indexOf('>',start);if(tagEnd<0||tagEnd-start>512)throw Error('retained resource header');
  const tag=text.slice(start,tagEnd+1).match(/^<script type="application\/octet-stream" data-resource="([a-z-]+)"(?: data-resource-index="(\d+)" data-resource-bytes="(\d+)")?>$/u);
  if(!tag||!Object.hasOwn(pins,tag[1]))throw Error('retained resource identity');
  const stop=text.indexOf('</script>',tagEnd+1);if(stop<0||stop>=end)throw Error('retained resource body');
  const [,name,index,size]=tag,dataset={resource:name};if(index!==undefined){dataset.resourceIndex=index;dataset.resourceBytes=size;}
  const list=groups.get(name)??[];list.push({dataset,textContent:text.slice(tagEnd+1,stop)});groups.set(name,list);cursor=stop+'</script>'.length;
 }
 if(groups.size!==Object.keys(pins).length)throw Error('retained resource closure');
 const out=new Map();for(const [name,pin] of Object.entries(pins)){
  const parts=groups.get(name),packed=decodePackedResource(parts,s=>Buffer.from(s,'base64')),body=gunzipSync(packed,{maxOutputLength:pin.bytes});
  if(body.length!==pin.bytes||createHash('sha256').update(body).digest('hex')!==pin.sha256)throw Error('retained Mozilla model asset pin: '+name);
  out.set(name,body);
 }
 return out;
}
