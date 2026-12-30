# 碎言博客

基于 Astro 构建的个人博客，部署于 Cloudflare。

- **博客地址**：https://suiyan.cc/
- **GitHub**：https://github.com/bosichong/suiyanblog
- **主题**：Ubuntu 终端主题（Terminal Onyx，v4.1.0）— 暗色近黑纸张、冷灰白墨色、终端绿信号色；标题栏为 Ubuntu 终端窗口样式（+ 按钮、`suiyan@suiyan: ~/路径` 分色提示符，导航图标收入标题栏右侧）

## 修改与验证约定

- 修改完成后直接向用户汇报结果，不主动运行编译、构建、预览、lint、类型检查、测试或其他验证命令。
- 由用户自行测试；只有用户在当次任务中明确要求执行某项验证时，才运行对应命令。

## 技术栈

- Astro 7 + TypeScript（Node ≥ 22，见 `.nvmrc`）
- MDX（`@astrojs/mdx`）— 文章支持 `.md` 与 `.mdx`
- 集成：Sitemap、RSS、Iconify 图标、FlexSearch 站内搜索、文章图片大图预览
- 字体：本地 Atkinson Hyperlegible Next / Mono
- 评论：Twikoo（Netlify Functions），滚动到评论区附近后懒加载
- 动效：全站脚本均为原生 JS — 首页终端预加载（`preloader.ts`）、页面切换敲 `cd` 命令（`page-transition.ts`）、首页 hero 终端循环打字（`hero-terminal.ts`）、标题数字故障（`glitch.ts`）、悬停随机边框色（`hover-accent.ts`），均兼容 `prefers-reduced-motion`
- 部署：Cloudflare（构建命令 `pnpm run build`，输出目录 `dist`）

## 功能维护入口

| 功能 | 主要文件 | 维护约定 |
| --- | --- | --- |
| 草稿控制 | `src/utils/posts.ts`、`src/content.config.ts`、`scripts/build-search-index.mjs` | 所有文章列表、详情页、标签页和 RSS 使用 `getPublishedBlogPosts()`；搜索索引脚本单独跳过 `draft: true` 的文章 |
| 单篇 RSS 开关 | `src/content.config.ts`、`src/pages/feed.xml.js` | frontmatter 中 `rss: false` 只排除当前文章，不影响首页、列表、归档、标签和搜索 |
| 单篇评论开关 | `src/content.config.ts`、`src/components/PostActions.astro` | frontmatter 中 `comments: false` 只关闭当前文章；全站开关位于 `src/consts.ts` 的 `COMMENTS_CONFIG.disabled`；单篇关闭提示可用 `commentCloseNotice` 自定义（全站关闭时仍显示全站文案） |
| 文章图片预览 | `src/components/ImageLightbox.astro`、`src/layouts/BlogPost.astro` | `BlogPost.astro` 已全局挂载；正文 `.article-body img` 与封面 `.hero-image img` 自动启用，无需在文章中额外添加组件 |
| 站点统计 | `src/utils/blogStats.ts` | 只统计非草稿且发布时间不晚于当前时间的文章；归档页和赞赏页共用该工具 |
| 页面动效 / 终端交互 | `src/scripts/page-transition.ts`、`src/scripts/preloader.ts`、`src/scripts/hero-terminal.ts`、`src/scripts/text-effects.ts`、`src/scripts/glitch.ts`、`src/scripts/hover-accent.ts` | `SiteShell.astro` 统一接入 glitch / page-transition / hover-accent；预加载组件用 `data-page-loader` 属性接入；首页 hero 寄语内容在 `src/config/site.ts` 的 `HOME_MESSAGE`；新增动效时保留减少动态效果的降级路径 |

新增文章列表、标签聚合、订阅源或搜索入口时，优先复用现有发布过滤与统计工具，避免草稿重新出现在公开页面中。

## 图标使用约定

- 项目使用 `astro-icon`，并通过 `astro.config.mjs` 中的 `include.mdi` 白名单控制打包的图标。
- 新增任何 `mdi:*` 图标时，必须确认该图标已加入白名单；不能只修改组件中的 `name`。
- 图标名称应以本地 `@iconify-json/mdi/icons.json` 中存在的名称为准。

## 项目结构

