# 开发说明

[English](development.md) · [贡献指南](../CONTRIBUTING.zh-CN.md)

开发环境需要 Node.js `^24.22.3 || >=26.13.1`、npm 以及仓库锁定的 `package-lock.json`，面向 DeepSeek Harness `>=0.3.0-rc.2` 开发和验证。

## 准备源码

```sh
git clone https://github.com/Oscar-Williams/dsh-deepcanary.git
cd dsh-deepcanary
npm ci
```

请将宿主运行时、测试数据目录和认证凭据放在源码仓库之外，并将开发测试配置与日常使用配置完全隔离。

## 测试与构建

修改代码时可按需运行单项测试，提交前运行全量测试与构建：

```sh
npm exec -- vitest run test/v020-features.spec.ts
npm test
npm run build
```

`npm run build` 会编译服务端 TypeScript 且不在 `lib/` 中输出 source map，同时将 `src/client/index.tsx` 打包为 `lib/client.js`。每次改动 `src/` 后必须同步提交更新后的 `lib/`。

## 运行宿主契约测试

将 `DSH_RUNTIME` 指向已安装 `@deepseek-ai/dsh` 0.3.0-rc.2 或更高版本的运行时目录，再运行候选版本综合检查：

```sh
npm run verify:candidate -- --no-cache --runtime /absolute/path/to/dsh-0.3.0-rc.2
```

在 PowerShell 中单独运行某项宿主契约检查：

```powershell
$env:DSH_RUNTIME = "<DSH 运行时目录的绝对路径>"
npm run settings:host
```

完成契约检查后，将安装包安装到隔离测试 profile，分别在 WebUI 与 Windows 桌面版实测界面与通知。具体验收项见 [Web 与桌面端验收](dual-host-acceptance.zh-CN.md)。

## 准备发布包

最终改动完成后执行文档与分发审计：

```sh
npm run verify:docs
npm run verify:distribution
```

提交源码、文档与 `lib/` 后，冻结 `package.json` 对应的发布包：

```sh
node scripts/freeze-local-candidate.mjs 0.2.2-rc.2
```

产物与校验文件保存在 `output/releases/<version>/` 下且不纳入 Git 版本控制，发布流程见[发布清单](release-checklist.zh-CN.md)。
