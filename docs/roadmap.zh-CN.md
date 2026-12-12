# 演进路线

[English](roadmap.md)

DeepCanary 的核心目标是让开发者放心托管长时 DeepSeek Harness 任务，在真正需要人工介入时第一时间触达，并直接回到对应会话。

## 0.2.1-rc.1 – 0.2.1-rc.2（面向 DSH 0.3.0-rc.1）已交付能力

- 适配基线升级至 DeepSeek Harness `>=0.3.0-rc.1`、Node.js `^24.22.3 || >=26.13.1`、Cordis `~4.2.0` 与 React `19.3.x`（DSH `0.2.2-rc.5` 存量用户固定使用 `0.2.0-rc.3`）。
- 通过标准模块元数据 `meta().stylesheets` 交付客户端样式并支持宿主托管 `@scope` 样式隔离，彻底移除手动 DOM 注入。
- 侧边栏标记迁移至 `sidebar.session.row.trailing`（仅 C3/C2，C3 优先），可选接入原生会话状态面板 `sessionPanelActivities`，精简左下角 `QuickPeekDrawer` 为独立于主视图筛选状态的跨会话速览抽屉，并接入基于 `layout.panelInfo`、`sessions.retainInfo`、`uiSession.sessionStatus` 与同源多标签页 `BroadcastChannel` 的前台可见性去重。
- 闭环本地与离席体验：系统通知点击直达活动会话不抢焦点、已处理事项自动回收桌面残留通知、零权限标签页标题计数与可选 Web Audio 合成轻提示音兜底；离席 Webhook 支持飞书/钉钉原生加签、Slack/Discord/Telegram/Pushover 预设、可选安全工作区名、二次阶梯升级、重启剩余延迟补发、指数退避重试与 UI 失败告警。
- 落地零正文 `TOOL_SPIN_LOOP` 空转循环与 `COMPACTION_CHURN` 高频压缩止损检测、后台任务结束后静默挂死归因、同父会话子代理失败折叠与父终结级联收敛、长运行里程碑完成提醒、工作区筛选与安全策略覆盖、远程移动端单手触控优化、`auto-resume`/`timeline`/`agent-team` 只读事件适配，以及受控只读扩展接口 `ctx.deepcanary`。
- 提问投影切换至 `getProjections(session, ['userQuestions'])` 并校验单元停更与水位，补齐 `run_code`/`cua_*`/`document_*` 长时工具识别与结构化 `errorCode` 归因，全部五项宿主契约迁移至 `@deepseek-ai/dsh-session-store`、`@deepseek-ai/dsh-session-data-persisted` 与 `@deepseek-ai/dsh-host-authentication-token`。

## 0.2.0-rc.1 – 0.2.0-rc.3 已交付能力

- 适配基线升级至 DeepSeek Harness `>=0.2.2-rc.5` 与 Node.js `>=24.9.0`，并提前移除 `0.2.3-alpha.3` 中废弃的插件设置依赖。
- 采用模块化 React TSX 与 DSH 原生主题令牌重写前端界面，提供原生主视图、快速预览抽屉、侧边栏会话状态点、悬停摘要与右键菜单。
- 新增 `GET /api/dsh-deepcanary/events` 实时 SSE 推送通道，消除轮询延迟。
- 新增离席纯元数据 Webhook 升级通知，覆盖通用 JSON、飞书、钉钉、企业微信、Bark 与 ntfy，支持 HMAC-SHA256 签名与在线测试。
- 修复 `quietHours.timeZone` 时区失效缺陷，完成 O(1) 增量事件归约、按会话索引自动化追踪与本地宿主端口失活探针。

## 核心定位与克制边界

DeepCanary 聚焦高可靠、低噪声的决策级注意力收件箱，区别于无状态弹窗音效插件与全量正文 IM 聊天桥接：

- **跨重启决策级收件箱**：在多会话、多子代理、后台自动化与宿主重启场景下持久保留待处理的 C3 审批、C3 提问以及 C2 连续失败与停滞。
- **确定性噪声治理**：通过同因归并、滚动小时预算、仅权威等级升级才再次触达、IANA 时区静默时段、会话级静默与稍后提醒流转抑制提醒疲劳。
- **纯元数据离席升级**：仅在本地超时无人响应时通过 Webhook 外发最小结构化元数据，绝不外发提示词、对话正文、工具参数或原始报错文本。
- **原生集成与只读边界**：严格遵循 DSH 原生主题令牌与公开扩展契约，不向模型上下文注入提示词，不代为审批权限，不修改宿主二进制。

## 近期规划（`0.2.x` 主线）

以具体事项为核心推进，不设固定时间表：

| 事项 | 目标范围 |
| --- | --- |
| DSH `0.3.0` 桌面端双端验收与 `next` 通道准备 | 待官方 Windows 桌面版 `0.3.0` 发布后以同一份冻结包完成双端验收，获授权后先经 npm `next` 发布，保留旧版 `latest` 入口 |
| 按工作区分组筛选与差异化策略 | 按 DSH 工作区标识分组和过滤待办事项，支持按工作区覆盖静默规则与离席升级权重 |
| 多智能体与后台任务协同深化 | 接入 `@deepseek-ai/dsh-agent-team` 公开事件，增强对具名子代理、侧栏会话、重启续跑（`session-auto-resume`）与定时调度的协同 |
| 离席升级路由与渠道打磨 | 支持按级别或工作区路由至不同 Webhook 目标，强化投递失败可见性与 Slack、Discord 预设模板 |

## 长期规划（DSH `0.2.3-rc.1+` 至 `1.0.0`）

待 DeepSeek Harness `0.2.3-rc.1` 成为包含官方桌面端在内的主流渠道后，逐步对接宿主新能力并演进为生态级注意力协调层：

| 事项 | 目标范围 |
| --- | --- |
| 与 `0.2.3` 原生 UI 及时间线协同 | 订阅 `ui-session-status` 在前台浏览目标会话时抑制冗余提醒，接入 `ui-session-panel` 内联状态控制，消费 `experimental/timeline` 结构化阻塞阶段且不落盘对话正文 |
| 复用宿主原生 IM 与远程移动巡检 | 在宿主已配置官方 IM 连接器时探索复用公开消息通道发送脱敏离席提醒，并优化 `remote-connection` 下的移动端窄屏巡检体验 |
| 官方桌面原生通知与窗口唤回 | 待 DSH 开放官方插件级 Electron 通知与窗口聚焦 IPC 契约后第一时间接入 |
| 开放只读扩展契约 `ctx.deepcanary` | 向其他社区插件暴露受控元数据上报与状态订阅接口，统一复用 DeepCanary 的分级、静默、预算与离席升级管道 |
| 多实例只读聚合与 `1.0.0` 准入 | 面向桌面端、WSL2 与远程 Linux 多套 DSH 实例探索只读元数据汇总视角；连续跨越至少两个 DSH 次版本无破坏性回退并完成长稳验证后发布 `1.0.0` |

已发布变更见[更新记录](../CHANGELOG.zh-CN.md)，开发流程见[开发说明](development.zh-CN.md)。
