// 评论系统配置
export const COMMENTS_CONFIG = {
  // 全站评论开关：设为 true 时关闭所有文章的评论。
  // 单篇文章也可以在 frontmatter 中设置 comments: false 单独关闭。
  disabled: false,
  twikoo: {
    envId: 'https://twikoo.suiyan.cc/.netlify/functions/twikoo',
    // 评论加载超时时间（毫秒），超时后显示「重新加载」按钮
    loadTimeout: 30_000,
  },
  // 评论关闭时的提示文案：全站关闭与单篇文章关闭分别配置，便于单独修改
  closedNotices: {
    // 全站关闭（COMMENTS_CONFIG.disabled = true）时展示
    siteWide: {
      title: '评论已关闭',
      description: '本站暂不开放评论。',
    },
    // 单篇文章关闭（frontmatter 中 comments: false）时展示
    post: {
      title: '评论已关闭',
      description: '本篇文章暂不开放评论。',
    },
  },
};
