import artifact from './native-connective-outlines.json' with {type:'json'};
import {nativeRetainedRoleGlyphs} from './native-connective-roles.mjs';
import {boundedSourceSHA256} from './bounded-source-sha.mjs';
// Static public font outlines from the independently authenticated regular
// Noto Sans CJK TC face. No document data or external font access.
const pins={schema:'signed-noto-tc-regular-retained-outline-v2',parserSHA:'8336aabf764cb08c818555a2fd2545e4fed10837146de927564875c93b3c4f83',role:'native-retained-connective-and-consumable-label',packageSHA:'7d64b985f6fe128c99eae5610d5c047338e572bdcfb2bb09736be01b824a7f6c',collectionSHA:'b76b0433203017ca80401b2ee0dd69350349871c4b19d504c34dbdd80541690a',faceSHA:'bbdb8e4537b05d0e7a45d168c7c618912f429d7e96d5e46815017133ad8a4684',faceIndex:3,licenseSHA:'849f4ea9c214fa4ac3593b770c699f387534b11ce671264c1b10d85bdcb5997b',manifestSHA:'df5f48a2168592d8146c83f16bdcec1ed7e92819c1f6ad48931bd4e492b36cdc'};
const basis=Object.freeze({x:20,y:100,size:100});
const known=new Map();
try{
 if(Object.keys(pins).every(k=>artifact[k]===pins[k])&&JSON.stringify(artifact.basis)===JSON.stringify(basis)&&Array.isArray(artifact.glyphs)&&artifact.glyphs.length===nativeRetainedRoleGlyphs.length&&
    artifact.glyphs.every((g,i)=>g.glyph===nativeRetainedRoleGlyphs[i]&&Number.isFinite(g.advance)&&g.advance>=.11&&g.advance<=1.8&&typeof g.path==='string'&&(g.glyph===' '?g.path.length===0:g.path.length>0&&g.path.length<=16384)&&boundedSourceSHA256(g.path)===g.pathSHA)&&
    boundedSourceSHA256(JSON.stringify(artifact.glyphs.map(g=>[g.glyph,g.advance,g.pathSHA])))===pins.manifestSHA){
  for(const g of artifact.glyphs)known.set(g.glyph,Object.freeze({glyph:g.glyph,path:g.path,pathSHA:g.pathSHA,advance:g.advance,basis,faceSHA:pins.faceSHA,manifestSHA:pins.manifestSHA,sourceOnly:true,paintAuthority:false}));
 }
}catch{known.clear();}
export function readAuthenticatedNativeConnectiveOutline(glyph){return typeof glyph==='string'?known.get(glyph)??null:null;}
export function nativeConnectiveOutlineCustody(){return Object.freeze({...pins,entries:known.size,sourceOnly:true,paintAuthority:false});}
