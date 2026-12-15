<div align="center">

# DeepCanary

**面向 DeepSeek Harness 的原生任务收件箱、实时本地提醒与离席 Webhook 升级插件。**

<p>
  <a href="https://www.npmjs.com/package/dsh-deepcanary"><img src="https://img.shields.io/npm/v/dsh-deepcanary/latest?label=npm&amp;style=flat&amp;color=2563eb" alt="npm 版本"></a>
  <a href="https://github.com/Oscar-Williams/dsh-deepcanary/actions/workflows/ci.yml"><img src="https://github.com/Oscar-Williams/dsh-deepcanary/actions/workflows/ci.yml/badge.svg?branch=main" alt="CI 状态"></a>
  <a href="docs/compatibility.zh-CN.md"><img src="https://img.shields.io/badge/DSH-%3E%3D0.3.0--rc.2-2563eb?style=flat" alt="DSH 兼容性"></a>
  <a href="docs/compatibility.zh-CN.md"><img src="https://img.shields.io/badge/Node-%5E24.22.3%20%7C%7C%20%3E%3D26.13.1-2563eb?style=flat" alt="Node.js 要求"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-16a34a?style=flat" alt="MIT 许可证"></a>
</p>

<p>
  <a href="README.md">English</a> ·
  <strong>简体中文</strong> ·
  <a href="docs/README.zh-CN.md">文档目录</a> ·
  <a href="CHANGELOG.zh-CN.md">更新记录</a> ·
  <a href="https://github.com/Oscar-Williams/dsh-deepcanary/releases">版本下载</a> ·
  <a href="https://www.npmjs.com/package/dsh-deepcanary">npm</a>
</p>

</div>

DeepCanary 持续跟踪 DeepSeek Harness 中的运行会话、子代理、提问审批和后台任务，减少你在多个会话标签页之间反复切换巡检的成本。当任务因等待审批或提问而阻塞时，插件会在原生主视图集中展示、在侧边栏标出对应会话、发送本地通知，并可在离席超时未处理时向外部 Webhook 发送脱敏提醒，同时确保提示词与凭据始终留在本地。

<p align="center">
  <img src="https://raw.githubusercontent.com/Oscar-Williams/dsh-deepcanary/main/assets/deepcanary-panel-zh.png" width="900" alt="DeepCanary 原生主视图展示待处理任务、处理审批跳转按钮与判定依据">
</p>

<p align="center">
  <a href="#核心能力">核心能力</a> ·
  <a href="#安装">安装</a> ·
  <a href="#日常使用">日常使用</a> ·
  <a href="#通知与-webhook">通知与 Webhook</a> ·
  <a href="#开发者指南">开发者指南</a> ·
  <a href="#更新与卸载">更新与卸载</a> ·
  <a href="#兼容性">兼容性</a> ·
  <a href="#常见问题">常见问题</a> ·
  <a href="#隐私与安全">隐私与安全</a>
</p>

---

## 核心能力

| 能力维度 | 说明 |
| --- | --- |
| **确定性告警分级** | 基于 DSH 公开运行时状态将任务信号归类为 **C3** 阻塞待办、**C2** 失败或停滞、**C1** 常规动态与 **C0** 健康运行。 |
| **原生 DSH 界面集成** | 接入 DSH `0.3.0+` 原生双栏主视图、精简跨会话速览抽屉、可选原生会话状态面板活动、行尾 C3/C2 图标、悬停摘要及宿主托管 `@scope` 样式。 |
| **多标签页实时 SSE 同步** | 通过 `GET /api/dsh-deepcanary/events` 推送版本增量事件并保留 ETag 兜底，多个窗口间即时同步状态变更。 |
| **时区免打扰与打断预算** | 支持按 IANA 时区执行静默时段和每小时 C2 打断上限控制，同时保障权威 C3 阻塞事项及时送达。 |
| **离席纯元数据 Webhook** | 超时未处理的 C3 或 C2 以上事项可自动升级至通用 JSON、飞书、钉钉、企业微信、Bark、ntfy、Slack、Discord、Telegram 或 Pushover，支持官方原生加签与二次阶梯升级。 |
| **严格本地隐私边界** | 提示词、对话正文、工具参数、原始报错和凭据绝不写入插件状态文件，也绝不外发至通知或 Webhook。 |

---

## 安装

