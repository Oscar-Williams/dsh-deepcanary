# 更新记录

[English](CHANGELOG.md)

## 0.2.2-rc.2 — 2026-12-16

基于 Windows 桌面版 DSH `0.3.0-rc.2` 实机验收完成交互关闭、定位防遮挡与界面文案全面打磨：

- **全界面一致的关闭与返回交互**：
  - DeepCanary 主面板右上角新增返回会话关闭按钮（`×`，调用 `ctx.layout.selectPanel(null)`），并补齐分层 `Esc` 返回逻辑（浮层 → 搜索 → 窄屏详情 → 返回会话）。
  - 为速览浮窗、状态浮层、快捷键浮层与稍后提醒菜单补齐点击外部关闭，配合再次点击铃铛图标切换开关，避免任何浮层滞留。
- **修复桌面版标题栏遮挡**：
  - 将左下角铃铛触发的速览浮窗由右上角全高抽屉改为紧贴铃铛上方的自适应紧凑浮窗，并依据宿主 `--dsh-frame-top-clearance` / `--dsh-windows-titlebar-height` 动态限高，彻底消除与 Windows 桌面版右上角 `- ☐ ×` 窗口按钮重叠的问题。
- **面向用户的去“AI味”视觉与双语文案重构**：
  - 空状态由左右双栏重复提示收口为居中单栏极简空态；页签计数为 `0` 时自动隐藏；移除底部常驻口号与快捷键条，将快捷键收纳至标题栏可选弹出卡片。
  - 主界面筛选器、徽标与速览摘要以“需确认 / 异常”等自然文案替代内部 `C3 / C2` 术语（内部级别与命中规则保留在折叠的“技术详情”中）。
  - 全面优化设置页：采用原生风格拨动开关（Toggle Switch）、为“免打扰时段”和“离桌推送”增加按需展开、对齐双列表单与辅助说明、修正桌面端窗口标题措辞，并完整汉化所有推送通道与子代理阈值选项。

## 0.2.2-rc.1 — 2026-12-15

面向 DeepSeek Harness `>=0.3.0-rc.2`（WebUI 与 Windows 桌面版）的首个公开预发布版本（合并内部过渡候选 `0.2.1-rc.1`～`0.2.1-rc.3` 全部能力，并完成五项 P0 隐私、权威证据、投递与构建加固）：

- **纯元数据隐私与只读边界加固（P0-1）**：
  - 在 `judgeSignal`、`safeVerdict`、持久化、`ctx.deepcanary` 与离席 Webhook 全链路强制采用封闭枚举文案，彻底阻断自由正文与旧版 `feedback.note` 进入账本、HTTP 响应或外发内容。
  - 公开 `/state` 与 `/settings` 响应不再暴露完整 `webhook.url`（仅返回 `configured` 与仅含来源的 `maskedTarget`），拒绝内网/链路本地/元数据 SSRF 目标，防止更换测试 URL 时泄漏原密钥；离席工作区标签仅允许显式授权的 `workspaceAlias`；系统通知正文不再携带原始会话标题或目录名。
  - 收紧 `ctx.deepcanary`：禁止外部上报 `HOST_STALL_RECOVERED`、校验已知 `sessionId`、按来源限额（每来源最多 20 项活跃待办）、返回深拷贝只读结果并隔离异常订阅监听器。
- **C3 权威证据门槛与按请求级去重（P0-2）**：
  - 将运行时 C3 严格限定于 `approval/asked`（即便 `toolName` 为 `ask_user_question` 仍归类为审批）与权威 `userQuestions` 投影（`state === 'open'`），彻底杜绝通用 `humanNeeded` 布尔标记或裸工具调用误升 C3。
  - 统一对实时与恢复 C3 核验具体请求归属，并修复同会话并发多个 C3 请求时仅凭不透明宿主键误抑制兄弟请求的问题。
