import {publicLearnedDTO} from './public-portable-learning.mjs';
import {portableHistoryDTO} from './document-history.mjs';
import {portableMemoryDTO,authorizePortableMemory} from './portable-memory.mjs';
export {authorizePortableMemory};
export const portableBackupLimit=48*1024*1024;
const schema='paperflow-local-portable-v1',encoder=new TextEncoder();
const invalid=message=>new DOMException(message,'DataError');
const digest=async value=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(value))),x=>x.toString(16).padStart(2,'0')).join('');
export async function createPortableBackup({history,memory,publicLearned={},build=null}){
 const appBuild=build===null?null:typeof build==='string'&&/^[A-Za-z0-9._-]{1,128}$/u.test(build)?build:null;
 const payload=JSON.stringify({history:portableHistoryDTO(history),memory:memory===null?null:portableMemoryDTO(memory),publicLearned:publicLearnedDTO(publicLearned),build:appBuild});
 if(encoder.encode(payload).length>portableBackupLimit)throw invalid('備份內容超出容量。');
 const raw=JSON.stringify({schema,payload,sha256:await digest(payload)});
 if(encoder.encode(raw).length>portableBackupLimit)throw invalid('備份內容超出容量。');
 return raw;
}
export async function readPortableBackup(raw){
 if(typeof raw!=='string'||encoder.encode(raw).length>portableBackupLimit)throw invalid('備份內容超出容量。');
 const envelope=JSON.parse(raw);
 if(envelope?.schema!==schema||typeof envelope.payload!=='string'||typeof envelope.sha256!=='string'||await digest(envelope.payload)!==envelope.sha256)throw invalid('備份檔案驗證失敗。');
 const data=JSON.parse(envelope.payload);
 return {history:portableHistoryDTO(data.history),memory:data.memory===null?null:portableMemoryDTO(data.memory),publicLearned:publicLearnedDTO(data.publicLearned),build:typeof data.build==='string'&&/^[A-Za-z0-9._-]{1,128}$/u.test(data.build)?data.build:null};
}
