// @ts-check

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import icon from 'astro-icon';

const accessibleShikiColors = new Map([
	['#666666', '#90989e'],
	['#758575dd', '#879487'],
	['#c98a7d77', '#b18a7f'],
	['#b8a96577', '#b8a965'],
	['#6872ab', '#8a95d2'],
	['#dbd7caee', '#dbd7ca'],
]);

const accessibleShikiTransformer = {
	name: 'suiyan-accessible-shiki-colors',
	/** @param {Array<Array<{ color?: string }>>} lines */
	tokens(lines) {
		for (const line of lines) {
			for (const token of line) {
				if (!token.color) continue;
				const replacement = accessibleShikiColors.get(token.color.toLowerCase());
				if (replacement) token.color = replacement;
			}
		}
	},
};

// https://astro.build/config
export default defineConfig({
	site: 'https://suiyan.cc',
	trailingSlash: 'never',
	image: {
    responsiveStyles: true,
    layout: 'constrained',
  	},
	// Intentional tradeoff: avoid render-blocking CSS so the loader can paint before JS and fonts.
	build: {
		inlineStylesheets: 'always',
	},
	markdown: {
		shikiConfig: {
			theme: 'vitesse-dark',
			transformers: [accessibleShikiTransformer],
		},
	},
	integrations: [
		mdx(),
		sitemap(),
		icon({
			// Only include the small set of Iconify mdi icons we need
			include: {
				mdi: [
					'mastodon',
					'github',
					'email',
					'account',
					'calendar',
					'calendar-outline',
					'magnify',
					'coffee',
					'comment-off-outline',
					'pencil',
					'microphone',
					'spellcheck',
					'auto-fix',
					'hand-wave',
					'robot',
					'robot-outline',
					'home',
					'brush',
					'tag',
					'link-variant',
					'information-outline',
					'gender-female',
					'code-tags',
					'coffee-outline',
					'brain',
					'thumb-up',
					'folder-open',
					'console-line',
					'source-repository',
					'rocket',
					'open-in-new',
					'close',
					'chevron-left',
					'chevron-right',
					'arrow-top-right',
				],
			},
		}),
	],
});
