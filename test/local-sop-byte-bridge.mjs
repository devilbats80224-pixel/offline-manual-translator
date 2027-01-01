// The real bundled runtime can exceed V8's maximum string size. Transform
// only the exact initial HTML/CSP header with the existing source policy;
// stream the original remaining bytes without conversion or a second copy.
import {localFullSopBundle} from '../scripts/stage-pages.mjs';
const opening=Buffer.from('<meta http-equiv="Content-Security-Policy" content="'),close=Buffer.from('">');
export function localFullSopByteBridge(html,options={}){
 if(!Buffer.isBuffer(html)||!html.length)throw Error('Expected exact package bytes');
 const head=html.subarray(0,2000),start=head.indexOf(opening),end=start<0?-1:head.indexOf(close,start+opening.length);
 if(start<0||end<0||head.indexOf(opening,start+opening.length)!==-1||!head.subarray(0,start).toString('ascii').match(/^<!doctype html><html(?=\s)/u))throw Error('Exact initial SOP HTML/CSP header missing');
 const limit=end+close.length,original=head.subarray(0,limit),text=original.toString('utf8');
 if(!Buffer.from(text).equals(original))throw Error('SOP header UTF-8 changed');
 const prefix=Buffer.from(localFullSopBundle(text,options),'utf8'),tail=html.subarray(limit);
 return Object.freeze({prefix,tail,originalHeaderBytes:limit,bytes:prefix.length+tail.length});
}
