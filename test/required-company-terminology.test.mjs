import test from 'node:test';
import assert from 'node:assert/strict';
import {parseGlossary,verifySavedProcedure,renderText} from '../src/core.mjs';
import {defaultTerms} from '../src/glossary.mjs';
import {projectRequiredTerminology} from '../src/required-chamber-terminology.mjs';
const terms=parseGlossary(defaultTerms('fab'));
test('approved company prose uses 豐美國際 and 應用材料公司 without changing actual trademarks, codes or website',async()=>{
 const pairs=[
 ['Fig 2: Foamtec International products in small container of DI water','圖 2：放在盛有去離子水的小容器中的 Foamtec International 產品。','圖 2：放在盛有去離子水的小容器中的豐美國際產品。'],
 ['*Quantum® is a registered trademark of Applied Materials, Inc.','*Quantum® 為 Applied Materials, Inc. 的註冊商標。','*Quantum® 為應用材料公司的註冊商標。'],
 ['*Endura® and Applied Materials® are registered trademarks of Applied Materials, Inc.','*Endura® 與 Applied Materials® 為 Applied Materials, Inc. 的註冊商標。','*Endura® 與 Applied Materials® 為應用材料公司的註冊商標。'],
 ['Foamtec International products','使用豐美泰克國際產品','使用豐美國際產品'],
 ['Use HT1234 Foamtec International MiraWIPE® at www.foamtecintlwcc.com','使用 HT1234 Foamtec International MiraWIPE®；www.foamtecintlwcc.com','使用 HT1234 豐美國際 MiraWIPE®；www.foamtecintlwcc.com'],
 ];
 for(const [source,prior,wanted] of pairs)assert.equal(projectRequiredTerminology(source,prior,terms),wanted,source);
 assert.equal(terms.get('foamtec international'),'豐美國際');
 for(const [source,prior] of [
 ['Foamtec® label','保留 Foamtec® 標籤。'],['Inspect the "Foamtec International" logo','檢查 "Foamtec International" 標誌。'],
 ['Inspect Foamtec International® label','檢查 Foamtec International® 標籤。'],['Foamtec International Co., Ltd.','豐美泰克國際有限公司'],
 ['www.foamtecintlwcc.com','網址 www.foamtecintlwcc.com'],['Label F-01','Foamtec International 標籤 F-01'],
 ['Inspect Applied Materials® label','檢查 Applied Materials® 標籤'],
 ])assert.equal(projectRequiredTerminology(source,prior,terms),prior,source);
 const custom=new Map(terms);custom.userKeys=new Set(['Foamtec International']);assert.equal(projectRequiredTerminology(...pairs[0].slice(0,2),custom),pairs[0][1]);
});
