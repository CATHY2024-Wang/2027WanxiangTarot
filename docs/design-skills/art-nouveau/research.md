# 新艺术运动参考研究与四方向设计

## 样本来源与计数

研究日期：2026-12-31。以美国国家美术馆 National Gallery of Art / NGA Open Data 的 objects.csv、published_images.csv 为主要索引，从1885–1915年范围及作者交集筛选，仅保留 openaccess=1 的 primary image；同作者的同标题优先去除不同版次，按馆藏 ID 与内容哈希去重。

- 检索得到138个选定馆藏对象，下载138张200px级官方缩略图，生成6张24格接触表（末表18格），逐格查看。因过淡难辨、近重复、只有文字封套排除 NGA #53996、#130663、#42213、#103495。134件有效视觉样本，每件观察标签见 references.csv（第一阶段）。
- NGA阶段核心新艺术及装饰图像16件，其中慕夏2件；其他同期海报、剧场、书封、木刻、象征艺术及人物形态研究118件。不能描述成134件慕夏作品，也不能把邻近研究当纯新艺术风格。relation 字段区分三类。缩略图只足够观察基本色面、线条、版式和轮廓；不声称研究了精细笔触或纸纤维。
- 索引：https://github.com/NationalGalleryOfArt/opendata 。每件来源页和官方 IIIF 图链接已登记。
- 接触表仅保存在本次研究的临时工作区，未同步到公共仓库；不在产品内使用。Chicago API 请求403、Met Collection API 返回410，Commons API 返回分类而后429，停止访问。未取得缩略图的作品未进入计数。
- **补充 Europeana**：以12位艺术家（包括 Mucha 两个拼写名分别检索）的作品搜索并筛选公共领域/CC0及明确开放许可。211条权利过滤候选，逐作者限量后下载83张、观察4张接触表；排除7件因版次近重复、跨源重复嫌疑、过淡或文字记录；追加76件（53件核心新艺术、23件邻近装饰与构图草稿）。新增样本多数来自奥地利 Albertina，亦含 Belvedere、Wellcome、Badisches Landesmuseum 等；原始链接和许可均登记。
- **最终合计210件有效视觉参考，210个独立ID与图片URL；其中核心新艺术69件、同期邻近研究141件，慕夏署名作品26件。** 部分来源图像明确为CC BY或CC BY-SA，仅作观察而非产品素材。数据库来源 https://www.europeana.eu/ 。没有把所有样本归为慕夏或所有核心样本都算完成品；仍未达到100件纯核心作品。

## 探索范围与参考来源

核心包括慕夏的 Biscuits Lefèvre-Utile、Clio；Grasset 的 Jalousie、La Vitrioleuse；Berthon 的 Sarah Bernhardt as Melisande；George Auriol 花卉印刷；Toorop 的 Venise sauvée；Moser 装饰构图；Klimt 人体线稿。邻近包括 Toulouse-Lautrec（色石版、黑色剪影、舞台裁切与封面），Vallotton（黑白实块和负空间），Steinlen（红黑套印和人物轮廓），Denis（植物色面），Klinger（暗场与边框）。

艺术史补充链接（不列入已观察图像计数）：
- Met: https://www.metmuseum.org/essays/art-nouveau
- Met: https://www.metmuseum.org/art/collection/search/346720
- Met: https://www.metmuseum.org/art/collection/search/338261
- MoMA: https://www.moma.org/artists/4136-alphonse-mucha
- NGA: https://www.nga.gov/sites/default/files/migrate_images/content/dam/ngaweb/education/learning-resources/teaching-packets/pdfs/art-nouveau-tp.pdf

## 代表性观察与产品转译

1. 慕夏海报与封面：补充观察 Europeana E004 RODO、E006 JOB、E010 LA PLUME、E011 LA DAME AUX CAMELIAS 与 E013 GISMONDA，验证高窄框、女像侧影、饰边、字体和纸面套色的整体性。NGA #208207（柔和色面、人物侧身、流动卷发与窄框）和 #207035（中心圆徽与大留白）。人物轮廓、装饰、标题与纸面在共同骨架中。方向1采用实色套印、多层圆轮、原创人物线与极少数字装饰。
2. 植物生命线：补充 Grasset E026 白花、E033 蓝伞黄花以及 Verneuil E079–080 植物与动物图案封面；Grasset #86076 的花束围绕肖像，Auriol #93843 的平面叶与金菊，Berthon #60945 的花叶围绕侧脸。让花卉兼作主图和版面边界。方向2取消人物，用鸢尾、叶脉、枝条讲故事。
3. 戏剧性剪影：补充 Beardsley E034–038 黑白剪影、大面积留白、繁密书封纹样，以及 Toorop E040 黄黑连绵曲线；Toulouse-Lautrec #42099 的黑手套与标题错落、Vallotton #109803 水鸟反白、#42209 浴缸和棋格、Steinlen #166147 黑猫红轮。负空间可以比密集花边更具力量。方向3用阴影/反白、单一红色、偏置角度与黑墨框形成不同节奏。
4. 几何装饰：Europeana E045的Moser金色面料人物、E054舞台网格、E056镶嵌风格装饰稿、E062与E066的Klimt框架速写使几何语法更具出处；Moser #62609 分格装饰草稿、Klimt #48302 和 #135990 人体轮廓、Denis #6538 双拱与几何地砖。方向4将同一时期的有机线压缩为矩形、网格和圆徽，使用低对比方格、硬边牌框、模块化抽象人物。分离派完成品样本偏少，金箔镶嵌是视觉推演而非复原。

|方案|网页骨架|牌背|牌面叙事|
|---|---|---|---|
|黄道肖像|中轴封套、花饰拱形入口|双向金色轮、花藤|卷发、衣褶和人物神态|
|鸢尾图鉴|左对齐题记、纵向流形入口|植物梭形、两支鸢尾|星花、双花、叶间灯|
|暗红剧场|偏置标题、黑块、不等宽入口|双向墨弧、中心眼形|剪影、剧场幕、红灯|
|金箔拼嵌|几何展框、硬边双入口|模块方格和星章|几何光轮、双人和拼贴灯|

产品插画采用原创 SVG，各版独立牌背及星星、恋人、隐士三张插画；不复制馆藏图像、牌面或纹样。

## 实际页面测试

在云电脑启动 Node 服务，通过 Python Playwright + Chromium 实际加载 studio/index.html，逐版选择变体，检查4个 SVG 牌位、点击翻牌两次、点击快速抽牌入口后显示可交互输入框。宽度320、390、1440px下12项验证均无全页横向滚动、无JS报错。截图实际观察后调整第一版标题网格伪元素定位与衣褶细线、第四版背景对比和低对比底纹。
