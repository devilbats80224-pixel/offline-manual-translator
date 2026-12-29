import test from 'node:test';
import assert from 'node:assert/strict';
test('exact reviewed authored complete multi-sentence owner is not a provider partition',async()=>{
 const {screenReviewedSingleMemberMainRole,screenClosedSourceOnlyDraft,completeAuthoredSourceSentences}=await import('../src/source-semantic-group.mjs');
 const source=["A wafer is positioned on the stage using the actual alignment marks and the current equipment configuration.","The operator confirms the selected recipe and the physical fixture before enabling the measurement operation.","The first measurement uses a reference distance of 10 mm and records the current result in the work record.","The system records the actual position and retains the original measurement information for later comparison.","The second measurement uses a reference distance of 20 mm and records the resulting data in the same report.","The operator checks the resulting values against the specified measurement range and records any deviations.","The completed measurement report retains the selected settings and all observed data from the operation."].join(' '),target=["依據實際對準標記及目前設備設定，將晶圓定位於載台上。","啟用量測操作之前，操作者應確認選定的配方及實際治具。","第一次量測使用 10 mm 的參考距離，並將目前結果記錄於工作紀錄中。","系統紀錄實際位置，並保留原始量測資訊以供後續比較。","第二次量測使用 20 mm 的參考距離，並將所得資料記錄於同一份報告中。","操作者將所得數值與規定的量測範圍比對，並記錄任何偏差。","完成的量測報告保留選定的設定及操作期間的所有觀測資料。"].join('');
 assert.ok(source.length>550);assert.equal(completeAuthoredSourceSentences(source)?.length,7);assert.equal(screenClosedSourceOnlyDraft(source,target,{maintenance:true}),false,'ordinary source-only model screen stays restrictive');
 assert.equal(screenReviewedSingleMemberMainRole(source,target,'closed-paragraph-v1'),true);
 assert.equal(screenReviewedSingleMemberMainRole(source+' The operator verifies and',target,'closed-paragraph-v1'),false);
 assert.equal(screenReviewedSingleMemberMainRole(source,target.replace('10 mm','10 nm'),'closed-paragraph-v1'),false);
 assert.equal(screenReviewedSingleMemberMainRole(source,target.replace('之前','之後'),'closed-paragraph-v1'),false);
 assert.equal(screenReviewedSingleMemberMainRole(source,target,'closed-standalone-v1'),false);
});
