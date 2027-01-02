// Actual local CJK renderer and hosted signed-font vector proof. Do not use
// this host-only Napi SVG feature as a browser or production provider.
import assert from 'node:assert/strict';
import {createCanvas,SvgExportFlag,GlobalFonts} from '@napi-rs/canvas';
import {mkdtemp,writeFile,readFile,rm} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {attestSignedNotoTc} from './signed-noto-tc-font.mjs';
import {verifyRetainedNativeLiteralFo17} from './native-retained-literal-physical-fixture.mjs';
const family='"PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif',alias='"PokadotVerifiedNotoTc"';
// The shape must come from exactly one locally rendered target glyph;
// reject any SVG section other than native single closed path output.
export function nativeHanSvgGlyph(row,{signedFace=false}={}){
 assert.match(row.localized,/^\p{Script=Han}$/u);assert.equal(row.ink,'#000000');assert.deepEqual(row.traits,{bold:false,italic:false});
 const size=row.placement.size,basis={x:10,y:20,size},extract=font=>{
  const c=createCanvas(64,64,SvgExportFlag.ConvertTextToPaths),g=c.getContext('2d');g.font=size+'px '+font;g.textAlign='left';g.textBaseline='alphabetic';g.fillStyle='#000';g.fillText(row.localized,basis.x,basis.y);
  const svg=c.getContent().toString(),path=svg.match(/<path d="([^"]+)"\/>/u)?.[1];
  assert.ok(path&&/^[-+0-9. MCLZ]+$/u.test(path)&&(svg.match(/<path/g)||[]).length===1&&!/transform=|<text|<image|<use/u.test(svg));
  const m=createCanvas(8,8).getContext('2d');m.font=(size*4)+'px '+font;return {path,advance:m.measureText(row.localized).width/(size*4)};
 };
 const actual=extract(family);if(signedFace)assert.deepEqual(extract(alias),actual,'actual vector outline must equal independently authenticated face');
 return {glyph:row.localized,path:actual.path,basis,advance:actual.advance};
}
export async function verifyActualFo17VectorOutline(root,{signedFace=false,onCandidate,scales}={}){
 let temp,proof;
 try{
  if(signedFace){
   const runTemp=process.env.RUNNER_TEMP;assert.ok(process.env.CI==='true'&&runTemp);
   temp=await mkdtemp(join(runTemp,'retained-han-vector-font-'));const fontPath=join(temp,'tc-Regular.otf'),receiptPath=join(temp,'face-Regular.json');
   const receipt=execFileSync('python3',['-B',fileURLToPath(new URL('./signed-noto-tc-face.py',import.meta.url)),join(runTemp,'ubuntu-cjk-font','font.deb'),fontPath,'Regular'],{encoding:'utf8',timeout:30000});
   await writeFile(receiptPath,receipt,{flag:'wx',mode:0o600});const {generateNativeConnectiveOutlines}=await import('./generate-native-connective-outlines.mjs'),generated=await generateNativeConnectiveOutlines(fontPath,receiptPath),pinned=JSON.parse(await readFile(new URL('../src/native-connective-outlines.json',import.meta.url),'utf8'));assert.deepEqual(generated,pinned,'signed font must independently reproduce the exact bundled generic outline corpus');proof=await attestSignedNotoTc({fontPath,receiptPath,target:'或UltraSOLV® 無塵泡棉擦拭片',GlobalFonts,canvas:createCanvas});
  }
  const actual=await verifyRetainedNativeLiteralFo17(root,{modes:[true,false],...(scales?{scales}:{}),onCandidate,...(signedFace?{useAuthenticatedVector:true}:{vectorOutlineProvider:row=>nativeHanSvgGlyph(row,{signedFace})})});
  if(signedFace)assert.equal(actual.useAuthenticatedVector,true);else assert.equal(actual.vectorEvidence.length,1);assert.equal(actual.hostPreview,false);assert.equal(actual.paintAuthority,false);assert.equal(actual.checks.length+actual.holds.length,(scales?.length??5)*2);
  // The physical result is still explicitly held on any actual refusal. A
  // hosted signed face can differ from the local renderer; never conceal it.
  return {...actual,signedFace:proof?.receipt??null,physicalAcceptance:actual.holds.length?'held':'candidate-only'};
 }finally{proof?.release();if(temp)await rm(temp,{recursive:true,force:true});}
}