- **DSH `0.3.0-rc.2` 真实压缩与 Team 契约校准（P0-3）**：
  - 在 `ContextDshAdapter` 内按 `compactionId` 统一结算压缩：单次 `start + summary + 成功 end` 只计一次（排除 `turn: null` 手动压缩、失败压缩、事件重放及单独计数的 `compaction/prune`），修复单次压缩触发 `COMPACTION_CHURN` 误报。
  - 删除臆测事件名，按 `0.3.0-rc.2` 真实 `team/task` v2 结构校验且绝不访问禁止的正文/负责人字段，忽略历史 `team/member.failed` 记录。
- **投递撤销、测试请求时限与有界 SSE 加固（P0-4）**：
  - 调度型 Webhook 支持在禁用、改址、已查看、解决、取消或卸载时通过 `AbortController` 立即中止等待与在途请求，每次尝试前动态复核最新配置与策略资格；禁止被静默/预算降级为 `INBOX`/`DIGEST` 的 C2 绕行外发；强制 `redirect: 'error'` 并校验飞书/钉钉/企微/Telegram/Pushover 业务返回码；同步测试接口 `POST /webhook/test` 严格单次发送（总时限 ≤ 4.5s）且所有 POST 读体限 2s，避免阻塞桌面版 10 秒更新排空锁。
  - 加固 5 秒有界 SSE 流：显式发送 `event: rotate` 帧、正常关闭移除 `abort` 监听器、`clear()` 与超额淘汰主动关流、背压合并且断慢读者；前端校验内容类型与握手/轮转帧、区分异常 EOF 与 `503` 退避、支持可见 150ms / 隐藏 2s 轮转与切回即时唤醒，并对通知领取互斥与跟踪集合加界。
- **客户端重复加载安全、DSH `0.3.0-rc.2` 基线与发布门禁（P0-5）**：
  - `lib/client.js` 外层包裹 IIFE，彻底消除同上下文重复执行报 `const` 重复声明的风险；合并 `uiSession` 与 `uiSession.sessionStatus` 注入作用域；修复 `TabTitleBadge` 在未接管标题时误剥离宿主数字前缀的问题；详情卡活跃项等待时长改为自首次阻塞 `firstOccurredAt` 起算；主收件箱增加 Webhook 失败横幅与前往设置入口。
  - 全部 20 个 `@deepseek-ai/dsh-*` 开发依赖、`engines.dsh`（`>=0.3.0-rc.2`）、GitHub CI 与候选门禁脚本统一升级至 `0.3.0-rc.2`，新增 `--no-cache` 冷跑验证、严格包清单校验与客户端重复执行门禁。

## 0.2.1-rc.3 — 2026-12-15（内部过渡候选）

- 修复与 DeepSeek Harness 桌面版应用内更新器的并发阻塞问题：DSH 桌面版更新锁（`installDesktopUpdateTaskControl`）会在 10 秒内等待所有进行中的 `connection/request` 排空，旧版永不结束的 SSE 长连接会导致 `desktop update: task inspection timed out`。现将 `GET /api/dsh-deepcanary/events` 调整为每 5 秒优雅轮转关闭（`maxLifetimeMs = 5000`），前端在正常 EOF 后 150ms 无感重连并通过 `connected` 帧对齐最新 revision，既保持实时推送又彻底消除更新超时。
- 已完成对 DSH `0.3.0-rc.2` 的 12/12 全量候选门禁与双端兼容验证。

## 0.2.1-rc.2 — 2026-12-13

