# 詞庫來源與維護
本專案附的是自行整理的台灣閱讀用中英術語，不是某家原廠的中文術語表，也不包裝成「全半導體」。輸入「英文 = 中文」會自動輸出中文（原詞）；沒有確定中文可以把英文填在等號兩側。
- [Lam Research Technical Glossary](https://www.lamresearch.com/technical-glossary/)、[SABRE 3D](https://www.lamresearch.com/product/sabre-3d/)：製程、電鍍。
- [ASML Lithography Principles](https://www.asml.com/en/technology/lithography-principles)、[Measuring accuracy](https://www.asml.com/en/technology/lithography-principles/measuring-accuracy)、[Cornell PAS 5500 操作文件](https://www.cnfusers.cornell.edu/node/3)：微影、曝光、對位、量測。
- [SEMI 公開名詞彙編](https://www.semi.org/sites/semi.org/files/2024-05/CompilationTerms0324.pdf)、[工研院 IEK 半導體中英文名詞對照](https://iektrends.iek.org.tw/iekindustry/page_domain_wordbook.aspx?mainitem_id=33&page_id=5)：標準英文和台灣對照。
- [Lesker Vacuum Basics](https://www.lesker.com/newweb/technical_info/vacuumtech/pressure_00_basicconcept.cfm)、[Advanced Energy RF 功率資料](https://www.advancedenergy.com/ja-jp/about/news/blog/understanding-forward-and-reflected-power-in-rf-systems/)、[Foamtec Endura Degas PM PDF](https://www.foamtecintlwcc.com/wp-content/uploads/2022/10/amat-degas-3rd-gen.pdf)、[Yale KLA P-7 SOP](https://research.yale.edu/documents/kla-p-7-sop)：保養、真空、電源、量測。
- 同詞不同域用兩個預設：`Target` 在 PVD 為靶材，在 ASML／量測為標靶；較長詞優先。未經核對不要把詞庫翻譯視為維修指令。

薄膜／PM 和黃光／量測兩個預設共用維修底庫，分別追加領域與型錄詞條。如英文在原句辨識不到或材質、符號不確定，請對讀原文，並修改與匯出自己的術語表。文字有不同樣式、特殊字形或分散在圖中時，可能不會擷取為同一段。

設備搬送：搭配晶圓、光罩與相近載具時，預設採用台灣專利文件也使用的「裝載（load）／卸載（unload）」。動作有明確物件才套用，電氣或機械負載等用法不受影響。參考 [尼康台灣公開專利 TW202501697A](https://patents.google.com/patent/TW202501697A/zh)。

台灣譯名優先查工研院；原廠定義核對功能，內文保留原詞。Endura 使用者慣稱如 Chamber、Shield、Kit Parts、Target 和 Load Port 不用生硬中文取代。參考[預清洗與除氣腔室的台灣公開設備專利](https://patents.google.com/patent/TW202213580A/zh)、[台灣設備商的 EFEM 與 Load Port 用法](https://www.yunyuetech.com.tw/wafer-transfer-system-efem)、[ASML 台灣微影用語](https://www.asml.com/zh-tw/workintechtaiwan)。對焦（focus）不等同焦距（focal length）；原廠介面鍵名另保留。

廠商名稱和平台名分層：Applied Materials 採 [台灣官方「應用材料」](https://www.appliedmaterials.com/tw/zh_tw/about/taiwan-overview.html)，[Endura® PVD](https://www.appliedmaterials.com/tw/zh_tw/product-library/endura-pvd.html) 原樣保留產品系列與製程縮寫，不能翻成 PVC 或一般名詞。

Component 按搭配詞翻譯：設備組件用「元件／零組件」，如 Vacuum Chamber Components 譯為「真空腔室零組件」；化學品的 Chemical Components 為「化學成分」，避免全域字面替換。

句子驗收與詞庫驗收分開：說清楚操作對象、動作、成立條件、先後、禁止、數字單位與結果；中文採台灣設備現場用語，不跟著英文排列。已知的條件句用限定文法處理；未能識別的修飾語不得悄悄刪掉。即使版面與專名通過，整句仍須人工對照。

## 原廠型錄詞庫：品牌、品名、SKU 分開

一般製程術語之外，按原廠和產品系列核對型錄；商標、料號、顆粒等級、尺寸與數量保留，中文說明是台灣閱讀用語，不宣稱是官方中文品名。不能由商標推斷材質：Foamtec 的 ScrubPAD 通稱清潔研磨墊，只有原文明示 Diamond 或原廠料號可查時才用鑽石研磨墊。無法核對的料號不補猜。零件拆下、殘留物清除、軟體資料刪除分開。

- Foamtec [ScrubPAD](https://www.foamtecintlwcc.com/products/vacuum-chamber-cleaning/abrasive-pads-and-accessories/scrubpad/) 與 [ScrubWRIGHT](https://www.foamtecintlwcc.com/products/vacuum-chamber-cleaning/abrasive-pads-and-accessories/scrubwright/)：乾濕式清潔研磨墊、帶式研磨耗材與腔室細部工具。
- Foamtec [UltraSOLV 擦拭片與海綿](https://www.foamtecintlwcc.com/pdf/ultrasolv-wipers-and-sponges-datasheet.pdf)、[UltraSOLV 棉棒](https://www.foamtecintlwcc.com/products/cleanroom-swabs/foam/ultrasolv-swab/)、[MiraSWAB 棉棒](https://www.foamtecintlwcc.com/products/cleanroom-swabs/microfiber/miraswab/)。
- [台灣型錄 MiraWIPE](https://www.59clean.com.tw/tw/html/product/show.php?pid=189)：超細纖維無塵布。

設備商型錄另在 `src/vendor-catalog-terms.mjs` 分品牌維護，每組保留官方查證連結。薄膜和黃光預設皆內嵌這組詞庫，不需額外下載。不用容易誤判的單字代替完整系列／型號，例如不用 VECTOR 自動代指 Lam 的同名設備。

TEL（東京威力科創）：[台灣官網](https://www.tel.com/about/tw/)、[原廠產品資料](https://www.tel.com/product/all/) 用於機型分類；[EPFL ACT-8 公開設備操作指引](https://www.epfl.ch/research/facilities/cmi/equipment/photolithography/tel-cleantrack-act-8/) 有操作介面、流程與模組用語，不是原廠維修手冊，也不該將 EPFL 的設備設定套到別廠。可另讀 [ACT 8 設備規格 PDF](https://www.photonicmicrodevices.com/files/TEL_Clean_Track_Act_Description_and_Specs.pdf)，但此為第三方公開託管的規格資料，不能冒稱原廠官方維修手冊。

## 製程覆蓋（非已收錄所有詞）

基本覆蓋矩陣與前後段詞條在 `src/process-coverage.mjs`；CI 逐類抽查直譯結果及英文原詞，而不是以總筆數代替覆蓋率。已補材料及晶圓製備、濕洗與熱處理、離子植入、磊晶、乾濕蝕刻、CMP、互連、晶圓級與先進封裝、晶圓針測、成品測試及可靠度。每份手冊另做版面、語意和圖面驗收。

- [工研院 IEK 公開半導體中英文名詞表](https://iektrends.iek.org.tw/iekindustry/page_domain_wordbook.aspx?mainitem_id=33&page_id=5)：公開頁主要是產業、設備大類和 IC 名稱，不能取代實際機台詞庫。依[網站版權聲明](https://ieknet.iek.org.tw/about/Copyright.aspx)，不把完整網站詞表搬到 GitHub；作查核參考。
- [國家教育研究院電子工程學術名詞](https://scidm.nchc.org.tw/en/dataset/best_wish15415)（政府資料開放授權第 1 版）：電子工程公開 CSV 作配對核對；如分子束磊晶、非等向電漿蝕刻、低壓化學氣相沉積及摻雜劑。採台灣現場用語，不混入全電子工程資料或異義字；不把官資料整批預設成強制替換。
- [智慧財產局技術名詞資料集](https://data.gov.tw/dataset/32500)（政府資料開放授權第 1 版）：是多領域來源，目錄說明包含工研院；正簡對照資源不是整套英文半導體詞庫，不當成英文匯入。
- [應用材料台灣的離子植入](https://www.appliedmaterials.com/tw/zh_tw/semiconductor/products/processes/implant.html)、[化學機械平坦化](https://www.appliedmaterials.com/tw/zh_tw/semiconductor/products/processes/cmp.html)、[先進邏輯](https://www.appliedmaterials.com/tw/zh_tw/semiconductor/markets-and-inflections/advanced-logic.html)：前段製程。
- [台積公司 3DFabric](https://3dfabric.tsmc.com/chinese/dedicatedFoundry/technology/3DFabric.htm)、[CoWoS](https://3dfabric.tsmc.com/chinese/dedicatedFoundry/technology/cowos.htm)、[日月光測試服務](https://asekh.aseglobal.com/ch/products-services/test.html)：先進封裝、線路重佈、晶圓針測及成品測試。

## 材料供應商、子系統與更多原廠

新增來源按材料、光刻、搬送、離子植入、沉積、清洗、CMP、研磨切割、封裝、量測與測試分類，不以 AMAT 一家術語代表其他廠商。保留完整型號、系列、數字、原廠大小寫與商標標示；避免把通用單字像 *Spectra*、*Pulsar* 或 *Navigator* 一律翻成特定產品。官方資料用來核對產品功能，繁中是本專案的台灣閱讀用詞，不是擷取或重製原廠型錄。
- 材料／耗材：[Entegris 晶圓搬送與清洗](https://www.entegris.com/en/home/products/wafer-handling/wafer-processing.html)、[德山高純度 IPA](https://www.tokuyama.co.jp/eng/products/electronic_materials/ipa_se.html)、[NITTA DuPont 研磨墊](https://www.nittadupont.co.jp/en/category-products/pad)、[SUMCO 晶圓產品](https://www.sumcosi.com/english/products/lineup.html)、[信越化學光罩基材](https://www.shinetsu.co.jp/en/products/electronics-materials/photomask-blanks/)。
- 後勤與機台子系統：[Edwards 乾式真空幫浦](https://www.edwardsvacuum.com/en-us/semiconductor/our-products/dry-pumps)、[MKS 真空與流量](https://www.mks.com/s/semiconductor-etching-solutions/mks-handbook)、[Advanced Energy 電源](https://www.advancedenergy.com/en-us/applications/semiconductor/)。
- 前段設備：[ASM 沉積設備](https://www.asm.com/our-technology-products/ald)、[Axcelis 離子植入](https://www.axcelis.com/products/purion-ion-implantation-equipment/)、[SCREEN 清洗及塗布顯影](https://www.screen.co.jp/spe/en/products/300)、[EBARA CMP](https://www.ebara.com/global-en/products/FREX/)、[Nikon 曝光](https://www.nikon.com/business/semi/lineup/)、[Canon 微影](https://global.canon/en/product/indtech/semicon/)。
- 量測、封裝、測試：[Hitachi High-Tech 半導體設備](https://www.hitachi-hightech.com/global/en/products/semiconductor-manufacturing/)、[Nova 材料量測](https://www.novami.com/nova-product-category/materials-metrology/)、[DISCO 切割研磨](https://disco.co.jp/eg/solution/charged/index.html)、[Besi 晶粒接合](https://www.besi.com/products-technology/product-details/product/datacon-2200-evo/)、[Advantest V93000](https://www.advantest.com/en/products/semiconductor-test-system/soc/v93000/)、[Teradyne 半導體測試](https://www.teradyne.com/semiconductor-testing/)。
- 晶圓接合及探針周邊：[EVG 接合](https://www.evgroup.com/products/bonding/fusion-and-hybrid-bonding-systems/)、[SUSS 接合](https://www.suss.com/en/produkte-loesungen/)、[Oxford Instruments 電漿製程](https://plasma.oxinst.com/campaigns/production-cassette-to-cassette)、[東京精密 AP3000／AP3000e](https://www.accretech.com/en/product/semicon/semi/probe_semi/probingmachine_ap3000ap3000e.html)、[Kulicke & Soffa RAPID Pro](https://www.kns.com/products-services/ball-bonder/rapid-pro)、[Onto Innovation 量測](https://ontoinnovation.com/solutions/)。

- [FUJIFILM 半導體材料](https://www.fujifilm.com/us/en/business/semiconductor-materials)：區分去除阻障層的 CMP 研磨液與研磨後清洗液；不要只因同時出現 CMP 就都翻成研磨液。
- [台積電 CoWoS 技術資料](https://3dfabric.tsmc.com/english/dedicatedFoundry/technology/cowos.htm)：區分重佈線中介層和局部矽互連；保留封裝平台名稱。
- [TEL 產品領域](https://www.tel.com/corporatesummary/)：晶圓邊緣修整與劃片分開。

- [JSR 電子材料](https://www.jsr.co.jp/jsr_e/products/em/biz/)與[旋塗式硬遮罩](https://www.jsr.co.jp/jsr_e/news/0000049.shtml)：微影材料分金屬氧化物光阻、化學增幅型光阻及多層硬遮罩；封裝另列厚膜電鍍用光阻與感光型介電材料。
- [Technoprobe 探針技術](https://www.technoprobe.com/technologies-and-products/our-technologies)：區分懸臂探針卡、垂直式微機電探針技術與成品測試板。

## 選檔時判斷用語與圖片路徑

預設一批內每份檔案分開看內文，不靠檔名選詞庫；黃光至少需要兩組獨立線索，單見品牌、Target 或 track 不切換，沒有足夠線索才回共用設備詞。手動指定術語保持優先。完整版自動翻文字層並辨識 PDF 點陣圖；沒文字層的掃描 PDF 直接走辨識。已辨識的圖中文字可一起下載中英對照；不保證能在不蓋原圖的前提下替換每個原標籤。流程測試必須和不同製程的真實整份手冊驗收分開。

## 工研院公開用語盤點的範圍

- [IEK 半導體中英文名詞對照](https://iektrends.iek.org.tw/iekindustry/page_domain_wordbook.aspx?mainitem_id=33&page_id=5)：公開頁 22 列，兩組內容重複，合計 20 個不同產業／元件概念。程式用獨立編寫的台灣詞條涵蓋這 20 個概念，必要時用具體複合詞避免歧義，例如 discrete semiconductor device，不把英文形容詞 discrete 到處換成元件名。
- [IEK 電子材料中英文名詞對照](https://iektrends.iek.org.tw/iekindustry/page_domain_wordbook.aspx?mainitem_id=49&page_id=22)：公開 66 個詞條，含顯示、PCB 與電池，不等於半導體設備。已對照濺鍍靶材、多晶矽與 CMP 等相關項，沒有把其餘資料標成半導體詞彙。
- [IEK 顯示器暨電子零組件名詞對照](https://iektrends.iek.org.tw/iekindustry/page_domain_wordbook.aspx?mainitem_id=41&page_id=20)：公開 52 個詞條，有其他終端產業用語；只在讀到相關內容時另外核對。
- [工研院高階半導體黃光課綱](https://college.itri.org.tw/Lesson/LessonData/D708E074-E921-4F2A-AC7B-CA4B72E0F925)與[紅外線疊對技術](https://aoiea.itri.org.tw/Home/TechDetail/2598)：核對疊對、臨界尺寸偏移、線寬粗糙度、圖形倒塌、重工率和曝光用語。課綱的「臨界尺寸」和其他原廠常用「關鍵尺寸」並存；不因改詞表而全面覆寫現行設備用語。[工研院設備故障預診斷](https://ictjournal.itri.org.tw/xcdoc/cont?sid=0O359510518807261355&xsmsid=0M236556470056558161)核對質量流量控制器。
- 依 [IEK 版權聲明](https://ieknet.iek.org.tw/about/Copyright.aspx)，來源只做逐概念核對，不把詞表原樣複製或放進 Git。年鑑付費附錄與找不到公開原文的內容不列已收。機型、保養零件和耗材仍分別回查原廠或公開全冊，不冒稱工研院有完整維修手冊詞庫。

補充工研院公開技術介紹，個別確認、只收入詞義，不移植設備設定或操作步驟：
- [電漿沉積環境監測模組](https://www.itri.org.tw/ListStyle.aspx?DisplayStyle=13_content&MmmID=1036233405427625204&SiteID=1&Trt_idx=9764)：分清真空壓力感測器、真空壓力計與光譜儀。
- [晶圓式電漿感測系統](https://www.itri.org.tw/ListStyle.aspx?DisplayStyle=13_content&MmmID=1036233375626243454&SiteID=1&Trt_idx=11153)：感測晶圓，以及電漿電位、浮動電位、電漿密度三種不同量測用語。
- [光電半導體薄膜量測技術](https://www.itri.org.tw/ListStyle.aspx?DisplayStyle=13_content&MmmID=1036233405427625204&SiteID=1&Trt_idx=4989)：薄膜厚度與量測工具光譜反射儀是不同詞條。

- [工研院電漿蝕刻終點監測](https://www.itri.org.tw/ListStyle.aspx?DisplayStyle=13_content&MmmID=1036233375626243454&SiteID=1&Trt_idx=9765)與[電漿放射光譜量測](https://college.itri.org.tw/Info/InfoData/03ada7f1-96ab-41bc-a182-4816b0402a88)：區分蝕刻終點監測、使用的光譜儀、量測方法，不把一般 endpoint 視為蝕刻終點。
- [工研院電漿診斷模組](https://www.itri.org.tw/ListStyle.aspx?DisplayStyle=13_content&MmmID=1036233405427625204&SiteID=1&Trt_idx=10576)：核對偏壓電極、電漿鞘層及晶圓表面離子通量。
- [工研院產業學習網 CMP 拋光墊監測](https://college.itri.org.tw/Home/InfoData/f6e19f2d-f81c-421c-bc36-ea6409ba0a5d/12eb7b6c-1c45-475c-8cc5-a16d25db2402)：拋光墊粗糙度、材料移除率、拋光墊修整與使用壽命分開；只收術語，不引入配方與數值。

補上封裝材料和載板類的精確名稱，核對 [IEK 電子材料](https://iektrends.iek.org.tw/iekindustry/page_domain_wordbook.aspx?mainitem_id=49&page_id=22)、[工研院異方性導電膠膜](https://www.itri.org.tw/ListStyle.aspx?DisplayStyle=13_content&MmmID=1036233405427625204&SiteID=1&Trt_idx=2556)、[日月光導線架封裝](https://asekh.aseglobal.com/ch/products-services/lead-frame.html)及[工研院壓延銅箔](https://www.itri.org.tw/ListStyle.aspx?DisplayStyle=13_content&MmmID=1036233405427625204&SiteID=1&Trt_idx=2234)。電解銅箔、壓延銅箔及軟性銅箔基板分列。模封料不代指所有接合膠，接合線是材料而非打線動作。EMC、PI 等多義縮寫不新增為全域替換；公開表的顯示器、電池和消費性產品用語只在手冊有需要時才核對。

工研院的[大面積鍍銅](https://www.itri.org.tw/ListStyle.aspx?DisplayStyle=13_content&MmmID=1036233405427625204&SiteID=1&Trt_idx=5791)、[玻璃通孔填銅](https://www.itri.org.tw/ListStyle.aspx?DisplayStyle=13_content&MmmID=1036233405427625204&SiteID=1&Trt_idx=11147)及[晶圓紅外疊對技術](https://aoiea.itri.org.tw/Home/TechDetail/2598)用於區分濺鍍種子層和後續銅電鍍、玻璃穿孔和矽穿孔、疊對偏差和照明模式。只保留詞義關係，不把技術案例裡的數值、基材規格或配方當成維修指令。

如何確認主要類別仍有缺口，見 [設備用語覆蓋表](PROCESS-TERMS-COVERAGE.md)。

### 多義用語與例外觸發

文件型態只決定詞庫起點，不代表全篇每個同字都用同一譯法。`src/contextual-terms.mjs` 管理必須看原文語境的短詞。舉例：原句有曝光、光罩夾具、光阻等線索時，才保護 `mask` 為光罩；「戴上口罩」動作優先於「在曝光室」的地點。如果一句內有多個不同用途的 mask，或證據互相衝突，不做整句單一替換。也不借用相鄰另一個句子的單字當證據。輪廓量測的 `stylus` 是觸針；觸控螢幕用的是觸控筆。

新增例外時，寫明可觸發與不得觸發的語境。同一 PR 至少測真正錯例、近似的反例及另一套預設詞庫。對沒有足夠線索、候選又擅自選了特定意思的 mask，保留原文供對照，不算已翻完整。這些測試證明特定例外，不保證未知設備的全部譯文。

設備型號識別只作為文件詞庫起點。已知的「型號＋設備／模組」標題可提供線索，例如 MA6 Mask Aligner、Tencor P-7 Profilometer、Endura Degas Chamber；單有 SUSS、KLA、AMAT 或在段落內提到型號不算。標題有衝突時回到共用詞庫，局部多義詞仍依該句的動作與對象判斷。

## AMAT 蝕刻應用指引的共用清潔語句

[Foamtec AMAT 蝕刻設備公開應用指引](https://www.foamtecintlwcc.com/wp-content/uploads/2022/10/amat-etch.pdf)第 2–3 頁提供三種可複用語法：輕擦研磨墊的方向、海綿沖洗後擰出的液體去向、刷過區域的吸塵。只在原文語意要件吻合時使用，不套進液體、耗材或特定型號。原資料前後有不一致的零件編號，不建立等價替代關係。

### 配方掃描與清潔步驟的角色
- LAM 9600 金屬蝕刻深度清潔（Foamtec 公開應用說明，頁 3）給出研磨墊與海綿墊的去殘留關係。比對限原文本身明示單向動作，且要去掉的是研磨墊上的殘留；不建立跨保養重用、互換或粒度關係。
- TEL Unity 2 DRM 腔體清潔（Foamtec 公開應用說明，頁 2）區分先用吸塵設備處理、再用微濕海綿墊去鬆散物；不把設備抽真空套進這句。原文料號粒度有矛盾，不引入替代關係。
- KLA P7（UIC NCF 操作指引，頁 5）：Level 以等高區域整平掃描曲線，Meas 以台階頂底讀階差。保留介面英文；不靠按鈕字串單獨判斷功能或推薦數值。

UCSB Nanofab 的 ASML Stepper 3 公開操作程序補充 DUV 曝光用語：光罩盒與晶圓盒是不同載體；焦點偏移不是鏡頭焦距，FEM 用「焦點－曝光量矩陣」。製程窗口是條件仍能合格的範圍，製程容差是判定圖樣可接受的誤差。新增詞只用在微影詞表，不內建校方的曝光參數、溶劑或料號替代關係。

### 已校對的原始 PDF 片段
對已逐句核對的少量片段，辨識整份列印稿的檔案指紋、頁碼和每個連續文字塊的指紋。任一條件不合就整組不套用，避免把少了一句的量測／清潔步驟視為完整。內建只放少量、獨立撰寫的繁中表述與指紋，沒有原版手冊或完整譯文。設定衝突仍以警示優先，個人匯入的已審修正也優先於內建片段。

私有原檔驗收使用 LAM 9600 第 3 頁、TEL UNITY 2 DRM 第 2 頁、UIC KLA P7 第 5 頁。4 組共 8 個文字塊原本會呼叫模型，驗證候選在離線的全新瀏覽器，用實際 PDF 匯入器逐塊向下核對：全部命中，0 次模型呼叫。Endura 18 頁另行核對，原本的 65 筆私有修正檔在匯入後可命中 65 筆，不宣稱預設內建或全冊完全命中。

### AMAT 5500 TxZ 真空腔室深度清潔

[Foamtec 公開手冊](https://www.foamtecintlwcc.com/wp-content/uploads/2022/10/amat-5500-txz-super-clean-pm.pdf)核對的短用語：第 1、4 頁「觀察窗」、第 3 頁「腔室密封邊緣」、第 5 頁「最後擦拭」與「密封面」。這些補充按已核對的版本套用，名稱相似的機型不套。第 1／4 頁料號材質不一致與第 4 頁的溶劑衝突不收入共用操作規則。


## 現役詞義入口與機械工程公開參考

完整版與輕量版使用同一來源情境判斷，不把不相關的「牽引工具」或「大學」當成通用半導體用語；明確印刷的大學名稱、設備型號及實際機械名詞仍依原文保留其語義。既有 Fab 742、Litho 814 個預設詞條不因這項入口修正而刪除；已核對的複合設備名詞適用於相符的完整片語。歷史修正資料原樣保留，異義未獲來源支持時不套用或自動學入。

國家教育研究院機械工程學術名詞（[政府資料開放平台資料集 15447](https://data.gov.tw/dataset/15447)，[政府資料開放授權條款](https://data.gov.tw/license)）先前廣泛機械詞篩選有 1,226 筆候選，但實際來源檢索只准入這個固定資料版本中五筆：缺陷分析、缺陷分類、缺陷檢查、減少缺陷、真空密封。現役封裝只包含這五筆及其精確來源列號與原資料版本指紋；其餘 1,221 筆從現役索引資料移除，並禁止重建程式自行擴張。這五筆仍需當前設備來源與證據核對，不是全域術語替換。這是詞義與候選輸出判斷，不是重新訓練或改寫翻譯模型權重。


### 自動句庫與公開文獻線索的界線

完成一份文件不代表其中每句譯文都可入庫。自動句庫只保留原文與已審定的固定語義規則完全相符、可在同設備範圍以內建核對詞庫獨立重現，而且無待校對、未翻譯、數值／單位／語義警示及外部模型參與的完整句。原文須不依賴該頁相鄰段落才能獨立重用；如須整組上下文、圖片或特定頁面確認，僅供該次閱讀，不建立跨文件自動句庫。保存前重新核對原檔、段落、譯文、詞庫與修正狀態；若其間變更，不新增紀錄。舊句庫原樣保存，重新使用時仍必須通過新規則。人工修正與待核對清單不是自動語義核准。

公開文獻的 DOI／標題與檢索結果是資料線索，不會自動成為核准譯法。保留既有引用紀錄，新增查詢僅寫入文獻候選紀錄。已審定的固定半導體術語可以在原文每一次出現均有本身技術語境時直接使用；同一文件另有不符語境或不明用途時，不作全域替換。這是詞庫與重用條件的修正，不是修改翻譯模型權重。
