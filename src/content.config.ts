import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
	// Load Markdown and MDX files in the `src/content/blog/` directory.
	loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
	// Type-check frontmatter using a schema
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			description: z.string(),
			// ISO 时间格式，如 '2019-05-14T09:11:29.000000Z'
			time: z.string(),
			updatedDate: z.coerce.date().optional(),
			heroImage: image().optional(),
			heroImageAlt: z.string().optional(),
			// 保留标签数组兼容旧文章；新建文章统一使用 ['']
			tags: z.array(z.string()).min(1, "At least one tag is required"),
			// AI创作标识等级 (0-5)，对应 HAND, FIX, POLISH, DUET, AUTO, AUTO+
			ai_label: z.number().min(0).max(5).optional().default(0),
			// 文章评论开关，设为 false 时仅关闭当前文章的评论区
			comments: z.boolean().optional().default(true),
			// 单篇自定义评论关闭提示：comments: false 时优先于默认提示，可只填 title 或 description
			commentCloseNotice: z
				.object({
					title: z.string().optional(),
					description: z.string().optional(),
				})
				.optional(),
			// 草稿文章仅在本地内容集合中存在，不会生成页面或进入站点索引
			draft: z.boolean().optional().default(false),
			// 设为 false 时文章不进 RSS 订阅源，其余公开页面不受影响
			rss: z.boolean().optional().default(true),
		}),
});

export const collections = { blog };
