import {conditionScreen} from './whole-source-operational-screen.mjs';
import {printedNumericInvariant} from './printed-literal-policy.mjs';
// Operator controls have exact printed labels. Translate their role and keep
// the label for locating the control, never invent a menu or command.
const controls=new Map(Object.entries({
 'Wafer':'晶圓','Control Handler':'搬送控制','Monitor Handler':'搬送監視','Monitor Wafers':'晶圓監視',
 'Service':'維修服務','Vacuum Service':'真空服務','Loadlock Chamber':'裝載鎖腔室','Load Chamber Idle':'裝載腔室閒置',
 'Start Load Chamber Pump Down':'開始裝載腔室抽真空','Abort Load Chamber operation':'中止裝載腔室操作',
 'Abort current loader operation':'中止目前裝載器操作','Abort automatic sequencing':'中止自動順序控制',
 'Home all Robot Axes':'所有機器人軸歸原點','Offline for Maintenance':'離線維護',
 'Start Chamber pump down':'開始腔室抽真空','Put Online for Process':'切換為製程上線',
 'Online for Process':'製程上線','Put Offline for Maintenance':'切換為離線維護',
 'System':'系統','Control System':'系統控制','Monitor Facilities':'設施監視','Monitor Remote Panel':'遠端監視面板','Chamber Service':'腔室服務',
 'Job Definition':'工作定義','Modify Job':'修改工作','Accept':'接受','Apply':'套用','Exit':'離開',
 'Add':'新增','Next':'下一個','New':'新增','Copy':'複製','Read 1':'讀取',
 'Specify':'指定','1-Run Test':'執行測試','6-Test Manager':'測試管理員','2-Sensor Module Commands':'感測器模組指令',
 'FEM Developer/Customer':'開發者／客戶','Mat Hdl':'物料搬送','Batch Control':'批次控制',
 'Close Door':'關門','Open Door':'開門','Clamp A':'夾持器','Release':'釋放','Source for Move':'移動來源',
 'Destination for Move':'移動目的地','Cleaning Process':'清潔製程','Wafer Process':'晶圓製程',
 'Process Data':'製程資料','Main Menu':'主選單','Unlock':'解鎖','Utilities':'工具程式',
}));
// Reuse the actual shared interface vocabulary, not a second hand-written list.
export const publisherEquipmentUiChamberLabels=Object.freeze([...controls.keys()].filter(x=>/\bChamber\b/u.test(x)));
const label=x=>controls.has(x)?controls.get(x)+'（'+x+'）':null;
// A complete already-known authored UI label keeps its approved current
// target role; equipment terms here are only consumed after the entire
// published procedure, not an isolated word, matches the current target.
export function publisherEquipmentUiAuthoredTerm(text){
 if(controls.has(text))return Object.freeze({gloss:controls.get(text),literal:text});
 const chamber=text.match(/^Chamber ([A-D])$/u);
 if(chamber)return Object.freeze({gloss:'腔室 '+chamber[1],literal:null});
 if(text==='lamps')return Object.freeze({gloss:'燈管',literal:null});
 return null;
}
const path=x=>{
 const parts=x.split(/,\s+and |,\s+| and /u),labels=parts.map(label);
 return labels.every(Boolean)?labels.join(' → '):null;
};
const printed=(prefix,text)=>prefix+text;
const match=(v,s)=>v===s;
// Complete adjacent UI role only. Individual PDF cells or OCR words do
// not confer authority; consumers must bind the original native page.
const denseReticleLines=lines=>Array.isArray(lines)&&lines.length<=1500&&Array.from({length:lines.length},(_,i)=>Object.getOwnPropertyDescriptor(lines,String(i))).every(d=>!!d&&Object.hasOwn(d,'value')&&typeof d.value==='string');
const nextReticleStep=(first,following)=>{
 const next=following.match(/^(\d+(?:\.\d+)+) Remove the box by lifting straight up /u);
 if(!next)return false;
 const steps=first.split('.'),n=next[1].split('.');
 return n.length===steps.length&&steps.slice(0,-1).every((x,i)=>x===n[i])&&Number(n.at(-1))===Number(steps.at(-1))+1;
};
const reticleExchange=(number,exchange,unlock)=>'再選取「'+number+' – '+exchange+'」（更換光罩匣）。點選畫面中央的'+label(unlock)+'按鈕，解除光罩匣鎖定。';
export function readReticleUnloadUiPair(lines,index){
 if(!denseReticleLines(lines)||!Number.isSafeInteger(index)||index<1||index+2>=lines.length||
  new Set(lines.slice(index-1,index+3)).size!==4)return null;
 const [heading,first,second,following]=lines.slice(index-1,index+3);
 const lead=first.match(/^(\d+(?:\.\d+)+) To remove the reticle box from the machine, under (Main Menu), select (Mat Hdl)$/u);
 const tail=second.match(/^from the top of the screen and then (3) – (Exchange Reticle Box)\. Click the (Unlock) button in the middle of the screen to unlock the reticle box\.$/u);
 if(heading!=='Unloading Reticles'||!lead||!tail||lines.filter(x=>x===first).length!==1||lines.filter(x=>x===second).length!==1||!nextReticleStep(lead[1],following))return null;
 return Object.freeze([lead[1]+' 若要從機台取出光罩匣，在'+label(lead[2])+'中選取'+label(lead[3]),
  '（位於畫面上方），'+reticleExchange(tail[1],tail[2],tail[3])]);
}
// The loading section's complete printed removal sentence omits the menu
// after "under". Never infer Main Menu from its neighboring workflow.
export function readReticleUnloadUiWhole(lines,index){
 if(!denseReticleLines(lines)||!Number.isSafeInteger(index)||index<1||index+1>=lines.length)return null;
 const [heading,source,following]=lines.slice(index-1,index+2);
 const m=source.match(/^(\d+(?:\.\d+)+) To remove the reticle box from the machine, under select (Mat Hdl) from the top of the screen and then (3) – (Exchange Reticle Box)\. Click the (Unlock) button in the middle of the screen to unlock the reticle box\.$/u);
 if(heading!=='Loading the Reticles'||!m||lines.filter(x=>x===source).length!==1||!nextReticleStep(m[1],following))return null;
 return m[1]+' 若要從機台取出光罩匣，從畫面上方選取'+label(m[2])+'，'+reticleExchange(m[3],m[4],m[5]);
}
// Keep the source's complete operation and its parameter-recipe relation
// together, including when the English sentence spans two native owners.
export function readPublisherWaferProcessRunPair(first,second){
 const m=typeof first==='string'&&first.match(/^(\d+(?:\.\d+)+) Select System and Control System\. Under Wafer Process select Run next to your$/u);
 if(!m||second!=='recipe to run the process. Wait for the process to complete.')return null;
 return Object.freeze([m[1]+' 選取系統（System）與系統控制（Control System）。在晶圓製程（Wafer Process）中，','選取你的配方旁的執行（Run），開始製程。等待製程完成。']);
}
export function readPublisherEquipmentUiRelation(t,ctx){
 const recipeRun=readPublisherWaferProcessRunPair(t,ctx?.next);if(recipeRun)return recipeRun[0];
 const recipeRunTail=readPublisherWaferProcessRunPair(ctx?.prev,t);if(recipeRunTail)return recipeRunTail[1];

 if(ctx){
  const shutdown=t.match(/^(\d+(?:\.\d+)+) Shutdown$/u);
  if(shutdown&&ctx.next?.startsWith(shutdown[1]+'.1 Go to Service, Vacuum Service'))return shutdown[1]+' 停機';
  const usage=t.match(/^(?:(\d{1,3}) )?APPROPRIATE USES OF THE TOOL$/u);
  if(usage&&/^\d+(?:\.\d+)+ For stuck or broken wafers, please contact a staff member[.]$/u.test(ctx.prev??'')&&
     (ctx.next??'').startsWith((usage[1]?usage[1]+'.1 ':'')+'The maximum deposition in a single run is '))
   return (usage[1]?usage[1]+' ':'')+'設備的適用範圍';
  const maximum=t.match(/^(?:(\d+(?:\.\d+)+) )?The maximum deposition in a single run is (\d+(?:\.\d+)?um)\. For depositions greater than (\d+(?:\.\d+)?um), the wafer must be removed for a chamber clean after every (\d+(?:\.\d+)?um) of deposition\.$/u);
  if(maximum&&ctx.prev===(maximum[1]?maximum[1].split('.')[0]+' ':'')+'APPROPRIATE USES OF THE TOOL'&&ctx.next==='REVISION RECORD')
   return (maximum[1]?maximum[1]+' ':'')+'單次執行的最大沉積厚度為 '+maximum[2]+'。沉積厚度超過 '+maximum[3]+' 時，每沉積 '+maximum[4]+' 必須取出晶圓並清潔腔室。';
 }
 if(!ctx)return null;
 let m;
 const lead=t.match(/^(\d+(?:\.\d+)+)(?:\s+|(?=On the ))/u);
 const prefix=lead?lead[1]+' ':'',body=lead?t.slice(lead[0].length):t;
 // Finite menus, controls and action words. Unknown names or qualifiers never
 // become a literal-accepting catch-all.
 if((m=body.match(/^Go to (.+?)\.?$/u))&&path(m[1]))return printed(prefix,'進入 '+path(m[1])+'。');
 if((m=body.match(/^Select (.+?) and confirm\.$/u))&&label(m[1]))return printed(prefix,'選取 '+label(m[1])+' 並確認。');
 if((m=body.match(/^Select (.+?)\.$/u))&&label(m[1]))return printed(prefix,'選取 '+label(m[1])+'。');
 if((m=body.match(/^For Chamber ([A-D]),? select (Offline for Maintenance|Online for Process)$/u)))return printed(prefix,'針對腔室 '+m[1]+'，選取 '+label(m[2])+'。');
 if((m=body.match(/^Select (.+?), then select (.+?)\.$/u))&&label(m[1])&&label(m[2]))return printed(prefix,'選取 '+label(m[1])+'，再選取 '+label(m[2])+'。');
 if((m=body.match(/^Click (.+?), then (.+?), then (.+?)\.$/u))&&m.slice(1).every(label))return printed(prefix,'點選 '+m.slice(1).map(label).join('，再點選 ')+'。');
 if((m=body.match(/^Click (.+?), then click (.+?)( when finished)?\.$/u))&&label(m[1])&&label(m[2]))return printed(prefix,'點選 '+label(m[1])+'，'+(m[3]?'完成後':'')+'再點選 '+label(m[2])+'。');
 if((m=body.match(/^Click (?:on )?the (Accept) button (?:on the upper|at the top) (Left) when finished\.$/u)))return printed(prefix,'完成後，點選左上角的 '+label(m[1])+' 按鈕。');
 if((m=body.match(/^Click (Apply), then (New) or (Copy) to define the next Image\.$/u)))return printed(prefix,'點選 '+label(m[1])+'，再點選 '+label(m[2])+' 或 '+label(m[3])+' 以定義下一個影像。');
 if((m=body.match(/^Click (Add) to use the selected marks, then click (Exit)\.$/u)))return printed(prefix,'點選 '+label(m[1])+' 以使用所選標記，再點選 '+label(m[2])+'。');
 if((m=body.match(/^Click (Next) for the next Layer or (Exit) when finished\.$/u)))return printed(prefix,'點選 '+label(m[1])+' 進入下一層，完成後點選 '+label(m[2])+'。');
 if((m=body.match(/^Click (Next) at Layer to change to Layer (\d+)\.$/u)))return printed(prefix,'在 Layer（層）點選 '+label(m[1])+' 切換至第 '+m[2]+' 層。');
 if((m=body.match(/^Select (Read 1) button to read the barcodes and display the reticle IDs\.$/u)))return printed(prefix,'選取 '+label(m[1])+' 按鈕以讀取條碼並顯示光罩 ID。');
 if((m=body.match(/^Select the (Read 1) button to read the barcodes and display the reticle IDs\.$/u)))return printed(prefix,'選取 '+label(m[1])+' 按鈕以讀取條碼並顯示光罩 ID。');
 if((m=body.match(/^Go to (.+?) and check if (Pump On)\.$/u))&&path(m[1]))return printed(prefix,'進入 '+path(m[1])+'，確認是否顯示幫浦開啟（'+m[2]+'）。');
 if(body==='Go to Chamber A (on top of the screen), Chamber Service and view the lamps temperature. The left number is the set point and the fight number is readout.')return prefix+'進入腔室 A（畫面上方）與 '+label('Chamber Service')+'，查看燈管溫度。左側數字為設定值，右側數字為讀值。';
 if(body==='The load lock chamber pump is normally left on.')return prefix+'裝載鎖腔室的幫浦一般保持開啟。';
 if(body==='The Chamber A pump is normally left off when not in use to conserve nitrogen.')return prefix+'腔室 A 的幫浦在不使用時一般維持關閉，以節省氮氣。';
 if(body==='For wafer handling errors try to Home the Robot again.')return prefix+'若發生晶圓搬送錯誤，嘗試再次使機械手臂回原點（Home the Robot）。';
 if(body==='(wafer will blink) In the top slot of the Elevator area in the center of the screen, select Destination for Move to load the wafer into the loadlock.')return prefix+'（晶圓圖示會閃爍）在畫面中央升降機（Elevator）區域的最上方槽位，選取 '+label('Destination for Move')+'，將晶圓裝入裝載鎖腔室。';
 if(body==='Click on Utilities. Copy your file to the [scratch] directory, then Delete the original file in the [jobs] directory.')return '點選 '+label('Utilities')+'。將你的檔案複製（Copy）到 [scratch] 目錄，然後刪除（Delete）[jobs] 目錄中的原始檔案。';
 if(body==='NOTE: you MUST click Apply to save changes before cycling to the next Image or Layer.')return '注意：切換至下一個影像（Image）或層（Layer）之前，務必點選 '+label('Apply')+' 儲存變更。';
 if(body==='Go to Wafer and Control Handler')return prefix+'進入 '+path('Wafer and Control Handler')+'。';
 if((m=body.match(/^Go to (Service), (Vacuum Service) and click on (Online for Process) for Chamber ([A-D])\.$/u)))return prefix+'進入 '+label(m[1])+' → '+label(m[2])+'，針對腔室 '+m[4]+' 點選 '+label(m[3])+'。';
 if((m=body.match(/^On the bottom (left|right) of the screen select (Open Door|Close Door)\.$/u)))return prefix+'在畫面'+(m[1]==='left'?'左':'右')+'下方選取 '+label(m[2])+'。';
 if((m=body.match(/^Put Chamber ([A-D]) Online for Process$/u)))return prefix+'將腔室 '+m[1]+' 切換至製程上線（Online for Process）。';
 if((m=body.match(/^Deposit (TEOS) on a wafer$/u)))return prefix+'在晶圓上沉積 '+m[1]+'。';
 // A split control sentence may borrow only its exact adjacent continuation.
 // Original 38/O/C is typeset with the same verified raised glyph geometry
 // as the two 390/O/C printed settings; the split next line is one menu label.
 const teos=['6.5.4 Make sure that the TEOS temperature is 38','o','C. Go to System, Monitor Remote','Panel and Chamber A. The TEOS level should be close to 100%.'];
 if(t===teos[0]&&ctx.next===teos[1]&&ctx.next2===teos[2]&&ctx.next3===teos[3])return '6.5.4 確認 TEOS 溫度為 38';
 if(t===teos[2]&&ctx.prev===teos[1]&&ctx.prev2===teos[0]&&ctx.next===teos[3])return 'C。進入系統（System）→ 遠端監視';
 if(t===teos[3]&&ctx.prev===teos[2]&&ctx.prev2===teos[1]&&ctx.prev3===teos[0])return '面板（Monitor Remote Panel）與腔室 A。TEOS 液位應接近 100%。';
 const halves=[
 ['6.6.6 You can check if this step is working by going to Wafer and Monitor Handler. If','this step is working, numbers on each axis should be changing. When done, Completed Manual Home all Loader Axes will be displayed. Click on top banner to confirm.','6.6.6 可以進入 '+path('Wafer and Monitor Handler')+' 確認此步驟是否正常。如果','此步驟正常，各軸的數字應持續變動。完成時顯示 Completed Manual Home all Loader Axes（所有裝載器軸手動回原點已完成）。點選上方橫幅確認。'],
 ['6.11.2 Select System, Control System. Under Chamber Process Program Selection and','Wafer Process, click on the line next to A: ____ and choose recipe to be run from the list.','6.11.2 選取 '+path('System, Control System')+'。在腔室製程程式選擇（Chamber Process Program Selection）與','晶圓製程（Wafer Process）中，點選 A: ____ 旁的欄位，從清單選取要執行的配方。'],
 ['6.12.2 If no one else will be using the chamber that day, turn off the chamber lamps. At the','top, go to Chamber A and Chamber Service, click on the temperature next to Lamps and select Set to Standby.','6.12.2 若當天沒有其他人要使用此腔室，關閉腔室燈管。在','上方進入腔室 A 與 '+label('Chamber Service')+'，點選燈管（Lamps）旁的溫度，再選取設為待機（Set to Standby）。'],
 ['6.12.3 Go to System, Monitor Facilities and turn off Lamp/ Mag Contactor for Chamber','A.','6.12.3 進入 '+path('System, Monitor Facilities')+'，關閉下列腔室的燈管／Mag 接觸器（Lamp/ Mag Contactor）：','A。'],
 ['6.12.4 Go to Service, Vacuum Service and Chamber A. Close the valve above the throttle','and then turn off the pump. (will see PRG Fail Overtemp)','6.12.4 進入 '+path('Service, Vacuum Service')+' 與腔室 A。關閉節流閥上方的閥門，','再關閉幫浦。（將顯示 PRG Fail Overtemp。）'],
 ['6.11.5 Select Wafer, Monitor Wafers. On the lower left of the screen select your wafer,','(#1 is at the bottom of the cassette near the H-Bar) and then Source for Move.','6.11.5 選取 '+path('Wafer, Monitor Wafers')+'。在畫面左下方選取你的晶圓，','（#1 位於晶圓盒底部靠近 H-Bar 的位置），接著選取 '+label('Source for Move')+'。'],
 ['6.2.6 If your reticles do not have bar codes, use the Specify button to enter reticle IDs','and then the Apply button to confirm. This will have to be done each time the reticles are loaded into the machine.','6.2.6 若你的光罩不具備條碼，使用 '+label('Specify')+' 按鈕輸入光罩 ID，','再按 '+label('Apply')+' 按鈕確認。每次將光罩裝入機台時都必須執行此步驟。'],
 ['6.4.7 Under Batch Type select P for production. F will allow you to do a focus','meander, E will allow you to do an energy meander and M will allow you to do a matrix.','6.4.7 在批次類型（Batch Type）選取 P 以進行正式生產。F 可進行焦點','掃描，E 可進行能量掃描，M 可進行矩陣測試。'],
 ['6.7.3 If Off, select Off and change to On. Then go back to Service, Vacuum Service,','Load Chamber Idle and select Start Load Chamber Pump Down.','6.7.3 若顯示關閉（Off），選取 Off 並改為開啟（On）。再回到 '+path('Service, Vacuum Service')+'，','進入 '+label('Load Chamber Idle')+' 並選取 '+label('Start Load Chamber Pump Down')+'。'],
 ['6.8.4 Select Start Chamber pump down. Chamber will pump down. When complete it','will indicate Ch A has completed pumpdown service program. Click on border at top to confirm.','6.8.4 選取 '+label('Start Chamber pump down')+'。腔室開始抽真空。完成後，','畫面顯示 Ch A has completed pumpdown service program（A 腔室已完成抽真空服務程序）。點選上方邊框確認。'],
 ['6.11.6 Select System, Control System. Under Cleaning Process in the bottom center of','screen, select RUN next to A6-1M TEOS CLEAN to start chamber clean. Wait for clean to finish.','6.11.6 選取 '+path('System, Control System')+'。在畫面中央下方的 '+label('Cleaning Process')+' 中，','選取 A6-1M TEOS CLEAN 旁的執行（RUN）以開始腔室清潔。等待清潔完成。'],
 ['6.11.7 Select Wafer, Monitor Wafers. Select the wafer at the top of the elevator and','choose Source for Move. Select the blue line under Chamber A and choose Destination for Move to load the wafer into the process chamber. Wait for the wafer to load.','6.11.7 選取 '+path('Wafer, Monitor Wafers')+'。選取升降機最上方的晶圓，然後','選取 '+label('Source for Move')+'。選取腔室 A 下方的藍線並選取 '+label('Destination for Move')+'，將晶圓裝載至製程腔室。等待晶圓完成裝載。'],
 ['6.11.9 Select Wafer and Monitor Wafers. Under Chamber A select your wafer and','choose Source for Move. On the lower left of the screen select the empty slot where the wafer started and choose Destination for Move. Wait for the wafer to move out to the cassette.','6.11.9 選取 '+path('Wafer and Monitor Wafers')+'。在腔室 A 下方選取你的晶圓，然後','選取 '+label('Source for Move')+'。在畫面左下方選取晶圓原先的空槽，再選取 '+label('Destination for Move')+'。等待晶圓移回晶圓盒。'],
 ['6.11.10On the bottom right of the screen select Clamp A, choose Release and confirm on','the darker blue box.','6.11.10 在畫面右下方選取 '+label('Clamp A')+'、選取 '+label('Release')+'，並在','深藍色方框確認。'],
 ['6.11.12Remove wafer and repeat for other wafers. Remember to run the chamber clean','between wafers or after every 1 micron of deposition. Finish with a clean before shutting down.','6.11.12 取出晶圓，對其他晶圓重複操作。務必執行腔室清潔，','在兩片晶圓之間或每沉積 1 micron 後進行一次。關機前以清潔收尾。'],
 ];
 for(const [first,second,a,b] of halves){if(t===first&&match(ctx.next,second))return a;if(t===second&&match(ctx.prev,first))return b;}
 return null;
}

