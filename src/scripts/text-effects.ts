// 文字效果（text-effects.css）：全站通用脚本
// 1. 滚动揭示（reveal-up）：进入视口时淡入，只触发一次
// 2. 移动端 tap toggle（手风琴式：点击其他区域时还原已展开的）

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// 滚动揭示
if ('IntersectionObserver' in window && !reduceMotion.matches) {
	const observer = new IntersectionObserver(
		(entries) => {
			entries.forEach((entry) => {
				if (entry.isIntersecting) {
					entry.target.classList.add('is-visible');
					observer.unobserve(entry.target);
				}
			});
		},
		{ threshold: 0.15, rootMargin: '0px 0px -40px 0px' },
	);
	document.querySelectorAll('.reveal-up').forEach((el) => observer.observe(el));
} else {
	document.querySelectorAll('.reveal-up').forEach((el) => el.classList.add('is-visible'));
}

// 移动端 tap toggle（手风琴式）
const resetToggle = (el: Element) => {
	el.classList.remove('toggled', 'below');
	el.style.removeProperty('--note-left');
};

let toggledElement: Element | null = null;
document.querySelectorAll('.curtain, .redact, .blur, .ghost, .reveal-lr, .reveal-rl, .reveal-slide, .sweep, .glitch, .note').forEach((el) => {
	el.addEventListener('click', (e) => {
		if (window.matchMedia('(hover: hover)').matches) return;
		e.preventDefault();
		if (el.classList.contains('toggled')) {
			resetToggle(el);
			toggledElement = null;
		} else {
			if (toggledElement) resetToggle(toggledElement);
			el.classList.add('toggled');
			if (el.classList.contains('note')) {
				// 气泡夹回视口内，避免被容器裁掉
				const rect = el.getBoundingClientRect();
				const tipWidth = 240;
				const centerX = rect.left + rect.width / 2;
				const left = Math.min(
					Math.max(centerX - tipWidth / 2, 8),
					window.innerWidth - tipWidth - 8,
				);
				el.style.setProperty('--note-left', `${left + tipWidth / 2}px`);
				// 上方空间不足时改为在下方显示
				el.classList.toggle('below', rect.top < 110);
			}
			toggledElement = el;
		}
	});
});

// 点击其他区域时，还原已展开的效果
document.addEventListener('click', (e) => {
	if (!toggledElement) return;
	if (toggledElement.contains(e.target as Node)) return;
	resetToggle(toggledElement);
	toggledElement = null;
});
