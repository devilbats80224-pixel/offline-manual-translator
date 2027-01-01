import {boundedSourceSHA256} from './bounded-source-sha.mjs';
// Printed profilometer controls, motion order, measurement and safety.
// Names of missing icon-only buttons are never inferred from nearby text.
const controls=new Map([
 ['Scan Recipe','掃描配方'],['SCAN RECIPE','掃描配方'],['SCAN DATA','掃描資料'],
 ['XY','XY 位置'],['Man Load','手動裝載'],['MAN LOAD','手動裝載'],
 ['Focus','對焦'],['Start','開始'],['Level','調平'],['Stats','統計'],['Calc','計算'],
 ['Import Export','匯入匯出'],['Export','匯出'],
]);
const label=x=>controls.has(x)?controls.get(x)+'（'+x+'）':null;
export function readPublisherProfilometerUi(t,ctx){
 if(!ctx)return null;let m;
 // Printed setup/analysis context distinguishes the tool's profile file
 // from a user's personal profile and its Stage Control button from its
 // control-stage destination screen. Do not invent an icon label.
 const profile='a. Right-click on your profile in the analysis workflow (right-side window) to save',plain='plaintext data.';
 if(t===profile&&ctx.prev==='to load your data in the Apex Analysis Suite.'&&ctx.next===plain&&ctx.next2==='Finishing up:')
  return 'a. 在分析工作流程（右側視窗）中，以滑鼠右鍵按一下你的設定檔以儲存';
 if(t===plain&&ctx.prev===profile&&ctx.prev2==='to load your data in the Apex Analysis Suite.'&&ctx.next==='Finishing up:')return '純文字資料。';
 if(t==='2. Navigate to the Control Stage screen by pressing “Stage Control ( )" button.'&&ctx.prev==='right corner.'&&ctx.prev2==='1. Save the data as desired, then exit the Analysis screen by clicking the X button in the top'&&ctx.next==='3. Press "MAN LOAD (')
  return '2. 按下平台控制（Stage Control）鍵，進入控制平台畫面。';

 // The recipe editor's four separately printed cells straddle the
 // original icons. This exact contextual sequence is not a user profile,
 // food recipe or stage of a process. Never name the unprinted icons.
 const profileRows=['KLA P-7 Contact Profiler SOP','i. Profile Type: Determines whether the recipe is for peaks (','), valleys (','), or','both (','5. Once the scanning parameters are determined, press the "Stage Control ( )" button to return to the stage control screen.','Loading the sample:','1. Check if the the stage is in the sample-loading position. If the stage is not in the loading position, press "MAN LOAD ('];
 const profileTargets=['i. 輪廓類型：決定配方適用於凸峰（','）、凹谷（','）或','兩者（','5. 確定掃描參數後，按下「Stage Control（載台控制）」（）按鈕，回到載台控制畫面。'];
 const profileIndex=profileRows.indexOf(t);
 if(profileIndex>=1&&profileIndex<=5){
  const available=[ctx.prev3,ctx.prev2,ctx.prev,t,ctx.next,ctx.next2,ctx.next3];
  if(available.every((v,j)=>{const expected=profileRows[profileIndex+j-3];return expected===undefined||v===expected;}))return profileTargets[profileIndex-1];
 }

 // Native text around two independently printed inline controls. Only
 // the visible text pieces are translated here: the image lane owns each
 // actual button and its reading. Never supply an inferred button label.
 const levelText='1. Before performing analysis, level the data.',levelA='a. Press the',levelButton='button.',levelDrag='b. Drag the level cursors to two points you know are level.',levelC='c. Press',levelSave='again to save the tilt position.';
 if(t===levelText&&ctx.prev==='Analyzing the data:'&&ctx.next===levelA&&ctx.next2===levelButton&&ctx.next3===levelDrag)
  return '1. 進行分析前，先對資料進行水平校正。';
 if(t===levelA&&ctx.prev===levelText&&ctx.next===levelButton&&ctx.next2===levelDrag)return 'a. 按下';
 if(t===levelButton&&ctx.prev===levelA&&ctx.prev2===levelText&&ctx.next===levelDrag)return '按鈕。';
 if(t===levelDrag&&ctx.prev===levelButton&&ctx.prev2===levelA&&ctx.next===levelC&&ctx.next2===levelSave)
  return 'b. 將水平校正游標拖曳到兩個已知為同一水平高度的點。';
 if(t===levelC&&ctx.prev===levelDrag&&ctx.prev2===levelButton&&ctx.next===levelSave)return 'c. 再次按下';
 if(t===levelSave&&ctx.prev===levelC&&ctx.prev2===levelDrag&&/^2\. Analyze data by dragging the measurement cursors\b/u.test(ctx.next??''))
  return '以儲存傾斜位置。';

 // Actual native save vs plaintext export are different file roles.
 // Preserve non-plaintext readability and future analysis without
 // inventing encryption or a new export step, and bind the next action.
 if((m=t.match(/^(\d+)\. To save your data, use the “File” menu to save the scan to the computer\. The file cannot be read plaintext but will be available for future analysis\.$/u))&&
    ctx.next===String(Number(m[1])+1)+'. To save data plaintext, press'&&
    /\b(?:STATS|scan data|measurement|cursors)\b/iu.test(ctx.prev??''))
  return m[1]+'. 若要儲存資料，使用「檔案（File）」選單將掃描結果儲存到電腦。檔案無法以純文字讀取，但可供日後分析。';
 if((m=t.match(/^(\d+\.) Click on “(Scan Recipe|XY)”$/u)))return m[1]+' 點選 '+label(m[2])+'。';
 if((m=t.match(/^(\d+\.) Click on “(Man Load)” to move the stage to the load\/unload position$/u)))return m[1]+' 點選 '+label(m[2])+'，將載台移至裝載／卸載位置。';
 if((m=t.match(/^(\d+\.) Click on “(Man Load)” again to move the sample to the scan position\.\\?$/u)))return m[1]+' 再次點選 '+label(m[2])+'，將樣品移至掃描位置。';
 if((m=t.match(/^(\d+\.) Wait for the stage to stop moving!?$/u)))return m[1]+' 等待載台停止移動！';
 if((m=t.match(/^(\d+\.) Load the sample onto the center of the stage$/u)))return m[1]+' 將樣品放置於載台中央。';
 if((m=t.match(/^(\d+\.) Click on “(Focus)” again to focus the microscope on the surface of the sample\.$/u)))return m[1]+' 再次點選 '+label(m[2])+'，將顯微鏡對焦於樣品表面。';
 if((m=t.match(/^(\d+\.) Click “(Start)” to start the scan$/u)))return m[1]+' 點選 '+label(m[2])+' 以開始掃描。';
 if((m=t.match(/^(\d+\.) Click on “(Stats)” to see the values for the measurement parameters selected$/u)))return m[1]+' 點選 '+label(m[2])+'，查看已選擇測量參數的數值。';
 if((m=t.match(/^(\d+\.) Click on “(XY)” to return to the microscope view of the sample$/u)))return m[1]+' 點選 '+label(m[2])+'，回到樣品的顯微鏡畫面。';
 if((m=t.match(/^(\d+\.) Click on the “(Import Export)” tab on the right side$/u)))return m[1]+' 點選右側的 '+label(m[2])+' 頁籤。';
 if((m=t.match(/^(\d+\.) Select the file to export and then select “(Export)” at the bottom$/u)))return m[1]+' 選取要匯出的檔案，接著點選下方的 '+label(m[2])+'。';
 if((m=t.match(/^(\d+(?:\.\d+)+) Select the (SCAN RECIPE) or (SCAN DATA) button on the left side of the screen\.$/u)))return m[1]+' 選取畫面左側的 '+label(m[2])+' 或 '+label(m[3])+' 按鈕。';
 if((m=t.match(/^(\d+(?:\.\d+)+) Locate the scan data or recipe you want to export and highlight the file\.$/u)))return m[1]+' 找到要匯出的掃描資料或配方，並選取該檔案。';
 if((m=t.match(/^(\d+(?:\.\d+)+) Click (Man Load) to unload the sample\. See Figure (\d+), (XY Toolbar)\.$/u)))return m[1]+' 點選 '+label(m[2])+' 卸載樣品。參見圖 '+m[3]+'（XY 工具列）。';
 if((m=t.match(/^(\d+(?:\.\d+)+) Set up a (Scan Recipe)$/u)))return m[1]+' 設定 '+label(m[2])+'。';
 if((m=t.match(/^(\d+\.) Enter the appropriate resolution for the sample\/step height$/u)))return m[1]+' 輸入適合該樣品／階差高度的解析度。';
 if((m=t.match(/^(\d+\.) Press the “(Scan Recipe) button” to bring up existing recipes\.$/u)))return m[1]+' 按下 '+label(m[2])+' 按鈕，顯示既有配方。';
 if(t==='Procedure'&&ctx.next==='Before Your Start:')return '操作程序';
 if(t==='Appendix'&&ctx.next==='Exporting Data:')return '附錄';
 if(t==='Do not open the door until this motion is completed.'&&ctx.prev?.includes('sample loading position'))return '此動作完成前不得開啟門。';
 if((m=t.match(/^This (P-7) profiler stylus has a bevel height of (\d+ μm)\. Dragging the stylus over a higher step height can snap the (\$\d+) tip, and damage the (\$\d+) sensor, requiring very expensive repairs\.$/u)))return '此 '+m[1]+' 輪廓儀探針的倒角高度為 '+m[2]+'。將探針拖過更高的階差可能折斷價值 '+m[3]+' 的尖端，並損壞價值 '+m[4]+' 的感測器，造成昂貴的維修費用。';
 if(t==='If you drop a sample in the system do not retrieve it yourself. Do not shut down the system. Contact the tool manager before doing anything else. Mark the tool as offline if no manager is present.')return '如果樣品掉落在系統內，請勿自行取回，也不得關閉系統。在執行其他任何動作之前，先聯絡機台管理員。若管理員不在，將機台標示為離線。';
 if(t==='a. For a short scan, click and drag across the desired feature. A trace line showing the scan path will be generated, and the video focus will center on the feature.')return 'a. 進行短距離掃描時，點選並拖曳跨越目標特徵。系統會顯示掃描路徑的軌跡線，影像焦點會置於該特徵中央。';
 // These printed text fragments straddle an original icon. Translate
 // only the source text while leaving the icon gap untouched; do not
 // assign an icon meaning not present in the printed words.
 const iconGroups=[
 ['2. Press the "Cancel (',')" button located at the bottom left to return to the','scanning recipe menu.','2. 按下取消（Cancel）（','）按鈕（位於左下方），回到','掃描配方選單。'],
 ['5. Press “Focus (',')” to bring the sample into focus. Once focused visually confirm that','the stylus is higher than the tallest part of the sample. If it is not, raise it to a safe height by pressing “Elevate Up ( ).','5. 按下對焦（Focus）（','）使樣品對焦。對焦後，目視確認','探針高於樣品的最高處；若沒有，按下上升（Elevate Up）（ ）將探針升至安全高度。'],
 ['2. Press the "Start" button (',') from either the recipe editor or the XY screen to begin','your scan. The screen will freeze while the scan is performed. Once the scan is completed, the system will move to the Analysis tab.','2. 按下開始（Start）按鈕（','），可從配方編輯器或 XY 畫面開始','掃描。執行掃描時畫面會暫停。掃描完成後，系統會切換到分析（Analysis）頁籤。'],
 ['3. Press "MAN LOAD (',')" to bring up the stage to the sample loading position then','unload your sample.','3. 按下手動裝載（MAN LOAD）（','）使載台移至樣品裝載位置，然後','卸載樣品。'],
 ];
 for(const [a,b,c,x,y,z] of iconGroups){
  if(t===a&&ctx.next===b&&ctx.next2===c)return x;
  if(t===b&&ctx.prev===a&&ctx.next===c)return y;
  if(t===c&&ctx.prev===b&&ctx.prev2===a)return z;
 }
 if(t==='4. Press “MAN LOAD ('&&ctx.next===')” to return the stage to the scan position.')return '4. 按下手動裝載（MAN LOAD）（';
 if(t===')” to return the stage to the scan position.'&&ctx.prev==='4. Press “MAN LOAD (')return '）使載台回到掃描位置。';
 const iconSequence=['3. Press','to view any parameters checked in the recipe dialogue.','a. Press','to update STATS after the cursors have been moved.'];
 if(t===iconSequence[0]&&ctx.next===iconSequence[1]&&ctx.next2===iconSequence[2]&&ctx.next3===iconSequence[3])return '3. 按下';
 if(t===iconSequence[1]&&ctx.prev===iconSequence[0]&&ctx.next===iconSequence[2]&&ctx.next2===iconSequence[3])return '查看配方對話框所勾選的任何參數。';
 if(t===iconSequence[2]&&ctx.prev===iconSequence[1]&&ctx.prev2===iconSequence[0]&&ctx.next===iconSequence[3])return 'a. 按下';
 if(t===iconSequence[3]&&ctx.prev===iconSequence[2]&&ctx.prev2===iconSequence[1]&&ctx.prev3===iconSequence[0])return '在游標移動後更新統計（STATS）。';
 const pairs=[
 ['9. To select parameters to measure such as roughness, waviness, step height, etc. click on the','“Roughness Waviness” tab and/or “General Parameters” tab and select any desired parameters','9. 若要選擇粗糙度、波紋度、階差高度等測量參數，請點選','粗糙度與波紋度（Roughness Waviness）頁籤及／或一般參數（General Parameters）頁籤，再選擇所需參數。'],
 ['14. If the sample is less than 1” x 1”, turn on the stage vacuum by flipping the black vacuum switch','to the left of the stage','14. 若樣品小於 1” x 1”，撥動黑色真空開關以開啟載台真空，','該開關位於載台左側。'],
 ['a. When measuring a step height, it is best to measure from the top of the step to the','bottom','a. 測量階差高度時，最好從階梯頂部測量至','底部。'],
 ['26. Click on “Calc” to recalculate the parameters that were selected based on the measurement bar','locations','26. 點選 '+label('Calc')+'，依據測量游標','的位置重新計算先前選取的參數。'],
 ['32. Click on “Man Load” to raise the stylus and microscope and move the stage to the load/unload','position','32. 點選 '+label('Man Load')+'，升起探針與顯微鏡，並將載台移至裝載／卸載','位置。'],
 ['While you can save the recipe, remember to never overwrite your recipe with someone',"else\'s.",'你可以儲存配方，但切記不得用其他人的配方','覆寫自己的配方。'],
 ['e. Sampling rate: Higher sampling rates increase data resolution, but can introduce','noise above 200 Hz.','e. 取樣率：較高的取樣率可提升資料解析度，但也可能','在取樣率高於 200 Hz 時引入雜訊。'],
 ['g. Applied Force: 2.00 mg maximum, but use 0.50 mg for softer substrates such as','resists','g. 施加力：最大 2.00 mg，但較軟的基材應使用 0.50 mg，例如','光阻。'],
 ['3. If desired, flip the vacuum switch on the left side of the door. This is not required for non-','sequence scans and will not work unless all five vacuum holes are fully covered.','3. 若有需要，撥動門左側的真空開關。非序列','掃描不需要此操作，且除非五個真空孔都完全覆蓋，否則無法運作。'],
 ['2. Analyze data by dragging the measurement cursors across the scan data. Position and','step height will update on the left side of the screen.','2. 在掃描資料上拖曳測量游標以分析資料。位置與','階差高度將在畫面左側更新。'],
 ['6.4.4 To change the scan length while in the X-Y window, click and drag the cursor over the feature','to be scanned. See Figure 2, XY Window.','6.4.4 若要在 X-Y 視窗改變掃描長度，點選並拖曳游標跨越','要掃描的特徵。參見圖 2（XY 視窗）。'],
 ['Use ASCII format for transferring data to other applications such as spreadsheets, word','processors, etc. Binary format is for use on another KLA-Tencor profiler or for backing up and archiving data in its original format.','使用 ASCII 格式將資料傳送至試算表、文書','處理器等其他應用程式。Binary（二進位）格式適用於另一台 KLA-Tencor 輪廓儀，或以原始格式備份與封存資料。'],
 ];
 for(const [a,b,x,y] of pairs){if(t===a&&ctx.next===b)return x;if(t===b&&ctx.prev===a)return y;}
 const level=['23. To adjust the zero point and level the plot, click on “Level”, drag the two bars above the plot','such that they are over two areas of equal height, expand the legs of the bars as needed, and','click on “Level” again.'];
 if(t===level[0]&&ctx.next===level[1]&&ctx.next2===level[2])return '23. 若要調整零點與調平曲線，點選 '+label('Level')+'，拖曳曲線上方的兩個游標，';
 if(t===level[1]&&ctx.prev===level[0]&&ctx.next===level[2])return '使其位於兩個等高的區域上方，視需要擴大游標的測量範圍，並';
 if(t===level[2]&&ctx.prev===level[1]&&ctx.prev2===level[0])return '再次點選 '+label('Level')+'。';
 return null;
}

