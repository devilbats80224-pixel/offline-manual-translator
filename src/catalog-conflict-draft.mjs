// A supplier conflict invalidates inferred part names, not the rest of the
// source sentence. Treat the result as an interpretation, not an approved step.
import {renderText,tokens} from './core.mjs';
import {catalogConflict} from './document-consumables.mjs';
import {translationIssues} from './translation-quality.mjs';

const han=/\p{Script=Han}/u;
const exactAnchors=text=>tokens(text,new Map()).map(x=>x.old.normalize('NFC').replace(/\s+/gu,' ').trim()).sort();
export async function renderCatalogConflictDraft(source,terms,catalog,call,options={}){
  const conflict=catalogConflict(source,catalog);
  if(!conflict)throw new Error('Expected a source catalog conflict.');
  const isolated=new Map(terms);
  for(const key of catalog.conflicts)isolated.delete(key);
  const draft=await renderText(source,isolated,call,options);
  const same=JSON.stringify(exactAnchors(draft.text))===JSON.stringify(exactAnchors(source));
  const safe=!draft.untranslated&&han.test(draft.text)&&same&&!translationIssues(source,draft.text,options.maintenanceContext).length;
  return {
   text:safe?'〔料號或規格有出入，勿作操作依據〕'+draft.text:'〔料號或規格有出入，中文尚未確認，勿作操作依據〕',
   caution:true,review:true,untranslated:!safe,verifiedProcedure:false,
   issue:(safe?'catalog-conflict-draft:':'catalog-conflict:')+conflict,
  };
}