- **短期 P0 痛点全量闭环**：
  - 修复点击浏览器系统通知回跳活动会话时的抢焦点 Bug：`handleNotificationClick` 在 `openSession` 成功后停留在目标会话（`layout.selectPanel(null)` 并标记 `seen`），仅在原会话关闭/不可达时回退到主收件箱。
  - 新增过期系统通知自动回收：事项经 SSE 或状态刷新变为已处理/已恢复/已静默后，自动调用 `notif.close()` 清理桌面残留通知。
  - 新增同源多标签页前台可见性协同（`TabPresenceCoordinator` / `BroadcastChannel`）：当标签页 A 正聚焦查看某会话的审批或对话时，后台标签页 B 自动跳过重复弹窗，且绝不关闭事项或撤销离席升级。
  - 新增三层渐进式本地触达：浏览器标签页标题未读前缀（`tabTitleBadge`，退出自动还原）、可选纯 Web Audio 合成轻提示音（`soundEnabled`，零外部音频文件，遵守静默时段与前台去重），以及系统弹窗正文补齐 `[工作区名]` 上下文。
  - 离席 Webhook 工业级加固：对齐飞书（body `timestamp+sign`）与钉钉（query `timestamp+sign`）官方原生加签，新增 `slack` / `discord` / `telegram` / `pushover` 渠道预设，支持可选安全工作区目录名/别名（`webhook.includeWorkspaceLabel`，绝不传完整路径）、二次阶梯升级（`webhook.secondEscalationMinutes`）、宿主重启按剩余延迟补发、指数退避重试及界面显式失败告警。
- **中期防空转、子代理折叠与决策体验升级**：
  - 新增零正文确定性“静默空转 / 烧 Token 循环”检测（`TOOL_SPIN_LOOP`：单工具或二元交替连续 6 次重复）与高频上下文压缩抖动检测（`COMPACTION_CHURN`：10 分钟内 ≥ 3 次），并强化后台任务结束后的静默挂死归因。
  - 同父会话子代理的 C2 连续失败/空转按 `parentSessionId` 自动折叠归并，父会话结束或销毁时自动级联收敛非活跃子代理的陈旧 C2 告警。
  - 新增可选长运行根任务里程碑完成提醒（`milestoneCompletionMinutes`）、工作区级安全策略覆盖（`workspacePolicies`：`normal`/`priority`/`quiet` 与别名）、主收件箱工作区筛选器、决策简报标签及 DSH `0.3.0` 远程移动端单手触控布局优化。
- **长期生态扩展底座**：
  - 开放受控只读扩展契约 `ctx.deepcanary`（`reportSignal` / `getSnapshot` / `getStatus` / `subscribe`），允许社区插件统一接入 DeepCanary 的分级、静默、预算与离席升级管道，严格封顶外部权威等级为 `derived`（绝不允许伪造 C3）并拦截敏感内容。
  - 兼容监听 DSH `0.3.0` 的 `auto-resume/*`、`timeline/phase` 与 `team/task-*` 结构化只读事件。

## 0.2.1-rc.1 — 2026-12-12

- 将宿主适配基线升级至 DeepSeek Harness `>=0.3.0-rc.1`、Node.js `^24.22.3 || >=26.13.1`、Cordis `~4.2.0` 与 React `19.3.x`。继续停留在 DSH `0.2.2-rc.5` 的用户固定使用 `dsh-deepcanary@0.2.0-rc.3`。
- 客户端构建改为通过标准模块元数据 `meta().stylesheets` 输出样式并移除手动 `document.head` 注入，原生支持 DSH `0.3.0` 宿主管理的 `@scope` 样式隔离且读取样式不触发模块工厂。
- 将侧边栏会话行标记由 `sidebar.session.row.leading` 迁移至 `sidebar.session.row.trailing`，避免审批、运行或未读时被宿主原生状态点替换；仅显示 C3/C2 且 C3 优先，具备独立几何形状与无障碍标签。
- 可选接入 DSH `0.3.0` 原生会话状态面板 `sessionPanelActivities` 与行尾静默/取消静默操作（仅当前会话有活跃 C3/C2 或静默项时显示，`showOnIsland: false`，严守只读不提供 `onStop`），同时将左下角 `QuickPeekDrawer` 精简为独立于主收件箱标签/搜索状态的跨会话 C3/C2 速览抽屉。
- 接入基于 `layout.panelInfo`、`sessions.retainInfo` 及可选 `uiSession` / `uiSession.sessionStatus` 的前台可见性去重：仅在本页可见聚焦、主视图确在目标对话且确认匹配请求已呈现时于领取前跳过本端重复弹窗，切到插件页或审阅页不漏报，共享已读绝不关闭待办或撤销离席升级。
- 将提问投影读取升级为 `getProjections(session, ['userQuestions'])`，严格校验 `meta.userQuestions` 注册状态、错误标志与事件水位，停更或过期投影不误发 C3 也不误判已解决。
- 扩展长时工具识别覆盖 DSH `0.3.0` 的 `run_code`、`cua_run_code`、`cua_*` 与 `document_*` 工具，新增脱敏结构化 `errorCode`/`errorName` 解析避免单次 `INVALID_TOOL_ARGUMENTS` 误升级，加固全部 Cordis 4.2 监听异常隔离与离席 Webhook 发送前复核。
- 完成全部五项宿主契约脚本向 `@deepseek-ai/dsh-session-store`、`@deepseek-ai/dsh-session-data-persisted` 与 `@deepseek-ai/dsh-host-authentication-token` 的迁移（含鉴权 SSE 流检查）。

