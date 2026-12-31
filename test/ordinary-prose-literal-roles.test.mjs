import test from 'node:test';import assert from 'node:assert/strict';
import {conditionScreen} from '../src/whole-source-operational-screen.mjs';
import {printedNumericInvariant} from '../src/printed-literal-policy.mjs';
test('equipment reliability is not a prohibition',()=>{assert(conditionScreen('Systems were removed due to unreliable performance.','因效能不可靠，已移除系統。'));assert(!conditionScreen('Do not use the system.','系統不可靠。'));});
test('descriptive limits preserve actual inability',()=>{for(const [s,t,bad] of [['No true curves were possible.','無法形成真正的曲線。','可形成真正的曲線。'],['The dose steps will likely be too large to determine the final values.','曝光劑量步距可能太大，無法確定最終值。','曝光劑量步距足以確定最終值。']]){assert(conditionScreen(s,t));assert(!conditionScreen(s,bad));}});
test('descriptive if conditions accept natural conditional Chinese',()=>{assert(conditionScreen('Reflectivity should be considered, particularly if there is surface roughness.','應考量反射率，尤其是表面粗糙時。'));assert(!conditionScreen('Reflectivity should be considered, particularly if there is surface roughness.','應考量反射率。'));assert(conditionScreen('Use transparent mode only if there is a transparent layer more than 2μm thick, or if the substrate itself is transparent.','僅在透明層厚度超過 2μm，或基材本身透明時使用透明模式。'));assert(!conditionScreen('Use transparent mode only if there is a transparent layer more than 2μm thick, or if the substrate itself is transparent.','一律使用透明模式。'));});
test('unchanged matrix row is not an unresolved compound unit',()=>{assert(printedNumericInvariant('+10 A1 A2 A3 A4 A5','+10 A1 A2 A3 A4 A5').exact);assert(!printedNumericInvariant('+10 A1 A2 A3 A4 A5','+10 A1 A2 A3 A5 A4').exact);assert(!printedNumericInvariant('10 gallons','10 gallons').exact);});
test('running a test wafer preference must not become an imperative prohibition',()=>{const s='If you are running the first wafers through the system for a test on the etch process and do not want to send any other wafers through the system, press the stop push button after the first wafer is starting to load.';assert(conditionScreen(s,'若正在以首批晶圓測試蝕刻製程，且不希望其他晶圓進入系統，請在第一片晶圓開始載入後按下 STOP（停止）按鈕。'));assert(!conditionScreen(s,'若正在以首批晶圓測試蝕刻製程，且希望其他晶圓進入系統，請在第一片晶圓開始載入後按下 STOP（停止）按鈕。'));});
test('a wipe that ceases to remove deposition is an actual stop condition',()=>{const s='Continue to wipe-down repeatedly until all MiraWIPES® no longer remove any more deposition.';assert(conditionScreen(s,'反覆擦拭，直到所有 MiraWIPES® 高纖無塵布都無法再擦下沉積物為止。'));assert(!conditionScreen(s,'反覆擦拭，直到所有 MiraWIPES® 仍能擦下沉積物為止。'));});
test('do not expect heavy visible deposits is not a prohibition on cleaning',()=>{const s='BECAUSE POLYMER IN LAM POLY ETCH CHAMBER IS NOT VERY THICK, DO NOT EXPECT SCRUBPAD AND SPONGE TO APPEAR LOADED WITH DEPOSITION, BUT IT IS STILL IMPORTANT TO UNLOAD SCRUBPAD AND SPONGE ACCORDINGLY';assert(conditionScreen(s,'由於 LAM 多晶矽蝕刻腔室中的聚合物並不很厚，SCRUBPAD 研磨墊及海綿看起來未必會附著大量沉積物，但仍務必依程序清除 SCRUBPAD 研磨墊及海綿上附著的沉積物。'));assert(!conditionScreen(s,'由於聚合物不厚，研磨墊及海綿不必清除沉積物。'));});
test('eliminated material use admits natural target action-first order, not a reversal',()=>{const s='• Diamond ScrubPAD – Eliminates the use of Scotch-Brite™ and/or ceramic scrappers to remove slurry build up from CMP equipment';assert(conditionScreen(s,'• 鑽石研磨墊（Diamond ScrubPAD）：清除 CMP 設備的研磨液沉積物，不再需要使用 Scotch-Brite™ 和／或陶瓷刮刀。'));assert(!conditionScreen(s,'• 鑽石研磨墊（Diamond ScrubPAD）：清除 CMP 設備的研磨液沉積物，仍需要使用 Scotch-Brite™ 和／或陶瓷刮刀。'));});
test('negative equipment restrictions and jobless tests retain real role rather than count English surface negation',()=>{
 for(const [s,t,bad] of [
 ['7.1 No backside coated wafers, only wafers with clean backs may be processed in this tool.','7.1 禁止使用背面有鍍膜的晶圓；此設備僅能處理背面乾淨的晶圓。','7.1 可以使用背面有鍍膜的晶圓；此設備也能處理背面乾淨的晶圓。'],
 ['7.2 No polyimide or SU8 may be processed in this tool.','7.2 此設備禁止處理聚醯亞胺或 SU8。','7.2 此設備允許處理聚醯亞胺或 SU8。'],
 ['8.1.1 This is a quick test that is done without a job. A mask is optional and can be','8.1.1 這是不使用作業即可執行的快速測試。光罩為選用項目，可以','8.1.1 這是必須先建立作業才可執行的快速測試。光罩為選用項目，可以']]){
 assert(conditionScreen(s,t));assert(!conditionScreen(s,bad));}
});
test('actual split loadlock inquiry and completed pumpdown require both authenticated visible owners',async()=>{
 const {sourceBoundPublisherSplitReading}=await import('../src/publisher-equipment-ui-relations.mjs');
 const cases=[
 ['6.6.6 You can check if this step is working by going to Wafer and Monitor Handler. If','this step is working, numbers on each axis should be changing. When done, Completed Manual Home all Loader Axes will be displayed. Click on top banner to confirm.','6.6.6 可以進入 晶圓（Wafer） → 搬送監視（Monitor Handler） 確認此步驟是否正常。如果','此步驟正常，各軸的數字應持續變動。完成時顯示 Completed Manual Home all Loader Axes（所有裝載器軸手動回原點已完成）。點選上方橫幅確認。'],
 ['6.8.4 Select Start Chamber pump down. Chamber will pump down. When complete it','will indicate Ch A has completed pumpdown service program. Click on border at top to confirm.','6.8.4 選取 開始腔室抽真空（Start Chamber pump down）。腔室開始抽真空。完成後，','畫面顯示 Ch A has completed pumpdown service program（A 腔室已完成抽真空服務程序）。點選上方邊框確認。']];
 for(const [source,tail,target,tailTarget] of cases){
  assert(sourceBoundPublisherSplitReading([source,tail],[target,tailTarget],0,()=>true));
  assert(!sourceBoundPublisherSplitReading([source,tail],[target,tailTarget],0,i=>i===0));
  assert(!sourceBoundPublisherSplitReading([source,'foreign'],[target,tailTarget],0,()=>true));
  assert(!sourceBoundPublisherSplitReading([source,tail],[target,tailTarget+' 未完成'],0,()=>true));
 }
});
test('descriptive dose-step limit accepts 不足以確定 without treating it as an instruction or unrelated prohibition',async()=>{
 const {default:groups}=await import('../src/reviewed-complete-native-source-groups.json',{with:{type:'json'}}),{default:packs}=await import('../src/public-draft-result-pack.json',{with:{type:'json'}}),p=packs.find(x=>x.id==='asml-cornell-stepper-training'),source=p.nativeSkeleton[11].units[5].orig,record=groups.pages.find(x=>x.edition===p.rawSHA&&x.page===12).groups.find(x=>x.sourceSHA.startsWith('23f12ecf')),target=record.target;
 assert.match(source,/too large to determine the final values/);assert.match(target,/過大，不足以確定最終數值/);assert(conditionScreen(source,target));assert(conditionScreen(source,target.replace('不足以確定','無法確定')));assert(conditionScreen(source,target.replace('不足以確定','不能確定')));
 assert(!conditionScreen(source,target.replace('不足以確定','足以確定')));
});