// The two independently reviewed KLA source editions have this same
// split reference to Table 1 (the following owner is "Parameters."). The
// full exact current page digest distinguishes it from an unrelated recipe
// or a guessed table/control caption; no native paint authority is issued.
const defaultRecipeReferenceSources=new Map([
 ['f534328bd2d1f3bbb1f85bcb0f025110e3f38e5dc238742ef100488ecfe1a793',{page:3,sha:'6aab143bf291f72f7742aeee93091ab0561afee4c1e630936ce15143b58b60dd',target:'6.2.3.3 依特徵大小及深度設定參數。參見表 1，預設配方',targetSpan:'表 1，預設配方'}],
 ['762f9b40602d95fa60be69bd7094c1480b1be0c69bebaa07485eb61db71a16d3',{page:4,sha:'433aa9fad6ca9e8ccbe136ccbcee479141f29e3a95bbffd1efe0138476f83b0c',target:'6.2.3.3 依特徵尺寸／深度設定參數。參見表 1：預設配方',targetSpan:'表 1：預設配方'}]
]);
export const defaultRecipeReferenceSource='6.2.3.3 Set the parameters according to feature size/depth. See Table 1, Default Recipe';
export function readCurrentProfilometerDefaultRecipeReference(source,lines,{edition,page}={}){
 if(source!==defaultRecipeReferenceSource||!Array.isArray(lines)||!lines.every(v=>typeof v==='string'))return null;
 const i=lines.indexOf(source);
 if(i<2||lines.lastIndexOf(source)!==i||lines[i-2]!=='6.2.3.1 Go to the Recipe menu.'||lines[i-1]!=='6.2.3.2 Select New.'||lines[i+1]!=='Parameters.'||lines[i+2]!=='6.2.3.4 Go to the Recipe menu.'||lines[i+3]!=='6.2.3.5 Select Save As to save your new recipe.')return null;
 const sha=boundedSourceSHA256(JSON.stringify(lines)),pins=edition===undefined?[...defaultRecipeReferenceSources.values()]:[defaultRecipeReferenceSources.get(edition)];
 const pin=pins.find(p=>p?.sha===sha&&(page===undefined||page===p.page));if(!pin)return null;
 return Object.freeze({source,target:pin.target,sourceSpan:'Table 1, Default Recipe',targetSpan:pin.targetSpan});
}

