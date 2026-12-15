<div align="center">

# DeepCanary

**面向 DeepSeek Harness 的任务收件箱、实时本地提醒与离桌 Webhook 推送插件。**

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

DeepCanary 会持续留意 DeepSeek Harness 中的运行会话、子代理、审批提问和后台任务，减少你在多个会话间来回切换检查的负担。当任务需要你审批/回答，或出现连续失败与长时间停滞时，DeepCanary 会在原生收件箱汇总、在侧边栏对应会话行尾标出状态、发送本地提醒（带前台防重复打扰），并可在离开电脑超时未处理时通过 Webhook 转发纯状态提醒——所有提示词、对话内容与凭据始终留在本地。

<p align="center">
  <img src="https://raw.githubusercontent.com/Oscar-Williams/dsh-deepcanary/main/assets/deepcanary-panel-zh.png" width="900" alt="DeepCanary 原生主视图展示待处理任务、跳转操作与详情">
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
| **清晰分级降噪** | 基于 DSH 公开运行时状态区分**需确认（C3）**、**异常（C2）**、**常规记录（C1）**与正常运行（C0），避免正常执行过程频繁打扰。 |
| **原生 DSH 界面集成** | 融入 DSH `0.3.0+`：双栏主面板（右上角 `×` / `Esc` 一键返回会话）、左下角紧贴铃铛的自适应速览浮窗、可选会话状态面板联动、侧边栏行尾状态图标、悬停摘要及宿主托管 `@scope` 样式。 |
| **低噪多窗口同步** | 通过 5 秒有界轮转 SSE（`GET /api/dsh-deepcanary/events`）实时同步并保留 ETag 兜底，支持前台可见性去重与同源多标签页协同。 |
| **免打扰与打断上限** | 支持按时区设置免打扰时段和每小时异常提醒上限，常规异常静默收纳，需要你确认的审批和提问仍会及时提醒。 |
| **离桌 Webhook 推送** | 超时未处理的提醒可转发至通用 JSON、飞书 / Lark、钉钉、企业微信、Bark、ntfy、Slack、Discord、Telegram 或 Pushover，支持签名校验与二次补发提醒。 |
| **严格本地隐私边界** | 提示词、对话正文、工具参数、原始报错、本机路径与凭据绝不落盘，也绝不外发至通知或 Webhook。 |

---

## 安装