## 0.2.0-rc.3 — 2026-12-01

- 全面优化 `README.md` 与 `README.zh-CN.md`，补齐核心能力总览、分级与工作流说明、快捷键对照、纯元数据 Webhook 载荷示例及开发者接口参考表，并更新浅色主视图、深色快速预览抽屉与原生设置页三组双语高清截图，确保 GitHub 与 npm 页面均正常展示。
- 按用户与开发者视角重组 `docs/README.md` 和 `docs/README.zh-CN.md`，并在中英文架构文档中补充 Mermaid 数据流架构图。
- 修复 `scripts/distribution-audit.mjs` 在 `npm pack --dry-run` 下继承环境变量导致打包校验失败的问题，并加固 `scripts/ci-browser-smoke.mjs` 在全新 DSH profile 下对引导弹窗的关闭逻辑。

## 0.2.0-rc.2 — 2026-12-01

- 将 `quietHours.timeZone` 与 `webhook.url` 的配置校验由带闭包的 `Schema.transform` 替换为纯可序列化的 Schemastery 正则约束，修复设置页在刷新页面后因客户端反序列化失败回退为默认值的问题。
- 移除 `scripts/build-client.mjs` 对打包产物逐行缩进的后处理，修复 esbuild 多行模板字符串被注入多余空格导致实时 SSE 帧分隔解析失效的问题，并在 `CanaryController` 中增加并发刷新合并机制，保障多标签页即时同步。
- 在前端插件 `inject` 列表中补齐 `layout` 依赖，并移除会话右键菜单 `run` 回调中对菜单关闭 `AbortSignal` 的误拦截，确保从快速预览抽屉与会话右键菜单都能正常打开原生主视图。
- 支持对仍保留在 DSH 会话目录中的历史会话启用主操作跳转按钮，并在从主视图跳转会话时自动切回对话界面。
- 为用户点击稍后提醒、标为已处理、静默与取消静默补充 HTTP 409 瞬时版本冲突下的自动刷新与单次安全重试，避免与后台通知认领并发时丢失操作。
- 修复顶栏设置按钮在 WebUI 下的快捷键触发逻辑，分别匹配 WebUI 的 `Ctrl+Alt+,` 与桌面端的 `Ctrl+,`。
- 隔离主视图键盘快捷键，避免在打开设置弹窗或操作下拉框时误触发底层收件箱操作，并补充窗口缩放时的响应式单栏切换监听。
- 更新 `scripts/verify-installed-candidate.mjs` 以兼容 schema 版本 3 的本地候选清单。

## 0.2.0-rc.1 — 2026-11-30

