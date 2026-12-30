# V3 现代极简 / 包豪斯设计复核

日期：2026-12-31。V2 的缺点是四边多重线框、装饰对称、满幅孔版纹理与大编号容易混淆孔版工艺与真正的现代主义构图。V3 不是把原图换颜色，是重新决定信息在画面中的比例、留白和图形之间的张力。

## 真实补充参考

- [Letterform Archive — 1923 The First Exhibition](https://exhibitions.letterformarchive.org/bauhaus/exhibit/the-first-exhibition)：20张展览明信片均实际下载、解码并逐组观察，原图不进仓库。#7 黑底裁切形、#11 大圆/三角色轴、#14 少图形/斜轴、#18 文字与色面等引导设计。
- [Letterform Archive — Jan Tschichold, The New Typography, 1928](https://exhibitions.letterformarchive.org/bauhaus/artworks/the-new-typography)：三张出版物照片下载后查看；标题页、正文小图及大留白显示信息组织优先于装饰。
- [Letterform Archive — Tschichold, Exhibition Poster for The Professional Photographer](https://exhibitions.letterformarchive.org/bauhaus/artworks/exhibition-poster-for-the-professional-photographer)：一张作品图下载后查看；非对称页、局部照片、细字产生对比。
- [Poster House — The Swiss Grid](https://swissgrid.posterhouse.org/)：下载并观察 Weniger Lärm、London Telephone、Citroën、Stadt Theater Basel、Olivetti、Musica Viva、Medea、Giselle 八张独立案例图；剔除重复 Tonhalle 标签及两个下载受限图。尤其参考大块数学圆群、少量排版、一个主体而非分散纹样。
- [MoMA — Joost Schmidt, Staatliches Bauhaus Ausstellung, 1923](https://www.moma.org/collection/works/6235/)；[MoMA — Herbert Bayer, Neues Bauen, 1927](https://www.moma.org/collection/works/6566)：查阅馆藏资料，图像直接下载受限，未计入图像样本。
- [Bauhaus Archiv — Bauhaus.Typography](https://www.bauhaus.de/en/research/publications/bauhaus-typography/)：馆方对传播方式、块面文字与比例对比的资料。

实际新增独立可追溯图像 **32**（20明信片、3出版物视角、1摄影展海报、8瑞士海报），均普通HTTP GET/Pillow解码并肉眼查看接触表，详情见 `v3-references.csv`。不推断每张图片的许可证，也不直接复制参考或将其作为成品媒体。V1 的111张RISO档案保持历史原样，不合计为本次V3补充样本。

## 应用到原创 V3

- 扔掉正文的满幅点阵和粗装饰边，把唯一显著颜色交给第一操作、印版叠印和红色当前状态。暖纸背景、黑字、群青与朱红。
- 首页非对称双栏，中文大标题与独立海报以网格对齐，入口以一条结构线与01/02区分，不使用透明大号背景字，不使用假金属。
- 页头不再制成卡片套卡片，阅读和表单由规则线、留白、可触控直角表单组织。
- 牌背由中央仪表圆阵、72等距可见刻度、24内环标记、四角简化印刷饰与180°对称的色盘组成；完整SVG有150行自然图形，局部细节受控，与周围留白形成对比。
- 3张关键原创独立矢量：星星=下降斜轴星光/波纹，恋人=相交圆与共同中点，隐者=叠置山形、灯与孤独竖轴。图像非历史海报具体构图重现。其余19张大牌及56张花色、数量、宫廷等级继续兼容，按统一新卡框显示，后续可单独升级图像。
- hero 不再仅展示两张倾斜牌，而是用黑色矩形、蓝圈、朱红斜轴的原创组合呈现抽象符号与纸张构图。

## 验收

通过 Node 检查78张全部唯一；生成背面自然行数150，没有内部SVG id；真实 Chromium 390×844、1280×900 的 A 流程（问题、牌阵、抽牌、翻牌、解读）均无 pageerror、无页面水平溢出，两个首页入口均在首屏内。静态原创3张牌与背面的4张组图、78张全组另做真实 Chromium 渲染，79个SVG均正常，无 parsererror。

静态原版矢量参考导出于 `public/artwork/riso/`（back/hero/star/lovers/hermit），应用的正常渲染仍由 `src/components/CardBacks/riso.js` 生成，保持既有主题/抽牌接口。原馆藏图片没有提交到仓库。
