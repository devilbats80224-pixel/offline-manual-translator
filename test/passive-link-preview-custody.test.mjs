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

test('actual distant flags4 native URI Fo19p6 protects only its source rectangle for ordinary unrelated caption geometry',async()=>{
 const {captureOrdinarySourceLinkScopes}=await import('../src/passive-preview-link-scope.mjs');
 const uri='http://www.foamtecintlwcc.com/VacuumChamberWipers',a={...link(),id:'39R',annotationFlags:4,rect:[303.3,555.276,351.258,570.168],url:uri,unsafeUrl:uri,overlaidText:'HT5790S',noHTML:false,noRotate:false,contentsObj:{str:''}},raw=[{str:'HT5790S',transform:[12,0,0,12,303.29999999999995,557.7601],width:47.964,height:12}],ann=[a];
 const captions=[[387.48,248.8759,528.25725,271.0201],[302.76,140.5201,444.226902,150.5401]];
 assert.equal(capturePassivePreviewLinkScopes(ann,page),null,'unchanged strict passive route');
 const r=captureOrdinarySourceLinkScopes(ann,page,raw);assert.ok(r?.current());assert.deepEqual(r.scopes,[a.rect]);assert.ok(r.disjoint(captions));assert.equal(r.disjoint([a.rect]),false);assert.equal(r.paintAuthority,false);assert.equal(r.saveAuthority,false);
 for(const [k,v]of [['hasAppearance',true],['annotationFlags',2],['overlaidText','wrong'],['unsafeUrl','https://foreign.example'],['rect',[303.3,700,351.258,715]]])assert.equal(captureOrdinarySourceLinkScopes([{...a,[k]:v}],page,raw),null);
 assert.equal(captureOrdinarySourceLinkScopes([a,a],page,raw),null);assert.equal(captureOrdinarySourceLinkScopes(ann,page,[{...raw[0],str:'HT5791S'}]),null);
 a.color[0]=1;assert.equal(r.current(),false);assert.equal(r.disjoint(captions),false);
});
