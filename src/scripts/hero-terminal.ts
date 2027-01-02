import { HOME_MESSAGE, TERMINAL_PROMPT } from '../consts';

// 首页 hero 终端化循环：
// 阶段 A：头像/标题/简介展示 3s → 数字故障闪动 → 淡出
// 阶段 B：终端光标闪烁，逐行打印首页寄语 → 打印完停留 5s → 数字故障消失
// 阶段 C：数字故障展示头像/站点名称/简介 → 停留 5s → 回到阶段 A

const PHASE1_MS = 3_000;
const GLITCH_MS = 340;
const FADE_MS = 320;
const TYPE_MS = 26;
const CMD_PAUSE = 480;
const LINE_PAUSE = 780;
const HOLD_MS = 5_000;
const CURSOR_LEAD_MS = 600;
const STORY_HOLD_MS = 5_000;
const MOTION_FALLBACK_MS = 12_000;

const GLITCH_CHARS = ['#', '_', '/', '0', '1', '▌'];
const FRAGMENT_COLORS = [
	'--glitch-red',
	'--glitch-cyan',
	'--glitch-amber',
	'--glitch-magenta',
	'--glitch-blue',
	'--glitch-violet',
];

type Segment = { text: string; className?: string };
type PrintItem = { type: 'cmd' | 'line'; segments: Segment[] };

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function init() {
	const hero = document.querySelector<HTMLElement>('[data-hero]');
	if (!hero) return;
	const intro = hero.querySelector<HTMLElement>('[data-hero-stage="intro"]');
	const terminal = hero.querySelector<HTMLElement>('[data-hero-stage="terminal"]');
	const story = hero.querySelector<HTMLElement>('[data-hero-stage="story"]');
	const output = hero.querySelector<HTMLElement>('[data-terminal-output]');
	if (!intro || !terminal || !story || !output) return;

	const introAvatar = intro.querySelector<HTMLElement>('.hero-avatar-link');
	const introGlitchTexts = Array.from(
		intro.querySelectorAll<HTMLElement>('[data-hero-glitch-text]'),
	);
	const storyAvatar = story.querySelector<HTMLElement>('.hero-avatar-link');
	const storyTitle = story.querySelector<HTMLElement>('.hero-title');
	const storyDesc = story.querySelector<HTMLElement>('.hero-desc');
	const storyTitleText = storyTitle?.querySelector<HTMLElement>('[data-hero-glitch-text]');
	const storyDescText = storyDesc?.querySelector<HTMLElement>('[data-hero-glitch-text]');
	const storyItems = Array.from(
		story.querySelectorAll<HTMLElement>('[data-hero-story-item]'),
	);
	const storyGlitchTexts = Array.from(
		story.querySelectorAll<HTMLElement>('[data-hero-glitch-text]'),
	);

	const printScript: PrintItem[] = [
		{
			type: 'cmd',
			segments: [
				{ text: `${TERMINAL_PROMPT} `, className: 'is-prompt' },
				{ text: 'cat', className: 'is-command-name' },
				{ text: ' ' },
				{ text: 'burn-after-reading.txt', className: 'is-file' },
			],
		},
		...HOME_MESSAGE.map((text) => ({
			type: 'line' as const,
			segments: [{ text }],
		})),
		{
			type: 'cmd',
			segments: [
				{ text: `${TERMINAL_PROMPT} `, className: 'is-prompt' },
				{ text: 'rm -rf *', className: 'is-danger' },
			],
		},
	];

	let destroyed = false;
	let printing = false;
	let paused = false;
	let heroInView = true;
	let cursor: HTMLElement | null = null;

	const delay = (milliseconds: number) =>
		new Promise<void>((resolve) => window.setTimeout(resolve, milliseconds));

	const wait = async (milliseconds: number) => {
		let remaining = milliseconds;
		while (remaining > 0 && !destroyed) {
			if (paused) {
				await delay(150);
				continue;
			}
			const step = Math.min(remaining, 120);
			await delay(step);
			remaining -= step;
		}
	};

	const syncPause = () => {
		paused = document.hidden || !heroInView;
	};
	document.addEventListener('visibilitychange', syncPause);

	if ('IntersectionObserver' in window) {
		const observer = new IntersectionObserver(
			(entries) => {
				heroInView = entries[0]?.isIntersecting ?? true;
				syncPause();
			},
			{ threshold: 0.05 },
		);
		observer.observe(hero);
	}

	const showStage = (name: 'intro' | 'terminal' | 'story') => {
		intro.hidden = name !== 'intro';
		terminal.hidden = name !== 'terminal';
		story.hidden = name !== 'story';
		hero.dataset.heroPhase = name;
	};

	const makeCursor = () => {
		const element = document.createElement('span');
		element.className = 'terminal-cursor';
		element.setAttribute('aria-hidden', 'true');
		return element;
	};

	const removeCursor = () => {
		cursor?.remove();
		cursor = null;
	};

	const placeCursor = (parent: HTMLElement) => {
		removeCursor();
		cursor = makeCursor();
		parent.append(cursor);
	};

	const appendLine = (item: PrintItem) => {
		const line = document.createElement('div');
		line.className = `terminal-line${item.type === 'cmd' ? ' is-command' : ''}`;
		const spans = item.segments.map((segment) => {
			const span = document.createElement('span');
			if (segment.className) span.className = segment.className;
			line.append(span);
			return span;
		});
		output.append(line);
		placeCursor(line);
		return { line, spans };
	};

	const typeLine = async (item: PrintItem) => {
		const { line, spans } = appendLine(item);
		for (let index = 0; index < item.segments.length; index++) {
			const span = spans[index];
			for (const character of Array.from(item.segments[index].text)) {
				if (destroyed || !line.isConnected) return;
				span.textContent += character;
				await wait(TYPE_MS);
			}
		}
	};

	const playMessage = async () => {
		output.replaceChildren();
		removeCursor();

		// 先只显示闪烁光标，再开始逐行打印
		const promptLine = document.createElement('div');
		promptLine.className = 'terminal-line';
		output.append(promptLine);
		placeCursor(promptLine);
		await wait(CURSOR_LEAD_MS);
		if (destroyed) return;
		removeCursor();
		promptLine.remove();

		for (const item of printScript) {
			if (destroyed) return;
			await typeLine(item);
			if (destroyed) return;
			await wait(item.type === 'cmd' ? CMD_PAUSE : LINE_PAUSE);
		}
	};

	const emitFragments = (target: Element, count: number) => {
		const layer = document.createElement('div');
		layer.className = 'hero-fragments';
		layer.setAttribute('aria-hidden', 'true');
		hero.append(layer);

		const heroRect = hero.getBoundingClientRect();
		const rect = target.getBoundingClientRect();
		const x0 = Math.max(0, rect.left - heroRect.left);
		const y0 = Math.max(0, rect.top - heroRect.top);
		const width = Math.max(1, Math.min(rect.width, heroRect.width - x0));
		const height = Math.max(24, rect.height);

		const animations: Array<Promise<unknown>> = [];
		for (let index = 0; index < count; index++) {
			const fragment = document.createElement('span');
			fragment.className = 'hero-fragment';
			fragment.textContent =
				GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
			fragment.style.left = `${x0 + Math.random() * width}px`;
			fragment.style.top = `${y0 + Math.random() * height}px`;
			fragment.style.color = `var(${
				FRAGMENT_COLORS[Math.floor(Math.random() * FRAGMENT_COLORS.length)]
			})`;
			layer.append(fragment);

			const keyframes: Keyframe[] = [
				{ opacity: 0, transform: 'translate3d(0, 0, 0) scale(0.8)' },
				{
					opacity: 0.9,
					transform: 'translate3d(0, -2px, 0) scale(1)',
					offset: 0.25,
				},
				{
					opacity: 0.7,
					transform: 'translate3d(0, 0, 0) scale(1)',
					offset: 0.6,
				},
				{ opacity: 0, transform: 'translate3d(0, 3px, 0) scale(0.9)' },
			];
			animations.push(
				fragment
					.animate(keyframes, {
						duration: 420 + Math.random() * 500,
						delay: Math.random() * 220,
						easing: 'steps(2, end)',
						fill: 'both',
					})
					.finished.catch(() => undefined),
			);
		}

		void Promise.all(animations).then(() => layer.remove());
	};

	const scheduleTerminalGlitch = async () => {
		while (printing && !destroyed) {
			await wait(650 + Math.random() * 900);
			if (!printing || destroyed) return;

			const lines = Array.from(
				output.querySelectorAll<HTMLElement>('.terminal-line'),
			).filter(
				(line) =>
					!line.classList.contains('is-hero-glitching') &&
					(line.textContent ?? '').trim().length > 0,
			);
			if (lines.length === 0) continue;

			const line = lines[Math.floor(Math.random() * lines.length)];
			line.dataset.heroCopy = line.textContent ?? '';
			line.classList.add('is-hero-glitching');
			emitFragments(line, 5);
			await wait(200);
			line.classList.remove('is-hero-glitching');
		}
	};

	const glitchOutIntro = async () => {
		introAvatar?.classList.add('is-avatar-glitching');
		introGlitchTexts.forEach((element) => element.classList.add('is-hero-glitching'));
		emitFragments(intro, 10);
		await wait(GLITCH_MS);
		introAvatar?.classList.remove('is-avatar-glitching');
		introGlitchTexts.forEach((element) =>
			element.classList.remove('is-hero-glitching'),
		);
	};

	const glitchOutTerminal = async () => {
		removeCursor();
		const lines = Array.from(output.querySelectorAll<HTMLElement>('.terminal-line'));
		lines.forEach((line) => {
			line.dataset.heroCopy = line.textContent ?? '';
			line.classList.add('is-hero-glitching');
		});
		emitFragments(terminal, 12);
		await wait(GLITCH_MS);
		lines.forEach((line) => line.classList.remove('is-hero-glitching'));
		output.replaceChildren();
	};

	const glitchFlash = () => {
		const layer = document.createElement('div');
		layer.className = 'hero-glitch-flash';
		layer.setAttribute('aria-hidden', 'true');
		hero.append(layer);

		const animations: Array<Promise<unknown>> = [];
		for (let index = 0; index < 6; index++) {
			const slice = document.createElement('span');
			slice.className = 'hero-glitch-slice';
			slice.style.top = `${8 + Math.random() * 84}%`;
			slice.style.height = `${2 + Math.random() * 5}px`;
			slice.style.background = `var(${
				FRAGMENT_COLORS[Math.floor(Math.random() * FRAGMENT_COLORS.length)]
			})`;
			const shift = (Math.random() < 0.5 ? -1 : 1) * (20 + Math.random() * 60);
			layer.append(slice);

			const keyframes: Keyframe[] = [
				{ transform: 'translate3d(0, 0, 0) scaleX(0.1)', opacity: 0 },
				{
					transform: `translate3d(${shift}px, 0, 0) scaleX(1)`,
					opacity: 0.85,
					offset: 0.3,
				},
				{
					transform: `translate3d(${-shift * 0.5}px, 0, 0) scaleX(0.6)`,
					opacity: 0.6,
					offset: 0.65,
				},
				{ transform: 'translate3d(0, 0, 0) scaleX(0.1)', opacity: 0 },
			];
			animations.push(
				slice
					.animate(keyframes, {
						duration: 320 + Math.random() * 160,
						delay: index * 35,
						easing: 'steps(3, end)',
						fill: 'both',
					})
					.finished.catch(() => undefined),
			);
		}

		void Promise.all(animations).then(() => layer.remove());
	};
	const revealStory = async () => {
		storyAvatar?.classList.add('is-revealed', 'is-avatar-glitching');
		emitFragments(storyAvatar ?? story, 8);
		await wait(260);
		storyAvatar?.classList.remove('is-avatar-glitching');
		if (destroyed) return;

		storyTitle?.classList.add('is-revealed');
		storyTitleText?.classList.add('is-hero-glitching');
		emitFragments(storyTitle ?? story, 8);
		await wait(GLITCH_MS);
		storyTitleText?.classList.remove('is-hero-glitching');
		if (destroyed) return;

		storyDesc?.classList.add('is-revealed');
		storyDescText?.classList.add('is-hero-glitching');
		emitFragments(storyDesc ?? story, 10);
		await wait(GLITCH_MS);
		storyDescText?.classList.remove('is-hero-glitching');
	};

	const glitchOutStory = async () => {
		storyAvatar?.classList.add('is-avatar-glitching');
		storyGlitchTexts.forEach((element) =>
			element.classList.add('is-hero-glitching'),
		);
		emitFragments(story, 12);
		await wait(GLITCH_MS);
		storyAvatar?.classList.remove('is-avatar-glitching');
		storyGlitchTexts.forEach((element) =>
			element.classList.remove('is-hero-glitching'),
		);
		storyItems.forEach((element) => element.classList.remove('is-revealed'));
	};

	const waitForMotionFinish = () =>
		new Promise<void>((resolve) => {
			const root = document.documentElement;
			const settled = () =>
				root.classList.contains('motion-finished') ||
				root.classList.contains('motion-fallback') ||
				!root.classList.contains('motion-active');

			if (settled()) {
				resolve();
				return;
			}

			let timer = 0;
			const observer = new MutationObserver(() => {
				if (!settled()) return;
				observer.disconnect();
				window.clearTimeout(timer);
				resolve();
			});
			observer.observe(root, { attributes: true, attributeFilter: ['class'] });
			timer = window.setTimeout(() => {
				observer.disconnect();
				resolve();
			}, MOTION_FALLBACK_MS);
		});

	const run = async () => {
		if (reducedMotion.matches) return;
		await waitForMotionFinish();
		if (destroyed || reducedMotion.matches) return;

		while (!destroyed) {
			showStage('intro');
			hero.classList.remove('is-intro-out');
			await wait(PHASE1_MS);
			if (destroyed) break;

			await glitchOutIntro();
			if (destroyed) break;

			hero.classList.add('is-intro-out');
			await wait(FADE_MS);
			if (destroyed) break;

			showStage('terminal');
			hero.classList.remove('is-intro-out');
			printing = true;
			void scheduleTerminalGlitch();
			await playMessage();
			printing = false;
			if (destroyed) break;

			await wait(HOLD_MS);
			if (destroyed) break;

			await glitchOutTerminal();
			if (destroyed) break;

			glitchFlash();
			showStage('story');
			await revealStory();
			if (destroyed) break;

			await wait(STORY_HOLD_MS);
			if (destroyed) break;

			await glitchOutStory();
			if (destroyed) break;

			storyItems.forEach((element) => element.classList.remove('is-revealed'));
			showStage('intro');
			await wait(200);
		}
	};

	window.addEventListener('pagehide', (event) => {
		// 进入 bfcache 时不要销毁动画状态，否则后退回首页动画无法恢复
		if (event.persisted) return;
		destroyed = true;
		removeCursor();
	});

	window.addEventListener('pageshow', (event) => {
		if (event.persisted) syncPause();
	});

	void run();
}

void init();
