// Actual fixed original source only: normalization is lexical, never a
// claim that a decoded space has no visible ink. The hosted physical Save
// must still execute independent original/omitted/pixel/fit protections.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,realpath} from 'node:fs/promises';
import path from 'node:path';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {rotatedNativeFrame,sameRotatedAsciiSpaceSource} from '../src/rotated-native-frame.mjs';
import {rotatedNativeAsciiSpaceSource} from '../src/native-artwork-source.mjs';
const H=x=>createHash('sha256').update(x).digest('hex');
const edition='d321224692b53902043c190366a761ac219177a4acf0c178db9c4462c36efc9c';
const cases=[
 [9,10,'acc4a8f3c58ba6ed93c377b78e5279898dc4f2feea69f3a77408e8dfa450d9e4',[203,206,209]],
 [11,8,'78cbce623ec351c3dcffd76e09b983c4cd731ba3d686270c90b8a3974bed88e7',[157]],
 [4,6,'02685356b42f8aa916dace8bd2d836b0631f868aba770c9d8fd3a4ce6210771b',null],
 [5,3,'6fc2fa934faece7b507d3af0a16dec82dac924ec61d3cc03204405791c19dcd6',null],
 [5,6,'a24e10fde71a121ae709d6d866e36dfce91ce464e196f718721d848cbd56d24d',null],
 [8,5,'0695b563acde461fc2f8d9aebccf35c7596ac458b8d8e067c602fb7b4e5f1578',null],
 [9,20,'994a1fdd1b4bf4e160975cb8e4fdb24b97c8a8cdcbb080e464b7ea0f507e242c',null],
];
export async function verifyRotatedNativeAsciiSpaceFixture(root){
 const file=path.join(root,'fixtures','foamtec-04.pdf');assert.equal(await realpath(file),file);
 const bytes=await readFile(file),manifest=await readFile(path.join(root,'manifest.json'));assert.equal(H(manifest),'18712042fed9d8f5d6cf903f365b2892f6be934f14910747b55de0e0e0e498a5');assert.equal(H(bytes),edition);
 const task=getDocument({data:new Uint8Array(bytes),disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});let admitted=0,held=0,negatives=0;
 try{const doc=await task.promise;for(const [p,ordinal,sourceSHA,expected] of cases){
  const pg=await doc.getPage(p),raw=await pg.getTextContent(),list=await pg.getOperatorList(),viewport=pg.getViewport({scale:2.7});assert.equal(pg.rotate,90);
  const {section}=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS}),u=section.units[ordinal-1];assert.equal(H(u.orig),sourceSHA);
  const read=(l=list,items=raw.items)=>rotatedNativeAsciiSpaceSource(u.orig,items,l,OPS,viewport,pg.rotate);
  assert.equal(rotatedNativeFrame(u.orig,raw.items,list,OPS,viewport,pg.rotate),null);
  const frame=read();if(!expected){assert.equal(frame,null);held++;continue;}
  assert.ok(frame?.normalizedAsciiSpaces&&frame.stateBound);assert.deepEqual(frame.group??[frame.only],expected);admitted++;
  const glyphs=expected.flatMap(i=>list.argsArray[i][0]).filter(x=>typeof x!=='number');assert.ok(glyphs.some(x=>x.unicode===' '&&x.isSpace===false&&x.isInFont===false));
  assert.equal(glyphs.map(x=>x.unicode).join('').trim().replace(/ {2,}/gu,' '),u.orig);
  const owner=raw.items.find(x=>x.str?.trim()===u.orig);assert.ok(owner);assert.equal(read(list,[...raw.items,owner]),null);negatives++;
  const drift=structuredClone(list);drift.argsArray[expected[0]][0][0].width+=1;assert.equal(sameRotatedAsciiSpaceSource(frame,list,drift),false);negatives++;
  const clipped=structuredClone(list);clipped.fnArray.splice(expected[0],0,OPS.clip);clipped.argsArray.splice(expected[0],0,[]);assert.equal(read(clipped),null);negatives++;
  pg.cleanup();
 }}finally{await task.destroy();}
 assert.equal(admitted,2);assert.equal(held,5);assert.equal(negatives,6);return {edition,admitted,held,negatives,sourceOnly:true,actualInk:false,actualPaint:false};
}
