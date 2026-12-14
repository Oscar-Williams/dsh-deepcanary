# DSH 公开接口清单

[English](dsh-surface-audit.md) · [架构说明](architecture.zh-CN.md)

DeepCanary 面向 DeepSeek Harness `>=0.3.0-rc.2` 的 WebUI 与 Windows 桌面版，所有宿主契约脚本通过 `DSH_RUNTIME` 指定实际运行时目录执行验证。

| 宿主接口 | DeepCanary 用途 |
| --- | --- |
| Session 存储与生命周期 | 连续 `session/event` 增量折叠、启动期 `snapshotEvents()` 对账、轮次结束态与会话标识保留 |
| 用户提问与审批投影 | 基于 `getProjections(session, ['userQuestions'])` 与 `meta.userQuestions` 停更/水位校验的权威追踪 |
| Job Registry | 观测后台任务归属、运行状态、活跃时间戳与结束态 |
| Agent 与子代理事件 | 关联父子会话与终端执行异常 |
| Automation 计划目录 | 按会话索引关联定时触发交付与实际执行轮次 |
| Settings 与 ConfigForm | 读取动态配置并提交带版本号校验的设置变更事务 |
| Connection Fetch | 注册受宿主认证保护的 `/api/dsh-deepcanary/*` 接口与 SSE 流，限制写入体上限为 32,000 字节 |
| Session 导航服务 | 校验当前会话目录目标并切换到对应 DSH 会话 |
| 原生界面插槽 | `sidebar.panellist`、`main`、`sidebar.footer.action`、`shell.overlay`、`sidebar.session.row.trailing`、`sidebar.session.row.hover`、`conversation.session.panel.activity.item.actions`、`settings.section` 与 `settings.section.icon` |
| 原生会话面板与状态服务 | 可选 `sessionPanelActivities`（当前会话 C3/C2 或静默项，`showOnIsland: false`，只读）与可选 `uiSession` / `uiSession.sessionStatus` 前台可见性去重 |
| 宿主托管样式 | 模块元数据 `meta().stylesheets` 支持默认模式与 `@scope` 样式隔离模式 |
| 统一右键菜单 | 通过 `contextMenus.register` 为会话行提供快捷查看入口 |
| Cordis 生命周期 Effect | 随插件卸载自动清理订阅、定时器并刷盘待写状态 |

插件刻意移除了 `@deepseek-ai/dsh-client-ui-settings-plugins`，以直接兼容在 DSH `0.2.3-alpha.3` 中删除该包的宿主。

## HTTP 与 SSE 传输层

所有 `/api/dsh-deepcanary/` 路由均通过宿主认证的 `connection.fetch.register` 注册：

- `GET /api/dsh-deepcanary/state`：支持弱 ETag 协商
- `GET /api/dsh-deepcanary/events`：实时推送 SSE 版本增量事件
- `GET /api/dsh-deepcanary/settings` 与 `GET /api/dsh-deepcanary/health`
- `GET /api/dsh-deepcanary/explain` 与 `POST /api/dsh-deepcanary/dry-run`
- `POST /api/dsh-deepcanary/action`：使用协议版本 4 校验请求标识与版本号
- `POST /api/dsh-deepcanary/webhook/test`：执行纯元数据 Webhook 连通性校验

Windows 桌面版经由 `dsh-app://app` 来源复用完全相同的认证路由。
