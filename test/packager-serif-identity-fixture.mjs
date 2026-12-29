// Use the same actual manifest import and real packager asset validation,
// not a placeholder recipe member. Test overrides remain in memory only.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
import {createHash} from 'node:crypto';
import {resolveReviewedSerifScope} from '../src/native-reviewed-serif-scope.mjs';
export const packagerFixtureRead=overrides=>async(path,encoding)=>Object.hasOwn(overrides,path)?overrides[path]:readFile(new URL('../'+path,import.meta.url),encoding);
export async function verifiedPackagerSerifIdentity(packager,read){
 const first=packager.indexOf('const nativeConnectiveNotice='),last=packager.indexOf('const decoderNotice=',first);
 const imported=packager.match(/^import nativeSerif from '\.\/(src\/native-reviewed-serif-fonts\.json)' with \{type:'json'\};$/mu)?.[1];
 assert.ok(imported&&first>=0&&last>first,'exercise exact compact native Serif scope and asset checks from the real packager');
 return runInNewContext('(async()=>{const nativeSerif=JSON.parse(await readFile('+JSON.stringify(imported)+",'utf8'));"+packager.slice(first,last)+'return nativeSerif;})()',{readFile:read,createHash,resolveReviewedSerifScope});
}
