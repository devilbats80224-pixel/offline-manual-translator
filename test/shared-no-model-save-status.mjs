import assert from 'node:assert/strict';

// A held ordinary restore with no permitted model is untranslated, not an
// approved instruction whose original placement alone is protected.
export function assertHeldNoModelSaveStatus(status,coverage){
 assert.match(status,/已匯出待補譯版：另核對到 1 段譯文未完成/u);
 assert.match(status,/不能把處理完的頁數當成完整中文/u);
 assert.match(status,/來源／譯文檢查尚有 1 段及 1 頁圖像範圍待核對/u);
 assert.doesNotMatch(status,/處操作指令保留英文/u);
 assert.equal(coverage.body,4);
 assert.equal(coverage.counts['unresolved-target'],1);
 assert.equal(coverage.body-(coverage.counts['reading-screen-clear']??0)-(coverage.counts['exact-printed-literal']??0),1);
 assert.equal(coverage.graphicSourceUnknown,1);
 assert.equal(coverage.semanticAccepted,false);
 assert.equal(coverage.visualAccepted,false);
}
