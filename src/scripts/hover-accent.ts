/**
 * hover 随机边框色：指针进入带边框元素时，随机取一色写入 --hover-accent。
 * 只在 pointerover（进入）时触发一次，悬停期间色值固定，避免高频重排。
 */
const HOVER_COLORS = [
	'#ff5f56',
	'#ff984c',
	'#e8b339',
	'#3ecf8e',
	'#56d1c8',
	'#5ca0ff',
	'#9a82ff',
	'#e678c8',
];

const randomColor = () =>
	HOVER_COLORS[Math.floor(Math.random() * HOVER_COLORS.length)];

document.addEventListener(
	'pointerover',
	(event) => {
		if (!(event.target instanceof Element)) return;
		const element = event.target.closest<HTMLElement>(
			'a, button, summary, li, .tag-item, .tag-link, .tag-badge, .project-card, .search-result-item, .site-info-copy, .ai-badge, .back-to-top, .sponsor-code',
		);
		if (!element) return;
		element.style.setProperty('--hover-accent', randomColor());
	},
	{ passive: true },
);
