# Twikoo 访客回复通知邮件模板

适用于 Twikoo 管理后台「邮件通知」中的访客回复通知。把下面两项分别填入 `MAIL_SUBJECT` 和 `MAIL_TEMPLATE`。

## MAIL_SUBJECT

```text
碎言 · 你在博客评论中的留言收到了新回复
```

Twikoo 的 `MAIL_SUBJECT` 不会替换 `${...}` 模板字段，因此这里使用固定主题，避免变量原样出现在邮件标题中。

## MAIL_TEMPLATE

直接复制以下文件的全部内容：

[twikoo-reply-mail-template.html](./twikoo-reply-mail-template.html)

模板使用到的字段：

| 字段 | 邮件中的用途 |
| --- | --- |
| `${SITE_URL}` | 站点头像、品牌、页脚与返回首页链接 |
| `${SITE_NAME}` | 品牌名称、邮件说明与页脚 |
| `${POST_TITLE}` | 文章标题 |
| `${PARENT_NICK}` | 收到通知的用户昵称 |
| `${PARENT_COMMENT}` | 用户原先的评论 |
| `${COMMENT_TIME}` | 原评论时间 |
| `${NICK}` | 回复者昵称 |
| `${COMMENT}` | 回复内容 |
| `${REPLY_TIME}` | 新回复时间 |
| `${POST_URL}` | 原文链接与主行动按钮 |
| `${PARENT_IMG}` | 收到通知用户的头像 |
| `${IMG}` | 回复者头像 |

## 填写前确认

- 在 Twikoo 管理面板中把 `SITE_NAME` 设为 `碎言`，把 `SITE_URL` 设为 `https://www.suiyan.cc`。
- 本模板用于 `MAIL_TEMPLATE`，也就是“访客收到回复”的通知；不要填入 `MAIL_TEMPLATE_ADMIN`。
- 模板中的站点头像使用 `${SITE_URL}/assets/images/avatar.jpg`。如果以后更换头像路径，需要同步修改模板。
