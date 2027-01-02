import { TERMINAL_PROMPT } from '../consts';

const root = document.documentElement;
const loader = document.querySelector<HTMLElement>('[data-page-loader]');
const screen = loader?.querySelector<HTMLElement>('[data-preloader-screen]');

let finished = false;

const finish = () => {
	if (finished) return;
	finished = true;
	window.removeEventListener('pointerdown', onSkip);
	window.removeEventListener('keydown', onSkip);
	window.removeEventListener('wheel', onSkip);
	window.removeEventListener('touchstart', onSkip);
	root.classList.remove('is-preloading');
	loader?.remove();
};

const onSkip = () => finish();

if (loader && screen && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
	window.addEventListener('pointerdown', onSkip);
	window.addEventListener('keydown', onSkip);
	window.addEventListener('wheel', onSkip, { passive: true });
	window.addEventListener('touchstart', onSkip, { passive: true });
	window.setTimeout(finish, 4000);

	const wait = (milliseconds: number) =>
		new Promise<void>((resolve) => window.setTimeout(resolve, milliseconds));

	const play = async () => {
		await wait(60);
		if (finished) return;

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

		const text = `cd ${window.location.host}/home`;
		const characters = Array.from(text);
		const perCharacter = Math.max(22, 1000 / Math.max(characters.length, 1));

		for (const character of characters) {
			if (finished) return;
			command.textContent += character;
			await wait(perCharacter);
		}
		if (finished) return;

		const progress = document.createElement('div');
		progress.className = 'page-transition-progress';
		const progressBar = document.createElement('span');
		progressBar.className = 'page-transition-progress__bar';
		progress.append(progressBar);
		screen.append(progress);

		await wait(1000);
		if (finished) return;

		finish();
	};

	void play();
} else {
	finish();
}
