# Twikoo 博主通知邮件模板

适用于 Twikoo 管理后台「邮件通知」中的博主新评论通知。把下面两项分别填入 `MAIL_SUBJECT_ADMIN` 和 `MAIL_TEMPLATE_ADMIN`。

## MAIL_SUBJECT_ADMIN

```text
碎言 · 博客收到了一条新评论
```

Twikoo 的 `MAIL_SUBJECT_ADMIN` 不会替换 `${...}` 模板字段，因此这里使用固定主题，避免变量原样出现在邮件标题中。

## MAIL_TEMPLATE_ADMIN

直接复制以下文件的全部内容：

[twikoo-admin-mail-template.html](./twikoo-admin-mail-template.html)

模板使用到的字段：

| 字段 | 邮件中的用途 |
| --- | --- |
| `${SITE_URL}` | 站点头像、品牌与返回首页链接 |
| `${SITE_NAME}` | 品牌名称、通知标题与页脚 |
| `${POST_TITLE}` | 产生评论的文章标题 |
| `${NICK}` | 评论者昵称 |
| `${COMMENT}` | 完整评论内容 |
| `${COMMENT_TIME}` | 评论时间 |
| `${POST_URL}` | 原文与具体评论位置 |
| `${IP}` | 评论者来源 IP |
| `${MAIL}` | 评论者邮箱，可点击直接发信 |
| `${IMG}` | 评论者头像 |

## 填写前确认

- 在 Twikoo 管理面板中把 `SITE_NAME` 设为 `碎言`，把 `SITE_URL` 设为 `https://www.suiyan.cc`。
- 本模板用于 `MAIL_TEMPLATE_ADMIN`，也就是“博主收到新评论”的通知；不要填入访客回复通知的 `MAIL_TEMPLATE`。
- 邮件包含评论者邮箱和 IP，属于隐私信息，请勿公开转发。
- 模板中的站点头像使用 `${SITE_URL}/assets/images/avatar.jpg`。如果以后更换头像路径，需要同步修改模板。
