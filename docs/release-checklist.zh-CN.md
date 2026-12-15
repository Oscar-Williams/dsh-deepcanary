# 发布清单

[English](release-checklist.md) · [开发说明](development.zh-CN.md)

每个发布版本对应唯一一次审核通过的 Git 提交和唯一一份不可变冻结压缩包。

## 发布前准备

1. 完成代码改动与回归修复，执行 `npm run build` 确保 `lib/` 与源码一致。
2. 同步更新中英文 README、更新记录与 `docs/` 文档中的版本号和功能说明。
3. 运行 `npm run verify:candidate -- --no-cache --runtime <0.3.0-rc.2 运行时路径>`，确认类型检查、单元测试、文档检查、分发审计与六项宿主契约全部通过。
4. 提交审核后的源码、文档与 `lib/`。
5. 执行一次 `node scripts/freeze-local-candidate.mjs <version>`，在 `output/releases/<version>/` 下生成冻结 `.tgz` 与校验文件。
6. 将同一份冻结 `.tgz` 安装到隔离的 WebUI 与 Windows 桌面版 `0.3.0-rc.2` 环境中完成双端实测。

## 发布到 GitHub

推送审核后的提交并确认 CI 全绿后再创建 `v<version>` 标签。发布 GitHub Release 时附带中英文变更说明、冻结 `.tgz` 与 `SHA256SUMS`，其中 `-rc.*` 版本标记为 prerelease。

## 发布到 npm

使用显式 dist-tag 直接发布冻结压缩包：

```sh
npm publish output/releases/<version>/dsh-deepcanary-<version>.tgz --tag next --access public
```

发布后核对 npm 下载包的 SHA-256 与本地冻结文件一致，仅在明确决定推广时更新 `latest` 标签。

## 同步社区插件索引

版本公开发布后，及时向 `dshworks/awesome-dsh-plugins` 提交更新，使社区目录中的 `verifiedAgainst` 与说明信息保持最新。
