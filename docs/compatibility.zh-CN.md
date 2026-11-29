# 兼容性说明

[English](compatibility.md) · [安装说明](../README.zh-CN.md#安装)

DeepCanary **0.2.0-rc.1** 使用同一个发布包同时支持 WebUI 与 Windows 桌面版。

| DSH 版本 | WebUI | Windows 桌面版 | WebUI 所需 Node.js |
| --- | --- | --- | --- |
| `0.2.2-rc.5` | 已验证 | 官方安装包已验证 | `>=24.9.0` |
| `>=0.2.3-alpha.3` | 公开接口前向兼容 | 计划在 `0.2.3-rc.1` 桌面版发布后跟进 | `>=24.19.0` |

插件声明 `engines.dsh = ">=0.2.2-rc.5"` 与 `engines.node = ">=24.9.0"`。从 `0.2.0-rc.1` 起不再保留对 `0.2.1-rc.5` 与 `0.2.2-alpha.3` 等旧版宿主的兼容逻辑。

为确保未来升级平稳，插件已移除在 DSH `0.2.3-alpha.3` 中删除的 `@deepseek-ai/dsh-client-ui-settings-plugins` 依赖，并将 `@deepseek-ai/schemastery` 设为 `^3.19.0`。

## 界面集成

DeepCanary 直接接入 DSH 0.2.2 及以上版本的原生前端布局：

- 通过 `sidebar.panellist` 与 `main` 注册独立主视图，提供双栏任务列表与详情面板。
- 通过 `sidebar.footer.action` 与 `shell.overlay` 提供轻量快速预览抽屉，无需切换当前会话即可查看待处理提醒。
- 通过 `sidebar.session.row.leading`、`sidebar.session.row.hover` 与 `contextMenus` 在侧边栏会话列表直接展示状态点、悬停摘要和右键查看入口。
- 通过 `settings.section` 与 `settings.section.icon` 提供原生设置页，并基于 `ConfigForm` 乐观并发事务保存配置。

界面验证覆盖浅色与深色主题、窄视口自适应、键盘导航及 Microsoft Edge 200% 缩放。

## 通知与 Webhook

WebUI 通知需要浏览器允许当前 DSH 来源发送通知并保持页面运行；桌面版通知需要应用处于运行状态，完全退出应用后宿主与前端进程均会停止。

在离席场景下，可启用纯元数据 Webhook 升级通知，将超时未处理的 C3 或 C2 以上提醒经 HTTPS 推送到通用 JSON、飞书、钉钉、企业微信、Bark 或 ntfy。

## 宿主升级适配

所有可选宿主服务均按能力探测并随 Cordis 生命周期释放。详细接口清单参见 [DSH 公开接口](dsh-surface-audit.zh-CN.md)。