// Closed complete operational roles. Numbering is a printed source fact;
// never resolve an incomplete clause or a competing menu label as a whole.
export function readPublisherClosedMaintenanceProcedure(source){
 if(typeof source!=='string')return null;
 const split=source.match(/^(.+ next to your) (recipe to run the process\. Wait for the process to complete\.)$/u);
 if(split){const pair=readPublisherWaferProcessRunPair(split[1],split[2]);if(pair)return pair.join('');}
 const m=source.trim().match(/^(\d+(?:\.\d+)+)\s+(.+)$/u);if(!m)return null;
 const [_,step,t]=m,prefix=step+' ';
 if(/^Contamination - Process only clean wafers in the system\. No photoresist, gold or copper\. If you are not sure about a wafer please ask a staff member\.$/u.test(t))return prefix+'污染：在系統中僅能處理乾淨的晶圓。禁止光阻、金或銅。若不確定晶圓狀況，請詢問工作人員。';
 if(t==='Chamber Pump Down - Make sure that chamber is pumped down before turning on the lamps.')return prefix+'腔室抽真空：開啟燈管前，務必確認腔室已完成抽真空。';
 const deposition=t.match(/^Excessive Deposition – The maximum deposition in a single run is (\d+(?:\.\d+)?(?:um|μm|µm))\. For depositions greater than (\d+(?:\.\d+)?(?:um|μm|µm)), the wafer must be removed for a chamber clean after every (\d+(?:\.\d+)?(?:um|μm|µm)) of deposition\.$/u);
 if(deposition)return prefix+'過量沉積：單次執行的最大沉積厚度為 '+deposition[1]+'。沉積厚度超過 '+deposition[2]+' 時，每沉積 '+deposition[3]+' 必須取出晶圓並清潔腔室。';
 if(t==='Select Start Chamber pump down. Chamber will pump down. When complete it will indicate Ch A has completed pumpdown service program. Click on border at top to confirm.')return prefix+'選取開始腔室抽真空（Start Chamber pump down）。腔室將抽真空。當抽真空完成時，畫面將顯示 Ch A has completed pumpdown service program（A 腔室已完成抽真空服務程序）。點選上方邊框確認。';
 const recipe=t.match(/^Edit time in desired recipe, if needed\. Select Program, Process Programs, choose recipe from list and change the time in Step (\d+)\.$/u);
 if(recipe)return prefix+'如果需要，編輯所需配方的時間。選取程式（Program）、製程程式（Process Programs），從清單中選取配方並變更步驟 '+recipe[1]+' 的時間。';
 return null;
}


