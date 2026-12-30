# 现代编辑 / 孔版印刷研究记录

## 数据和方法
研究时间：2026-12-31（UTC+8）。

主要真实样本：[RISOTTO Studio — RISO CLUB Back Issues](https://risottostudio.com/collections/riso-club-back-issues)。官方清单实际解析112条独立商品，排除混合随机礼包，剩余 **111 套编号01–111的独立实物产品摄影图**。

对清单中给出的主要图片URL进行普通HTTP GET：111/111成功，并用Pillow验证可解码。SHA-256去重111个唯一图片；不把同一产品的 rollover 图重复计数。每个摄影图通常包含四张独立艺术作品和纸套，保守按每套摄影图一张记录，未拆算为444张。

下载后仅临时生成四张接触表（30、30、30、21张），全部逐组观察，以编号记录肉眼可辨的配色、块面、字图、图案。缩略图适于布局和色彩分析，不能证明具体印刷墨层数量或每张作品的作者身份。

references.csv 每行记录独立编号、官方商品标题、发布方、详情页URL、真实图像URL、视觉标签、官网油墨元数据、HTTP/解码/观察证据级别、图像像素及SHA-256。作者列为发布方与独立艺术家合集，不声称各艺术家身份已逐个核验。

原始图片只作合法公开研究，临时接触表及原图不提交仓库，不追摹、拼贴、直接嵌入或复制它们到产品。

## 补充来源（未计入111图）
- [Poster House — The Swiss Grid](https://posterhouse.org/exhibition/the-swiss-grid/)：简化排版、非对称几何栅格与信息易读性。
- [Max Bodendorf — Graphic Design Archive](https://maxbodendorf.com/risographs/)：各色层分别印刷与颗粒肌理。
- [RISOTTO Studio — Risograph print FAQ](https://risottostudio.com/pages/faqs)：专色与模板印刷、纸墨关系；不能把数字渲染说成物理印刷。
- [SVA RisoLAB Gallery](https://risolab.sva.edu/gallery/)：教育印刷档案概览。直接图片下载被限制，不计入已观察样本。

## 观察摘要
1. **少色不单调。** Cork #92、Berkely #80、Chicago #33 的局部图面呈现色块、重复图形和高反差；边界及结构强于任意添加颜色。转化为国际栅格的精确图形与暖白、红黑版。
2. **墨色错位与自出版精神。** Poznań #98、London #50、Düsseldorf #31 可见粉紫、黄绿、高反差、粗字图与重复纹样。抽取通用做法，仅以原创两层偏移星形、纸条、人物剪纸用于 PLAY ZINE。
3. **轻量留白、标记和线性组织。** Mexico City #75、Lisbon #16、Glasgow #1、Philadelphia #3 的部分画面有细线、浅色与疏密变化；结合 Swiss Grid 信息层级，形成沉静档案式探索。
4. **深底和反差强调。** Edinburgh #73、Kyiv #82、Vienna #38、Los Angeles #28、Milan #6 部分图面有暗色大形与亮色局部。明亮油墨用于聚焦，不使用传统金边黑底。NIGHT SHIFT 原创色板采用电紫、荧光黄绿、暗蓝和半调。

这些观察不是市场偏好统计，样本不是塔罗历史或占卜依据。

## 四款原创实际实现
| 方案 | 网页 | 牌背 | 正面（星星 / 恋人 / 隐士） |
| --- | --- | --- | --- |
| 国际栅格 | 红索引、直角粗规则线、非对称双入口 | 靶心/十字线 | 星+水、相交双圆/心、三角山与灯 |
| 双色错位小志 | 粉黄纸贴、印刷错位、手感边界 | 双层荧光星印 | 剪纸人物/水纹、两人相拥、持灯山路 |
| 静观档案 | 深绿侧书脊、单列编号、细横线 | 观察圆盘与索引格 | 测绘星图、交叠关系图、山路与灯 |
| 夜班双色 | 深底、荧光header、非均分功能栏 | 夜视眼形、点阵 | 夜星、水边、双人剪影、夜山灯光 |

实现位置 public/studio/riso.js。4套全部牌背和3张正面为原创SVG路径、文字、几何，无外部图片或字体依赖；通用fallback只用于未绘制牌占位。未声称78张均已绘制。

## 真实网页检查
同一真实 Node 服务加载 /studio/index.html?style=riso&variant=1..4。真实Chromium 158、Playwright，分别390×844和1280×900检查四款共8个实际页面；每个样品显示5个SVG（hero deck、牌背、3张正面），所有页面无pageerror、无整体水平溢出；点击星星牌均显示背面。4个移动页截图全部人工观看并确认构图和视觉差异。截图位于临时研究目录，未随原始参考照片写入Git。正式产品A/B换肤、真实Safari/iOS设备及78张卡全量生产仍为后续任务。

