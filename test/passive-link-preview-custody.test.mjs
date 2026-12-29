import test from 'node:test';import assert from 'node:assert/strict';
import {capturePassivePreviewLinkScopes} from '../src/passive-preview-link-scope.mjs';
const page=[0,0,612,792];
const link=()=>({annotationType:2,subtype:'Link',annotationFlags:0,borderStyle:{width:0,rawWidth:1,style:1,dashArray:[3],horizontalCornerRadius:0,verticalCornerRadius:0},color:new Uint8ClampedArray([0,0,0]),borderColor:new Uint8ClampedArray([0,0,0]),backgroundColor:null,hasAppearance:false,hasOwnCanvas:false,rotation:0,id:'70R',rect:[38.25,760.201,169.371,774],isEditable:false,oc:undefined,url:'https://example.com/',overlaidText:'Example'});
test('a metadata-current appearance-free native link is a protected scope, never a new text or paint authority',()=>{
 const annotations=[link()],r=capturePassivePreviewLinkScopes(annotations,page);assert.ok(r?.current());assert.deepEqual(r.scopes,[[38.25,760.201,169.371,774]]);assert.ok(r.disjoint([[58.44,292.41,553.38,304.55],[163.92,391.47,180.45,400.32]]));assert.equal(r.disjoint([[37,759,170,775]]),false);
 annotations[0].color[0]=1;assert.equal(r.current(),false);assert.equal(r.disjoint([[50,50,60,60]]),false);
});
test('appearance, border, active/non-link, unsupported visibility, malformed scope and source mutation stay blocked',()=>{
 for(const change of [x=>x.hasAppearance=true,x=>x.hasOwnCanvas=true,x=>x.subtype='Widget',x=>x.borderStyle.width=1,x=>x.isEditable=true,x=>x.annotationFlags=2,x=>x.rect=[0,0,613,792],x=>x.rotation=90,x=>x.oc={name:'optional'}]){const a=link();change(a);assert.equal(capturePassivePreviewLinkScopes([a],page),null);}
 const a=[link()];const r=capturePassivePreviewLinkScopes(a,page);a[0].url='https://example.org/';assert.equal(r.current(),false);
 assert.deepEqual(capturePassivePreviewLinkScopes([],page).scopes,[]);
});
