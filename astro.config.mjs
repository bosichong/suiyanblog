// @ts-check

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';
import icon from 'astro-icon';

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
		},
	},
	fonts: [
		{
			provider: fontProviders.local(),
			name: 'Atkinson Hyperlegible Next',
			cssVariable: '--font-atkinson',
			options: {
				variants: [
					{
						src: ['./src/assets/fonts/AtkinsonHyperlegibleNext-VariableFont_wght.ttf'],
						weight: '100 900',
						style: 'normal',
					},
					{
						src: ['./src/assets/fonts/AtkinsonHyperlegibleNext-Italic-VariableFont_wght.ttf'],
						weight: '100 900',
						style: 'italic',
					},
				],
			},
		},
		{
			provider: fontProviders.local(),
			name: 'Atkinson Hyperlegible Mono',
			cssVariable: '--font-atkinson-mono',
			options: {
				variants: [
					{
						src: ['./src/assets/fonts/AtkinsonHyperlegibleMono-VariableFont_wght.ttf'],
						weight: '100 900',
						style: 'normal',
					},
				],
			},
		},
	],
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
