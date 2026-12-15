// A supplier conflict invalidates inferred part names, not the rest of the
// source sentence. Treat the result as an interpretation, not an approved step.
import {renderText,tokens} from './core.mjs';
import {catalogConflict} from './document-consumables.mjs';
import {translationIssues} from './translation-quality.mjs';
import {cleaningTool} from './supply-labels.mjs';

const han=/\p{Script=Han}/u;
const exactAnchors=text=>tokens(text,new Map()).map(x=>x.old.normalize('NFC').replace(/\s+/gu,' ').trim()).sort();
export async function renderCatalogConflictDraft(source,terms,catalog,call,options={}){
  const conflict=catalogConflict(source,catalog);
  if(!conflict)throw new Error('Expected a source catalog conflict.');
  const isolated=new Map(terms);
  for(const key of catalog.conflicts)isolated.delete(key);
  // If the source itself spells out the tool, render that exact printed
  // label rather than resolving the conflicting SKU through a catalogue.
  const exactLabel=source.trim().match(/^([A-Z]{2,8}[-_]?\d[A-Z0-9-]{0,20})\s+(\d+)\s+Grit\s+(Diamond|Silicon Carbide)\s+(ScrubTIP[®™]?)$/iu);
  const picturedTip=exactLabel&&exactLabel[1].toUpperCase()===conflict
   ? exactLabel[1]+' '+exactLabel[2]+' 號'+(/^diamond$/iu.test(exactLabel[3])?'鑽石':'碳化矽')+'研磨頭（'+exactLabel[4]+'）'
   : null;
  const sourceLabel=picturedTip??(source.trim().split(/\s/u)[0]?.toUpperCase()===conflict ? cleaningTool(source) : null);
  const draft=sourceLabel ? {text:sourceLabel} : await renderText(source,isolated,call,options);
  const same=JSON.stringify(exactAnchors(draft.text))===JSON.stringify(exactAnchors(source));
  const safe=!draft.untranslated&&han.test(draft.text)&&same&&!translationIssues(source,draft.text,options.maintenanceContext).length;
  return {
   text:safe?'〔料號或規格有出入，勿作操作依據〕'+draft.text:'〔料號或規格有出入，中文尚未確認，勿作操作依據〕',
   caution:true,review:true,untranslated:!safe,verifiedProcedure:false,
   issue:(safe?'catalog-conflict-draft:':'catalog-conflict:')+conflict,
  };
}
