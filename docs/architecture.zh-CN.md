# 架构说明

[English](architecture.md) · [文档目录](README.zh-CN.md)

DeepCanary 按数据流划分为宿主适配层、信号提取层、确定性判定核心、投递策略层和原生前端视图。适配层读取 DSH 公开状态，核心层统一计算告警等级与动作，前端通过认证接口与 SSE 实时同步展示。

```mermaid
flowchart LR
  Host["DSH 宿主运行时"] --> Adapters["适配层 (会话 / 子代理 / 作业 / 提问)"]
  Adapters --> Core["确定性核心 (判定 / 去重 / 投递策略)"]
  Core --> Store["MetadataStore (原子写入与单写者锁)"]
  Core --> Bus["CanaryEventBus (SSE 实时流)"]
  Core --> Webhook["WebhookDispatcher (离席延迟升级)"]
  Store --> Routes["已认证路由 (/api/dsh-deepcanary/*)"]
  Bus --> Client["CanaryController 与原生 React TSX 视图"]
  Routes --> Client
```

## 任务标识与增量状态归约

每条受监控任务拥有独立的 `taskRef` 与 `executionGeneration`。子代理父子关系和后台作业归属用于关联上下文，而 fork 会话保留独立身份；每次人工审批或提问拥有独立的 `humanActionRef`，互不误关。

序列号水位线用于隔离不同执行轮次并拒绝过期回调，fork 继承的历史事件不会重复触发提醒。

`ContextDshAdapter` 对连续序列号的 `session/event` 采用 O(1) 增量折叠，仅在首次发现会话或检测到序列缺口时回退到全量 `snapshotEvents()` 重建。`AutomationTracker` 按会话 ID 建立索引，避免无关会话触发冗余扫描。

## 注意力分级

| 等级 | 判定依据 |
| --- | --- |
| C3 | 存在当前权威的阻塞式审批或提问，任务无法继续 |
| C2 | 观测到连续工具失败、疑似停滞或异常中止，需要排查 |
| C1 | 常规完成、上下文压缩或用户主动取消等动态信息 |
| C0 | 正常执行中的健康任务，不产生打扰 |

限时提问基于 DSH 的用户提问投影判定：阻塞期间为 C3，超时续跑后降级为 C1；用户显式取消的任务静默进入动态，不触发打断通知。

## 持久化、协议与投递

`MetadataStore` 采用原子写入保存 schema 2 状态并兼容从 schema 1 迁移，完整保留稍后提醒、通知代次、去重窗口、打断预算、投递账本与最近变化时间线。

状态目录按 DSH profile 与插件实例隔离，由单写者文件锁保护；`StateWritePump` 串行落盘，对高频非关键写入自动合并，对关键状态变更立即落盘。

协议版本 4 的写入接口要求携带 `requestId`、`schemaVersion` 与 `expectedRevision`。重复提交返回幂等回执，过期版本返回 HTTP 409 并提示前端刷新。

投递策略按 IANA 时区精确计算 `quietHours.timeZone` 与每小时 C2 打断预算。`CanaryEventBus` 通过 `GET /api/dsh-deepcanary/events` 推送 SSE 增量事件，前端实时更新；`WebhookDispatcher` 为超时未处理的 C3 或 C2 以上事项调度离席 Webhook 升级，并在用户本地查看、处理或会话恢复时自动取消待发定时器。

## 前端结构

前端采用模块化 React TSX 组件并完全复用 DSH 原生主题令牌 `--dsw-alias-*` 与 `--dsh-font-*`。`CanaryController` 负责 SSE 订阅、ETag 兜底、跨标签页单代次通知认领，以及仅在内存中关联 DSH 会话标题与工作区简称，不将任何标题写入本地磁盘。

完整集成接口清单见 [DSH 公开接口](dsh-surface-audit.zh-CN.md)。
