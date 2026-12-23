// Closed lithography/deposition safety roles. Preserve all prohibitions,
// exact exposure/etch values, wafer vs reticle handling and PM limits.
export function readPublisherLithographySafety(t,ctx){
 if(!ctx)return null;let m;
 if(t==='5.1.2 Mechanical Hazards - The ASML stepper has mechanical hazards. Do not operate with open covers and do not open any covers during operation.')return '5.1.2 機械危害－ASML 步進式曝光機存在機械危害。護蓋開啟時不得操作，運轉期間也不得開啟任何護蓋。';
 if(t==='5.2.3 Reticle Loading - Reticle changing should only be done by a certified user. Use care not to touch the surface of the reticle. If alignment marks become obscured, the stepper will not be able to find them. Additionally the reticle pod must be correctly closed.')return '5.2.3 光罩裝載－僅限經認證的使用者更換光罩。小心勿觸碰光罩表面；若對準標記被遮蔽，步進式曝光機將無法找到標記。此外，光罩盒必須正確關閉。';
 if(t==='5.2.7 Wafer Handler Damage - Do not remove a carrier that is not fully raised.')return '5.2.7 晶圓搬送機構損壞－晶圓盒尚未完全升起時，不得取出。';
 if(t==='No backside coated wafers, only wafers with clean backs may be processed in this tool.')return '不可使用背面有鍍膜的晶圓；此機台僅能處理背面乾淨的晶圓。';
 if(t==='No polyimide or SU8 may be processed in this tool.')return '此機台禁止處理聚醯亞胺或 SU8。';
 if(t==='8 ATTACHMENTS')return '8 附件';
 if((m=t.match(/^(?:The )?minimum energy is (\d+(?:\.\d+)?mJ\/cm²)\.$/iu)))return '最低能量為 '+m[1]+'。';
 if((m=t.match(/^(\d+(?:\.\d+)+) Under Process Data you may adjust exposure energy, focus and tilt settings\. The minimum energy is (\d+(?:\.\d+)?mJ\/cm²)\.$/u)))return m[1]+' 在製程資料（Process Data）中可調整曝光能量、焦點及傾斜設定。最低能量為 '+m[2]+'。';
 if((m=t.match(/^(\d+(?:\.\d+)+) Ensure that the Lens Temperature is (\d+\.\d+C) \(\+\/- (\d+\.\d+C)\)\.$/u)))return m[1]+' 確認鏡頭溫度為 '+m[2]+'（+/- '+m[3]+'）。';
 if((m=t.match(/^(\d+(?:\.\d+)+) Scroll down until you see (daily RIT)\. Characters are case sensitive\.$/u)))return m[1]+' 向下捲動，直到看到 '+m[2]+'。字元須區分大小寫。';
 if((m=t.match(/^(\d+(?:\.\d+)+) Strip the photoresist\.$/u)))return m[1]+' 去除光阻。';
 if((m=t.match(/^(\d+(?:\.\d+)+) Select your stepper job\.$/u)))return m[1]+' 選取你的步進式曝光工作。';
 if((m=t.match(/^(\d+(?:\.\d+)+) When finished, the reticle box should be stored on the stepper\.$/u)))return m[1]+' 完成後，應將光罩盒存放在步進式曝光機上。';
 if((m=t.match(/^(\d+(?:\.\d+)+) Replace the reticle box on the stepper by lowering it straight down without tilting it\.$/u)))return m[1]+' 將光罩盒垂直向下放回步進式曝光機，切勿傾斜。';
 if(t==='The purpose of this document is to detail the use of the Applied Materials P5000. All users are expected to have read and understood this document. It is not a substitute for in-person training on the system and is not sufficient to qualify a user on the system. Failure to follow guidelines in this document may result in loss of privileges.')return '本文件旨在詳細說明 Applied Materials P5000 的使用方式。所有使用者均應閱讀並理解本文件。它不能取代系統的現場訓練，也不足以使使用者取得系統操作資格。不遵守本文件準則可能會喪失使用權限。';
 if(t==='Chamber A is for TEOS depositions, Chamber B is for Plasma Nitride depositions, Chamber C is for Oxide etching and Chamber D is not active.')return '腔室 A 用於 TEOS 沉積，腔室 B 用於電漿氮化物沉積，腔室 C 用於氧化物蝕刻，腔室 D 未啟用。';
 if(t==='Verify that the chamber that you need to use is up.')return '確認你需要使用的腔室目前可用。';
 if(t==='Chiller Fill')return '冷卻機補液';
 if((m=t.match(/^(\d+(?:\.\d+)+) Make sure that the chiller is on\. If not, press (Power Start)\.$/u)))return m[1]+' 確認冷卻機已開啟；若未開啟，按下電源啟動（'+m[2]+'）。';
 if((m=t.match(/^(\d+(?:\.\d+)+) Make sure the breakers for the Load lock and Chamber ([A-D]) Pump are on\.$/u)))return m[1]+' 確認裝載鎖腔室與腔室 '+m[2]+' 幫浦的斷路器均已開啟。';
 if((m=t.match(/^The maximum deposition in a single run is (\d+um)\. For depositions greater than (\d+um), the wafer must be removed for a chamber clean after every (\d+um) of deposition\.$/u)))return '單次執行的最大沉積厚度為 '+m[1]+'。沉積厚度超過 '+m[2]+' 時，每沉積 '+m[3]+' 必須取出晶圓並清潔腔室。';
 if(t==='5.1.4 Burn – Wafers are processed at 390'&&ctx.next==='o'&&ctx.next2==='C. Interior surfaces of tool may be hot.')return '5.1.4 灼傷－晶圓於 390';
 if(t==='C. Interior surfaces of tool may be hot.'&&ctx.prev==='o'&&ctx.prev2==='5.1.4 Burn – Wafers are processed at 390')return 'C 進行製程。機台內部表面可能很燙。';
 const pairs=[
 ['5.2.1 Stage Damage - Never open or service the wafer stage since serious damage to the','tool can occur.','5.2.1 載台損壞－切勿開啟或維修晶圓載台，否則可能造成','機台嚴重損壞。'],
 ['5.2.2 Stuck Wafers - Never manually remove stuck wafers from the system. Please','contact the tool technician.','5.2.2 卡住的晶圓－切勿手動從系統取出卡住的晶圓。請','聯絡機台技術人員。'],
 ['5.2.4 Reticle Pod Placement – Use care to support the reticle pod when placing it on the','tool. If not properly clamped, the top can separate from the base and end up on the floor.','5.2.4 光罩盒放置－將光罩盒放到','機台上時要小心支撐光罩盒。若未正確夾緊，上蓋可能與底座分離並掉落地面。'],
 ['5.2.5 Combi Reticle - Do not remove the Combi reticle from the SMIF pod. It is fragile','and expensive to replace.','5.2.5 Combi 光罩－不得從 SMIF 光罩盒取出 Combi 光罩。此光罩易碎，','且更換費用高昂。'],
 ['5.2.6 Contamination - Wafers must have clean backs. This will keep the stage clean and','prevent errors.','5.2.6 污染－晶圓背面必須乾淨。如此能維持載台清潔並','防止錯誤。'],
 ['6.2.3 Carefully open the reticle box. The clear top is released from the base by sliding','the 4 clamps underneath the base. Load the reticles chrome side down with the pre- alignment stars facing out. Never touch the surface of a reticle. Close the reticle box and make sure it is secured before lifting. Do not remove the Combi Reticle from the top slot. The bar that holds the reticles in place must be in the down position or an error will result.','6.2.3 小心開啟光罩盒。藉由滑動夾具將透明上蓋與底座分離：','底座下方的 4 個夾具。裝入光罩時，鉻膜面朝下，預對準星形標記朝外。切勿觸碰光罩表面。關閉光罩盒並確認固定後才可提起。不得從最上層槽位取出 Combi 光罩。固定光罩的桿件必須處於下方位置，否則會發生錯誤。'],
 ['6.6.3 Carefully open the reticle box. Unload the reticles. Never touch the surface of a','reticle. Close the reticle box and make sure it is secured before lifting.','6.6.3 小心開啟光罩盒，取出光罩。切勿觸碰','光罩表面。關閉光罩盒並確認固定後才可提起。'],
 ['8.2.1 The FEM is a special test that uses one of the Resolve reticles. The Resolve-21 is','usually left in the reticle pod. Other reticles will not work with this test.','8.2.1 FEM 是使用其中一個 Resolve 光罩的特殊測試。Resolve-21 通常','留在光罩盒內。其他光罩不適用於此測試。'],
 ['8.2.8 Input desired values for matrix size, energy, increment, focus and the number of die','to be exposed. Each die is a complete focus/ exposure matrix.','8.2.8 輸入所需的矩陣尺寸、能量、增量、焦點，以及','要曝光的晶粒數。每個晶粒都是完整的焦點／曝光矩陣。'],
 ['8.4.1 The Zero Level is usually created with the Combi Reticle. Some customer reticles','will have the appropriate marks for the zero level included.','8.4.1 零層通常使用 Combi 光罩建立。部分客戶光罩','包含適合零層的標記。'],
 ['8.4.6 Plasma etch the zero level marks using the ZEROETCH recipe on one of the dry','etchers. The marks should be 1200Å +/- 10%.','8.4.6 以 ZEROETCH 配方進行零層標記的電漿蝕刻，選用其中一台乾式','蝕刻機。標記應達到 1200Å +/- 10%。'],
 ['5.1.3 Mechanical – Pinch hazards exist near wafer handling. Keep clear of outer door,','wafer slit door and cassette mechanics.','5.1.3 機械危害－晶圓搬送區附近存在夾傷風險。遠離外門、','晶圓狹縫門及晶圓盒機構。'],
 ['5.2.2 Contamination - Process only clean wafers in the system. No photoresist, gold or','copper. If you are not sure about a wafer please ask a staff member.','5.2.2 污染－系統內僅能處理乾淨晶圓。禁止光阻、金或','銅。若無法確認晶圓狀況，請詢問工作人員。'],
 ['5.1.5 Chamber Pump Down - Make sure that chamber is pumped down before turning on','the lamps.','5.1.5 腔室抽真空－確認腔室已完成抽真空後才可開啟','燈管。'],
 ['5.1.6 Chamber Clean – The chamber clean must be run after every 1um of deposition to','prevent flaking from the top of the chamber.','5.1.6 腔室清潔－每沉積 1um 後必須執行腔室清潔，以','防止腔室頂部的沉積物剝落。'],
 ['5.1.7 Excessive Deposition – The maximum deposition in a single run is 1um. For','depositions greater than 1um, the wafer must be removed for a chamber clean after every 1um of deposition.','5.1.7 過量沉積－單次執行的最大沉積厚度為 1um。','沉積厚度超過 1um 時，每沉積 1um 必須取出晶圓並清潔腔室。'],
 ['6.9.4 Wait about an hour for the chamber lamps to heat up and stabilize. The deposition','rate and film stress will be most stable after 3 hours.','6.9.4 等待約一小時，使腔室燈管升溫並穩定。沉積','速率與薄膜應力在 3 hours 後最為穩定。'],
 ];
 for(const [a,b,x,y] of pairs){if(t===a&&ctx.next===b)return x;if(t===b&&ctx.prev===a)return y;}
 const uv=['5.1.1 Ultraviolet Light - The ASML uses ultraviolet light as well as lasers, and should','only be operated with all of the covers closed. Safety glasses should be worn at all','times.'];
 if(t===uv[0]&&ctx.next===uv[1]&&ctx.next2===uv[2])return '5.1.1 紫外光－ASML 使用紫外光及雷射，';
 if(t===uv[1]&&ctx.prev===uv[0]&&ctx.next===uv[2])return '僅限所有護蓋均關閉時才可操作。必須';
 if(t===uv[2]&&ctx.prev===uv[1]&&ctx.prev2===uv[0])return '全程配戴安全護目鏡。';
 return null;
}
