import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const shell=await readFile(new URL('../src/shell.html',import.meta.url),'utf8');
test('first-time user sees the document chooser and only the dictionary/settings utility entrances',()=>{
 assert.match(shell,/<input id="file" type="file"/u);
 const toolbar=shell.match(/<(?:nav|div) class="utility-toolbar"[^>]*>([\s\S]*?)<\/(?:nav|div)>/u)?.[1]??'';
 assert.deepEqual([...toolbar.matchAll(/data-open-utility="([^"]+)"/gu)].map(m=>m[1]),['relations','storage']);
 assert.match(toolbar,/<button id="utility-close"[^>]*>翻譯<\/button>/u);
 assert.match(toolbar,/<button[^>]*data-open-utility="storage"[^>]*>設定<\/button>/u);
 assert.doesNotMatch(shell,/id="tools-open"|id="advanced-panel"|data-utility="tools"/u,'No general other-tools pane');
 assert.match(shell,/<details[^>]*id="document-actions"[^>]*\bhidden(?:\s|>)/u,'Only a current document has optional actions');
});
test('dictionary has a direct search, process selection and add-term entry; raw bulk text is not shown',()=>{
 for(const id of ['relation-search','relation-process','relation-add'])assert.match(shell,new RegExp('id="'+id+'"','u'));
 assert.doesNotMatch(shell,/<textarea\b(?=[^>]*\bid="terms")(?!(?:[^>]*\bhidden(?:\s|>)))[^>]*>/u,'Raw glossary textarea is not a user-facing settings editor');
});

test('chooser advertises installed image and ebook formats, not unsupported formats',async()=>{
 const {documentInputAccept,documentFormatAccepted,supportedDocumentFormats}=await import('../src/document-formats.mjs');
 const chooser=shell.match(/<label id="drop">([\s\S]*?)<\/label>/u)?.[1];
 assert.ok(chooser);assert.match(chooser,/圖片 · EPUB/u);
 for(const ext of ['png','jpg','jpeg','webp','bmp','gif','tif','tiff','epub'])assert.ok(documentFormatAccepted(ext)&&documentInputAccept.split(',').includes('.'+ext));
 assert.deepEqual(documentInputAccept.split(','),supportedDocumentFormats.map(ext=>'.'+ext));
 assert.equal(documentFormatAccepted('zip'),false);
});