DeepCanary **0.2.2-rc.2** 面向 DeepSeek Harness `>=0.3.0-rc.2`（WebUI 要求 Node.js `^24.22.3 || >=26.13.1`）。继续使用 DSH `0.2.2-rc.5` 的用户请固定安装 `dsh-deepcanary@0.2.0-rc.3`。尚未安装宿主时请先参考 [DeepSeek Harness 安装说明](https://github.com/deepseek-ai/deepseek-harness#readme)。

### Windows 桌面版

1. 打开**插件 → 添加插件 → 安装第三方插件**。
2. 在包名或地址栏输入 `dsh-deepcanary@0.2.2-rc.2`（DSH `>=0.3.0-rc.2`）或 `dsh-deepcanary@0.2.0-rc.3`（DSH `0.2.2-rc.5`），点击**安装**。
3. 按提示重启 DeepSeek Harness，随后从左侧导航栏或侧边栏底部的快速预览按钮打开 **DeepCanary**。

### WebUI

先停止正在运行的 DSH WebUI 进程，安装插件后再启动服务：

```sh
dsh plugin --profile web add dsh-deepcanary@0.2.2-rc.2 --registry=https://registry.npmjs.org/
dsh web
```

WebUI 启动后，点击左侧导航栏中的 **DeepCanary** 即可进入主视图。

<details>
<summary>使用自定义 DSH_HOME 或其他配置名称</summary>

如果使用了自定义 profile 名称，请将上述命令中的 `web` 替换为对应名称。若平时通过 `DSH_HOME` 指定数据目录，执行 `dsh plugin` 命令前请在当前终端先设置相同的 `DSH_HOME`。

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
<summary>从 GitHub Release 下载离线包安装</summary>

前往 [GitHub 发布页](https://github.com/Oscar-Williams/dsh-deepcanary/releases/tag/v0.2.0-rc.3)下载 `dsh-deepcanary-0.2.0-rc.3.tgz` 与 `SHA256SUMS`，先在下载目录校验文件哈希：

```powershell
Get-FileHash ./dsh-deepcanary-0.2.0-rc.3.tgz -Algorithm SHA256
```

```sh
shasum -a 256 ./dsh-deepcanary-0.2.0-rc.3.tgz
```

WebUI 离线安装时先停止服务，再执行：

```sh
dsh plugin --profile web add ./dsh-deepcanary-0.2.0-rc.3.tgz --registry=https://registry.npmjs.org/
dsh web
```

Windows 桌面版离线安装时，请先启动一次应用完成初始化，再通过**应用 → 退出**彻底关闭应用。进入安装目录下的 `resources/runtime/cli/bin` 打开 PowerShell，如使用自定义 `DSH_HOME` 请先设置环境变量，随后运行：

```powershell
.\dsh.cmd plugin --profile desktop add "<dsh-deepcanary-0.2.0-rc.3.tgz 的完整路径>" --registry=https://registry.npmjs.org/
```

</details>

---

## 日常使用

### 收件箱分类与告警等级

DeepCanary 通过三个视图与四个确定性等级区分真正需要介入的任务和常规动态：

| 视图 | 展示内容 |
| --- | --- |
| **待处理** | 等待审批、等待回答、连续工具失败、疑似停滞以及未处理的执行异常 |
| **稍后** | 你主动设置推迟、等待到期再次提醒的事项 |
| **动态** | 常规完成、上下文压缩以及用户主动取消的任务 |

| 等级 | 触发条件 | 默认投递策略 |
| --- | --- | --- |
| **C3 · 阻塞待办** | DSH 确认存在当前阻塞执行的待审批或待回答请求 | 立即高亮、触发本地通知，支持离席 Webhook 升级 |
| **C2 · 异常提醒** | 连续工具失败循环、活动轮次疑似停滞或异常失败 | 收件箱高亮，受每小时打断预算与静默时段约束 |
| **C1 · 常规动态** | 正常完成、上下文压缩、限时提问续跑或用户主动取消 | 静默记录至动态列表，不弹出打断通知 |
| **C0 · 正常运行** | 正常执行中的健康任务 | 不生成提醒 |

### 侧边栏状态提示与快速预览抽屉

无需切出当前对话界面即可随时掌握后台任务状态：

- **快速预览抽屉**：点击侧边栏底部的 DeepCanary 图标，在当前对话上方直接展开抽屉处理待办事项。
- **侧边栏会话提示**：存在待处理 C3 或 C2 提醒的非空会话会在侧边栏行首显示状态点，鼠标悬停可查看失败或等待摘要，右键菜单提供**在 DeepCanary 中查看**。
- **一键返回会话**：点击事项详情中的主操作按钮，直接切回对应 DSH 会话处理审批或排查异常。

<p align="center">
  <img src="https://raw.githubusercontent.com/Oscar-Williams/dsh-deepcanary/main/assets/deepcanary-drawer-dark-zh.png" width="900" alt="DeepCanary 深色主题下在对话界面上方打开快速预览抽屉">
</p>

### 键盘快捷键

主视图内置单键快捷操作，打开设置弹窗或焦点位于输入框、下拉框时会自动隔离，不会误触：

| 快捷键 | 操作 |
| --- | --- |
| `J` / `K` | 切换下一条或上一条事项 |
| `Enter` | 跳转到关联的 DSH 会话 |
| `E` | 将当前事项标为已处理 |
| `S` | 稍后提醒当前事项 |
| `M` | 静默或取消静默当前事项 1 小时 |
| `/` | 聚焦搜索框 |
| `Esc` | 关闭快速预览抽屉并还原焦点 |

---

## 通知与 Webhook

打开**设置 → DeepCanary**，或点击 DeepCanary 顶栏右上角的设置按钮，即可切换预设或调整投递规则。所有修改均通过 DSH 原生 `ConfigForm` 事务原子保存，并在多标签页并发修改时保留未保存草稿。

<p align="center">
  <img src="https://raw.githubusercontent.com/Oscar-Williams/dsh-deepcanary/main/assets/deepcanary-settings-zh.png" width="900" alt="DeepCanary 原生设置页展示静默时段时区配置与飞书离席 Webhook 推送设置">
</p>

### 内置场景预设

| 预设 | 触发级别 | 每小时 C2 上限 | 停滞检测阈值 | 适用场景 |
| --- | --- | --- | --- | --- |
| **专注模式** | 仅 C3 | `0` | 8 分钟 | 深度编码期间只接收必须审批或回答的阻塞请求 |
| **均衡模式** | C2 与 C3 | `3` | 5 分钟 | 日常多会话并行开发，兼顾阻塞提醒与受控异常告警 |
| **无人值守模式** | C2 与 C3 | `6` | 3 分钟 | 长时间后台托管任务，配合离席 Webhook 升级推送 |

### 时区免打扰

支持设置起止时间与可选的 IANA 时区，例如 `Asia/Shanghai` 或 `America/New_York`，留空则跟随宿主本机时区。免打扰时段内 C2 异常自动收敛到收件箱，C3 阻塞待办仍会及时提醒。

### 离席 Webhook 升级推送

当符合条件的 C3 或 C2 以上事项在设定延迟后仍未处理时，DeepCanary 会自动向目标通道发送一条脱敏元数据通知。若在延迟到期前你已在 DSH 中查看、处理、推迟或解决了该事项，待发定时器会自动取消。

| 通道格式 | 适配说明 |
| --- | --- |
| **Generic JSON** | 标准结构化 JSON，便于对接自建服务或消息桥接 |
| **Feishu / Lark** | 适配飞书与 Lark 自定义机器人 Webhook |
| **DingTalk** | 适配钉钉群自定义机器人 Webhook |
| **WeCom** | 适配企业微信群机器人 Webhook |
| **Bark** | 适配 iOS Bark 推送服务端 |
| **ntfy** | 适配自建或公共 ntfy 主题订阅推送 |

支持填写可选的 **HMAC-SHA256** 签名密钥，发送时自动附带 `X-DeepCanary-Signature-256: sha256=<hex>` 请求头。配置完成后可直接点击**发送脱敏测试推送**验证连通性。

<details>
<summary>查看 Generic JSON 纯元数据 Webhook 载荷示例</summary>

```json
{
  "schemaVersion": 4,
  "source": "dsh-deepcanary",
  "event": "attention.escalation",
  "level": "C3",
  "reasonCode": "HUMAN_APPROVAL_REQUIRED",
  "title": "DeepCanary · Approval required",
  "summary": "A session requires explicit approval before continuing.",
  "waitSeconds": 180,
  "itemId": "att-9f4c2a1b",
  "occurredAt": "2026-12-01T10:15:00.000Z"
}
```

载荷中不包含任何提示词、对话内容、工具参数、原始报错、文件片段或账号凭据。

</details>

---

## 开发者指南

### 已认证宿主接口清单

全部接口均通过 DSH 宿主的 `connection.fetch` 认证通道注册，强制执行同源校验与协议版本 4 乐观并发控制：

| 方法与路径 | 用途 |
| --- | --- |
| `GET /api/dsh-deepcanary/state` | 获取收件箱状态快照，支持弱 `ETag` 与 `304 Not Modified` |
| `GET /api/dsh-deepcanary/events` | 实时 SSE 事件流，推送 `connected` 与 `delta` 版本变更 |
| `POST /api/dsh-deepcanary/action` | 执行幂等状态流转，包括 `seen`、`acknowledge`、`snooze`、`unsnooze`、`mute`、`unmute`、`clear-activity` 与 `notification-claim`，带 `expectedRevision` 校验 |
| `GET /api/dsh-deepcanary/settings` | 返回当前生效的规范化配置，自动脱敏隐藏签名密钥 |
| `POST /api/dsh-deepcanary/webhook/test` | 向 HTTPS 或本机回环地址发送脱敏测试载荷 |
| `GET /api/dsh-deepcanary/health` | 返回插件版本、状态修订号与宿主适配器健康度 |
| `GET /api/dsh-deepcanary/explain?id=...` | 返回单条事项的结构化判定依据 |
| `POST /api/dsh-deepcanary/dry-run` | 在不修改持久化状态的前提下演练告警规则判定 |

### 本地开发与验证命令

```sh
git clone https://github.com/Oscar-Williams/dsh-deepcanary.git
cd dsh-deepcanary
npm ci
npm test
npm run build
npm run verify:docs
npm run verify:distribution
```

如需运行包含 5 项真实 DSH 宿主契约在内的全部 12 项候选验证：

```sh
npm run verify:candidate -- --no-cache --runtime /absolute/path/to/dsh-0.3.0-rc.2
```

完整开发文档见 [docs/README.zh-CN.md](docs/README.zh-CN.md)，包含[架构说明](docs/architecture.zh-CN.md)、[DSH 公开接口](docs/dsh-surface-audit.zh-CN.md)、[开发指南](docs/development.zh-CN.md)、[Web 与桌面测试](docs/dual-host-acceptance.zh-CN.md)与[贡献指南](CONTRIBUTING.zh-CN.md)。

---

## 更新与卸载

- **Windows 桌面版更新**：打开**插件 → 添加插件 → 安装第三方插件**，输入 `dsh-deepcanary@0.2.2-rc.2`（DSH `>=0.3.0-rc.2`）安装后重启生效。
- **WebUI 更新**：

```sh
dsh plugin --profile web add dsh-deepcanary@0.2.2-rc.2 --registry=https://registry.npmjs.org/
```

- **WebUI 卸载**：

```sh
dsh plugin --profile web remove dsh-deepcanary
```

- **Windows 桌面版卸载**：打开**插件**页面，选中 **DeepCanary** 后点击**卸载**。

---

## 兼容性

| DSH 版本 | DeepCanary 版本 | WebUI | Windows 桌面版 | WebUI 所需 Node.js |
| --- | --- | --- | --- | --- |
| `0.3.0-rc.2` | `0.2.2-rc.2` | 已验证 | 官方 Windows 桌面版已验证 | `^24.22.3 \|\| >=26.13.1` |
| `0.2.2-rc.5` | `0.2.0-rc.3`（固定） | 已验证 | 官方应用已验证 | `>=24.9.0` |

插件 `0.2.2-rc.2` 声明 `engines.dsh = ">=0.3.0-rc.2"` 与 `engines.node = "^24.22.3 || >=26.13.1"`。详见[兼容性说明](docs/compatibility.zh-CN.md)与[演进路线](docs/roadmap.zh-CN.md)。

---

## 常见问题

| 现象 | 排查与处理 |
| --- | --- |
| **收不到本地通知** | 请确认浏览器或系统已允许当前 DSH 来源发送通知、系统未开启免打扰，并检查是否受插件静默时段或每小时 C2 打断上限限制。 |
| **保存设置提示冲突** | 其他窗口或进程刚更新了配置。当前未保存草稿会保留，核对后重新点击**保存更改**或点击**放弃更改**即可。 |
| **顶部出现持久化告警** | 请确认运行 DSH 的系统账号对 `profiles/<profile>/state/deepcanary/` 目录具备写入权限，修复后点击**刷新**。写入失败期间插件会暂停本地通知授权。 |
| **Webhook 测试失败** | 请确认接收地址使用 `https://` 或本机回环 `http://`，URL 中未嵌入账号密码，且服务端能在 5 秒内响应。 |

---

## 隐私与安全

DeepCanary 仅将紧凑的运行状态元数据保存在 DSH 数据目录下的 `profiles/<profile>/state/deepcanary/` 中。会话标题与工作区简称仅在浏览器内存中读取展示，不会写入 `inbox.json`。提示词、模型回复、工具参数、原始报错与凭据绝不进入插件持久化文件、本地通知或外发 Webhook。

详细信息见[数据与隐私](docs/security.zh-CN.md)，安全漏洞披露方式见[安全政策](SECURITY.zh-CN.md)。

---

## 致谢

基于 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 与 [Cordis](https://github.com/shigma/cordis) 公开插件体系构建。

## 许可证

[MIT](LICENSE)
