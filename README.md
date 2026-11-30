# pi-herdr

[`@itc-steve/pi-herdr`](https://www.npmjs.com/package/@itc-steve/pi-herdr) 2.0.3 的 vendor 副本，内容与上游最后一版完全一致，未做任何修改。

上游作者在 2026 年 11 月底把包从 npm unpublish、删除了 GitHub 仓库，npm 账号一并注销，没有留下任何声明。上游已无任何公开仓库，这个仓库不是 fork，是从 npmmirror（淘宝镜像）缓存的官方 tarball 固化而来，作为 pi 的 git 安装源继续使用。包名保留上游 scope `@itc-steve`，以示代码归属。

## 来源与完整性

- 版本：2.0.3，上游最后一个版本，2026-11-18 发布
- tarball 来源：npmmirror 缓存的 registry.npmjs.org 官方产物（上游 unpublish 前同步）
- tarball sha256：`7ae0e30f8aa05caaea58acdcec1fa185c1b5ba07f56e902a208993d9726fdb75`
- 上游原始文档：[README.upstream.md](./README.upstream.md)、[CHANGELOG.md](./CHANGELOG.md)

## 安装（走 git，不走 npm）

```bash
pi install git:github.com/yzqzy/pi-herdr
```

pi 会直接 clone 本仓库到 `~/.pi/agent/git/github.com/yzqzy/pi-herdr` 并按 `package.json` 里的 `pi` manifest 加载扩展和技能，全程不碰 npm registry。

从 npm 源迁移过来的，先移除旧源再装：

```bash
pi remove npm:@itc-steve/pi-herdr
pi install git:github.com/yzqzy/pi-herdr
```

## 更新方式

- 改动在本地编辑、commit、push 到本仓库即可
- pi 侧跑 `pi update --extensions`（或重启 pi / `/reload`），会 fetch 并 reset 到 main
- pi 的 clone 目录会被 reset 到远端，**不要**直接改 `~/.pi/agent/git/` 下面的副本，改了会被覆盖

## 维护策略

冻结使用，不主动开发。只在两种情况下动代码：

1. pi 大版本升级破坏了扩展 API（当前要求 pi 1.5.0+、Node 22.19+）
2. herdr / herdr-core 协议变更导致 core 适配层失效

上游消失后，生态里的同类项目（需要迁移时再评估）：[boadij/pi-herdsman](https://github.com/boadij/pi-herdsman)、[giuseppecrj/pi-herdr-agents](https://github.com/giuseppecrj/pi-herdr-agents)、[0xRichardH/pi-herdr-subagents](https://github.com/0xRichardH/pi-herdr-subagents)。