// Whole figure captions with the printed figure number, material, part
// number and attachment state. Only complete grammatical source roles
// are recognized; an isolated "water" or "attached" is not a new caption.
export function readPublisherClosedFigureCaption(source){
 if(typeof source!=='string')return null;
 const wet=source.match(/^Fig (\d+): Dampen (HT\d+[A-Z]?) UltraSOLV® Sponge in DI water$/u);
 if(wet)return '圖 '+wet[1]+'：以去離子水沾濕 '+wet[2]+' UltraSOLV® 無塵清潔海綿。';
 const wipes=source.match(/^Fig (\d+): Standard fab wipes soaked with DI water$/u);
 if(wipes)return '圖 '+wipes[1]+'：廠內標準擦拭布以去離子水浸濕。';
 const attached=source.match(/^Fig (\d+) & (\d+): (FT\d+) handle w\/(\d+Grit) Diamond ScrubTIP® attached$/u);
 if(attached)return '圖 '+attached[1]+'、'+attached[2]+'：'+attached[3]+' 握柄已裝上 '+attached[4]+' Diamond ScrubTIP®（鑽石研磨頭）。';
 return null;
}

// Two separately visible native rows form one source-bound operational condition.
// The caller must authenticate both physical owners; a detached prefix is not proof.
export function sourceBoundPublisherSplitReading(lines,results,i,ownerPresent){
 if(!Array.isArray(lines)||!Array.isArray(results)||!Number.isSafeInteger(i)||i<0||typeof ownerPresent!=='function'||!ownerPresent(i)||!ownerPresent(i+1))return false;
 const first=lines[i],next=lines[i+1];if(typeof first!=='string'||typeof next!=='string'||!(/\bWhen complete it$/iu.test(first)&&/^will indicate\b/iu.test(next)||/\bcheck if\b[^.!?]*[.!?]\s*If$/iu.test(first)&&/^this step is working\b/iu.test(next)))return false;
 const a=readPublisherEquipmentUiRelation(first,{prev:lines[i-1],next}),b=readPublisherEquipmentUiRelation(next,{prev:first,next:lines[i+2]});
 const norm=x=>String(x??'').normalize('NFC').replace(/\s+/gu,'');
 return typeof a==='string'&&typeof b==='string'&&norm(results[i])===norm(a)&&norm(results[i+1])===norm(b);
}