```
├── src/
│   ├── content/blog/         # 博客文章（Markdown / MDX）
│   ├── content.config.ts     # 内容集合 schema（zod 校验 frontmatter）
│   ├── assets/
│   │   ├── images/年份/      # 文章配图
│   │   └── fonts/            # 本地字体
│   ├── components/           # Astro 组件
│   ├── layouts/              # 页面布局
│   ├── pages/                # 路由页面
│   ├── scripts/              # 终端动效：页面切换、预加载、hero 打字机、故障效果、悬停变色、归档控制台
│   ├── styles/               # 全局样式
│   ├── utils/                # 工具函数（日期、阅读时间、发布过滤、站点统计等）
│   ├── config/               # 配置目录（按内容分类拆分，见下方说明）
│   └── consts.ts             # 全局配置入口：统一再导出 src/config/，导入路径保持 ../consts
├── scripts/                  # Node 脚本（搜索索引、新建文章等）
├── public/                   # 静态资源（正文图片可按年份放在 assets/images/ 下）
└── astro.config.mjs          # Astro 配置
```

## 配置目录（src/config/）

配置按内容分类拆分，`src/consts.ts` 仅做再导出；新增配置请放入对应分类文件：

| 文件 | 内容 |
| --- | --- |
| `site.ts` | 站点基本信息（标题、描述、作者等） |
| `links.ts` | 友链页与博客聚合区块标题描述、友链列表、博客聚合平台、友链页「本站信息」区块配置 |
| `projects.ts` | 开源项目页标题描述、开源项目列表 |
| `social.ts` | 社交媒体链接 |
| `navigation.ts` | 导航菜单项 |
| `sponsor.ts` | 赞赏页面配置 |
| `comments.ts` | 评论系统配置 |
| `about.ts` | 关于页内容配置（关于我、在干嘛等区块） |

## 图片与资源约定

- 封面图通过 frontmatter 的 `heroImage` 引用 `src/assets/images/年份/`，由 Astro 图片管线处理。
- 正文图片通常放在 `public/assets/images/年份/`，文章中用 `/assets/images/年份/文件名` 引用；加载文章后会自动支持大图预览。
- `npm run nb` 按时间戳创建 `.md` 文件，默认写入 `tags: ['']` 和 `draft: false`。正文图片仍需自行放入对应目录。

## 常用命令

```bash
npm run dev            # 开发模式
npm run build          # 生产构建（先跑搜索索引脚本，再 astro build）
npm run preview        # 预览构建结果
npm run build:search   # 仅构建 FlexSearch 索引
npm run nb             # 新建博客文章（交互式脚手架）
```

## 构建流程

`npm run build` 实际执行两步：
1. `node scripts/build-search-index.mjs` — 扫描 `src/content/blog/` 生成客户端搜索索引，跳过 `draft: true`
2. `npx astro build` — 输出到 `dist/`，由 Cloudflare 接管

## 文章 frontmatter

内容集合 schema 定义于 `src/content.config.ts`：

```markdown
---
title: '文章标题'
description: '文章描述'
time: '2026-04-30T08:38:00.000+08:00'   # ISO 字符串，发布/排序时间
updatedDate: '2026-05-01T10:00:00Z'      # 可选，最后更新
tags: ['']                               # 新建文章固定使用空标签
heroImage: '../../assets/images/2026/xxx.jpg'   # 可选
heroImageAlt: '图片描述'                  # 可选
ai_label: 0                              # 0-5，见下表
comments: true                           # 可选，默认 true；false 关闭本篇评论
commentCloseNotice:                       # 可选，自定义本篇评论关闭提示；comments: false 时生效，可只填 title 或 description
  title: '评论已关闭'
  description: '本篇文章暂不开放评论。'
  # 也可单行流式写法：commentCloseNotice: {title: '...', description: '...'}
draft: false                             # 可选，默认 false；true 不公开
rss: true                              # 可选，默认 true；false 不进 RSS 订阅源
---
```

新建文章时 `tags` 固定写为 `['']`。不要询问用户标签，也不要根据文章内容自动生成或选择标签。

**AI 标识（ai_label，6 级）**：
- 0 = HAND（手写）— 作者亲手敲出
- 1 = FIX（修正）— 人类生成内容，AI负责修正
- 2 = POLISH（润色）— 核心由作者完成，AI 辅助
- 3 = DUET（协奏）— 人与 AI 共创
- 4 = AUTO（自动）— AI 主导生成，人类审核
- 5 = AUTO+（自主）— 完全由 AI 独立创作，无人工参与

> 用户在创作流程中明确告知 `ai_label` 取值时按用户填写，不要自己判断。

`draft: true` 的文章不会生成详情页，也不会进入首页、文章列表、归档、标签、RSS、Sitemap 和站内搜索。省略 `draft` 视为正常发布。
