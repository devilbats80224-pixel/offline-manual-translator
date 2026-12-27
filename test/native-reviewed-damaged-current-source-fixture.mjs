// Node wrapper; the exact source proof and direct page specimen are shared
// with the real browser engine, not separately reimplemented.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {probeCurrentReviewedDamagedMainSourceInput} from './native-reviewed-damaged-current-source-core.mjs';
export async function probeCurrentReviewedDamagedMainSource(root,{directPreviewPage=null}={}){
 const manifest=new Uint8Array(await readFile(path.join(root,'manifest.json'))),source=new Uint8Array(await readFile(path.join(root,'fixtures','tel-oxs-appnote.pdf')));
 const createCanvas=directPreviewPage===null?undefined:(await import('@napi-rs/canvas')).createCanvas;
 return probeCurrentReviewedDamagedMainSourceInput({manifest,source,hashBytes:x=>createHash('sha256').update(x).digest('hex'),getDocument,OPS,VerbosityLevel,createCanvas,assert,directPreviewPage});
}
