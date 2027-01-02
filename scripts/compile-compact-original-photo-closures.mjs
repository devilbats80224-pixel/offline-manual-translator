import fs from 'node:fs';import packs from '../src/public-draft-result-pack.json' with{type:'json'};import{compileOriginalPhotoRoleClosures}from '../src/retrospective-photo-reading.mjs';
const entries=compileOriginalPhotoRoleClosures(packs);
const value={schema:'compact-current-original-photo-role-closures-v1',sourceOnly:true,semanticApproved:false,automaticStore:false,paintAuthority:false,saveAuthority:false,entries};
fs.writeFileSync(new URL('../src/compact-original-photo-closures.json',import.meta.url),JSON.stringify(value)+'\n');console.log(JSON.stringify(entries.map(e=>({edition:e.edition,page:e.page,kind:e.kind,literals:e.literalRows?.length,nativeRows:e.nativeRows?.length})),null,2));
