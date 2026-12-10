# 碎言博客

基于 [Ataraxia](https://github.com/inakicalvo/astro-ataraxia-theme) 主题构建的个人博客。

## 关于

碎言，碎碎念之言。记录生活、技术、思考的地方。

## 技术栈

- **框架**：Astro 6
- **主题**：Ataraxia
- **部署**：Vercel
- **字体**：Atkinson Hyperlegible + 中文字体 fallback

## 本地预览

```bash
# 安装依赖
npm install

# 开发模式
npm run dev

# 构建生产版本
npm run build

# 预览构建结果
npm run preview
```

## 项目结构

```
├── src/
│   ├── content/blog/    # 博客文章（Markdown/MDX）
│   ├── components/      # 组件
│   ├── layouts/         # 布局
│   ├── pages/           # 页面
│   └── styles/          # 样式
├── public/              # 静态资源
└── astro.config.mjs     # Astro 配置
```

## 功能

- 📝 Markdown/MDX 写作
- 🏷️ 标签分类
- 🌙 深色模式
- 🔍 站内搜索
- 💬 评论系统（Twikoo）
- 📡 RSS 订阅
- 🗺️ Sitemap

## 草稿

在文章 frontmatter 中设置 `draft: true` 后，该文章不会生成静态页面，也不会出现在首页、文章列表、归档、标签、RSS、站点地图或站内搜索中。省略该字段或设置为 `false` 时正常发布。

```yaml
---
title: '文章标题'
description: '文章描述'
time: '2026-12-08T10:00:00+08:00'
tags: ['']
draft: true
---
```

新建文章时 `tags` 固定写为 `['']`，无需选择标签。

## 链接

- **博客地址**：https://www.suiyan.cc/
- **GitHub**：https://github.com/bosichong/suiyanblog

---

## 致谢

本博客使用以下开源项目：

- [Astro](https://astro.build/) - 静态站点生成器
- [Ataraxia](https://github.com/inakicalvo/astro-ataraxia-theme) - 博客主题（MIT License）
- [Bear Blog](https://bearblog.dev/) - 设计灵感

主题原作者：[inakicalvo](https://github.com/inakicalvo)

---

## License

博客内容版权归作者所有。

主题代码遵循 MIT License。
