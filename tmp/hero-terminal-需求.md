# 首页 hero 终端化 — 需求与进度

## 需求（原文）

首页 hero 爆改成终端命令行：
1. 首页加载完成后，现在的头像、标题、简介显示 3 秒
2. 以数字故障效果闪动消失
3. 然后光标闪烁，打印「关于我」「在干嘛」
4. 动画过程要适配 hero 的高度和宽度，移动端也要适应
5. 命令行行数不要太多，接近高度的时候就清理内容，在顶端继续打印
6. 每次文字打印间隔要有停顿，让读者有时间阅读

## 当前实现状态

- `src/scripts/hero-terminal.ts`（新增）：完整时间线
  - 等首页动效结束（观察 `motion-finished` class）
  - 阶段一展示 3 秒 → 数字故障闪动（复用现有 glitch 关键帧）→ 淡出
  - 终端逐行打印 `$ whoami` + 关于我 4 条、`$ now` + 在干嘛 8 条（内容复用 `ABOUT_CONFIG`）
  - `maxRows` 按终端实际高度 ÷ 行高计算，ResizeObserver 自适应
  - 接近上限清屏循环；命令行后停顿 480ms、内容行后 780ms
  - reduced-motion：静态打印一次
- `src/pages/index.astro`：hero 区加 `.hero-terminal` 容器（无框，直接打印）；阶段一内容去掉 ambient glitch/typewriter 属性（改脚本一次性驱动）
- 构建通过（552 页），**但端到端动画未验证通过**

## Playwright 实测发现的问题（已修，未复验）

1. ~~5 秒兜底比页面动效（实际约 10 秒结束）先触发，终端抢在动效播完前出现~~
   → 已删除自己的 5s 兜底，page-motion 自带 10s 硬兜底，observer 必然触发
2. ~~终端可见但一行都没打印~~
   → 根因是临时调试日志 `console.log` 误放在 for 循环外导致 `ReferenceError: item is not defined`，
     playCycle 一进来就抛异常。日志已删，需复验确认动画真正跑起来

## 回来后的待办

1. 启动 dev（`npm run dev -- --port 4321`），跑 `diag.js` 复验：
   - t≈10s 后终端接管，playCycle 逐行打印，14 条全部出现
   - 高度上限清屏循环生效（把终端 min-height 调小可快速验证）
2. 调节奏：PHASE1_MS / GLITCH_MS / TYPE_MS / CMD_PAUSE / LINE_PAUSE / CLEAR_PAUSE
   （当前 3s / 340ms / 26ms / 480ms / 780ms / 1100ms）
3. 移动端验证（viewport 375×667）：字号自适应、清屏行数
4. 验证 prefers-reduced-motion：静态打印一次
5. 确认无 console 报错后，删掉 tmp 里的诊断文件，提交

## 验证工具（已备好）

- 诊断脚本：`diag.js`（本目录副本；原始在 /tmp/pwtest/diag.js，可能被清）
- playwright 装在 /tmp/pwtest/node_modules（临时目录，可能被清；重装：`npm i playwright`）
- 浏览器内核：`/home/bosi/.cache/ms-playwright/chromium-1217/chrome-linux64/chrome`
  （新版 playwright 要 1260 内核，直接 executablePath 指定旧的即可）
- dev 服务器启动后页面 load 事件不触发（Astro 加载动画挂住），
  脚本里 goto 要用 `waitUntil: 'domcontentloaded'`

## 备份提交

- `773c7f7` 爆改前的干净版本（配置拆分、光标、FAQ 手风琴等）
- WIP 提交见最新一条（hero-terminal.ts + index.astro，含已修的两个 bug，未复验）
