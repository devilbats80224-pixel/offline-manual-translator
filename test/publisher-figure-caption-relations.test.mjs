import test from 'node:test';import assert from 'node:assert/strict';import {readApprovedDomainRelation} from '../src/approved-domain-relations.mjs';import {readPublisherFigureRelation} from '../src/publisher-figure-caption-relations.mjs';import {renderText,verifySavedProcedure} from '../src/core.mjs';import {translationIssues} from '../src/translation-quality.mjs';
const no=()=>assert.fail('verified source caption tried model');
test('actual complete public captions preserve figure, volume, brand and explicit do-not-scrub',async()=>{const cases=[
 ['Fig 3: FT1301 filled with 12oz. of DI water and products staged next to HDP dome',/圖 3.*FT1301.*12oz\..*去離子水.*HDP 圓頂/u],
 ['Fig 5: DO NOT SCRUB raised outer lip',/圖 5：不得刷洗凸起的外唇緣/u],
 ['Fig 15: UltraSOLV® Foam Wiper folded in ¼’s with IPA',/圖 15.*IPA.*UltraSOLV®.*¼/u],
 ];for(const [s,p] of cases){const ctx={nativePageLines:['Step 1:',s,'Step 2:'],maintenanceContext:true},r=await renderText(s,new Map(),no,ctx);assert.match(r.text,p);assert.deepEqual(translationIssues(s,r.text,true),[]);assert.equal(await verifySavedProcedure(s,r.text,new Map(),ctx),true);}
 assert.equal(readPublisherFigureRelation(cases[1][0].replace('DO NOT SCRUB','SCRUB'),{}),null);assert.equal(readPublisherFigureRelation(cases[0][0].replace('12oz.','12ml'),{}),null);
});
test('actual split caption sizes, warning, and exact e-chuck source pieces retain their own adjacent row',()=>{
 const x=['Fig 3: Scrub an approximately 9” X 9”','area'];assert.match(readApprovedDomainRelation(x[0],x),/9” X 9”/u);assert.equal(readApprovedDomainRelation(x[1],x),'區域。');assert.equal(readApprovedDomainRelation(x[0],[x[0],'radius']),null);
 const y=['Fig 21: Turbo pump seal, “DO NOT SCRUB” unless replacing turbo','pump'];assert.match(readApprovedDomainRelation(y[0],y),/「不得刷洗」，除非/u);assert.equal(readApprovedDomainRelation(y[1],y),'泵。');
 const z=['Fig 11: Diamond ScrubPAD removing','deposition from bottom of e-','chuck','Fig 12: UltraSOLV® Sponge removing scrubbed deposition from e-chuck'];const all=z.slice(0,3).map(s=>readApprovedDomainRelation(s,z));assert.match(all.join(''),/Diamond ScrubPAD 鑽石研磨墊.*靜電吸盤底部.*e-chuck/u);assert.equal(readApprovedDomainRelation(z[0],z.slice(0,3)),null);
 const broken='Fig 16: Amount of residue left behind from the use of Scotch-Brite™ in the past the MiraSWABS® are able to clean from holes in pump';assert.equal(readPublisherFigureRelation(broken,{next:'l t'}),null,'unreadable OCR does not imply plate');
});

test('gas inlet cover caption must follow actual adjacent instruction: N2 drying before installation',()=>{const s='Fig 11: MiraWIPE® Clean gas inlet cover and install. N2 gun to blow dry the inlet cover',step='Utilize lightly dampened MiraWIPE® w/DI water to clean the RPS gas inlet cover. Utilize an N2 gun to blow dry the inlet cover before installing.',fig='Fig 10: MiraWIPE® w/string cleaning. Same technique using Linear MiraWIPE® sponge.';assert.match(readApprovedDomainRelation(s,[step,fig,s]),/N2 氣槍吹乾入口蓋後再安裝/u);assert.equal(readPublisherFigureRelation(s,{prev:fig,prev2:step.replace('before installing','after installing')}),null);assert.equal(readPublisherFigureRelation(s,{}),null);});

test('printed split material fragment is diamond abrasive only within explicit Foamtec ScrubPAD caption',async()=>{
 for(const tail of [['and','and','UltraSORB®','sponge.'],['andand','UltraSORB®','sponge.']]){const lines=['Foamtec’s','diamond grit','ScrubPAD®',...tail],ctx={nativePageLines:lines,maintenanceContext:true};const result=await renderText('diamond grit',new Map(),no,ctx);assert.equal(result.text,'鑽石磨料');assert.deepEqual(translationIssues('diamond grit',result.text,true),[]);assert.equal(await verifySavedProcedure('diamond grit',result.text,new Map(),ctx),true);}
 assert.equal(readApprovedDomainRelation('diamond grit',['diameter','diamond grit','number']),null);assert.equal(readApprovedDomainRelation('diamond grit',['Foamtec’s','diamond grit','ScrubPAD®','and','wafer']),null);
});
