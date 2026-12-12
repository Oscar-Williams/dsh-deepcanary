# 更新记录

[English](CHANGELOG.md)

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
