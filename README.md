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

## 本地补丁（相对上游 2.0.3）

上游消失前最后一版有两个多项目并发场景下的缺陷，在本副本修掉（2026-11-30，v2.0.4）：

1. **跨 space 静默读**（`src/herdr/tool.ts`）：按 label 解析 pane 时，原来的兜底是搜索全部 workspace，label 全局唯一时会静默命中别的项目的 pane。现在：显式 `workspace=` 参数优先；否则先在调用方当前 workspace 内解析（每次调用时从会话自己的 `HERDR_PANE_ID` 动态取，无硬编码）；仅当本 space 内解析不到才回退全局搜索，且跨 space 命中会在输出前加一行 `[cross-space: '<label>' resolved in workspace '<名字>']`，不再静默。另：列表里 UI 焦点 pane 不再和 `(current)` 混用，分开标 `(focused)`。
2. **派任务串 run**（`src/runs.ts`）：`sessionDir`（默认 `~/.pi/agent/herd`）是全机共享的，`.active` 指针却是全局唯一文件，A 项目 `herd run create` 之后，B 项目不显式带 `run=` 的派任务会落进 A 的 run。现在 active 指针按调用方 cwd 动态生成（`.active.<路径slug>-<hash>`），各项目各指各的 run；新建 run 时把 cwd 记进 `meta.json` 备查。没有对应指针时报错会提示 `herd run create / use`，并列出已知 run。

迁移：老的全局 `.active` 文件不再读取，各项目首次派任务前跑一次 `herd run use <已有run id>`（或 `herd run create`）即可。

## 维护策略

冻结使用，不主动开发。除下面两类情况外，只在缺陷影响正确性时动代码（见「本地补丁」）：

1. pi 大版本升级破坏了扩展 API（当前要求 pi 1.5.0+、Node 22.19+）
2. herdr / herdr-core 协议变更导致 core 适配层失效

上游消失后，生态里的同类项目（需要迁移时再评估）：[boadij/pi-herdsman](https://github.com/boadij/pi-herdsman)、[giuseppecrj/pi-herdr-agents](https://github.com/giuseppecrj/pi-herdr-agents)、[0xRichardH/pi-herdr-subagents](https://github.com/0xRichardH/pi-herdr-subagents)。
