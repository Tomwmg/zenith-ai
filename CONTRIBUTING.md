# 一起来做《自在极意》· Zenith

我们想让每个人都能给自己的 AI 一套有用的修炼规则。第一次唤醒时小辰怡问了什么？给出的主线今天做得完吗？换个对话还能接上吗？哪怕只有一句话让你犹豫，也欢迎提 Issue。

## 不会写代码也能参与

到仓库的 **Issues → New issue**，把这段改成你的例子。请换用虚构姓名与数字，别上传存档或带个人信息的截图。

> **任务建议｜能独立讲清一个概念**
>
> 我想学会什么？把一个新概念讲给第一次接触它的人。
>
> 做什么？合上书，用自己的话讲两分钟。
>
> 怎样算达标？听者能复述核心含义，并举一个新例子。
>
> 什么情况只记练习？照着书念完了，两人都没能举例。
>
> 下周怎样复查？换一个场景，再讲一遍，看看哪里卡住。

反馈故障时写下启动方式、环境、操作、预期和实际结果。发现隐私问题请避免在公开区粘贴原始数据、访问地址或密钥。

## 第一个代码贡献

项目会在需要时准备便携版 Node.js。在项目根目录运行以下命令。Windows PowerShell 将前缀换成 `.\scripts\zenith.ps1`。

```sh
sh scripts/zenith demo
sh scripts/zenith node --test --test-name-pattern=阅读 tests/cli.test.cjs
sh scripts/zenith node scripts/build.cjs --check
sh scripts/zenith node --test tests/*.cjs
```

打开 `tests/cli.test.cjs` 找到「阅读十分钟」。第一次读六分钟，行动留档，计次仍是零。第二次读满十分钟且写下理解，进入待验收。普通任务的 `valid` 由本人确认，系统没有自动读懂所有文本的承诺。

试着增加一条反例。在 `const done=save(...)` 前插入下面两行，并将该测试最后的行动总数从 2 改成 3。

```js
const repeat=save({kind:'progress',id,text:'读满十分钟，但没能写出自己的理解。',valid:false});
assert.equal(repeat.task.done,0);
```

重新运行上述测试，说明为什么这次不应计入达标次数。提交 PR 时写清复现步骤、规则的正反例和影响范围。改了界面可以附一张虚构档截图。

## 源码地图与构建

| 位置 | 职责 |
| --- | --- |
| `src/game/` | 页面、交互和判定。任务在 quest.js，能力在 assess.js，战力在 rank.js，精灵在 spirit.js |
| `src/art/`、`src/runtime/` | 画面与图标、早期档案的导入兼容 |
| `src/attributes.json`、`src/skill-data.json` | 规则的基础条目，最终判定还会读取评定模块 |
| `cli/game.cjs`、`cli/gameops.cjs` | 命令行与共用的修炼规则适配 |
| `cli/store.cjs`、`server.cjs` | 本机存储、并发校验和仅在本机运行的网页入口 |
| `.agents/skills/zenith-ai/`、`scripts/zenith`、`scripts/zenith.ps1` | AI 唤醒指引与项目内的运行时准备 |
| `scripts/appearance.cjs` | 人物、背景和精灵的私有图片，独立于常规备份 |
| `scripts/build.cjs`、`tests/` | 页面生成与隔离回归测试 |

- 修改源码后执行 `sh scripts/zenith node scripts/build.cjs` 生成根目录 `index.html`，连同源文件一起提交。请不要直接编辑生成页。`sh scripts/zenith node scripts/build.cjs --standalone` 在 dist 中生成单文件版。
- 共享模式只允许一份个人档案。开发试验请设置独立空目录，例如在 macOS 或 Linux 执行 `ZENITH_HOME="$(mktemp -d)" sh scripts/zenith panel`。自动测试会自行隔离。渲染、试算和演示不得更改个人存档。
- `src/skill-data.json` 的三项内置技能按游泳、驾驶、攀岩固定映射到 swim、drive、climb。请勿直接追加、交换顺序或仅修改编号。新技能可先在面板的技能页按名称试建，提交七阶标准草案。新增内置技能需要同步处理稳定 ID、旧档兼容、分组、构建校验和测试。
- 提交前运行上面的构建核对、测试 和 `git diff --cached --stat`。只提交有权共享的原创内容。请不要附带本机路径、个人记录、导出档、原始对话、未授权角色、模型、.runtime 运行时或 .local 个人资料。避免打包整个工作目录，使用干净提交生成发行包。

提交的代码与可分发素材遵循本项目 [MIT 许可证](LICENSE)。如涉及额外授权要求，请先在 Issue 说明。