// Source-bound continuation of known closed operational instructions.
// Both independent current owner readings are required; an unmatched
// source/target fragment or wrong control cannot inherit a whole role.
export function sourceBoundReviewedOperationalContinuation(lines,results,i,ownerPresent){
 try{
  if(!Array.isArray(lines)||!Array.isArray(results)||!Number.isSafeInteger(i)||i<0||typeof ownerPresent!=='function'||!ownerPresent(i)||!ownerPresent(i+1))return false;
  const a=lines[i],b=lines[i+1],x=results[i],y=results[i+1];
  if(![a,b,x,y].every(t=>typeof t==='string'&&t.trim()))return false;
  const known=(
   /^\d+(?:\.\d+)+ Contamination - Process only clean wafers in the system\. No photoresist, gold or$/u.test(a)&&b==='copper. If you are not sure about a wafer please ask a staff member.'&&/^\d+(?:\.\d+)+\s*污染[－：:]\s*系統內僅能處理乾淨晶圓。禁止光阻、金或$/u.test(x)&&/^銅。若無法確認晶圓狀況，請詢問工作人員。$/u.test(y)||
   /^\d+(?:\.\d+)+ Chamber Pump Down - Make sure that chamber is pumped down before turning on$/u.test(a)&&b==='the lamps.'&&/^\d+(?:\.\d+)+\s*腔室抽真空[－：:]\s*確認腔室已完成抽真空後才可開啟$/u.test(x)&&y==='燈管。'||
   a==='C. Warning! Do not energize lamps before'&&b==='chamber is pumped down!'&&/^C[。.][ \t]*警告！燈管不得先通電，必須等到$/u.test(x)&&y==='腔室完成抽真空！'||
   /^\d+(?:\.\d+)+ To change the scan length while in the X-Y window, click and drag the cursor over the feature$/u.test(a)&&/^to be scanned\. See Figure \d+, XY Window\.$/u.test(b)&&/^\d+(?:\.\d+)+\s*若要在 X-Y 視窗改變掃描長度，點選並拖曳游標跨越$/u.test(x)&&/^要掃描的特徵。參見圖 \d+（XY 視窗）。$/u.test(y));
  const source=a+' '+b,target=x+y;return !!known&&printedNumericInvariant(source,target).exact&&conditionScreen(source,target)&&ownerPresent(i)&&ownerPresent(i+1);
 }catch{return false;}
}

