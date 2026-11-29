# 数据与隐私

[English](security.md) · [安全政策](../SECURITY.zh-CN.md) · [文档目录](README.zh-CN.md)

## 本地存储范围

默认情况下，DeepCanary 将元数据保存在 DSH 数据目录下的 `profiles/<profile>/state/deepcanary/` 中：

- `inbox.json` 仅保存提醒状态、时间戳、用于回跳的会话标识、任务引用、稍后计划、打断预算、投递账本和精简的近期变化时间线。
- `suppressions.json` 保存你主动静音的 C1 提醒类型。
- 会话标题与工作区目录简称仅在浏览器内存中从 DSH 目录实时读取，不写入磁盘。提示词、对话正文、工具参数、模型回复、凭据和原始报错均不会写入插件状态或通知。

由于会话标识和时间戳仍会反映本地工作时段，请妥善保护你的 DSH 数据目录权限。

## 接口认证、SSE 与 Webhook 边界

所有 `/api/dsh-deepcanary/*` HTTP 与 SSE 路由均通过 DSH 宿主的 `connection.fetch.register` 注册，继承宿主认证与同源校验。JSON 写入请求体上限为 32,000 字节，并强制校验协议版本与预期数据版本号。

启用离席 Webhook 升级通知时遵循以下约束：

- 仅允许 `https://` 地址以及本机回环测试用的 `http://` 地址，拒绝在 URL 中嵌入账号密码。
- 外发载荷仅包含告警等级、原因码、标准摘要标题、等待时长和匿名标识，绝不附带对话或代码内容。
- 签名密钥保存在 DSH 用户设置层，不会在 `GET /api/dsh-deepcanary/settings` 响应或外发载荷中回显。

如果本地写入失败，请检查目录写权限并在界面中点击**刷新**。持久化异常期间插件会暂停本地通知授权。

如需报告安全漏洞，请使用[安全政策](../SECURITY.zh-CN.md)中的私密渠道。
