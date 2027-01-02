// Only an index of the existing vetted local record; no second target store,
// no drafts, filenames, source prose, network or model/operation authority.
import {exactSourceSHA256 as sha} from './bounded-source-sha.mjs';
import {parseGlossary} from './core.mjs';
import {defaultTerms} from './glossary.mjs';
import {readCorrections,isLegacyCorrection} from './translation-memory.mjs';
import {readAutomaticMemory} from './automatic-translation-memory.mjs';
import {createLocalNativeActionSnapshot} from './local-native-action-format.mjs';
import {unrelatedDomainSenseIssues} from './domain-source-sense.mjs';
export function projectLocalSopApproval(record,prior){
 const data=record.data,payloadSHA=sha(JSON.stringify([data.corrections??'',data.automatic??'',data.glossary??'']));
 if(prior?.schema==='paperflow-local-sop-approved-index-v1'&&prior.payloadSHA===payloadSHA&&!record.cleared){const {digest,...old}=prior;if(sha(JSON.stringify(old))===digest){const body={...old,revision:record.revision};return {...body,digest:sha(JSON.stringify(body))};}}
 const corrections=record.cleared?[]:data.corrections?readCorrections(data.corrections,{contextual:'trusted-local'}):[],automatic=record.cleared?[]:data.automatic?readAutomaticMemory(data.automatic):[];
 const activeCorrections=corrections.filter(r=>!isLegacyCorrection(r.scope)&&!unrelatedDomainSenseIssues(r.source,r.translation).length);
 const terms=[];
 if(!record.cleared&&data.glossary){const {preset,terms:raw}=JSON.parse(data.glossary),baseline=parseGlossary(defaultTerms(preset));for(const [source,target] of parseGlossary(raw))if(baseline.get(source)!==target&&/\p{Script=Han}/u.test(target)&&!unrelatedDomainSenseIssues(source,target).length)terms.push({sourceSHA:sha(source),targetSHA:sha(target),preset});}
 const explicit=activeCorrections.filter(r=>!r.association).map(r=>({scope:r.scope,sourceSHA:sha(r.source),targetSHA:sha(r.translation)}));
 const native=createLocalNativeActionSnapshot(automatic,activeCorrections).rows.map(r=>r.blocked?{owner:r.owner,blocked:true}:{owner:r.owner,targetSHA:r.targetSHA});
 const body={schema:'paperflow-local-sop-approved-index-v1',revision:record.revision,sourceOnly:true,operationAuthority:false,payloadSHA,terms,explicit,native,automatic:automatic.map(r=>r.blocked?{key:r.key,blocked:true}:{key:r.key,targetSHA:sha(r.translation)})};
 return {...body,digest:sha(JSON.stringify(body))};
}
