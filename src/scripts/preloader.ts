const root = document.documentElement;
const loader = document.querySelector<HTMLElement>('[data-page-loader]');
const output = loader?.querySelector<HTMLElement>('[data-preloader-output]');
const layout = document.querySelector<HTMLElement>('.app-layout');

let finished = false;

const finish = () => {
	if (finished) return;
	finished = true;
	window.removeEventListener('pointerdown', onSkip);
	window.removeEventListener('keydown', onSkip);
	window.removeEventListener('wheel', onSkip);
	window.removeEventListener('touchstart', onSkip);
	root.classList.remove('is-preloading');
	if (layout) layout.inert = false;
	loader?.remove();
};

const onSkip = () => finish();

if (loader && output && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
	try {
		window.sessionStorage.setItem('suiyan:preloader-seen', '1');
	} catch {
		// sessionStorage 不可用时忽略
	}

	if (layout) layout.inert = true;
	window.addEventListener('pointerdown', onSkip);
	window.addEventListener('keydown', onSkip);
	window.addEventListener('wheel', onSkip, { passive: true });
	window.addEventListener('touchstart', onSkip, { passive: true });
	window.setTimeout(finish, 4000);

	const wait = (milliseconds: number) =>
		new Promise<void>((resolve) => window.setTimeout(resolve, milliseconds));

	const appendPrompt = () => {
		const line = document.createElement('div');
		line.className = 'terminal-line';
		const prompt = document.createElement('span');
		prompt.className = 'terminal-prompt';
		prompt.textContent = 'suiyan@suiyan:~$ ';
		line.append(prompt);
		output.append(line);
		return line;
	};

	const appendLine = (text: string, className = '') => {
		const line = document.createElement('div');
		line.className = `terminal-line ${className}`.trim();
		line.textContent = text;
		output.append(line);
	};

	const caret = () => {
		const element = document.createElement('span');
		element.className = 'terminal-caret';
		return element;
	};

	const play = async () => {
		await wait(260);
		if (finished) return;

		const promptLine = appendPrompt();
		const typed = document.createElement('span');
		typed.className = 'preloader__typed';
		const cursor = caret();
		promptLine.append(typed, cursor);

		for (const character of Array.from('cat index.html')) {
			if (finished) return;
			typed.textContent += character;
			await wait(30 + Math.random() * 24);
		}
		await wait(180);
		if (finished) return;

		cursor.remove();
		const lines: Array<[string, string]> = [
			['<!DOCTYPE html>', 'is-muted'],
			['<html lang="zh-CN">', 'is-muted'],
			['  <title>碎言 · SuiYan</title>', 'is-muted'],
			['  <body>凡真实的，必会相遇。</body>', ''],
			['</html>', 'is-muted'],
		];
		for (const [text, className] of lines) {
			if (finished) return;
			appendLine(text, className);
			await wait(170);
		}
		if (finished) return;

		appendPrompt().append(caret());
		await wait(700);
		finish();
	};

	void play();
} else {
	finish();
}