// Exact reviewed source-page reading at the authored three-toolbar-icon
// gap. Its two native owners are a contextual pair, not standalone global
// translations. Preserve authored opening/closing punctuation around the
// independently retained original icons; no inferred icon labels.
const toolbarRecipeScope=Object.freeze({
 edition:'74d40a3588a7d5680a89357920155c187bb904dede174113593b8ba2abbe0a7c',page:3,
 sha:'85f071f741e947c2dbd8216832f190e2db8184ea97a436c2076f9304f06ce0b4',
 sources:Object.freeze(['3. On the toolbar, you can find buttons to create a new recipe or to load/save the recipe (','). You may load the previously made scan recipe or create your own.']),
 targets:Object.freeze(['3. 工具列上有建立新配方、載入／儲存配方的按鈕（','）。可載入先前建立的掃描配方，或自行建立。'])
});
export function readCurrentProfilometerToolbarRecipe(source,lines,{edition,page}={}){
 if(edition!==toolbarRecipeScope.edition||page!==toolbarRecipeScope.page||!Array.isArray(lines)||!lines.every(v=>typeof v==='string')||boundedSourceSHA256(JSON.stringify(lines))!==toolbarRecipeScope.sha)return null;
 const at=toolbarRecipeScope.sources.indexOf(source);
 if(at<0||lines[10+at]!==source||lines.lastIndexOf(source)!==10+at)return null;
 return Object.freeze({source,target:toolbarRecipeScope.targets[at],sourceOnly:true,paintAuthority:false,saveAuthority:false,automaticStore:false});
}