- 将适配基线升级至 DeepSeek Harness `>=0.2.2-rc.5` 与 Node.js `>=24.9.0`，清理针对旧版 `0.2.1-rc.5` 与 `0.2.2-alpha.3` 的兼容分支，并移除在 `0.2.3-alpha.3` 中废弃的 `@deepseek-ai/dsh-client-ui-settings-plugins` 依赖以保证后续平滑演进。
- 采用模块化 React TSX 与 DSH 原生主题变量重写前端界面，新增原生主视图入口、轻量快速预览抽屉、侧边栏会话行状态点、悬停摘要以及右键快捷查看菜单。
- 新增 `GET /api/dsh-deepcanary/events` 实时 SSE 增量推送通道并保留 ETag 兜底机制，消除原先 3 秒轮询延迟。
- 新增离席纯元数据 Webhook 升级通知，内置通用 JSON、飞书、钉钉、企业微信、Bark 与 ntfy 六种格式，支持 HMAC-SHA256 签名、超时升级与本地处理自动取消，并提供即时连通性测试接口。
- 修复 `quietHours.timeZone` 时区未在投递策略生效的缺陷、消除只读查询触发冗余落盘的问题、改为动态读取设置命名空间，并补齐本地宿主端口失活的真实探针告警。
- 将会话事件归约优化为连续序列号下的 O(1) 增量折叠，并为自动化运行记录建立按会话索引。
- 移除实验性常驻 Supervisor、内测遥测子系统、旧版 YAML 迁移逻辑及构建产物中的 source map，包体大幅精简。

## 0.1.9-rc.1 — 2026-11-04

- Windows 桌面版和 WebUI 可通过 npm 安装当前版本。GitHub 提供安装包和校验值。
- 明确 DSH 与 Node.js 要求、自定义数据目录、通知设置及保存失败后的恢复步骤。
- 更新贡献指南和安全说明，补充包搜索关键词，移除重复的 README 入口和截图说明文件。

## 0.1.8-rc.4 — 2026-11-04

- 通过 GitHub 预发布交付 0.1.8 界面与可靠性改进，同一个包支持 RC5、alpha.3 的 WebUI 和 Windows 桌面版。
- 重写现行中英文用户与贡献文档，补充安全政策、隐私说明、明确的 Release 安装命令和项目致谢。
- 将 `js-yaml` 更新至 4.3.2，修复旧版 YAML 解析中的拒绝服务漏洞。
- 本地验收记录与评测报告不再放入公开文档和包中，源码仓库保留回归所需样本。

## 0.1.8-rc.3

- 重写中英文安装说明，明确 WebUI 与桌面 profile、首次使用、通知、更新和常见问题。
- 更新兼容性、公开接口、测试与路线图文档，按实际运行范围说明桌面通知。
- 完成 Edge 实际 200% 缩放和 Web 后台通知、点击回跳、问答闭合检查。任务与提醒行为沿用 rc.2。

## 0.1.8-rc.2

- 用户主动取消任务后，保留在动态中，不发送打断或恢复提示。原因不明的中止仍为 C2，携带 `ABORTED` 错误码的执行失败仍按失败处理。
- 保留 rc.1 的界面、持久化提醒与原生导航能力。

## 0.1.8-rc.1

- 同一个包与界面支持 DSH 0.2.2-alpha.3 和 0.2.1-rc.5，后续版本按开放范围准入。
- 新增待处理、稍后和动态视图，支持列表详情分栏、标题栏拖动、八方向缩放、停靠、分栏调整及键盘与触控操作，布局保存在当前设备。
- 区分执行代次、独立人工事项、子任务与 Job 归属，以及自动化发生项与接收边界；排除 fork 历史轮次和过期回调。
- 重启后保留独立审批。限时提问区分阻塞、继续等待和已接收回答；断线与普通失败保持 C2。
- 迁移至状态 schema 2 和客户端协议 3，保留稍后提醒、预算与认领。隔离过期操作，保持单写者，合并存储，并在写入失败后暂停通知授权。
- 容量达到上限时优先保留人工事项与计划提醒，并保留未读宿主水位。原始工具失败文本不进入元数据和通知摘要。
- 提供集中验证与冻结入口，统一包清单、内容检查和哈希计算。

更早版本的原始记录见 [English changelog](CHANGELOG.md) 中的历史条目。
