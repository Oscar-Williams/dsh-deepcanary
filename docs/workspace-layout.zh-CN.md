# 仓库结构

[English](workspace-layout.md) · [开发说明](development.zh-CN.md)

## 目录说明

| 目录 | 说明 |
| --- | --- |
| `src/` | 插件主服务、宿主适配器、信号提取层、确定性判定核心、SSE 与 Webhook 投递模块以及模块化 TSX 前端 |
| `test/` | 单元测试、生命周期回归与协议校验 |
| `scripts/` | 构建、宿主契约测试、分发审计、浏览器冒烟与冻结发布脚本 |
| `lib/` | 与 `src/` 同步提交的构建产物，不包含 source map |
| `assets/` | README 引用的界面截图 |
| `docs/` | 中英文架构、兼容性、隐私安全与开发文档 |
| `benchmark/` | 策略回归测试输入样本 |
| `output/` | 不纳入 Git 的冻结发布包与本地验证报告 |

宿主运行时、测试 profile、凭据与日常数据目录应全部存放在本仓库之外。

## 运行时与包管理规范

当前开发与验证面向 DeepSeek Harness `>=0.2.2-rc.5` 与 Node.js `>=24.9.0`。本仓库通过 npm 与 `package-lock.json` 管理依赖，DSH 各 profile 则使用宿主自带包管理器完成插件安装。

每个版本仅从干净提交冻结一次至 `output/releases/<version>/`，安装后以冻结包校验值核对落地文件。
