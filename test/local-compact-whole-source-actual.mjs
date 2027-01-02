import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {getDocument,OPS,VerbosityLevel} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {extractNativePdfPageText} from '../src/native-page-text.mjs';
import {bindNativeItemOwnershipDocument,nativeItemOwnershipForDocument} from '../src/native-item-ownership.mjs';
import {readCurrentApprovedNativeWholeGroups} from '../src/approved-native-group-source.mjs';
import roster from '../src/approved-native-compact-group-source-extent.json' with {type:'json'};
const H=x=>createHash('sha256').update(x).digest('hex');
const bytes=new Uint8Array(await readFile(process.argv[2])),edition=H(bytes);if(!roster.rows.some(r=>r.edition===edition))throw Error('wrong original');
const task=getDocument({data:bytes,disableFontFace:true,useSystemFonts:false,isEvalSupported:false,verbosity:VerbosityLevel.ERRORS});
try{const pdf=await task.promise,sections=[];for(let p=1;p<=pdf.numPages;p++){const pg=await pdf.getPage(p),raw=await pg.getTextContent(),result=await extractNativePdfPageText({pg,raw,view:pg.getViewport({scale:1}),p,OPS});if(!result?.section)throw Error('no source section');sections.push(result.section);}
 const doc={fileDigest:edition,sections,scannedPages:[],renderComparison(){}};doc.nativeSourceItemAt=bindNativeItemOwnershipDocument(sections,edition);
 let all=0;for(const section of sections){const page=section.p,expected=roster.rows.filter(x=>x.edition===edition&&x.page===page),groups=readCurrentApprovedNativeWholeGroups(doc,page),owner=nativeItemOwnershipForDocument(doc,page);const got=expected.filter(r=>groups.some(g=>g.sourceSHA===r.sourceSHA&&g.current()));all+=got.length;console.log(JSON.stringify({page,expected:expected.length,actual:got.length,roster:H(JSON.stringify(section.units.map(u=>u.orig)))===expected[0]?.rosterSHA,ownerRows:owner?.rows?.filter(Boolean).length??0,selectedOrdinals:expected.flatMap(r=>r.ordinals).length}));}
 const expected=roster.rows.filter(r=>r.edition===edition).length;console.log('exact native group current',all,'expected',expected);if(all!==expected)throw Error('Missing exact native group authority');
}finally{await task.destroy();}