// A printed hardware term has been physically split at its hyphen across
// complete source-bound figure caption members. The last English fragment
// is not a standalone instruction. All three original/translated visible
// owners must be present, with the correct whole equipment and action.
export function sourceBoundPublisherHardwareCaptionContinuation(lines,results,i,ownerPresent){
 if(!Array.isArray(lines)||!Array.isArray(results)||!Number.isSafeInteger(i)||i<2||typeof ownerPresent!=='function'||![i-2,i-1,i].every(ownerPresent))return false;
 const lead=lines[i-2]?.match(/^Fig\s+(\d+):\s+Diamond ScrubPAD removing$/iu);
 if(!lead||!/^deposition from bottom of e-$/iu.test(lines[i-1]??'')||!/^chuck$/iu.test(lines[i]??''))return false;
 const a=String(results[i-2]??''),b=String(results[i-1]??''),c=String(results[i]??'');
 return new RegExp('^圖\\s*'+lead[1]+'[：:]','u').test(a)&&/Diamond\s*ScrubPAD/iu.test(a)&&/鑽石研磨墊/u.test(a)&&/(?:清除|去除)/u.test(a)&&/靜電吸盤.*底部.*沉積物/u.test(b)&&/[（(]e-$/iu.test(b.trim())&&/^chuck[）)]$/iu.test(c.trim());
}
