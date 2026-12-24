# 开发与发布

游戏用 HTML、CSS、JavaScript、Canvas 2D 和 Web Audio 实现。角色、沙丘、纹理与音效由代码生成，只有奖杯图标使用独立的 SVG 源文件。

## 文件分工

| 文件 | 负责内容 |
| --- | --- |
| `src/page.html`、`src/style.css` | 页面模板、游戏菜单与响应式样式 |
| `assets/trophy.svg` | 最高纪录旁的图标，构建时内嵌 |
| `src/runtime.js` | 画布、声音、配色、绘图工具与浏览器存档 |
| `src/models.js` | 旅人、十二种坐骑的造型与动画 |
| `src/landscape.js` | 地形绘制、远景、视差与菜单场景 |
| `src/physics.js` | 世界坐标、跳跃、追击、碰撞、金币及计分 |
| `src/render.js` | 画面合成、风墙特效和状态栏 |
| `src/main.js` | 输入事件、菜单、结算及动画主循环 |

## 从输入到画面

`press` 和 `release` 处理按下与松开。`frame` 将每帧拆为不超过 1/120 秒的物理步，调用 `tick` 更新游戏，再由 `draw` 显示结果。10 个世界单位对应 1 米。调节金币吸附、速度档位和风墙吞没距离时，可先查看 `tuning` 对象。

## 构建与验证

脚本按固定顺序拼接脚本片段，共享同一作用域。新增 JS 片段时同步修改 [构建顺序](../scripts/build.mjs)。模板中的三个插槽分别用于图标、样式和脚本。浏览器打开生成后的根目录文件即可离线运行，直接打开模板不会启动游戏。

```sh
node scripts/build.mjs
node scripts/build.mjs --check
node tests/physics.cjs
node tests/session.cjs
```

第二条命令只做对比。物理测试覆盖空翻、护盾与脱险。流程测试用模拟画布检查三个窗口尺寸的操作与结算。涉及画面和触屏时另做真实浏览器试玩。

## 发布

主分支保留可直接运行的 `index.html`。GitHub Pages 继续沿用仓库已有的发布设置，Game CI 只读检查构建与测试。发布后检查[在线入口](https://chenshiyi947-dotcom.github.io/sand-rush/)，再从仓库下载 ZIP 测试离线启动。

不需要环境变量。`.env.example` 仅记录这一约定，浏览器端代码不能包含私密凭据。
