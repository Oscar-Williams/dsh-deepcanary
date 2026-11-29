<h1 align="center">DeepCanary</h1>

<p align="center">面向 DeepSeek Harness 的任务收件箱、实时本地提醒与离席 Webhook 升级插件。</p>

<p align="center">
  <a href="https://www.npmjs.com/package/dsh-deepcanary"><img src="https://img.shields.io/npm/v/dsh-deepcanary/latest?label=npm&amp;color=2563eb" alt="npm 版本"></a>
  <a href="https://github.com/Oscar-Williams/dsh-deepcanary/actions/workflows/ci.yml"><img src="https://github.com/Oscar-Williams/dsh-deepcanary/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI"></a>
  <a href="docs/compatibility.zh-CN.md"><img src="https://img.shields.io/badge/DSH-%3E%3D0.2.2--rc.5-2563eb" alt="DSH 兼容性"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-2563eb" alt="MIT 许可证"></a>
</p>

<p align="center"><a href="README.md">English</a> · <a href="docs/README.zh-CN.md">文档目录</a> · <a href="CHANGELOG.zh-CN.md">更新记录</a> · <a href="https://github.com/Oscar-Williams/dsh-deepcanary/releases">版本下载</a></p>

DeepCanary 将 DeepSeek Harness 中的任务状态归类为**待处理**、**稍后**和**动态**。当后台或长时任务需要你审批或回答问题时，插件会在侧边栏标记会话、在原生主视图中集中呈现、发送浏览器或桌面通知，并在超时未处理时通过 Webhook 将纯元数据提醒推送到手机或即时通讯工具。

<p align="center"><img src="assets/deepcanary-panel-zh.png" width="880" alt="DeepCanary 原生主视图任务列表与详情"></p>

