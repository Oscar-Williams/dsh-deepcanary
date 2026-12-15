# Web 与桌面端验收

[English](dual-host-acceptance.md) · [开发说明](development.zh-CN.md)

请使用独立的测试 `DSH_HOME` 及隔离的 `web` 与 `desktop` 配置进行验收，避免影响日常数据。将同一份冻结 `.tgz` 安装到运行 DeepSeek Harness `0.3.0-rc.2` 的 WebUI 与 Windows 桌面版中分别验证。

## 安装与冷启动

确认宿主正常安装压缩包、冷启动后成功激活 DeepCanary，且 `GET /api/dsh-deepcanary/health` 与界面展示的版本号一致；核对已安装的 `lib/` 文件与冻结 `.tgz` 哈希一致。

## 核心检查项

| 检查领域 | 验证内容 |
| --- | --- |
| 原生主视图与速览浮窗 | 验证左侧栏主视图入口（含右上角 `×` 与 `Esc` 返回会话）与左下角铃铛速览浮窗（不与桌面版标题栏重叠、点击外部及 `Esc` 关闭并还原焦点） |
| 侧边栏状态提示 | 核对存在待处理事项的会话行尾显示状态图标、悬停摘要以及右键菜单快捷跳转 |
| SSE 实时推送 | 确认 `GET /api/dsh-deepcanary/events` 建连成功并在状态变化时即时更新界面 |
| 人工阻塞与恢复 | 验证审批与提问触发、超时降级、回答关闭与点击回跳对应会话 |
| 设置与 Webhook | 测试场景预设、`quietHours.timeZone`、并发保存冲突提示，以及使用本机回环服务验证 Webhook 测试接口 |
| 主题与缩放 | 覆盖浅色主题、深色主题、窄窗口与 Microsoft Edge 200% 缩放 |
| 认证与同源保护 | 验证未认证访问 `/api/dsh-deepcanary/*` 返回 HTTP 401，非法 Origin 返回 HTTP 403 |

## 本地保存验收产物

测试回执、截图、运行日志与临时数据目录均应保留在 Git 仓库之外，分享排障信息前移除私密字段。
