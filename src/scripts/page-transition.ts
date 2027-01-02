import { TERMINAL_PROMPT } from '../consts';

const root = document.documentElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const TYPE_DURATION = 1000;
const PAUSE_DURATION = 1000;

function getPageName(url: URL) {
	const segments = url.pathname.split('/').filter(Boolean);
	if (segments.length === 0) return 'home';
	// 标签详情页统一使用 tags
	if (segments[0] === 'tags' && segments.length > 1) return 'tags';
	return segments.map((segment) => decodeURIComponent(segment)).join('/');
}

function getInternalNavigation(anchor: HTMLAnchorElement) {
	const url = new URL(anchor.href, window.location.href);
	if (!['http:', 'https:'].includes(url.protocol)) return null;
	if (url.origin !== window.location.origin) return null;
	if (url.pathname === window.location.pathname && url.search === window.location.search) {
		return null;
	}
	if (url.protocol !== window.location.protocol) return null;
	return url;
}

function canAnimateNavigation(
	event: MouseEvent,
	anchor: HTMLAnchorElement,
	destination: URL,
) {
	if (reduceMotion.matches || document.hidden) return false;
	if (event.defaultPrevented || event.button !== 0) return false;
	if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
	if (anchor.hasAttribute('download')) return false;
	if (anchor.dataset.noTransition !== undefined) return false;

	const target = anchor.getAttribute('target');
	if (target && target.toLowerCase() !== '_self') return false;

	const rel = new Set((anchor.getAttribute('rel') ?? '').toLowerCase().split(/\s+/));
	if (rel.has('external')) return false;

	return destination.href !== window.location.href;
}

let transitioning = false;
let transitionId = 0;

const wait = (milliseconds: number) =>
	new Promise<void>((resolve) => window.setTimeout(resolve, milliseconds));

function resetTransition() {
	transitioning = false;
	transitionId++;
	root.classList.remove('is-page-transitioning');
	document.querySelector('.page-transition-screen')?.remove();
}

// 浏览器后退/前进恢复 bfcache 时，清掉可能残留的切换状态
window.addEventListener('pageshow', (event) => {
	if (event.persisted) resetTransition();
});
window.addEventListener('pagehide', () => {
	resetTransition();
});

async function playPageTransition(destination: URL) {
	transitioning = true;
	const runId = ++transitionId;
	root.classList.add('is-page-transitioning');

	const main = document.querySelector<HTMLElement>('#main');
	const screen = document.createElement('div');
	screen.className = 'page-transition-screen';
	screen.setAttribute('aria-hidden', 'true');

	const line = document.createElement('div');
	line.className = 'page-transition-line';

	const prompt = document.createElement('span');
	prompt.className = 'page-transition-prompt';
	prompt.textContent = TERMINAL_PROMPT;

	const command = document.createElement('span');
	command.className = 'page-transition-command';

	const caret = document.createElement('span');
	caret.className = 'terminal-caret';

	line.append(prompt, command, caret);
	screen.append(line);
	if (main) main.append(screen);
	else document.body.append(screen);

	const text = `cd ${window.location.host}/${getPageName(destination)}`;
	const characters = Array.from(text);
	const perCharacter = Math.max(22, TYPE_DURATION / Math.max(characters.length, 1));

	await wait(60);
	for (const character of characters) {
		if (runId !== transitionId) return;
		command.textContent += character;
		await wait(perCharacter);
	}

	if (runId !== transitionId) return;
	const progress = document.createElement('div');
	progress.className = 'page-transition-progress';
	const progressBar = document.createElement('span');
	progressBar.className = 'page-transition-progress__bar';
	progress.append(progressBar);
	screen.append(progress);

	await wait(PAUSE_DURATION);
	if (runId !== transitionId) return;
	// 跳转到首页时跳过一次预加载，避免与页面切换动画连续播放
	if (destination.pathname === '/') {
		try {
			window.sessionStorage.setItem('suiyan:skip-preloader', '1');
		} catch {
			// sessionStorage 不可用时忽略
		}
	}
	window.location.assign(destination.href);
}

document.addEventListener('click', (event) => {
	if (!(event.target instanceof Element)) return;
	const anchor = event.target.closest<HTMLAnchorElement>('a[href]');
	if (!anchor) return;

	const destination = getInternalNavigation(anchor);
	if (!destination) return;

	if (transitioning) {
		event.preventDefault();
		return;
	}
	if (!canAnimateNavigation(event, anchor, destination)) return;

	event.preventDefault();
	void playPageTransition(destination);
});
