// Independent durable-key expectation for the actual synthetic browser PDFs.
// The source lines are the fixture's printed source, not app memory state.
// No production witness, lookup, key builder or learning function is used.
import {createHash} from 'node:crypto';
import {parseGlossary} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {detectDocumentProfile} from '../src/document-profile.mjs';
import {detectDocumentChamber} from '../src/chamber-context.mjs';
import {cassetteFeedProcedureContext} from '../src/procedure-zh.mjs';
import {maintenanceContext} from '../src/translation-quality.mjs';
import {applyCatalogFacts} from '../src/public-catalog.mjs';
import {deriveConsumableTerms} from '../src/document-consumables.mjs';
import {resolveScopedLexicalTerms} from '../src/scoped-lexical-resolution.mjs';
export function expectedFixtureContextualKey(pages,page,ordinal,scope,glossary){
 const sections=pages.map((lines,i)=>({p:i+1,units:lines.map(text=>({orig:text,text}))})),profile=detectDocumentProfile(sections);
 const defaults=parseGlossary(defaultTerms(profile)),current=parseGlossary(glossary),catalogue=applyCatalogFacts(deriveConsumableTerms(sections),sections,[]);
 const terms=resolveScopedLexicalTerms({defaults,current,catalogue,reviewed:new Map(),reviewedAuthoritative:false}).terms;
 const lines=pages[page-1],source=lines[ordinal],previous=lines[ordinal-1]??pages[page-2]?.at(-1)??null,next=lines[ordinal+1]??pages[page]?.[0]??null;
 const norm=t=>t.trim().replace(/\s+/gu,' '),lower=source.toLowerCase();
 const termStamp=JSON.stringify([...terms].filter(([k])=>lower.includes(k.toLowerCase())).sort((a,b)=>a[0].localeCompare(b[0])));
 const fields=['verified-contextual-complete-v2','en','zh-Hant-TW','complete-procedure',norm(source),previous===null?['document-start']:['previous',norm(previous)],next===null?['document-end']:['next',norm(next)],[profile,scope,scope,detectDocumentChamber(sections,profile)?.scope??null,cassetteFeedProcedureContext(sections,null),maintenanceContext(lines),maintenanceContext(pages.slice(0,2).flat())],termStamp];
 return createHash('sha256').update(JSON.stringify(fields)).digest('hex');
}
