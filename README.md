# 扣1送地狱火 · Sand Rush

[在线试玩](https://chenshiyi947-dotcom.github.io/sand-rush/) · [下载离线版 ZIP](https://github.com/chenshiyi947-dotcom/sand-rush/archive/refs/heads/main.zip) · [游玩指南](docs/gameplay.md) · [MIT 许可](LICENSE)

[![Game CI](https://github.com/chenshiyi947-dotcom/sand-rush/actions/workflows/ci.yml/badge.svg)](https://github.com/chenshiyi947-dotcom/sand-rush/actions/workflows/ci.yml)

骑上角蜥冲下沙丘，收齐古币触发两秒护盾，在风墙追上你之前完成下一次空翻。用一个按键、鼠标或触屏就能玩。

## 开始游戏

- **手机**　打开[游戏网址](https://chenshiyi947-dotcom.github.io/sand-rush/)，横屏后轻点起跳，按住空翻，落地前松开。
- **电脑**　按空格起跳，摔倒后连点加快起身，按 P 暂停或继续。
- **离线**　下载并解压 ZIP，双击根目录的 [index.html](index.html)。也可以单独复制这个文件。运行游戏无需安装 Node.js。

<!-- RELEASE_SECTION_START -->
## 最新版本

- 推送 `v*` 标签（如 `v2.1.0`）后，GitHub Actions 将自动打包发布 Release 并同步更新此处的版本与变更说明。
<!-- RELEASE_SECTION_END -->

## 修改游戏

需要 Node.js 24，无需安装依赖或配置密钥。在仓库根目录运行以下命令。

```sh
node scripts/build.mjs
node tests/physics.cjs
node tests/session.cjs
```

修改 [src](src) 或 [assets](assets) 后，请一并提交重新生成的 `index.html`。CI 会检查源码与离线版是否一致。

| 你想做什么 | 从这里开始 |
| --- | --- |
| 调整速度、碰撞和坐骑 | [物理与规则](src/physics.js) |
| 改角色外观或沙丘背景 | [角色模型](src/models.js) · [沙漠场景](src/landscape.js) |
| 了解构建、测试与发布 | [开发文档](docs/development.md) · [版本记录](CHANGELOG.md) |
| 报告故障或建议功能 | [新建议与反馈](https://github.com/chenshiyi947-dotcom/sand-rush/issues/new/choose) |
| 提交代码 | [贡献指南](CONTRIBUTING.md) · [社区行为准则](CODE_OF_CONDUCT.md) |
| 私下报告安全问题 | [安全策略](SECURITY.md) |
