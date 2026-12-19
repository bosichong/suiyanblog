import { ABOUT_CONFIG } from '../consts';

// 首页 hero 终端化：
// 1) 头像/标题/简介展示 PHASE1_MS
// 2) 数字故障闪动后淡出
// 3) 终端光标逐行打印「关于我」「在干嘛」，接近高度上限时清屏循环

const PHASE1_MS = 3_000;
const GLITCH_MS = 340;
const FADE_MS = 320;
const TYPE_MS = 26;
const CMD_PAUSE = 480;
const LINE_PAUSE = 780;
const CLEAR_PAUSE = 1_100;
const MOTION_FALLBACK_MS = 5_000;

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function init() {
	const hero = document.querySelector<HTMLElement>('.hero');
	const avatarLink = document.querySelector<HTMLElement>('.hero-avatar-link');
	const heroText = document.querySelector<HTMLElement>('.hero-text');
	const terminal = document.querySelector<HTMLElement>('[data-hero-terminal]');
	const output = document.querySelector<HTMLElement>('[data-terminal-output]');
	if (!hero || !avatarLink || !heroText || !terminal || !output) return;

	const stripTags = (text: string) => text.replace(/<[^>]+>/g, '');

	// 打印脚本：命令行 + 内容行
	const script: Array<{ type: 'cmd' | 'line'; text: string }> = [
		{ type: 'cmd', text: '$ whoami' },
		...ABOUT_CONFIG.aboutMe.items.map((text) => ({ type: 'line' as const, text: stripTags(text) })),
		{ type: 'cmd', text: '$ now' },
		...ABOUT_CONFIG.now.items.map((text) => ({ type: 'line' as const, text: stripTags(text) })),
	];

	const wait = (milliseconds: number) =>
		new Promise<void>((resolve) => {
			window.setTimeout(resolve, milliseconds);
		});

	// 终端容量：按实际高度与行高计算可容纳行数，resize 时重算
	let maxRows = 3;
	const computeMaxRows = () => {
		const lineHeight = parseFloat(getComputedStyle(output).lineHeight) || 24;
		return Math.max(3, Math.floor(output.clientHeight / lineHeight) - 1);
	};

	new ResizeObserver(() => {
		maxRows = computeMaxRows();
	}).observe(output);

	let cursor: HTMLElement | null = null;
	let destroyed = false;

	const makeCursor = () => {
		const el = document.createElement('span');
		el.className = 'terminal-cursor';
		el.setAttribute('aria-hidden', 'true');
		return el;
	};

	const removeCursor = () => {
		cursor?.remove();
		cursor = null;
	};

	const appendLine = (item: { type: 'cmd' | 'line'; text: string }) => {
		const line = document.createElement('div');
		line.className = `terminal-line${item.type === 'cmd' ? ' is-command' : ''}`;
		line.textContent = item.text;
		output.append(line);
		return line;
	};

	const typeLine = async (item: { type: 'cmd' | 'line'; text: string }) => {
		removeCursor();
		const line = appendLine(item);
		if (reduced) return;

		// 光标紧跟正在输入的行尾
		const span = document.createElement('span');
		line.append(span);
		cursor = makeCursor();
		line.append(cursor);

		for (const character of Array.from(item.text)) {
			if (destroyed || !line.isConnected) return;
			span.textContent += character;
			await wait(TYPE_MS);
		}
	};

	const playCycle = async () => {
		for (const item of script) {
				if (output.childElementCount >= maxRows) {
				// 接近高度上限：清屏，从顶端重新打印
				output.replaceChildren();
				removeCursor();
				await wait(CLEAR_PAUSE);
				return playCycle();
			}
			await typeLine(item);
			if (destroyed || !output.isConnected) return;
			await wait(item.type === 'cmd' ? CMD_PAUSE : LINE_PAUSE);
		}
		// 打印完成后光标留在最后一行继续闪烁
	};

	const waitForMotionFinish = () =>
		new Promise<void>((resolve) => {
			const root = document.documentElement;
			if (root.classList.contains('motion-finished')) return void resolve();
			const observer = new MutationObserver(() => {
				if (root.classList.contains('motion-finished')) {
					observer.disconnect();
					resolve();
				}
			});
			observer.observe(root, { attributes: true, attributeFilter: ['class'] });
			window.setTimeout(() => {
				observer.disconnect();
				resolve();
			}, MOTION_FALLBACK_MS);
		});

	const start = async () => {
		if (reduced) {
			terminal.hidden = false;
			script.forEach((item) => appendLine(item));
			return;
		}

		await waitForMotionFinish();
		await wait(PHASE1_MS);

		// 数字故障闪动
		avatarLink.classList.add('is-avatar-glitching');
		heroText
			.querySelectorAll<HTMLElement>('[data-glitch-text]')
			.forEach((el) => el.classList.add('is-rgb-glitching'));
		await wait(GLITCH_MS);
		avatarLink.classList.remove('is-avatar-glitching');
		heroText
			.querySelectorAll<HTMLElement>('[data-glitch-text]')
			.forEach((el) => el.classList.remove('is-rgb-glitching'));

		// 淡出阶段一内容，终端接管
		hero.classList.add('is-out');
		await wait(FADE_MS);
		terminal.hidden = false;
		maxRows = computeMaxRows();
		await wait(200);
		void playCycle();
	};

	window.addEventListener('pagehide', () => {
		destroyed = true;
		removeCursor();
	});

	void start();
}

void init();
