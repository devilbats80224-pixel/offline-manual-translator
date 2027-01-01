// The real bundled runtime can exceed V8's maximum string size. Transform
// only the exact initial HTML/CSP header with the existing source policy;
// stream the original remaining bytes without conversion or a second copy.
import {localFullSopBundle,localSopBundle} from '../scripts/stage-pages.mjs';
const opening=Buffer.from('<meta http-equiv="Content-Security-Policy" content="'),close=Buffer.from('">');
function localSopByteTransform(html,options,transform){
 if(!Buffer.isBuffer(html)||!html.length)throw Error('Expected exact package bytes');
 const head=html.subarray(0,2000),start=head.indexOf(opening),end=start<0?-1:head.indexOf(close,start+opening.length);
 if(start<0||end<0||head.indexOf(opening,start+opening.length)!==-1||!head.subarray(0,start).toString('ascii').match(/^<!doctype html><html(?=\s)/u))throw Error('Exact initial SOP HTML/CSP header missing');
 const limit=end+close.length,original=head.subarray(0,limit),text=original.toString('utf8');
 if(!Buffer.from(text).equals(original))throw Error('SOP header UTF-8 changed');
 const prefix=Buffer.from(transform(text,options),'utf8'),tail=html.subarray(limit);
 return Object.freeze({prefix,tail,originalHeaderBytes:limit,bytes:prefix.length+tail.length});
}

export const localFullSopByteBridge=(html,options={})=>localSopByteTransform(html,options,localFullSopBundle);
export const localPdfSopByteBridge=(html,options={})=>localSopByteTransform(html,options,localSopBundle);
export function sendExactPackageBody(response,body){
 if(typeof body==='string'||Buffer.isBuffer(body))return response.end(body);
 response.write(body.prefix);return response.end(body.tail);
}
export function packagedNativeWorker(html){
 const marker='<script type="application/octet-stream" data-native-pdf-worker="',at=html.indexOf(marker);
 if(at<0)throw Error('Require exact emitted local worker reviewer HTML');
 const start=at+marker.length,version=html.toString('latin1',start,start+64),open=start+66,end=html.indexOf('</script>',open);
 if(!/^[0-9a-f]{64}$/u.test(version)||html.toString('latin1',start+64,open)!=='">'||end<=open)throw Error('Invalid exact emitted local worker tag');
 return {version,worker:html.subarray(open,end)};
}
