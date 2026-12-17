/* Phase 42 — Stage 8: English / Japanese / Simplified Chinese locale controller */
(() => {
"use strict";
const STORE="cjsnow-language-v3",LEGACY="cjsnow-language-v132",base=window.CJSnowI18n||{};
const ja=Object.assign({},base.ja||{},base.prefectures||{},base.resorts||{},{
 "Tateyama Sanroku Ski Area":"立山山麓スキー場","Ushidake Onsen Ski Resort":"牛岳温泉スキー場","Taira Ski Area":"たいらスキー場",
 "Gokayama Ski Area":"五箇山スキー場","Hakusan Seymour Ski Resort":"白山セイモアスキー場","Hakuba Iwatake Mountain Resort":"白馬岩岳マウンテンリゾート",
 "Ryuoo Ski Park":"竜王スキーパーク","Takasu Snow Park":"高鷲スノーパーク","Dynaland":"ダイナランド",
 "Winghills Shirotori Resort":"ウイングヒルズ白鳥リゾート","Hirugano Kogen Ski Resort":"ひるがの高原スキー場",
 "Tanigawadake Tenjindaira":"谷川岳天神平","Kamui Misaka Snow Resort":"カムイみさかスキー場","Mountain Resort Mount Jeans Nasu":"マウントジーンズ那須",
 "Choose language":"言語を選択","Toggle navigation":"ナビゲーションを切り替え","Updated":"更新","Last updated":"最終更新",
 "Unknown":"不明","Not verified":"未確認","Not listed":"掲載なし","Not available":"利用できません","Source":"出典",
 "Official source":"公式情報","Recent snapshot":"最近の記録","Earlier today":"本日中","Older snapshot":"古い記録",
 "Status unknown":"状況不明","Open":"営業中","Partially open":"一部営業","Temporarily closed":"一時休業","Closed":"休業",
 "Copy link":"リンクをコピー","Copied":"コピーしました","No results":"該当する結果はありません"
});
const zh={
 "Home":"首页","Resorts":"滑雪场","Snow outlook":"降雪展望","Live reports":"实时报告","Plan a trip":"规划行程","Explore":"探索",
 "DISCOVER":"目的地探索","SNOW & CONDITIONS":"雪况与天气","TRIP PLANNING":"行程规划","MY GUIDE":"我的收藏",
 "Winter activities":"冬季活动","Trail maps":"雪道地图","Resort map":"滑雪场地图","Compare resorts":"比较滑雪场","Webcams":"实时摄像头","Nearby places":"周边推荐",
 "Mountain forecast":"山区天气预报","Regional weather":"区域天气","Operator links":"运营方信息","Resort condition monitor":"滑雪场状况监测",
 "Historical snow":"历史降雪","Snow alerts":"降雪提醒","Road cameras":"道路摄像头","Winter road planner":"冬季道路规划",
 "Find a ski day":"寻找滑雪目的地","Ticket costs":"雪票费用","Trip budget":"旅行预算","Multi-day itinerary":"多日行程","Winter checklist":"冬季出行清单",
 "Saved resorts":"收藏的滑雪场","Crowd & snow journal":"人流与雪况日志","Site quality check":"网站质量检查","Estimate trip cost":"估算旅行费用",
 "Choose language":"选择语言","Toggle navigation":"切换导航","Main navigation":"主导航","Skip to content":"跳转到正文",
 "TOYAMA & CENTRAL JAPAN · WINTER DESTINATIONS":"富山及日本中部 · 冬季目的地","HOKURIKU · SHINETSU · CHUBU · KANTO":"北陆 · 信越 · 中部 · 关东",
 "Checking connection…":"正在检查连接…","Online · forecasts and external mountain reports available":"在线 · 可查看天气预报和外部山区报告",
 "Offline · resort directory and saved checklist remain available":"离线 · 滑雪场目录和已保存清单仍可使用","Install guide ↥":"安装指南 ↥",
 "ALPINE EDITORIAL · JAPAN WINTER COLLECTION":"日本冬季精选 · 阿尔卑斯风格专题","Chase the":"追逐","snow.":"雪。","Discover Japan.":"探索日本。",
 "From Toyama’s alpine peaks to the powder fields of Niigata and the slopes beneath Mount Fuji, discover 37 mountain destinations across Central Japan. Find the snow, read the conditions and plan your next winter escape.":"从富山的阿尔卑斯山峰，到新潟的粉雪雪场，再到富士山脚下的滑雪坡道，探索日本中部37处山地目的地。了解雪况、查看天气，并规划下一次冬日之旅。",
 "Explore ski resorts":"探索滑雪场","Check snow conditions":"查看雪况","01 / IOX-AROSA · TOYAMA":"01 / IOX-AROSA · 富山县",
 "02 / MYOKO SUGINOHARA · NIIGATA":"02 / 妙高杉之原 · 新潟县","03 / FUJITEN & MOUNT FUJI · YAMANASHI":"03 / 富士天与富士山 · 山梨县",
 "04 / TATEYAMA SNOW WALLS · TOYAMA · SPRING":"04 / 立山雪墙 · 富山县 · 春季",
 "DESTINATIONS":"目的地","PREFECTURES":"都道府县","WINTER PLANNING TOOLS":"冬季旅行工具","PLAN YOUR NEXT DAY OUT":"规划下一次出行",
 "Where do you want to ride?":"想去哪里滑雪？","Search resort, city or prefecture...":"搜索滑雪场、城市或都道府县…","All prefectures":"全部都道府县",
 "All skill levels":"所有水平","Beginner":"初级","Intermediate":"中级","Advanced":"高级","Find resorts":"搜索滑雪场",
 "FOUR WAYS INTO WINTER":"探索冬日的四大方向","Find the mountain":"找到那座山","that moves you.":"开启你的雪山之旅。",
 "Every range has its own rhythm. Start close to Toyama, follow the powder north, or head for the high alpine country. Your next winter story starts here.":"每片山脉都有自己的冬日节奏。可以从富山周边出发，向北追寻粉雪，或前往高海拔山地。下一段冬日故事，从这里开始。",
 "START CLOSE TO HOME":"从身边出发","Hokuriku":"北陆","FOLLOW THE POWDER":"追寻粉雪","Niigata":"新潟","GO HIGHER":"登上高山","Nagano":"长野",
 "WEEKEND ESCAPES":"周末滑雪之旅","Gunma":"群马","WINTER WITH A VIEW":"冬日绝景","Yamanashi":"山梨",
 "Explore local mountains ↗":"探索附近雪场 ↗","Discover powder country ↗":"探索粉雪胜地 ↗","Explore alpine terrain ↗":"探索阿尔卑斯雪道 ↗",
 "Explore Kanto slopes ↗":"探索关东雪场 ↗","Find your Fuji view ↗":"寻找富士山景观 ↗","37 DESTINATIONS":"37处目的地","09 PREFECTURES":"9个都道府县",
 "ONE CENTRAL JAPAN WINTER GUIDE":"一本日本中部冬季指南","View all resorts ↗":"查看全部滑雪场 ↗","YOUR MOUNTAIN TOOLKIT":"你的雪山工具箱",
 "Know before you go.":"出发前做好功课。","Make every run count.":"让每一次滑行都尽兴。",
 "From the first snowfall forecast to the road home, the essential information for a better day in the mountains — brought together in one place.":"从初雪预报到返程道路信息，帮助你享受雪山时光的重要资讯，都汇集在这里。",
 "THE DAY IS YOURS":"开启属于你的雪山日","A little planning.":"稍作规划，","A lot more mountain.":"尽享雪山乐趣。",
 "Choose your date, riding level and travel style. Compare matching resorts, check the forecast and map out the journey before you leave.":"选择日期、滑雪水平和出行方式。比较符合条件的滑雪场，查看预报，并在出发前规划路线。",
 "Find your ski day ↗":"寻找适合的一日滑雪目的地 ↗","Plan a route":"规划路线","FIND A MOUNTAIN":"选择雪山","CHECK CONDITIONS":"查看状况","HIT THE SNOW":"出发滑雪",
 "Winter activities":"冬季活动","Find your mountain":"寻找理想雪山","Snow and weather report":"降雪与天气报告","Snow intelligence":"雪况分析",
 "Live mountain conditions":"山区实时天气","Explore around the resort":"探索滑雪场周边","Build your ski trip budget":"制定滑雪旅行预算",
 "Crowd and snow journal":"人流与雪况日志","Lift and slope status":"缆车与雪道状况","Trail maps and mountain scale":"雪道地图与雪场规模",
 "Explore the mountain map":"探索雪场地图","Compare your mountains":"比较滑雪场","Mountain webcams":"山区实时摄像头",
 "Winter road cameras":"冬季道路摄像头","Lift tickets and trip costs":"缆车票与旅行费用","Plan a ski day":"规划滑雪日",
 "Smart ski trip planner":"智能滑雪行程规划","Live resort conditions":"滑雪场实时状况","Winter road planner":"冬季道路规划",
 "Snow alerts and watchlist":"降雪提醒与关注列表","Mobile quality check":"移动端质量检查","Lift operations and snow reports":"缆车运营与雪况报告",
 "Snow history":"历史雪况","Build a ski itinerary":"制定滑雪行程","Find your best-fit mountain":"寻找最适合的雪场",
 "Winter trip checklist":"冬季旅行清单","Your saved mountains":"已收藏的雪山","Explore resorts":"探索滑雪场","Read the snow outlook":"查看降雪展望",
 "Plan a trip":"规划行程","THE CENTRAL JAPAN COLLECTION":"日本中部滑雪场精选","RESORT GUIDES":"滑雪场指南",
 "Toyama · Niigata · Nagano · Yamanashi · Gunma and neighbouring regions":"富山 · 新潟 · 长野 · 山梨 · 群马及周边地区",
 "TOYAMA CENTRAL SNOW GUIDE":"富山日本中部雪场指南","WINTER / JAPAN":"日本 / 冬季",
 "Find ways to enjoy the snow beyond the ski run, then discover the resorts that list each experience.":"探索滑雪之外的冬季体验，再查找提供相关活动的滑雪场。",
 "Explore 37 resort guides across Central Japan. Filter the directory, compare mountain facts and follow each destination to its full profile.":"浏览日本中部37处滑雪场指南。筛选目录、比较雪场信息，并打开每个目的地的详细介绍。",
 "Read the selected mountain’s modelled weather and snowfall outlook, with the forecast kept separate from operator-reported conditions.":"查看所选雪山的天气模型与降雪预报，并将模型预测与运营方发布的现场信息分别呈现。",
 "Compare recent and forecast snowfall, wind and model snow-depth estimates across the resort network.":"比较各滑雪场近期及预报降雪、风况和模型估算雪深。",
 "Compare refreshed weather-model readings at resort coordinates and use official resort reports for on-mountain decisions.":"比较各滑雪场坐标对应的最新天气模型数据。山上实际决策请参考滑雪场官方报告。",
 "Discover nearby onsen, accommodation, local food, rentals, transport and parking as part of the mountain journey.":"探索雪场周边温泉、住宿、当地美食、装备租赁、交通和停车信息。",
 "Bring known ticket references together with your own travel, accommodation, meal and equipment assumptions.":"结合已知雪票参考价格，以及你填写的交通、住宿、餐饮和装备预算。",
 "Record your own visit observations and review imported reports. Entries are visitor notes, not verified live resort measurements.":"记录自己的到访观察并查看导入报告。内容属于访客笔记，并非经过验证的雪场实时测量数据。",
 "Open the resort operator’s own daily information and confirm lift operation, course closures and schedule changes before travelling.":"打开滑雪场运营方的每日公告，出发前确认缆车运行、雪道关闭和营业时间变更。",
 "Find operator-published trail maps and compare the mountain figures that have been recorded and source-linked in the guide.":"查找运营方发布的雪道地图，并比较本指南中有来源记录的雪场数据。",
 "See the resort network across nine prefectures and open a destination guide from its map location.":"查看分布于九个都道府县的滑雪场网络，并从地图位置打开目的地指南。",
 "Compare selected resorts side by side and review recommendations based on recorded data and your trip priorities.":"并排比较所选滑雪场，并根据已记录数据和你的旅行优先条件查看推荐结果。",
 "Browse available camera previews and open the original provider to check whether a feed is currently operating.":"浏览可用的摄像头预览，并打开原始服务商页面确认视频是否正在播放。",
 "Open official road-camera portals to review relevant roads, snow cover and access information before setting out.":"出发前打开官方道路摄像头平台，查看相关道路、积雪和通行信息。",
 "Compare recorded lift-ticket and rental references. Missing or unverified prices stay clearly marked rather than being estimated.":"比较已记录的缆车票和租赁价格参考。缺失或未经核实的价格会明确标注，不会擅自估算。",
 "Choose a resort and date, review the available forecast and known ticket reference, then open directions for your journey.":"选择滑雪场和日期，查看可用天气预报及已知雪票参考价格，然后打开行程路线。",
 "Match resorts to your riding preferences, budget and chosen date using available seasonal records and model forecasts.":"根据可用的季节记录和天气模型，按滑雪偏好、预算和日期匹配滑雪场。",
 "Review resort-coordinate model weather alongside dated operator-status records, source links and freshness information.":"查看雪场坐标天气模型，以及带日期的运营方状态记录、信息来源和更新时间。",
 "Prepare a winter drive with map directions, official road information and optional travel-cost assumptions.":"使用地图路线、官方道路信息及可选费用参数，做好冬季自驾准备。",
 "Save resorts and set browser-local snowfall or wind thresholds. Alerts run in this page while it remains open.":"收藏滑雪场并设置浏览器本地降雪量或风速阈值。只有在此页面保持打开时提醒才会运行。",
 "Run the guide’s in-browser checks for viewport overflow, accessible names, imagery, touch targets and internal links.":"在浏览器中检查页面溢出、无障碍名称、图片、触控目标和站内链接。",
 "Review dated lift-operation and reported snow-depth snapshots where public records are available, then open the original source.":"在有公开记录时查看带日期的缆车运营和报告雪深快照，并打开原始来源。",
 "Explore historical snowfall and model snow-depth reanalysis by resort, with charts, daily records and data export.":"按滑雪场查看历史降雪和模型雪深再分析，并使用图表、每日记录和数据导出。",
 "Plan several ski days across the resort network, add overnight notes and review the known ticket benchmarks.":"规划多个滑雪日，添加住宿备注，并查看已知雪票参考价格。",
 "Rank destinations against your riding level, ticket budget, terrain preferences and trip style, with scoring coverage explained.":"根据滑雪水平、雪票预算、地形偏好和旅行方式为目的地排序，并说明评分覆盖范围。",
 "Work through practical preparations for tyres, chains, official road information, weather and resort operating status.":"逐项检查轮胎、防滑链、官方道路信息、天气和滑雪场运营状态。",
 "Keep the resorts you want to visit together in a browser-local shortlist, then export or import your selections.":"在浏览器本地收藏想去的滑雪场，并导出或导入选择清单。",
 "WINTER EXPERIENCES":"冬季体验","DESTINATION DISCOVERY":"目的地探索","WEATHER & SNOW":"天气与降雪",
 "REGIONAL MOUNTAIN INTELLIGENCE":"区域雪山信息","MOUNTAIN WEATHER NETWORK":"山区天气网络","BEYOND THE SLOPES":"不止于雪道",
 "TRIP PLANNING":"行程规划","FIELD NOTES":"雪山日志","OPERATOR INFORMATION":"运营方信息","MOUNTAIN NAVIGATION":"雪山导航",
 "GET YOUR BEARINGS":"确认位置","MAKE THE CALL":"作出选择","LOOK AT THE MOUNTAIN":"查看雪山","WINTER ACCESS":"冬季通行",
 "TICKETS & EQUIPMENT":"雪票与装备","PLAN YOUR MOUNTAIN DAY":"规划雪山一日游","PERSONALISED DISCOVERY":"个性化目的地探索",
 "LIVE DATA & OPERATOR REPORTS":"实时数据与运营方报告","THE JOURNEY TO THE SNOW":"前往雪山的旅程",
 "YOUR MOUNTAIN WATCHLIST":"雪山关注列表","QUALITY & ACCESSIBILITY":"质量与无障碍","OFFICIAL MOUNTAIN REPORTS":"官方雪山报告",
 "PAST CONDITIONS":"历史状况","MULTI-DAY JOURNEY":"多日旅程","TRANSPARENT RESORT MATCHING":"透明的滑雪场匹配",
 "BEFORE YOU LEAVE":"出发前准备","YOUR PERSONAL SHORTLIST":"个人收藏清单",
 "All regions":"全部地区","All":"全部","Search":"搜索","Filter":"筛选","Reset":"重置","Clear":"清除","Close":"关闭","Cancel":"取消","Save":"保存",
 "Remove":"移除","Add":"添加","Show more":"显示更多","Load more":"加载更多","Show more resorts":"显示更多滑雪场",
 "View details":"查看详情","View trail map":"查看雪道地图","Open official website":"打开官方网站","Official website":"官方网站",
 "Check official report":"查看官方报告","Refresh forecast":"刷新预报","Loading…":"正在加载…","Loading forecast…":"正在加载天气预报…",
 "Loading resort reports…":"正在加载滑雪场报告…","No resorts found":"未找到滑雪场","Try another search or clear your filters.":"请尝试其他关键词或清除筛选条件。",
 "No results":"没有结果","Unknown":"未知","Not verified":"尚未核实","Not listed":"未收录","Not available":"不可用",
 "Source":"来源","Official source":"官方来源","Last reviewed":"最后核验","Last updated":"最后更新","Updated":"已更新",
 "Open":"营业","Partially open":"部分开放","Temporarily closed":"暂时关闭","Closed":"关闭","Status unknown":"状态未知",
 "Recent snapshot":"近期记录","Earlier today":"今天早些时候","Older snapshot":"较早记录",
 "Resort":"滑雪场","Prefecture":"都道府县","Region":"地区","Area":"区域","Elevation":"海拔","Vertical drop":"落差",
 "Longest run":"最长雪道","Courses":"雪道数量","Lifts":"缆车数量","Family":"家庭","Snowboard":"单板滑雪","Night skiing":"夜间滑雪",
 "Freeride":"自由滑雪","Scenic":"观景","Downhill skiing":"高山滑雪","Hotels":"酒店","Onsen":"温泉","Restaurants":"餐厅",
 "Parking":"停车场","Fuel":"加油站","Driving":"自驾","Public transport":"公共交通","Walking":"步行","Cycling":"骑行",
 "Compare up to four resorts":"最多比较4家滑雪场","Add to compare":"加入比较","Clear comparison":"清除比较",
 "Resort comparison":"滑雪场比较","Recommendations":"推荐","Find my resort":"查找适合我的滑雪场","From":"出发地","To":"目的地",
 "Weather forecast":"天气预报","Snowfall forecast":"降雪预报","Temperature":"气温","Wind":"风","Humidity":"湿度","Choose a resort":"选择滑雪场",
 "All destinations":"全部目的地","Map data © OpenStreetMap":"地图数据 © OpenStreetMap",
 "Destination resort":"目的地滑雪场","Start date":"出发日期","Days":"天数","Adults":"成人","Children":"儿童","Seniors":"长者",
 "Start point":"出发地点","Travel mode":"出行方式","Include published equipment rental rates":"计入已公布的装备租赁价格",
 "Your travel-cost assumptions":"旅行费用参数","Round-trip driving distance (km)":"往返驾驶距离（公里）",
 "Public transport fare / person, return (¥)":"每人公共交通往返票价（¥）","Vehicle efficiency (km/L)":"车辆油耗（公里/升）",
 "Fuel price (¥/L)":"燃油价格（¥/升）","Round-trip tolls (¥)":"往返高速费（¥）","Parking total (¥)":"停车费总额（¥）",
 "Accommodation / room / night (¥)":"住宿费／房间／晚（¥）","Rooms required":"所需房间数","Meals / person / day (¥)":"餐费／人／天（¥）",
 "Calculate trip estimate ↗":"计算旅行预算 ↗","Crowd level":"拥挤程度","Snow feel":"雪质","Lift queue (min)":"缆车排队时间（分钟）",
 "Observation note":"观察备注","Save private observation":"保存个人观察","Export my notes":"导出我的记录",
 "My saved observations":"我保存的观察","Clear all notes":"清除所有记录","Quiet":"人少","Moderate":"一般","Busy":"拥挤",
 "Fresh powder":"新鲜粉雪","Packed":"压雪","Mixed":"混合雪况","Icy":"冰面","Personal Mountain Journal":"个人雪山日志",
 "Record the conditions.":"记录雪山状况。","Private/local storage:":"隐私／本地存储：","Open route in Google Maps ↗":"在 Google 地图中打开路线 ↗",
 "Check operator prices ↗":"查看运营方价格 ↗","Check snow outlook ↗":"查看降雪展望 ↗","No personal observations saved yet.":"尚未保存个人观察记录。",
 "Toyama":"富山县","Ishikawa":"石川县","Fukui":"福井县","Niigata":"新潟县","Nagano":"长野县","Gifu":"岐阜县","Gunma":"群马县","Yamanashi":"山梨县","Tochigi":"栃木县",
 "IOX-AROSA":"IOX-AROSA滑雪场","Tateyama Sanroku Ski Area":"立山山麓滑雪场","Ushidake Onsen Ski Resort":"牛岳温泉滑雪场",
 "Taira Ski Area":"平滑雪场","Gokayama Ski Area":"五箇山滑雪场","Hakusan Ichirino Onsen Ski Resort":"白山一里野温泉滑雪场",
 "Hakusan Seymour Ski Resort":"白山塞莫尔滑雪场","Ski Jam Katsuyama":"胜山 Ski Jam 滑雪场","福井和泉スキー場 (Fukui Izumi)":"福井和泉滑雪场",
 "Lotte Arai Resort":"新井 Lotte 滑雪度假村","Naeba Ski Resort":"苗场滑雪场","GALA Yuzawa Snow Resort":"GALA汤泽滑雪场",
 "Kagura Ski Resort":"神乐滑雪场","Ishiuchi Maruyama Ski Resort":"石打丸山滑雪场","Akakura Onsen Ski Resort":"赤仓温泉滑雪场",
 "Myoko Suginohara Ski Resort":"妙高杉之原滑雪场","Maiko Snow Resort":"舞子滑雪场","Hakuba Happo-One":"白马八方尾根",
 "Hakuba Goryu":"白马五龙滑雪场","Hakuba 47 Winter Sports Park":"白马47冬季运动公园","Tsugaike Mountain Resort":"栂池高原滑雪场",
 "Hakuba Iwatake Mountain Resort":"白马岩岳山地度假区","Nozawa Onsen Snow Resort":"野泽温泉滑雪场","Shiga Kogen Mountain Resort":"志贺高原滑雪场",
 "Madarao Mountain Resort":"斑尾高原滑雪场","Ryuoo Ski Park":"龙王滑雪公园","Takasu Snow Park":"高鹫雪上公园",
 "Dynaland":"达因兰滑雪场","Winghills Shirotori Resort":"Winghills白鸟滑雪度假区","Hirugano Kogen Ski Resort":"飞驒高原滑雪场",
 "Marunuma Kogen Ski Resort":"丸沼高原滑雪场","Kawaba Ski Resort":"川场滑雪场","Tanigawadake Tenjindaira":"谷川岳天神平滑雪场",
 "Fujiten Snow Resort":"富士天滑雪场","Kamui Misaka Snow Resort":"神威御坂滑雪场","Hunter Mountain Shiobara":"猎人山盐原滑雪场",
 "Mountain Resort Mount Jeans Nasu":"那须 Mount Jeans 山地度假区"
};
Object.assign(ja,{
 "3D mountain explorer":"3Dマウンテンエクスプローラー","Surface controls":"地形コントロール","3D terrain":"3D地形",
 "Hillshade":"陰影起伏","Topographic contours":"地形等高線","Terrain exaggeration":"地形の強調倍率",
 "Trail visibility":"コース表示","Ski pistes":"スキーコース","Unclassified":"難易度未分類",
 "Gondolas & chairlifts":"ゴンドラ・チェアリフト","Lift stations":"リフト乗降場","Mountain peaks":"山頂・峰",
 "Facilities & restaurants":"施設・レストラン","Ski-area polygons":"スキーエリアのポリゴン",
 "Reset camera":"カメラをリセット","Winter Topographic":"冬山地形図","Dark Alpine":"ダークアルパイン","Classic Outdoor":"クラシックアウトドア",
 "Ski resort":"スキー場","ELEVATION-BASED TERRAIN":"標高データに基づく地形","Refresh map data":"地図データを更新",
 "SELECTED MOUNTAIN":"選択中の山","SELECTED MAP FEATURE":"選択中の地図要素",
 "Mapped downhill piste":"地図に記録されたダウンヒルコース","Mapped cableway / lift":"地図に記録された索道・リフト",
 "Lift station":"リフト乗降場","Mountain peak":"山頂","Mountain facility":"山岳施設",
 "Terrain elevation profile":"地形標高プロファイル","Open original OpenStreetMap feature":"元のOpenStreetMap要素を開く",
 "Official resort map & trail information":"スキー場公式マップ・コース情報","Open resort area in OpenStreetMap":"OpenStreetMapでエリアを開く"
});
Object.assign(zh,{
 "3D mountain explorer":"3D雪山探索器","Surface controls":"地形控制","3D terrain":"3D地形",
 "Hillshade":"山体阴影","Topographic contours":"地形等高线","Terrain exaggeration":"地形夸张倍率",
 "Trail visibility":"雪道显示","Ski pistes":"滑雪道","Unclassified":"未分类",
 "Gondolas & chairlifts":"缆车与吊椅索道","Lift stations":"缆车站点","Mountain peaks":"山峰",
 "Facilities & restaurants":"设施与餐厅","Ski-area polygons":"滑雪区域面","Reset camera":"重置视角",
 "Winter Topographic":"冬季地形图","Dark Alpine":"暗色阿尔卑斯","Classic Outdoor":"经典户外",
 "Ski resort":"滑雪场","ELEVATION-BASED TERRAIN":"基于高程数据的真实地形","Refresh map data":"刷新地图数据",
 "SELECTED MOUNTAIN":"当前雪山","SELECTED MAP FEATURE":"当前地图要素",
 "Mapped downhill piste":"地图记录的下坡雪道","Mapped cableway / lift":"地图记录的缆车线路",
 "Lift station":"缆车站点","Mountain peak":"山峰","Mountain facility":"山地设施",
 "Terrain elevation profile":"地形高程剖面","Open original OpenStreetMap feature":"打开原始OpenStreetMap要素",
 "Official resort map & trail information":"滑雪场官方地图与雪道信息","Open resort area in OpenStreetMap":"在OpenStreetMap中打开雪场区域"
});

Object.assign(ja,{"Find your next":"次の雪の日を見つけよう","snow day.":"最高の雪の日。","Winter mountain photography · Destination image library":"冬山の写真 · 目的地フォトライブラリ","REAL MOUNTAIN GEOGRAPHY · PHASE 41":"実際の山岳地形 · フェーズ41","Read the mountain":"山を読み解く","in three dimensions.":"3次元で。","Open the 3D mountain explorer":"3Dマウンテンエクスプローラーを開く","FIND YOUR KIND OF WINTER":"あなたらしい冬を見つけよう","Four ways to":"4つの冬の楽しみ方","find your winter.":"冬の目的地を探す。","The home":"地元の","mountains.":"山々。","Powder":"パウダー","country.":"エリア。","Highland":"高原の","escapes.":"休日。","Weekend":"週末の","getaways.":"小旅行。","BUILT FOR THE LOVE OF SNOW":"雪を愛するすべての人へ","Your next snow day":"次の雪の日は","starts here.":"ここから始まる。","Find your mountain":"あなたの山を見つける","REFERENCE PHOTOGRAPH · NOT LIVE":"参考写真 · ライブ映像ではありません","From familiar local slopes to deep powder country and high alpine weekends, choose the kind of mountain day you want to make.":"身近なゲレンデから極上のパウダー、高地の週末旅行まで。理想の山の一日を見つけましょう。","Explore elevation-based terrain, mapped downhill pistes and mountain infrastructure where community geographical data is available. Missing trail geometry is never invented.":"標高データに基づく地形、地図に記録された滑走コース、利用可能な山岳設備を探索できます。存在しないコース情報を作成することはありません。","Discover mountain destinations across Toyama and Central Japan. Check the forecast, explore the terrain and plan your next winter escape.":"富山と日本中部の山岳リゾートを発見。予報を確認し、地形を探索して、次の冬の旅を計画しましょう。"});Object.assign(zh,{"Find your next":"寻找你的下一次","snow day.":"雪日之旅。","Winter mountain photography · Destination image library":"冬季山景摄影 · 目的地图片库","REAL MOUNTAIN GEOGRAPHY · PHASE 41":"真实山地地理 · 第41阶段","Read the mountain":"读懂山脉","in three dimensions.":"探索三维地形。","Open the 3D mountain explorer":"打开3D山地探索地图","FIND YOUR KIND OF WINTER":"寻找你的冬日体验","Four ways to":"四种方式","find your winter.":"开启冬日之旅。","The home":"家门口的","mountains.":"雪山。","Powder":"粉雪","country.":"胜地。","Highland":"高山","escapes.":"度假。","Weekend":"周末","getaways.":"短途旅行。","BUILT FOR THE LOVE OF SNOW":"为热爱雪的人而做","Your next snow day":"你的下一次雪日","starts here.":"从这里开始。","Find your mountain":"寻找你的雪山","REFERENCE PHOTOGRAPH · NOT LIVE":"参考照片 · 非实时画面","From familiar local slopes to deep powder country and high alpine weekends, choose the kind of mountain day you want to make.":"从熟悉的本地雪场到深粉雪区和高山周末之旅，选择你想体验的山地假日。","Explore elevation-based terrain, mapped downhill pistes and mountain infrastructure where community geographical data is available. Missing trail geometry is never invented.":"探索基于真实海拔的地形、已绘制的滑雪道和山地设施。没有可靠数据的雪道不会被虚构。","Discover mountain destinations across Toyama and Central Japan. Check the forecast, explore the terrain and plan your next winter escape.":"探索富山及日本中部的滑雪目的地。查看天气预报、探索山地地形，规划下一次冬日之旅。"});
const zhTW=Object.assign({},zh,{"Find your next":"尋找你的下一個","snow day.":"雪日之旅。","Winter mountain photography · Destination image library":"冬季山景攝影 · 目的地圖片庫","REAL MOUNTAIN GEOGRAPHY · PHASE 41":"真實山岳地理 · 第41階段","Read the mountain":"讀懂山脈","in three dimensions.":"探索立體地形。","Open the 3D mountain explorer":"開啟3D山岳探索地圖","FIND YOUR KIND OF WINTER":"尋找你的冬日體驗","Four ways to":"四種方式","find your winter.":"開啟冬日旅程。","The home":"家鄉的","mountains.":"群山。","Powder":"粉雪","country.":"勝地。","Highland":"高山","escapes.":"度假。","Weekend":"週末","getaways.":"小旅行。","BUILT FOR THE LOVE OF SNOW":"為熱愛雪的人而打造","Your next snow day":"你的下一個雪日","starts here.":"從這裡開始。","Find your mountain":"尋找你的雪山","REFERENCE PHOTOGRAPH · NOT LIVE":"參考照片 · 非即時影像","From familiar local slopes to deep powder country and high alpine weekends, choose the kind of mountain day you want to make.":"從熟悉的在地雪場、深厚粉雪區，到高山週末之旅，選擇你想體驗的山岳假期。","Explore elevation-based terrain, mapped downhill pistes and mountain infrastructure where community geographical data is available. Missing trail geometry is never invented.":"探索依據海拔資料呈現的地形、已標繪的滑雪道，以及可取得社群地理資料的山岳設施。絕不虛構缺少的雪道資訊。","Discover mountain destinations across Toyama and Central Japan. Check the forecast, explore the terrain and plan your next winter escape.":"探索富山與日本中部的山岳目的地。查看天氣預報、探索地形，規劃下一趟冬日旅程。"});
const labels={en:{select:"Choose language",menu:"Toggle navigation"},ja:{select:"言語を選択",menu:"ナビゲーションを切り替え"},"zh-CN":{select:"选择语言",menu:"切换导航"},"zh-TW":{select:"選擇語言",menu:"切換導覽"}};
let locale="en",busy=false,queued=false;
const originalTitle=document.title,metaOriginals=new Map();
function normalise(v){return v==="ja"?"ja":(v==="zh-TW"||v==="zh-Hant"||v==="zh-Hant-TW"?"zh-TW":(v==="zh-CN"||v==="zh"||v==="zh-Hans"?"zh-CN":"en"));}
function translate(value,target=locale){
 const raw=String(value??""); if(target==="en")return raw;
 const key=raw.trim(); if(!key)return raw;
 const suffix=" | Toyama Central Snow Guide";
 if(key.endsWith(suffix)){const translated=translate(key.slice(0,-suffix.length),target);if(translated!==key.slice(0,-suffix.length))return translated+suffix;}
 let result=(target==="ja"?ja:(target==="zh-TW"?zhTW:zh))[key];
 if(!result){let m=key.match(/^(\d+)\s+resorts?$/i);if(m)result=target==="ja"?m[1]+"か所のスキー場":m[1]+"个滑雪场";
  m=key.match(/^(\d+)\s+prefectures?$/i);if(m)result=target==="ja"?m[1]+"都道府県":m[1]+"个都道府县";
  m=key.match(/^Showing\s+(\d+)\s+of\s+(\d+)\s+resorts?$/i);if(m&&target==="zh-CN")result="显示 "+m[1]+" / "+m[2]+" 个滑雪场";}
 if(!result)return raw;return (raw.match(/^\s*/)?.[0]||"")+result+(raw.match(/\s*$/)?.[0]||"");
}
function originalText(n){if(Object.prototype.hasOwnProperty.call(n,"__cjsOriginal"))return n.__cjsOriginal;if(Object.prototype.hasOwnProperty.call(n,"__p42s8Original"))return n.__p42s8Original;n.__p42s8Original=n.nodeValue;return n.__p42s8Original;}
function originalAttr(el,a){const old="__cjs_"+a,own="__p42s8_"+a;if(Object.prototype.hasOwnProperty.call(el,old))return el[old];if(Object.prototype.hasOwnProperty.call(el,own))return el[own];el[own]=el.getAttribute(a);return el[own];}
const ATTR_SELECTOR="[placeholder],[aria-label],[aria-description],[title],img[alt],[data-label]";
const ATTR_NAMES=["placeholder","aria-label","aria-description","title","alt","data-label"];
function translateTextNode(n){
 if(!n||n.nodeType!==3||!n.nodeValue.trim())return;
 const p=n.parentElement;
 if(!p||p.closest("script,style,noscript,pre,code,textarea,[translate='no'],[data-translate-off]"))return;
 const next=translate(originalText(n));
 if(n.nodeValue!==next)n.nodeValue=next;
}
function translateElementAttributes(el){
 if(!el||el.nodeType!==1||el.closest("script,style,noscript,[translate='no'],[data-translate-off]"))return;
 ATTR_NAMES.forEach(a=>{
  if(!el.hasAttribute(a))return;
  const next=translate(originalAttr(el,a));
  if(el.getAttribute(a)!==next)el.setAttribute(a,next);
 });
}
function apply(roots=document.body,updatePageShell=false){
 if(busy||!document.body)return;busy=true;
 try{
  const list=Array.isArray(roots)?roots:[roots];
  list.forEach(root=>{
   if(!root)return;
   if(root.nodeType===3){translateTextNode(root);return;}
   if(root.nodeType!==1&&root.nodeType!==9&&root.nodeType!==11)return;
   if(root.nodeType===1&&root.matches?.(ATTR_SELECTOR))translateElementAttributes(root);
   root.querySelectorAll?.(ATTR_SELECTOR).forEach(translateElementAttributes);
   const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
   let node;while((node=walker.nextNode()))translateTextNode(node);
  });
  if(updatePageShell){
   const chooser=document.getElementById("languageSelect");
   if(chooser){
    if(chooser.value!==locale)chooser.value=locale;
    if(chooser.getAttribute("aria-label")!==labels[locale].select)chooser.setAttribute("aria-label",labels[locale].select);
   }
   const menu=document.getElementById("menuToggle");
   if(menu&&menu.getAttribute("aria-label")!==labels[locale].menu)menu.setAttribute("aria-label",labels[locale].menu);
   if(document.documentElement.lang!==locale)document.documentElement.lang=locale;
   if(document.documentElement.dir!=="ltr")document.documentElement.dir="ltr";
   const title=translate(originalTitle);if(document.title!==title)document.title=title;
   document.querySelectorAll('meta[name="description"],meta[property="og:description"],meta[property="og:title"]').forEach(meta=>{
    if(!metaOriginals.has(meta))metaOriginals.set(meta,meta.content);
    const next=translate(metaOriginals.get(meta));if(meta.content!==next)meta.content=next;
   });
  }
 }finally{busy=false;}
}
const pendingRoots=new Set();
function schedule(records){
 records.forEach(record=>{
  if(record.type==="childList")record.addedNodes.forEach(node=>{if(node.nodeType===1||node.nodeType===3)pendingRoots.add(node);});
  else if(record.type==="attributes"||record.type==="characterData")pendingRoots.add(record.target);
 });
 if(queued)return;
 queued=true;
 window.queueMicrotask(()=>{
  queued=false;
  const roots=[...pendingRoots];pendingRoots.clear();
  if(!roots.length)return;
  // A large render batch is cheaper as one document pass; ordinary updates stay incremental.
  if(roots.length>120)apply(document.body,false);else apply(roots,false);
 });
}
function setLocale(v){locale=normalise(v);try{localStorage.setItem(STORE,locale);localStorage.setItem(LEGACY,locale==="ja"?"ja":"en");}catch(_){}apply(document.body,true);}
function start(){
 try{locale=normalise(localStorage.getItem(STORE)||localStorage.getItem(LEGACY)||"en");}catch(_){locale="en";}
 const chooser=document.getElementById("languageSelect");
 if(chooser){chooser.value=locale;chooser.addEventListener("change",e=>setLocale(e.target.value));}
 apply(document.body,true);
 if("MutationObserver"in window&&document.body){
  const observer=new MutationObserver(schedule);
  observer.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTR_NAMES});
  window.addEventListener("pagehide",()=>observer.disconnect(),{once:true});
 }
 window.CJSnowLocale=Object.freeze({get current(){return locale;},set:setLocale,translate:v=>translate(v)});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();