# 万象塔罗后端设计与验收

## 运行

Node 24 原生 HTTP/ESM + 少量 CJS 模块，零安装依赖。运行 `node server.js`，默认监听 127.0.0.1:3000，可通过 HOST、PORT 环境变量调整。服务端采用进程内匿名会话，期限为创建后 24 小时，重启清除；最多 5,000 会话。DELETE /api/session 可主动删除会话数据。没有用户数据库、外部分析服务，也不将咨询内容写入控制台日志。

## AI / 本地规则模式

不配置模型时，明确标为「规则演示 · 尚未连接语言模型」。本地规则能完成问题分类、一次规则澄清、牌阵推荐、结合牌义的模板解读和追问，但并非生成式 AI，不保证逐条个性化。两个原创 Skill：quick_read_v1「灵感指引」、deep_consult_v1「专属咨询」。

配置 OpenAI 兼容 API：
- `TAROT_API_KEY`（或 OPENAI_API_KEY）
- `TAROT_MODEL`（或 OPENAI_MODEL）
- `TAROT_API_BASE`（或 OPENAI_BASE_URL；默认 https://api.openai.com/v1）
- 接口 POST /chat/completions（需要支持 response_format:json_object），服务端保管密钥，请不要提交密钥。
- 发给外部模型的字段：当前问题、用户补充的上下文、已抽牌和牌位的必要知识条目、已计算的命盘符号字段（太阳星座、太阳象征、八字柱；不直接发送出生日期、出生时间、出生城市、性别等原始表单字段）。追问还附带同一会话上一解读与最多 4 轮对话历史。用户自由文本可能主动含个人信息；启用外部模型前应在用户侧清楚告知数据流与服务商保留政策。
- 生成结果必须完全匹配锁定牌的 ID、中文名、方向、牌位，错误重试一次；仍错误或超时则回退规则解读，牌组保持不变。外部模型内容无法经过确定性验证保障一切安全和真实陈述，线上发布前还需要人工风险评审和针对服务商的测试。

云机没有模型密钥和模型名，本次仅验证真实的本地规则流程与对接协议，不宣称已接通、调用或验证外部 LLM。

## API（JSON）

| 方法 | 路径 | 请求字段 | 返回关键字段 |
| --- | --- | --- | --- |
| GET | /api/status | - | engine、modelConfigured、chartCapabilities |
| GET | /api/spreads | - | spreads: [{id,name,slots}] |
| GET | /api/cards | - | 78 张知识卡元数据 |
| POST | /api/session | mode: A/B | sessionId, mode, phase |
| POST | /api/intent | sessionId, question, 可选 profile、mode、topic、clarification、skipClarification、cardCount | question, topic, spread, reply, needsClarification, blocked |
| POST | /api/shuffle | sessionId, 可选 spreadId、reversed | deckId, positions, slots, spread |
| POST | /api/confirm | sessionId, deckId, positions 或 random:true | drawId, cards（ID、中文名、suit、rank、方向、牌位、关键词） |
| POST | /api/reading | sessionId, drawId, 可选 mode、profile | engine, opening, overall, cardReadings, synthesis, reflection, chart, followups |
| POST | /api/followup | sessionId, question | reply, engine, drawId |
| POST | /api/chart | profile | sunSign, bazi, notes, missing, timezone |
| DELETE | /api/session?sessionId=... | - | deleted:true |

出生 profile：consent:true、birthDate（公历 YYYY-MM-DD）、birthTime（HH:mm）、timeUnknown、birthCity、timezone（可指定 IANA）、nickname、currentCity、gender；字段均可缺失，未明确 consent 不使用个人资料。

所有错误 JSON {error:string}；不允许跨会话读牌；使用随机不可预测会话标识，但无账户/持久化体系，适用于匿名 MVP。静态服务仅公开 public 下允许的扩展名。

## 知识库、抽牌和随机性

- data/cards.txt 含 78 个唯一 ID：大阿卡那 22 张及四花色各 14 张，每张包含中文名、英文名、象征、正位/逆位关键词与四主题指引。以传统 RWS 为参考编写原创短语，未经塔罗专家逐条审核，不应当作已通过专家校验的专业知识库。无未经授权 UP 主文案或音频。
- server/knowledge.cjs 以 ID+方向+主题精确检索，并依据场景构造方向解释。四主题 × 78 × 2 可产生 624 条组合指引，但并非 624 条逐一人工录入的完整独立解读。
- 6 个牌阵 single/time/relationship/choice/self/five，五张牌仅 B。组合原则基于牌位及花色，不穷举牌组合。
- 使用 Node crypto.randomInt 的 Fisher–Yates 均匀洗牌，随机无放回。启用逆位时每张牌独立 1/2 概率。手选只返回牌背位置；确认后生成锁定 drawId，重复提交同 deckId 返回同样的牌与方向；锁定后不能洗牌。A 转 B 通过同 session/drawId 以 mode B 重新解读。
- 会话阶段同时在后端验证：未确认问题、澄清尚未完成、高风险问题、无效或锁定牌组都拒绝继续抽牌。风险识别采用有限关键词与语义规则，不是完整安全分类器。

## 星座、四柱计算

Vendored MIT 项目：
- lunar-javascript 1.8.3，https://github.com/6tail/lunar-javascript ，保留原始 JS 和 LICENSE。依据节气和历法计算干支柱，立春年界、节气月界、零时换日（sect=2），仅支持已经确定为 Asia/Shanghai、中国大陆 UTC+8 民用钟表时间的出生资料，不采用真太阳时。历史夏令时/其他时区的八字不展示，未知出生时间省略时柱及节气边界不确定柱。
- astronomy-engine 2.1.19，https://github.com/cosinekitty/astronomy ，保留原始 JS 与 MIT 许可。使用 SunPosition 的热带黄道黄经分段计算太阳星座；Intl 时区组件转换为实际 UTC 时刻，重复/跳过的 DST 时段不会凭空决定时刻。地点短名单涵盖常见城市，其他可用 IANA 时区；未知时区/时间保守包围整个可能时段，不确定交界省略星座。
- 没有计算上升星座、全星盘、相位、大运、流年；不会用语言模型补造。支持 1901–2100 公历入参，出生日期不能在未来。不同传统流派的计算口径可能不同。

## 测试

执行 `node --test server/tests/backend.test.cjs`。覆盖 78 卡条目和 624 个检索组合、RWS 牌阵数量、历法包参考例、2000-01-01、2024 立春前后、春分黄道边界、未知出生时间、纽约 DST 时间空缺、未同意生辰、分类和风险路由。另实测原生 HTTP 的 B 澄清、洗牌、抽牌幂等、解读、追问和删除会话。当前测试不是全量 200 年边界校验，也未有真实用户反馈、专家复核或外部语言模型调用。