DeepCanary **0.2.2-rc.2** 面向 DeepSeek Harness `>=0.3.0-rc.2`（WebUI 要求 Node.js `^24.22.3 || >=26.13.1`）。仍在使用 DSH `0.2.2-rc.5` 的用户请固定安装 `dsh-deepcanary@0.2.0-rc.3`。尚未安装宿主时请先参考 [DeepSeek Harness 安装说明](https://github.com/deepseek-ai/deepseek-harness#readme)。

### Windows 桌面版

1. 打开**插件 → 添加插件 → 安装第三方插件**。
2. 输入 `dsh-deepcanary`（或 `dsh-deepcanary@0.2.2-rc.2`，面向 DSH `>=0.3.0-rc.2`；DSH `0.2.2-rc.5` 请输入 `dsh-deepcanary@0.2.0-rc.3`），点击**安装**。
3. 按提示重启 DeepSeek Harness，随后从左侧导航栏或左下角铃铛图标打开 **DeepCanary**。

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

前往 [GitHub 发布页](https://github.com/Oscar-Williams/dsh-deepcanary/releases/tag/v0.2.2-rc.2)下载 `dsh-deepcanary-0.2.2-rc.2.tgz` 与 `SHA256SUMS`，先在下载目录校验文件哈希：

```powershell
Get-FileHash ./dsh-deepcanary-0.2.2-rc.2.tgz -Algorithm SHA256
```

```sh
shasum -a 256 ./dsh-deepcanary-0.2.2-rc.2.tgz
```

WebUI 离线安装时先停止服务，再执行：

```sh
dsh plugin --profile web add ./dsh-deepcanary-0.2.2-rc.2.tgz --registry=https://registry.npmjs.org/
dsh web
```

Windows 桌面版离线安装时，请先启动一次应用完成初始化，再通过**应用 → 退出**彻底关闭应用。进入安装目录下的 `resources/runtime/cli/bin` 打开 PowerShell，如使用自定义 `DSH_HOME` 请先设置环境变量，随后运行：

```powershell
.\dsh.cmd plugin --profile desktop add "<dsh-deepcanary-0.2.2-rc.2.tgz 的完整路径>" --registry=https://registry.npmjs.org/
```

</details>

---

## 日常使用

### 收件箱分类与提醒级别

DeepCanary 用三个页签和四个确定性级别把需要你介入的事项与日常记录分开：

| 页签 | 展示内容 |
| --- | --- |
| **待处理** | 等待审批、等待回答、工具连续失败、空转循环、任务停滞与未处理的执行异常 |
| **稍后** | 你主动推迟、等待到期再次提醒的事项 |
| **记录** | 常规完成、上下文压缩以及你手动停止的任务记录 |

| 级别 | 触发条件 | 默认处理方式 |
| --- | --- | --- |
| **需确认（`C3`）** | DSH 确认存在当前阻塞执行的待审批或待回答请求 | 立即高亮、触发本地通知（带前台去重），支持离桌 Webhook 推送 |
| **异常（`C2`）** | 工具连续失败、重复空转、高频压缩、任务长时间停滞或异常失败 | 收件箱高亮，受每小时异常提醒上限与免打扰时段约束 |
| **记录（`C1`）** | 任务正常完成、自动压缩上下文、限时提问超时续跑或手动停止 | 静默归档到“记录”页签，不弹出打断通知 |
| **静默（`C0`）** | 正常运行中的健康任务 | 不生成提醒 |

### 侧边栏提示与左下角速览浮窗

无需离开当前对话，也能掌握其他会话的状态：

- **左下角速览浮窗**：点击侧边栏底部的铃铛图标，直接在图标上方弹出紧凑浮窗查看待处理事项；点击外部区域、`×`、再次点击铃铛或按 `Esc` 均可关闭。
- **侧边栏行尾提示**：存在待处理事项的会话会在行尾显示状态图标（需确认优先），鼠标悬停可看摘要，右键菜单提供**在 DeepCanary 中查看**。
- **一键跳转与返回**：点击任意事项的主操作按钮直接回到对应会话；在 DeepCanary 主面板点击右上角 `×` 或按 `Esc` 即可回到当前对话。

<p align="center">
  <img src="https://raw.githubusercontent.com/Oscar-Williams/dsh-deepcanary/main/assets/deepcanary-drawer-dark-zh.png" width="900" alt="DeepCanary 深色主题下的速览视图">
</p>

### 键盘快捷键

主面板支持单键快捷操作，在输入框打字或打开弹窗时自动暂停，也可点击标题栏键盘图标随时查看：

| 快捷键 | 操作 |
| --- | --- |
| `J` / `K` | 切换下一条或上一条事项 |
| `Enter` | 打开关联的 DSH 会话 |
| `E` | 标为已处理 |
| `S` | 稍后提醒 |
| `M` | 静默或取消静默 1 小时 |
| `/` | 聚焦搜索框 |
| `Esc` | 依次关闭浮层、清空搜索或返回当前会话 |

---

## 通知与 Webhook

打开**设置 → DeepCanary**，或点击 DeepCanary 标题栏右上角的设置图标，即可切换提醒模式或调整规则。所有修改均通过 DSH 原生 `ConfigForm` 事务原子保存，多窗口同时修改时会保留你的未保存草稿。

<p align="center">
  <img src="https://raw.githubusercontent.com/Oscar-Williams/dsh-deepcanary/main/assets/deepcanary-settings-zh.png" width="900" alt="DeepCanary 原生设置页展示提醒模式、免打扰时段与离桌推送配置">
</p>

### 内置提醒模式

| 模式 | 提醒范围 | 每小时异常上限 | 停滞检测 | 适用场景 |
| --- | --- | --- | --- | --- |
| **专注** | 仅需确认 | `0` | 8 分钟 | 深度编码期间，只在必须审批或回答时提醒 |
| **平衡** | 需确认与异常 | `3` | 5 分钟 | 日常多会话并行，兼顾阻塞提醒与受控异常告警 |
| **值守** | 需确认与异常 | `6` | 3 分钟 | 长时后台任务托管，更快检测卡顿并开启离桌推送 |

### 免打扰时段

开启**免打扰时段**后，可设置起止时间与可选时区（如 `Asia/Shanghai`、`America/New_York`，留空则跟随系统时区）。免打扰期间暂停常规异常弹窗，需要你确认的审批和提问仍会提醒。

### 离桌 Webhook 推送

当符合条件的提醒超过设定延迟仍未处理时，DeepCanary 会自动向目标通道发送一条仅含状态元数据的消息；若在延迟到期前你已在 DSH 中查看、处理、推迟或解决了该事项，待发推送会自动取消。可选开启再次提醒间隔（仍未处理时最多补发 2 次）。

| 推送通道 | 适配说明 |
| --- | --- |
| **通用 JSON** | 标准结构化 JSON，便于对接自建服务或自动化桥接 |
| **飞书 / Lark** | 适配飞书与 Lark 自定义机器人 Webhook，支持签名校验 |
| **钉钉** | 适配钉钉群自定义机器人 Webhook，支持加签 |
| **企业微信** | 适配企业微信群机器人 Webhook |
| **Bark** | 适配 iOS Bark 推送服务端 |
| **ntfy** | 适配自建或公共 ntfy 主题推送 |
| **Slack** | 适配 Slack Incoming Webhook |
| **Discord** | 适配 Discord Webhook |
| **Telegram** | 适配 Telegram Bot `sendMessage` 接口 |
| **Pushover** | 适配 Pushover 推送接口 |

支持填写可选的 **HMAC-SHA256** 签名密钥（通用通道自动附带 `X-DeepCanary-Signature-256: sha256=<hex>` 请求头，受支持平台使用对应官方签名方式）。配置完成后可直接点击**发送测试消息**验证连通性。

<details>
<summary>查看通用 JSON 纯元数据 Webhook 载荷示例</summary>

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
  "occurredAt": "2026-12-16T10:15:00.000Z"
}
```

载荷中不包含任何提示词、对话内容、工具参数、原始报错、本地目录路径或账号凭据。

</details>

---

## 开发者指南

### 已认证宿主接口清单

全部接口均通过 DSH 宿主的 `connection.fetch` 认证通道注册，强制执行同源校验与协议版本 4 乐观并发控制：

| 方法与路径 | 用途 |
| --- | --- |
| `GET /api/dsh-deepcanary/state` | 获取收件箱状态快照，支持弱 `ETag`（`304 Not Modified`）并对 Webhook 地址做来源级脱敏 |
| `GET /api/dsh-deepcanary/events` | 5 秒有界轮转 SSE 事件流，推送 `connected`、`delta` 与 `rotate` 帧（兼容桌面版更新排空锁） |
| `POST /api/dsh-deepcanary/action` | 执行幂等状态流转（`seen`、`acknowledge`、`snooze`、`unsnooze`、`mute`、`unmute`、`clear-activity`、`notification-claim`），带 `expectedRevision` 校验 |
| `GET /api/dsh-deepcanary/settings` | 返回当前生效的规范化配置，脱敏 Webhook 地址并隐藏签名密钥 |
| `POST /api/dsh-deepcanary/webhook/test` | 单次有界测试推送（≤ 4.5 秒，禁止重定向，拒绝内网/元数据 SSRF 地址） |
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

如需运行包含 6 项真实 DSH `0.3.0-rc.2` 宿主契约在内的全部 12 项无缓存候选验证：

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
| **收不到本地通知** | 请确认浏览器或系统已允许 DSH 发送通知、系统未开启免打扰，并检查是否受免打扰时段、前台防重复或每小时异常提醒上限限制。 |
| **保存设置提示冲突** | 其他窗口或进程刚更新了配置。你的未保存修改会保留，确认后重新点击**保存更改**或点击**放弃修改**即可。 |
| **状态栏出现写入异常** | 请确认运行 DSH 的系统账号对 `profiles/<profile>/state/deepcanary/` 目录具备写入权限，修复后点击**刷新状态**。写入异常期间会暂停本地通知授权。 |
| **Webhook 测试失败** | 请确认接收地址使用公网 `https://`（或本机回环测试 `http://`），URL 中未嵌入账号密码、未指向内网/元数据地址或重定向，且服务端能在 4.5 秒内响应。 |

---

## 隐私与安全

DeepCanary 仅将紧凑的运行状态元数据保存在 DSH 数据目录下的 `profiles/<profile>/state/deepcanary/` 中。会话标题与工作区别名仅在浏览器内存中读取展示，不会写入 `inbox.json`。提示词、模型回复、工具参数、原始报错、本机目录路径与凭据绝不进入插件持久化文件、本地通知或外发 Webhook。

详细信息见[数据与隐私](docs/security.zh-CN.md)，安全漏洞披露方式见[安全政策](SECURITY.zh-CN.md)。

---

## 致谢

基于 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 与 [Cordis](https://github.com/shigma/cordis) 公开插件体系构建。

## 许可证

[MIT](LICENSE)