[安装](#安装) · [使用](#使用) · [通知与 Webhook](#通知与-webhook) · [更新与卸载](#更新与卸载) · [兼容性](#兼容性) · [常见问题](#常见问题) · [隐私与安全](#隐私与安全) · [参与开发](#参与开发) · [致谢](#致谢) · [许可证](#许可证)

## 安装

DeepCanary **0.2.0-rc.1** 面向 DeepSeek Harness `>=0.2.2-rc.5`，同时支持 WebUI 与 Windows 桌面版。WebUI 需要 Node.js `>=24.9.0`，Windows 桌面版自带运行时。宿主安装步骤参见 [DeepSeek Harness 安装说明](https://github.com/deepseek-ai/deepseek-harness#readme)。

### Windows 桌面版

1. 打开**插件 → 添加插件 → 安装第三方插件**。
2. 在**包名或地址**中输入 `dsh-deepcanary@0.2.0-rc.1`，点击**安装**。
3. 按提示重启 DeepSeek Harness，随后可从左侧边栏导航列表或底栏快速预览按钮打开 **DeepCanary**。

### WebUI

先停止正在运行的 DSH WebUI 进程，然后在终端执行以下命令：

```sh
dsh plugin --profile web add dsh-deepcanary@0.2.0-rc.1 --registry=https://registry.npmjs.org/
dsh web
```

启动 WebUI 后，从左侧边栏打开 **DeepCanary**。

<details>
<summary>使用自定义 DSH 数据目录或配置名称</summary>

如果平时使用其他配置名称，将上面命令中的 `web` 替换为对应名称。如果启动 DSH 时指定了 `DSH_HOME`，在安装、更新或卸载插件前先在当前终端将 `DSH_HOME` 设为同一个目录。

PowerShell：

```powershell
$env:DSH_HOME = "<现有 DSH 数据目录>"
```

Bash 或 Zsh：

```sh
export DSH_HOME="<现有 DSH 数据目录>"
```

</details>

<details>
<summary>使用 GitHub Release 下载的安装包</summary>

从 [GitHub 发布页](https://github.com/Oscar-Williams/dsh-deepcanary/releases/tag/v0.2.0-rc.1)下载 `.tgz` 安装包和 `SHA256SUMS`，在下载目录校验哈希值：

```powershell
Get-FileHash ./dsh-deepcanary-0.2.0-rc.1.tgz -Algorithm SHA256
```

```sh
shasum -a 256 ./dsh-deepcanary-0.2.0-rc.1.tgz
```

安装到 WebUI 时先停止服务，再运行：

```sh
dsh plugin --profile web add ./dsh-deepcanary-0.2.0-rc.1.tgz --registry=https://registry.npmjs.org/
dsh web
```

安装到 Windows 桌面版时，先打开一次应用完成配置初始化，再选择**应用 → 退出**。在安装目录下的 `resources/runtime/cli/bin` 中打开 PowerShell，如使用了自定义 `DSH_HOME` 请先设置环境变量，再执行：

```powershell
.\dsh.cmd plugin --profile desktop add "<dsh-deepcanary-0.2.0-rc.1.tgz 的完整路径>" --registry=https://registry.npmjs.org/
```

</details>

## 使用

| 分类 | 显示内容 |
| --- | --- |
| **待处理** | 等待审批、等待回答、连续工具失败、疑似停滞以及未处理的执行异常 |
| **稍后** | 已主动推迟、等待到期再次提醒的事项 |
| **动态** | 常规完成、上下文压缩以及用户主动取消的任务 |

DeepCanary 直接接入 DSH 0.2.2 及以上版本的原生布局：

- **原生主视图**：在左侧边栏点击 **DeepCanary** 进入双栏主视图，左侧筛选与搜索事项，右侧查看关键上下文、最近变化时间线和可折叠的判定依据。
- **快速预览抽屉**：点击侧边栏底部入口，可在不离开当前对话的前提下快速查看并处理提醒。
- **会话列表状态提示**：存在待处理 C3 或 C2 提醒的会话会在侧边栏行首显示状态点，悬停可查看摘要，右键菜单提供**在 DeepCanary 中查看**。
- **键盘操作**：按 `J` 或 `K` 切换事项，按 `Enter` 跳转到对应会话，按 `S` 稍后提醒，按 `E` 标记已处理，按 `/` 聚焦搜索框，按 `Esc` 关闭抽屉。

## 通知与 Webhook

打开**设置 → DeepCanary**，可直接选用预设或按需微调：

- **场景预设**：提供**专注模式**、**均衡模式**和**无人值守模式**，分别对应仅提醒阻塞事项、兼顾阻塞与失败告警，以及缩短停滞检测周期并配合 Webhook 离席升级。
- **本地通知**：浏览器和桌面版通知需要授予当前来源通知权限并保持宿主运行。点击通知后会聚焦 DSH 并跳转到对应会话与提醒。
- **时区免打扰**：支持设置起止时间与可选的 IANA 时区，例如 `Asia/Shanghai` 或 `America/New_York`。免打扰时段内 C2 提醒会收敛至收件箱，C3 阻塞等待仍保持及时通知。
- **离席 Webhook 升级**：当 C3 或 C2 以上事项在设定延迟后仍未处理时，自动向 **通用 JSON**、**飞书**、**钉钉**、**企业微信**、**Bark** 或 **ntfy** 推送提醒。支持通过 `X-DeepCanary-Signature-256` 请求头附带 HMAC-SHA256 签名，并在设置页内置**发送测试通知**按钮用于即时验证连通性。Webhook 仅发送告警级别、原因码、等待时长与匿名引用等元数据，绝不外发提示词、对话正文、工具参数或凭据。

## 更新与卸载

Windows 桌面版可在**插件 → 添加插件 → 安装第三方插件**中输入新版本号安装后重启生效。WebUI 升级命令如下：

```sh
dsh plugin --profile web add dsh-deepcanary@0.2.0-rc.1 --registry=https://registry.npmjs.org/
```

WebUI 卸载命令：

```sh
dsh plugin --profile web remove dsh-deepcanary
```

Windows 桌面版可在**插件**页面选中 **DeepCanary** 后点击**卸载**。

## 兼容性

DeepCanary **0.2.0-rc.1** 要求 DSH `>=0.2.2-rc.5` 与 Node.js `>=24.9.0`，同一发布包同时适配 WebUI 与 Windows 桌面版，并已移除对 DSH `0.2.3-alpha.3` 中废弃设置的依赖，便于后续平滑升级。完整验证范围与公开接口清单见[兼容性说明](docs/compatibility.zh-CN.md)与[DSH 公开接口](docs/dsh-surface-audit.zh-CN.md)。

## 常见问题

- **收不到本地通知**：请确认浏览器或系统已允许 DSH 来源发送通知、系统未开启免打扰模式，且当前未受插件免打扰时段或每小时 C2 打断上限限制。
- **保存设置时提示冲突**：说明其他页面或进程刚更新了设置。当前未保存的草稿会完整保留，确认后可重新点击**保存更改**或点击**放弃更改**。
- **顶部出现持久化告警**：请检查运行 DSH 的账号对 `profiles/<profile>/state/deepcanary/` 目录是否具备写入权限，修复后点击**刷新**。写入失败期间插件会暂停本地通知授权以避免重复轰炸。
- **Webhook 测试失败**：请确认地址使用 `https://` 或本机回环 `http://`，未在 URL 中内嵌账号密码，且目标服务能在 5 秒内返回响应。

## 隐私与安全

DeepCanary 的本地元数据默认保存在 DSH 数据目录下的 `profiles/<profile>/state/deepcanary/` 中。提示词、对话正文、工具参数、原始报错与凭据不会写入 `inbox.json`，也不会出现在本地通知或 Webhook 载荷中。所有 `/api/dsh-deepcanary/*` 接口均受 DSH 宿主认证与同源校验保护。详见[数据与隐私](docs/security.zh-CN.md)和[安全政策](SECURITY.zh-CN.md)。

## 参与开发

欢迎提交问题反馈、文档翻译和聚焦的代码改进，参见[贡献指南](CONTRIBUTING.zh-CN.md)与[开发说明](docs/development.zh-CN.md)。

## 致谢

感谢 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 与 [Cordis](https://github.com/shigma/cordis) 生态提供的公开插件扩展能力。

## 许可证

[MIT](LICENSE)
