import test from 'node:test';import assert from 'node:assert/strict';import {unzipSync,strToU8,zipSync,strFromU8} from 'fflate';
import {localEpubMember,exactEpubArchiveMembers,encodeCurrentEpubArchive} from '../src/epub-document-layout.mjs';
const archive=Object.assign(Object.create(null),{mimetype:strToU8('application/epub+zip'),'META-INF/container.xml':strToU8('<container/>'),'OPS/book.opf':strToU8('<package/>'),'OPS/chapter.xhtml':strToU8('<html><body>English</body></html>'),'OPS/img.png':Uint8Array.of(137,80,78,71),'OPS/style.css':strToU8('p {color:red}'),'META-INF/custom':Uint8Array.of(1,2,3)});
test('EPUB genuine source package remains a ZIP with first stored mimetype; updated content only, all other members byte exact',()=>{
 assert.equal(exactEpubArchiveMembers(archive),true);
 const edited=strToU8('<html><body>繁體中文</body></html>'),output=encodeCurrentEpubArchive(archive,new Map([['OPS/chapter.xhtml',edited]])),buffer=Buffer.from(output),actual=unzipSync(output);
 assert.equal(buffer.readUInt32LE(0),0x04034b50);assert.equal(buffer.readUInt16LE(8),0);assert.equal(buffer.subarray(30,38).toString(),'mimetype');assert.equal(strFromU8(actual.mimetype),'application/epub+zip');
 assert.deepEqual(Object.keys(actual).sort(),Object.keys(archive).sort());for(const name of Object.keys(archive))assert.deepEqual(actual[name],name==='OPS/chapter.xhtml'?edited:archive[name]);
 assert.throws(()=>encodeCurrentEpubArchive(archive,new Map([['mimetype',strToU8('text/html')]])),/不符/);
 assert.throws(()=>encodeCurrentEpubArchive(archive,new Map([['missing.xhtml',edited]])),/不符/);
 assert.equal(exactEpubArchiveMembers({...archive,'../private':Uint8Array.of(1)}),false);
});
test('manifest relative resource path resolves within local EPUB only, never external network or root escape',()=>{
 assert.equal(localEpubMember('OPS/book.opf','Text/ch.xhtml#p1'),'OPS/Text/ch.xhtml');assert.equal(localEpubMember('OPS/Text/ch.xhtml','../img/icon%20one.png'),'OPS/img/icon one.png');assert.equal(localEpubMember('','OPS/book.opf'),'OPS/book.opf');
 for(const href of ['https://example.invalid/source','//example.invalid/a','/etc/passwd','../../escape','%2e%2e/%2e%2e/out','a\\b','javascript:alert(1)','%68ttps%3a%2f%2fexample.invalid'])assert.equal(localEpubMember('OPS/book.opf',href),null,href);
});
