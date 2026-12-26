// Code-only generator, requires the previously authenticated Noto TC face
// and exact receipt. No downloads, raw manuals, or font installation.
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createCanvas,GlobalFonts} from '@napi-rs/canvas';
import {attestSignedNotoTc} from './signed-noto-tc-font.mjs';
import {rawCffOutlines,rawCffParserSHA} from './raw-cff-outline.mjs';
import {nativeRetainedRoleGlyphs} from '../src/native-connective-roles.mjs';
const H=x=>createHash('sha256').update(x).digest('hex'),basis={x:20,y:100,size:100};
export async function generateNativeConnectiveOutlines(fontPath,receiptPath){
 const bytes=await readFile(fontPath),receipt=JSON.parse(await readFile(receiptPath,'utf8'));
 assert.equal(receipt.faceSHA,'bbdb8e4537b05d0e7a45d168c7c618912f429d7e96d5e46815017133ad8a4684');
 assert.equal(receipt.collectionSHA,'b76b0433203017ca80401b2ee0dd69350349871c4b19d504c34dbdd80541690a');
 const proof=await attestSignedNotoTc({fontPath,receiptPath,target:'或UltraSOLV® 無塵泡棉擦拭片',GlobalFonts,canvas:createCanvas});
 try{
  const glyphs=await rawCffOutlines(bytes,nativeRetainedRoleGlyphs,basis);
  assert.ok(glyphs.every(g=>g.advance>=.11&&g.advance<=1.8));
  const pins=glyphs.map(({glyph,advance,pathSHA})=>[glyph,advance,pathSHA]);
  return {schema:'signed-noto-tc-regular-retained-outline-v2',parserSHA:rawCffParserSHA,role:'native-retained-connective-and-consumable-label',basis,packageSHA:receipt.packageSHA,collectionSHA:receipt.collectionSHA,faceSHA:receipt.faceSHA,faceIndex:receipt.faceIndex,licenseSHA:'849f4ea9c214fa4ac3593b770c699f387534b11ce671264c1b10d85bdcb5997b',manifestSHA:H(JSON.stringify(pins)),glyphs};
 }finally{proof.release();}
}
if(process.argv.length===5){const data=await generateNativeConnectiveOutlines(process.argv[2],process.argv[3]);await writeFile(process.argv[4],JSON.stringify(data)+'\n',{flag:'wx'});console.log(JSON.stringify({glyphs:data.glyphs.length,manifestSHA:data.manifestSHA,faceSHA:data.faceSHA,bytes:Buffer.byteLength(JSON.stringify(data)+'\n')}));}
