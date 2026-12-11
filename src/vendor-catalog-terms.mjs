// Public manufacturer terminology. Taiwanese entries are descriptions, not renamed models.
export const vendorCatalogs=[
 {vendor:'應用材料 Applied Materials',sources:['https://www.appliedmaterials.com/tw/zh_tw/product-library/endura-pvd.html','https://www.appliedmaterials.com/tw/zh_tw/semiconductor/products/processes/pvd.html'],entries:{
  'Endura PVD':'物理氣相沉積平台','PVD chamber':'物理氣相沉積腔室','MOCVD chamber':'金屬有機化學氣相沉積腔室',
 }},
 {vendor:'Lam Research',sources:['https://www.lamresearch.com/product/sabre/','https://www.lamresearch.com/product/sabre-3d/','https://newsroom.lamresearch.com/2003-12-01-NOVELLUS-LAUNCHES-SABRE-R-NExT-153','https://www.lamresearch.com/products/our-processes/etch/'],entries:{
  'SABRE Electrofill':'電鍍填孔技術','SABRE NExT':'銅電鍍設備','SABRE 3D':'先進封裝電鍍設備','Kiyo Product Family':'導體蝕刻設備系列','Flex Product Family':'介電層蝕刻設備系列',
 }},
 {vendor:'ASML',sources:['https://www.asml.com/en/products/metrology-and-inspection-systems','https://www.asml.com/en/products/euv-lithography-systems','https://www.asml.com/en/products/duv-lithography-systems','https://www.asml.com/en/technology/lithography-principles/measuring-accuracy'],entries:{
  'YieldStar 500':'晶圓光學疊對量測設備','YieldStar 380G':'晶圓光學疊對與對焦量測設備','YieldStar 375F':'光學疊對與對焦量測設備','TWINSCAN NXT:2050i':'浸潤式深紫外光微影設備','TWINSCAN NXE:3400C':'極紫外光微影設備','TWINSCAN EXE:5200B':'高數值孔徑極紫外光微影設備','diffraction-based metrology':'繞射式量測','HMI e-beam inspection':'HMI 電子束檢測',
 }},
 {vendor:'TEL 東京威力科創',sources:['https://www.tel.com/about/tw/','https://www.tel.com/product/index.html','https://www.tel.com/product/lithius.html','https://www.tel.com/product/cellesta.html','https://www.tel.com/product/episode.html','https://www.tel.com/product/nt333.html','https://www.tel.com/product/triase.html','https://www.tel.com/product/telindy.html','https://www.tel.com/product/synapse-ulucus.html','https://www.tel.com/product/act.html','https://www.epfl.ch/research/facilities/cmi/equipment/photolithography/tel-cleantrack-act-8/'],entries:{
  'TEL Clean Track ACT-8':'光阻塗布與顯影設備','CLEAN TRACK ACT 8':'光阻塗布與顯影設備','CLEAN TRACK ACT8':'光阻塗布與顯影設備','CLEAN TRACK ACT 12':'光阻塗布與顯影設備',
  'carrier station block':'晶圓匣裝載站模組','carrier robot arm':'晶圓匣搬送機械手臂','interface block':'介面轉接模組','transition station':'轉接站','transition chill plate':'轉接冷卻板','high-speed chill plate':'高速冷卻板',
  'bottom-layer coater':'底層膜塗布模組','wafer flow recipe':'晶圓流程配方','system recipe':'系統配方','lot processing mode':'批次處理模式','job processing mode':'分片作業模式',
  'Tokyo Electron':'東京威力科創','CLEAN TRACK':'塗布顯影設備系列','LITHIUS Pro Z':'塗布顯影設備','LITHIUS Pro™ Z':'塗布顯影設備',
  'CELLESTA-i MD':'單片式晶圓清洗設備','CELLESTA™-i MD':'單片式晶圓清洗設備','CELLESTA - i MD':'單片式晶圓清洗設備',
  'Tactras':'電漿蝕刻設備','Episode UL':'電漿蝕刻設備','Episode™ UL':'電漿蝕刻設備','Episode 1':'單片式薄膜沉積設備','Episode 2 DMR':'單片式薄膜沉積設備',
  'Certas LEAGA':'氣相化學蝕刻設備','NT333':'半批次原子層沉積設備','Trias e+ EX-II TiN':'單片式氮化鈦沉積設備','TELINDY PLUS':'批次式熱處理設備','Synapse wafer bonding':'晶圓接合設備','Ulucus G':'晶圓研磨、清洗與濕式蝕刻整合設備','Prexa MS':'晶圓探針測試平台',
 }},
 {vendor:'KLA',sources:['https://www.kla.com/wp-content/uploads/KLA_AppNote_Stylus_Profiler_Pattern_Recognition-1.pdf','https://ir.kla.com/sec-filings/all-sec-filings/content/0000319201-20-000047/klac-20200630.htm'],entries:{
  'Tencor P-7':'接觸式輪廓儀','Tencor P-17':'接觸式輪廓儀','Tencor P-170':'接觸式輪廓儀','Tencor HRP-260':'高解析接觸式輪廓儀','Surfscan SP5':'未圖案化晶圓檢測設備','Surfscan SP7':'未圖案化晶圓檢測設備','Archer Series':'影像式疊對量測設備系列','SpectraFilm F1':'光學膜厚量測設備',
 }},
];
export const vendorCatalogGlossary=vendorCatalogs.map(p=>'# '+p.vendor+' 原廠型錄\n'+Object.entries(p.entries).map(([en,zh])=>en+' = '+zh).join('\n')).join('\n\n');
