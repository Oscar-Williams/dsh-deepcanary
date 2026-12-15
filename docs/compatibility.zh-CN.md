# 兼容性说明

[English](compatibility.md) · [安装说明](../README.zh-CN.md#安装)

DeepCanary **0.2.2-rc.2** 面向 DeepSeek Harness `>=0.3.0-rc.2` 的 WebUI 与 Windows 桌面版。

| DSH 版本 | DeepCanary 版本 | WebUI | Windows 桌面版 | WebUI 所需 Node.js |
| --- | --- | --- | --- | --- |
| `0.3.0-rc.2` | `0.2.2-rc.2` | 已验证 | 官方 Windows 桌面版已验证 | `^24.22.3 \|\| >=26.13.1` |
| `0.2.2-rc.5` | `0.2.0-rc.3` | 已验证 | 官方安装包已验证 | `>=24.9.0` |

插件声明 `engines.dsh = ">=0.3.0-rc.2"` 与 `engines.node = "^24.22.3 || >=26.13.1"`。停留在 DSH `0.2.2-rc.5` 的用户请继续固定使用 `dsh-deepcanary@0.2.0-rc.3`。

## 界面集成

DeepCanary 直接接入 DSH 0.3.0 及以上版本的原生前端布局：

- 通过 `sidebar.panellist` 与 `main` 注册独立主视图，提供双栏任务列表与详情面板，并支持右上角 `×` 与 `Esc` 返回会话。
- 通过 `sidebar.footer.action` 与 `shell.overlay` 提供紧贴左下角铃铛上方的自适应速览浮窗（自动避让桌面版标题栏窗口控制按钮），独立于主视图的搜索和页签状态。
- 通过 `sidebar.session.row.trailing`（仅 C3/C2，C3 优先）、`sidebar.session.row.hover`、可选的原生 `sessionPanelActivities` 及 `contextMenus` 与宿主原生界面协同。
- 通过 `settings.section` 与 `settings.section.icon` 提供原生设置页，并通过 `meta().stylesheets` 交付宿主托管的 `@scope` 样式。

界面验证覆盖浅色与深色主题、窄视口自适应、键盘导航、Microsoft Edge 200% 缩放与官方 Windows 桌面客户端。

## 通知与 Webhook

WebUI 通知需要浏览器允许当前 DSH 来源发送通知并保持页面运行；桌面版通知需要应用处于运行状态，完全退出应用后宿主与前端进程均会停止。

在离席场景下，可启用纯元数据 Webhook 升级通知，将超时未处理的 C3 或 C2 以上提醒经公网 HTTPS（或显式本机回环测试地址）推送到通用 JSON、飞书、钉钉、企业微信、Bark、ntfy、Slack、Discord、Telegram 或 Pushover；禁止自动跟随重定向，且绝不外发提示词、对话正文或原始目录路径。

## 宿主升级适配

所有可选宿主服务均按能力探测并随 Cordis 生命周期释放；5 秒有界 SSE 轮转与有界同步测试请求时限确保与桌面版 10 秒更新排空锁兼容。详细接口清单参见 [DSH 公开接口](dsh-surface-audit.zh-CN.md)。
