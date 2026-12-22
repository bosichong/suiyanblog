import {
	formatTerminalDate,
	TERMINAL_HELP_TEXT,
	type ArchiveSearchPost,
	type ArchiveTerminalStats,
	type TerminalSiteConfig,
} from '../utils/archiveTerminal';

const root = document.querySelector<HTMLElement>('[data-archive-terminal]');
const scroll = document.querySelector<HTMLElement>('[data-term-scroll]');
const output = document.querySelector<HTMLElement>('[data-term-output]');
const form = document.querySelector<HTMLFormElement>('[data-term-form]');
const input = document.querySelector<HTMLInputElement>('[data-term-input]');
const promptBefore = document.querySelector<HTMLElement>('[data-term-before]');
const promptAfter = document.querySelector<HTMLElement>('[data-term-after]');
const promptGhost = document.querySelector<HTMLElement>('[data-term-ghost]');
const promptCursor = document.querySelector<HTMLElement>('[data-term-cursor]');
const completionsEl = document.querySelector<HTMLElement>(
	'[data-term-completions]',
);
const promptMode = document.querySelector<HTMLElement>(
	'[data-term-prompt-mode]',
);
const filler = document.querySelector<HTMLElement>('[data-term-filler]');

const sleep = (milliseconds: number) =>
	new Promise<void>((resolve) => window.setTimeout(resolve, milliseconds));

const COMMANDS = [
	'ls',
	'find',
	'help',
	'clear',
	'Boom',
	'info',
	'about',
	'fuck',
	'links',
	'blogroll',
	'projects',
	'contact',
	'rss',
	'coffee',
	'today',
	'matrix',
	'linkle',
];

const COMMAND_SUMMARY: Record<string, string> = {
	ls: '查看文章年份或某年 / 某月文章',
	find: '按关键词搜索文章',
	help: '显示帮助信息',
	clear: '清空终端输出',
	Boom: '千万不要输入这个命令！！！',
	info: '查看站点信息与终端系统信息',
	about: '查看关于站长',
	fuck: '查看站长在干嘛？',
	links: '查看友链列表',
	blogroll: '查看博客聚合平台',
	projects: '查看开源项目',
	contact: '查看联系方式与社交链接',
	rss: '查看 RSS 订阅地址',
	coffee: '请站长喝咖啡（赞赏支持与赞赏记录）',
	today: '查看历史上的今天发布的文章',
	matrix: '来一场绿色字符雨',
	linkle: '猜友链 · 记忆大考验',
};

const COMMAND_HELP: Record<string, string> = {
	ls: '用法: ls [年份|年月]\n  无参数列出全部年份与篇数；ls 2026 查看该年文章；ls 2026-04 查看该月文章。\n  支持 -h / --help。',
	find: '用法: find <关键词>\n  在文章标题、描述、标签中搜索，返回匹配的文章列表。\n  支持 -h / --help。',
	help: '用法: help [命令]\n  不带参数显示全部帮助；help ls 查看单个命令说明。',
	clear: '用法: clear\n  清空当前屏幕（保留滚屏历史）。',
	info: '用法: info\n  显示站点信息、作者、地址、RSS、运行概览与终端系统信息。',
	about: '用法: about\n  显示关于站长。',
	fuck: '用法: fuck\n  显示站长在干嘛？',
	links: '用法: links [关键词]\n  列出友链；带关键词时按名称或网址筛选。',
	blogroll: '用法: blogroll [关键词]\n  列出博客聚合平台；带关键词时按名称或网址筛选。',
	projects: '用法: projects [关键词]\n  列出开源项目；带关键词时按项目名称筛选。',
	contact: '用法: contact\n  显示联系方式与社交链接。',
	rss: '用法: rss\n  显示 RSS 订阅地址。',
	coffee: '用法: coffee\n  显示赞赏支持与赞赏记录。',
	today: '用法: today\n  查看历史上今天发布的文章。',
	matrix: '用法: matrix\n  在终端里下一场绿色字符雨。',
	linkle: '用法: linkle\n  猜友链 · 记忆大考验，5 题一局，输入 0 或按 Esc 退出。',
	boom: '⚠ 警告：千万不要输入 Boom！！\n  这是一个危险的删除命令：会持续约 10 秒快速删除各种文件，期间无法关闭窗口或中断。\n  当然……这只是个玩笑，不会真的删除任何东西。',
};


if (
	root &&
	scroll &&
	output &&
	form &&
	input &&
	promptBefore &&
	promptAfter &&
	promptGhost &&
	promptCursor &&
	completionsEl &&
	promptMode &&
	filler
) {
	const stats = JSON.parse(
		root.dataset.archiveStats ?? '{}',
	) as ArchiveTerminalStats;
	const config = JSON.parse(
		root.dataset.archiveConfig ?? '{}',
	) as TerminalSiteConfig;

	let booting = true;
	let skipBoot = false;
	let resolveSkip: (() => void) | undefined;
	const skipPromise = new Promise<void>((resolve) => {
		resolveSkip = resolve;
	});

	let running = false;
	let activeRun = 0;
	let typeahead = '';
	let typeaheadEnter = false;
	let composing = false;
	let followOutput = true;
	let completion: {
		candidates: string[];
		index: number;
		start: number;
		token: string;
		basePrefix: string;
		applied: boolean;
		context: 'command' | 'help' | 'ls';
	} | null = null;
	let clearMarker: HTMLElement | null = null;
	let linkMode: {
		links: { label: string; url: string }[];
	} | null = null;
	let linkle: {
		round: number;
		rounds: number;
		correct: number;
		streak: number;
		score: number;
		best: number;
		used: Set<string>;
		answer: { name: string; url: string; female: boolean };
		options: { name: string; url: string; female: boolean }[];
	} | null = null;
	let indexCache: ArchiveSearchPost[] | null = null;
	let pendingIndex: Promise<ArchiveSearchPost[]> | null = null;
	const LINKLE_BEST_KEY = 'suiyan:linkle-best';
	const loadBest = () => {
		try {
			const value = Number(localStorage.getItem(LINKLE_BEST_KEY) ?? 0);
			return Number.isFinite(value) ? value : 0;
		} catch {
			return 0;
		}
	};
	const delay = (milliseconds: number) =>
		Promise.race([sleep(milliseconds), skipPromise]);

	const requestSkip = () => {
		if (!booting) return;
		skipBoot = true;
		resolveSkip?.();
	};
	window.addEventListener('pointerdown', requestSkip, { capture: true });
	window.addEventListener('keydown', requestSkip, { capture: true });

	const syncViewportHeight = () => {
		const viewport = window.visualViewport;
		if (!viewport) return;
		const isMobile = window.matchMedia('(max-width: 767px)').matches;
		if (isMobile) {
			document.documentElement.style.setProperty(
				'--term-vh',
				`${Math.round(viewport.height)}px`,
			);
		} else {
			document.documentElement.style.removeProperty('--term-vh');
		}
	};
	syncViewportHeight();
	window.addEventListener('resize', syncViewportHeight);
	window.visualViewport?.addEventListener('resize', () => {
		syncViewportHeight();
		if (document.activeElement === input) keepPromptVisible();
		updateClearLayout();
	});
	window.visualViewport?.addEventListener('scroll', () => {
		if (document.activeElement === input) keepPromptVisible();
	});
	if ('ResizeObserver' in window) {
		const clearObserver = new ResizeObserver(() => {
			if (clearMarker?.isConnected) updateClearLayout();
		});
		clearObserver.observe(scroll);
		clearObserver.observe(form);
	}

	scroll.addEventListener('scroll', () => {
		const distance =
			scroll.scrollHeight - scroll.scrollTop - scroll.clientHeight;
		followOutput = distance < 24;
	});

	const updateClearLayout = () => {
		if (!clearMarker || !clearMarker.isConnected) {
			filler.style.height = '0px';
			return;
		}
		const height = scroll.clientHeight;
		const scrollRect = scroll.getBoundingClientRect();
		const markerRect = clearMarker.getBoundingClientRect();
		const formRect = form.getBoundingClientRect();
		const contentBelow = Math.max(0, formRect.bottom - markerRect.top);
		const fillerHeight = Math.max(0, height - contentBelow);
		filler.style.height = `${fillerHeight}px`;
		if (!followOutput) return;
		if (contentBelow <= height) {
			const markerTop =
				markerRect.top - scrollRect.top + scroll.scrollTop;
			const maxScroll = Math.max(0, scroll.scrollHeight - scroll.clientHeight);
			scroll.scrollTop = Math.min(markerTop, maxScroll);
		} else {
			scroll.scrollTop = scroll.scrollHeight;
		}
	};

	const scrollToBottom = (force = false) => {
		if (clearMarker && clearMarker.isConnected) {
			if (force) followOutput = true;
			updateClearLayout();
			return;
		}
		if (!force && !followOutput) return;
		scroll.scrollTop = scroll.scrollHeight;
	};

	const isWideChar = (character: string) =>
		/[\u1100-\u115F\u2329\u232A\u2E80-\uA4CF\uAC00-\uD7A3\uF900-\uFAFF\uFE10-\uFE19\uFE30-\uFE6F\uFF00-\uFF60\uFFE0-\uFFE6]|[\u{1F300}-\u{1FAFF}]/u.test(
			character,
		);

	const renderPrompt = () => {
		const value = input.value;
		const position = input.selectionStart ?? value.length;
		const rest = value.slice(position);
		const nextChars = Array.from(rest);
		const current = nextChars[0] ?? '';
		promptBefore.textContent = value.slice(0, position);
		promptCursor.textContent = current;
		promptCursor.style.width = current && isWideChar(current) ? '2ch' : '1ch';
		promptAfter.textContent = current ? rest.slice(current.length) : rest;
		input.style.left = `${promptCursor.offsetLeft}px`;
		input.style.top = `${promptCursor.offsetTop}px`;
		input.style.height = `${promptCursor.offsetHeight || 20}px`;
	};

	const updateInput = (value: string, position = value.length) => {
		input.value = value;
		try {
			input.setSelectionRange(position, position);
		} catch {
			// 忽略不支持选区的情况
		}
		renderPrompt();
		scrollToBottom(true);
	};

	const openLink = (url: string) => {
		const anchor = document.createElement('a');
		anchor.href = url;
		if (!url.startsWith('mailto:')) {
			anchor.target = '_blank';
			anchor.rel = 'noopener noreferrer';
		}
		document.body.append(anchor);
		anchor.click();
		anchor.remove();
	};

	const exitLinkMode = (silent = false) => {
		if (!linkMode) return;
		linkMode = null;
		promptMode.hidden = true;
		promptMode.textContent = '';
		if (!silent) {
			updateInput('');
			clearCompletion();
		}
	};

	const enterLinkMode = (links: { label: string; url: string }[]) => {
		if (links.length === 0) return;
		exitLinkMode(true);
		linkMode = { links };
		promptMode.textContent = `[链接模式 ${links.length}]`;
		promptMode.hidden = false;
		const hint = document.createElement('div');
		hint.className = 'term-mode-hint';
		hint.textContent = `输入序号打开链接（1-${links.length}），按 Esc 或输入 0 退出`;
		output.append(hint);
		scrollToBottom();
	};

	const clearScreen = () => {
		const marker = document.createElement('div');
		marker.className = 'term-clear-marker';
		output.append(marker);
		clearMarker = marker;
		followOutput = true;
		updateClearLayout();
	};

	const setBusy = (busy: boolean) => {
		form.classList.toggle('is-busy', busy);
		if (busy) input.blur();
	};

	const setTyping = (typing: boolean) => {
		root.classList.toggle('is-typing', typing);
	};

	const keepPromptVisible = () => {
		window.requestAnimationFrame(() => {
			followOutput = true;
			if (
				window.matchMedia('(max-width: 767px)').matches &&
				window.scrollY !== 0
			) {
				window.scrollTo(0, 0);
			}
			scrollToBottom(true);
		});
	};

	const focusInput = (force = false) => {
		if (!force && !window.matchMedia('(min-width: 768px)').matches) return;
		input.focus({ preventScroll: true });
		if (
			force &&
			!window.matchMedia('(min-width: 768px)').matches
		) {
			keepPromptVisible();
			window.setTimeout(keepPromptVisible, 260);
		}
	};

	const clearCompletion = () => {
		completion = null;
		promptGhost.textContent = '';
		completionsEl.hidden = true;
		completionsEl.replaceChildren();
		input.setAttribute('aria-expanded', 'false');
		input.removeAttribute('aria-activedescendant');
	};

	const renderCompletions = () => {
		if (!completion || completion.candidates.length === 0) {
			promptGhost.textContent = '';
			completionsEl.hidden = true;
			completionsEl.replaceChildren();
			input.setAttribute('aria-expanded', 'false');
			return;
		}
		const active =
			completion.candidates[
				Math.min(completion.index, completion.candidates.length - 1)
			];
		const exactSingle =
			completion.candidates.length === 1 &&
			completion.token === active &&
			!completion.applied;
		if (exactSingle) {
			clearCompletion();
			return;
		}
		promptGhost.textContent =
			!completion.applied &&
			active.toLowerCase().startsWith(completion.token.toLowerCase())
				? active.slice(completion.token.length)
				: '';
		completionsEl.replaceChildren();
		let activeRow: HTMLElement | undefined;
		completion.candidates.forEach((candidate, index) => {
			const row = document.createElement('div');
			row.className = `term-completion${
				index === completion!.index ? ' is-active' : ''
			}${candidate === 'Boom' ? ' is-danger' : ''}${
				candidate === 'linkle' ? ' is-game' : ''
			}`;
			if (index === completion!.index) activeRow = row;
			row.setAttribute('role', 'option');
			row.setAttribute('aria-selected', String(index === completion!.index));
			const name = document.createElement('span');
			name.className = 'term-completion-cmd';
			name.textContent = candidate === 'fuck' ? 'fuck?' : candidate;
			const desc = document.createElement('span');
			desc.className = 'term-completion-desc';
			desc.textContent =
				COMMAND_SUMMARY[candidate] ??
				(completion!.context === 'ls' ? '查看该年文章' : '');
			row.append(name, desc);
			completionsEl.append(row);
		});
		completionsEl.hidden = false;
		input.setAttribute('aria-expanded', 'true');
		const activeOption = activeRow;
		if (activeOption) {
			activeOption.id = `term-completion-${completion.index}`;
			input.setAttribute(
				'aria-activedescendant',
				`term-completion-${completion.index}`,
			);
		}
		const scrollRect = scroll.getBoundingClientRect();
		const formRect = form.getBoundingClientRect();
		const viewport = window.visualViewport;
		const visibleTop = Math.max(
			scrollRect.top,
			viewport ? viewport.offsetTop : 0,
		);
		const visibleBottom = Math.min(
			scrollRect.bottom,
			viewport ? viewport.offsetTop + viewport.height : scrollRect.bottom,
		);
		const desiredHeight = completionsEl.scrollHeight;
		const spaceAbove = Math.max(0, formRect.top - visibleTop - 8);
		const spaceBelow = Math.max(0, visibleBottom - formRect.bottom - 8);
		const placeBelow =
			spaceAbove < Math.min(desiredHeight, 180) && spaceBelow > spaceAbove;
		completionsEl.classList.toggle('is-below', placeBelow);
		const available = placeBelow ? spaceBelow : spaceAbove;
		completionsEl.style.maxHeight = `${Math.max(72, Math.min(240, available))}px`;
		if (activeOption) {
			const top = activeOption.offsetTop;
			const bottom = top + activeOption.offsetHeight;
			if (top < completionsEl.scrollTop) {
				completionsEl.scrollTop = top;
			} else if (bottom > completionsEl.scrollTop + completionsEl.clientHeight) {
				completionsEl.scrollTop = bottom - completionsEl.clientHeight;
			}
		}
	};

	const computeCompletion = () => {
		if (composing) {
			clearCompletion();
			return;
		}
		const value = input.value;
		const position = input.selectionStart ?? value.length;
		if (position !== value.length) {
			clearCompletion();
			return;
		}
		let context: 'command' | 'help' | 'ls' = 'command';
		let token = value;
		let start = 0;
		let candidates: string[] = [];

		const helpMatch = /^help\s+([^\s]*)$/.exec(value);
		const lsMatch = /^ls\s+([^\s]*)$/.exec(value);
		if (helpMatch) {
			context = 'help';
			token = helpMatch[1];
			start = value.length - token.length;
			candidates = COMMANDS.filter((command) =>
				command.toLowerCase().startsWith(token.toLowerCase()),
			);
		} else if (lsMatch) {
			context = 'ls';
			token = lsMatch[1];
			start = value.length - token.length;
			const years = indexCache
				? Array.from(
						new Set(
							indexCache.map((post) =>
								formatTerminalDate(post.date).slice(0, 4),
							),
						),
					)
				: [];
			candidates = years
				.filter((year) => year.startsWith(token))
				.sort();
		} else if (!value.includes(' ')) {
			token = value;
			start = 0;
			candidates = COMMANDS.filter((command) =>
				command.toLowerCase().startsWith(value.toLowerCase()),
			);
		} else {
			completion = null;
			renderCompletions();
			return;
		}

		if ((!token && context !== 'help') || candidates.length === 0) {
			completion = null;
			renderCompletions();
			return;
		}
		completion = {
			candidates,
			index: 0,
			start,
			token,
			basePrefix: value.slice(0, start),
			applied: false,
			context,
		};
		renderCompletions();
	};

	const applyActiveCompletion = (addSpace: boolean) => {
		if (!completion || completion.candidates.length === 0) return;
		const active =
			completion.candidates[completion.index] ?? completion.candidates[0];
		const suffix =
			addSpace && completion.context === 'command' && active !== 'help'
				? ' '
				: '';
		const next = `${completion.basePrefix}${active}${suffix}`;
		updateInput(next);
	};

	const handleTab = () => {
		if (!completion) computeCompletion();
		if (!completion || completion.candidates.length === 0) return;
		if (completion.candidates.length === 1) {
			applyActiveCompletion(true);
			clearCompletion();
			return;
		}
		if (!completion.applied) {
			completion.applied = true;
			applyActiveCompletion(false);
			renderCompletions();
			return;
		}
		completion.index = (completion.index + 1) % completion.candidates.length;
		applyActiveCompletion(false);
		renderCompletions();
	};

	const appendEcho = (command: string, danger = false) => {
		const line = document.createElement('div');
		line.className = danger
			? 'term-line term-echo is-danger'
			: 'term-line term-echo';
		const prompt = document.createElement('span');
		prompt.className = 'term-prompt';
		prompt.textContent = '$';
		line.append(prompt, document.createTextNode(` ${command}`));
		output.append(line);
	};

	const streamText = async (
		text: string,
		lineDelay = 26,
		runId?: number,
	) => {
		const block = document.createElement('pre');
		block.className = 'term-output';
		output.append(block);
		const lines = text.split('\n');
		let buffer = '';
		for (let index = 0; index < lines.length; index++) {
			if (runId !== undefined && stale(runId)) return;
			if (skipBoot) {
				block.textContent = text;
				scrollToBottom();
				return;
			}
			buffer += (index > 0 ? '\n' : '') + lines[index];
			block.textContent = buffer;
			scrollToBottom();
			await sleep(lines[index] ? lineDelay : 8);
		}
	};

	const buildHelpLine = (line: string) => {
		const lineEl = document.createElement('div');
		lineEl.className = 'term-help-line';
		if (!line.trim()) {
			lineEl.textContent = ' ';
			return lineEl;
		}
		if (!line.startsWith(' ')) {
			lineEl.classList.add(
				line.startsWith('⚠')
					? 'term-help-warn'
					: line.startsWith('提示')
						? 'term-help-note'
						: 'term-help-title',
			);
			lineEl.textContent = line;
			return lineEl;
		}
		const match = /^(\s+)(\S+)([^\n]*?)(\s{2,})(.*)$/.exec(line);
		if (!match) {
			if (line.trim().startsWith('提示')) lineEl.classList.add('term-help-note');
			lineEl.textContent = line;
			return lineEl;
		}
		const [, leading, name, args, gap, desc] = match;
		const dangerLine = name === 'Boom';
		const gameLine = name === 'linkle';
		const nameSpan = document.createElement('span');
		nameSpan.className = dangerLine
			? 'term-help-danger'
			: gameLine
				? 'term-help-game'
				: 'term-help-cmd';
		nameSpan.textContent = name;
		const argsSpan = document.createElement('span');
		argsSpan.textContent = args;
		const descSpan = document.createElement('span');
		descSpan.className = 'term-help-desc';
		descSpan.textContent = desc;
		lineEl.append(
			document.createTextNode(leading),
			nameSpan,
			argsSpan,
			document.createTextNode(gap),
			descSpan,
		);
		return lineEl;
	};

	const renderHelp = async (runId?: number) => {
		const container = document.createElement('div');
		container.className = 'term-output term-help';
		output.append(container);
		const lines = TERMINAL_HELP_TEXT.split('\n');
		for (let index = 0; index < lines.length; index++) {
			if (runId !== undefined && stale(runId)) return;
			if (skipBoot) {
				for (let rest = index; rest < lines.length; rest++) {
					container.append(buildHelpLine(lines[rest]));
				}
				scrollToBottom();
				return;
			}
			container.append(buildHelpLine(lines[index]));
			scrollToBottom();
			await sleep(lines[index].trim() ? 20 : 8);
		}
	};

	const appendMessage = (text: string, isError = false) => {
		const block = document.createElement('div');
		block.className = isError ? 'term-message is-error' : 'term-message';
		block.textContent = text;
		output.append(block);
		scrollToBottom();
	};

	const BOOM_DIRS = [
		'~/archive/posts/',
		'~/archive/assets/images/',
		'~/node_modules/',
		'~/.cache/astro/',
		'~/Desktop/新建文件夹/',
		'~/Downloads/',
		'~/Documents/永远写不完的草稿/',
		'~/Pictures/表情包/',
		'/var/log/suiyan/',
		'/tmp/拖延症/',
		'~/.Trash/回收站2/回收站3/',
		'C:/Windows/System32/',
	];

	const BOOM_FILES = [
		'2017-08-19-第一篇博客.md',
		'2019-05-14-上不了的班.txt',
		'2024-12-31-年终总结（最终版）.docx',
		'2025-01-01-新年的flag.md',
		'毕业论文_终稿_最终版_真的最终版.docx',
		'未命名1.docx',
		'未命名1(1).docx',
		'下载(1)(1)(1).zip',
		'摸鱼记录.xlsx',
		'bug.log',
		'缓存-缓存-再缓存.js',
		'猫猫震惊.gif',
		'咖啡渍.jpg',
		'循环了一万遍的歌.mp3',
		'明天再写.txt',
		'.DS_Store',
		'Thumbs.db',
		'node_modules/node_modules/node_modules',
		'博客草稿/一篇也没写完的随笔.md',
		'密码.txt',
	];

	const handleBeforeUnload = (event: BeforeUnloadEvent) => {
		const message = '任务未执行完毕，进程被占用，无法关闭窗口';
		event.preventDefault();
		event.returnValue = message;
		return message;
	};

	const streamTypedWarning = async (text: string, runId: number) => {
		const block = document.createElement('div');
		block.className = 'term-message is-warning';
		output.append(block);
		for (const character of Array.from(text)) {
			if (stale(runId)) return;
			block.textContent += character;
			scrollToBottom();
			await sleep(character === '\n' ? 60 : 24 + Math.random() * 10);
		}
	};

	const runBoom = async (raw: string, runId: number) => {
		appendEcho(raw, true);
		scrollToBottom(true);
		await sleep(1000);
		if (stale(runId)) return;
		window.addEventListener('beforeunload', handleBeforeUnload);
		const block = document.createElement('pre');
		block.className = 'term-output';
		block.textContent = '⚠ Boom 清理协议已启动，请勿关闭窗口...\n';
		output.append(block);
		scrollToBottom(true);
		const endTime = Date.now() + 10000;
		let count = 0;
		while (Date.now() < endTime) {
			const remaining = endTime - Date.now();
			await sleep(Math.min(remaining, 16 + Math.random() * 38));
			if (Date.now() >= endTime) break;
			const dir =
				BOOM_DIRS[Math.floor(Math.random() * BOOM_DIRS.length)];
			const file =
				BOOM_FILES[Math.floor(Math.random() * BOOM_FILES.length)];
			const suffix = Math.random() < 0.45 ? `(${Math.floor(Math.random() * 99) + 1})` : '';
			const name = suffix ? file.replace(/(\.[^.]+)?$/, `_${suffix}$1`) : file;
			block.textContent += `rm -rf ${dir}${name}\n`;
			count += 1;
			scrollToBottom(true);
		}
		window.removeEventListener('beforeunload', handleBeforeUnload);
		if (stale(runId)) return;
		appendMessage('删除任务结束，硬盘干净了。', true);
		await sleep(2000);
		if (stale(runId)) return;
		await streamTypedWarning(
			[
				'……开玩笑的！以上文件一个都没真删，你的博客还活蹦乱跳。',
				'旧的不去，新的不来；干干净净，开开心心。',
				`（本次表演共清理了 ${count} 个假文件，实际删除 0 字节。）`,
			].join('\n'),
			runId,
		);
		scrollToBottom();
	};

	const maskDomain = (url: string) => {
		try {
			const host = new URL(url).hostname.replace(/^www\./i, '');
			const parts = host.split('.');
			const tld = parts.length > 1 ? parts[parts.length - 1] : '';
			const name = parts.slice(0, -1).join('.');
			const visible = Array.from(name)[0] ?? '*';
			const masked = `${visible}${'*'.repeat(Math.max(3, name.length - 1))}`;
			return tld ? `${masked}.${tld}` : masked;
		} catch {
			return url.replace(/^https?:\/\//, '').replace(/^(.).*/, '$1***');
		}
	};

	const shuffle = <T,>(items: T[]) => {
		const copy = items.slice();
		for (let index = copy.length - 1; index > 0; index--) {
			const target = Math.floor(Math.random() * (index + 1));
			[copy[index], copy[target]] = [copy[target], copy[index]];
		}
		return copy;
	};

	const buildLinkleQuestion = () => {
		if (!linkle) return '';
		const { answer, options, round, rounds, score, streak } = linkle;
		return [
			`第 ${round} / ${rounds} 题${score ? `  ·  得分 ${score}${streak > 1 ? `  ·  连击 x${streak}` : ''}` : ''}`,
			`线索：域名 ${maskDomain(answer.url)}`,
			`提示：${answer.female ? '这是一位女性博主' : '这不是女性博主'}`,
			`提示：站点名称共 ${Array.from(answer.name).length} 个字`,
			'',
			...options.map((option, index) => `  ${index + 1}. ${option.name}`),
			'',
			'输入序号作答（按 Esc 或输入 0 退出）',
		].join('\n');
	};

	const exitLinkle = (silent = false) => {
		if (!linkle) return;
		linkle = null;
		promptMode.hidden = true;
		promptMode.textContent = '';
		if (!silent) {
			updateInput('');
			clearCompletion();
		}
	};

	const finishLinkle = () => {
		if (!linkle) return;
		const { correct, rounds, score, best } = linkle;
		const isRecord = score > best;
		const newBest = Math.max(best, score);
		if (isRecord) {
			try {
				localStorage.setItem(LINKLE_BEST_KEY, String(newBest));
			} catch {
				// 忽略持久化失败
			}
		}
		const rating =
			correct === rounds
				? '友链十级学者，建议直接去当站长'
				: correct >= 3
					? '常来常往的互联网老邻居'
					: correct >= 1
						? '路过的热心网友，下次再来'
						: '该去友链页好好逛逛了';
		exitLinkle(true);
		appendMessage(
			[
				'linkle 结束',
				`答对 ${correct} / ${rounds} 题 · 得分 ${score} 分`,
				`最高分：${newBest} 分${isRecord ? '（新纪录！）' : ''}`,
				`评价：${rating}`,
			].join('\n'),
		);
		scrollToBottom(true);
	};

	const startLinkle = async (runId: number) => {
		const links = config.links?.items ?? [];
		if (links.length < 4) {
			appendMessage('linkle: 友链数量不足，无法开始游戏', true);
			return;
		}
		const used = new Set<string>();
		const pool = links;
		const answer = pool[Math.floor(Math.random() * pool.length)];
		used.add(answer.name);
		const distractors = shuffle(
			links.filter((item) => item.name !== answer.name),
		).slice(0, 3);
		const options = shuffle([answer, ...distractors]);
		linkle = {
			round: 1,
			rounds: 5,
			correct: 0,
			streak: 0,
			score: 0,
			best: loadBest(),
			used,
			answer: {
				name: answer.name,
				url: answer.url,
				female: answer.female === true,
			},
			options: options.map((item) => ({
				name: item.name,
				url: item.url,
				female: item.female === true,
			})),
		};
		promptMode.textContent = `[linkle 1/5]`;
		promptMode.hidden = false;
		await streamText(
			[
				'Linkle · 猜友链 · 记忆大考验',
				'根据域名和提示，从 4 个选项中猜出正确的友链站点。',
				'',
				buildLinkleQuestion(),
			].join('\n'),
			22,
			runId,
		);
	};

	const nextLinkleQuestion = () => {
		if (!linkle) return;
		const links = config.links?.items ?? [];
		const remaining = links.filter((item) => !linkle!.used.has(item.name));
		const pool = remaining.length > 0 ? remaining : links;
		const answer = pool[Math.floor(Math.random() * pool.length)];
		linkle.used.add(answer.name);
		const distractors = shuffle(
			links.filter((item) => item.name !== answer.name),
		).slice(0, 3);
		linkle.answer = {
			name: answer.name,
			url: answer.url,
			female: answer.female === true,
		};
		linkle.options = shuffle([answer, ...distractors]).map((item) => ({
			name: item.name,
			url: item.url,
			female: item.female === true,
		}));
	};

	const handleLinkleAnswer = async (raw: string) => {
		if (!linkle || running) return;
		if (raw === '0') {
			exitLinkle();
			appendMessage('已退出 linkle');
			return;
		}
		const index = Number(raw);
		if (
			!Number.isInteger(index) ||
			index < 1 ||
			index > linkle.options.length
		) {
			appendMessage(
				`无效序号，请输入 1-${linkle.options.length}，按 Esc 或输入 0 退出`,
				true,
			);
			return;
		}
		const chosen = linkle.options[index - 1];
		const correct = chosen.name === linkle.answer.name;
		if (correct) {
			linkle.correct += 1;
			linkle.streak += 1;
			const points = 10 + Math.max(0, linkle.streak - 1) * 5;
			linkle.score += points;
			const block = document.createElement('div');
			block.className = 'term-message is-success';
			block.textContent = `✓ 答对了！就是「${linkle.answer.name}」  +${points} 分${linkle.streak > 1 ? `  （连击 x${linkle.streak}）` : ''}`;
			output.append(block);
		} else {
			linkle.streak = 0;
			appendMessage(
				`✗ 答错了，正确答案是「${linkle.answer.name}」  ${linkle.answer.url}`,
				true,
			);
		}
		scrollToBottom();
		if (linkle.round >= linkle.rounds) {
			finishLinkle();
			return;
		}
		linkle.round += 1;
		nextLinkleQuestion();
		promptMode.textContent = `[linkle ${linkle.round}/${linkle.rounds}]`;
		running = true;
		setBusy(true);
		const runId = ++activeRun;
		await streamText(buildLinkleQuestion(), 18, runId);
		if (stale(runId)) return;
		running = false;
		typeahead = '';
		typeaheadEnter = false;
		setBusy(false);
		clearCompletion();
		renderPrompt();
		focusInput(true);
	};

	const renderInfo = async (runId: number) => {
		const site = config.site;
		if (!site) {
			appendMessage('info: 站点配置不可用', true);
			return;
		}
		const container = document.createElement('div');
		container.className = 'term-output term-neofetch';
		const logo = document.createElement('pre');
		logo.className = 'term-logo';
		logo.textContent = [
			'███████╗██╗   ██╗',
			'██╔════╝╚██╗ ██╔╝',
			'███████╗ ╚████╔╝',
			'╚════██║  ╚██╔╝',
			'███████║   ██║',
			'╚══════╝   ╚═╝',
		].join('\n');
		const info = document.createElement('div');
		info.className = 'term-neofetch-info';
		container.append(logo, info);
		output.append(container);
		scrollToBottom();
		const header = document.createElement('div');
		const user = document.createElement('span');
		user.className = 'term-neofetch-key';
		user.textContent = 'suiyan@archive';
		header.append(user);
		info.append(header);
		const sep = document.createElement('div');
		sep.className = 'term-neofetch-sep';
		sep.textContent = '-----------------';
		info.append(sep);

		const rows: [string, string][] = [
			['OS', 'Terminal Onyx'],
			['Host', `${site.title} · ${site.description}`],
			['Author', site.author],
			['Uptime', `${stats.runningDays ?? 0} 天`],
			['Posts', `${stats.postCount ?? 0} 篇`],
			['Chars', `${stats.totalCharacters ?? 0} 字`],
			['Tags', `${stats.tagCount ?? 0} 个`],
			['Shell', 'suiyan-console'],
			['Site', site.url],
			['RSS', site.rss],
			['Theme', 'Terminal Onyx'],
			['Stack', 'Astro 7 · TypeScript'],
		];
		for (const [key, value] of rows) {
			if (stale(runId)) return;
			const line = document.createElement('div');
			const keySpan = document.createElement('span');
			keySpan.className = 'term-neofetch-key';
			keySpan.textContent = `${key}: `;
			line.append(keySpan, document.createTextNode(value));
			info.append(line);
			scrollToBottom();
			await sleep(16);
		}
	};

	const runToday = async (runId: number) => {
		let posts: ArchiveSearchPost[];
		try {
			posts = await loadIndex();
		} catch (error) {
			if (stale(runId)) return;
			appendMessage(
				`today: 无法读取归档索引（${error instanceof Error ? error.message : '未知错误'}）`,
				true,
			);
			return;
		}
		if (stale(runId)) return;
		const now = new Date();
		const stamp = formatTerminalDate(now).slice(5);
		const matched = sortByDateDesc(
			posts.filter((post) => formatTerminalDate(post.date).slice(5) === stamp),
		);
		await streamText(`今天是 ${formatTerminalDate(now)}`, 20, runId);
		if (stale(runId)) return;
		if (matched.length === 0) {
			appendMessage('历史上的今天还没有文章，今天的故事也许正在等你写。');
			return;
		}
		await streamText(`历史上的今天 · 共 ${matched.length} 篇`, 20, runId);
		if (stale(runId)) return;
		const list = document.createElement('div');
		list.className = 'term-list';
		output.append(list);
		const collected: { label: string; url: string }[] = [];
		for (let index = 0; index < matched.length; index++) {
			if (stale(runId)) return;
			const post = matched[index];
			const treeMark = index === matched.length - 1 ? '└─' : '├─';
			list.append(createPostRow(post, false, treeMark, index + 1));
			collected.push({ label: post.title, url: post.url });
			scrollToBottom();
			await sleep(14);
		}
		enterLinkMode(collected);
	};

	const runMatrix = async (runId: number) => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			appendMessage('矩阵雨已跳过：当前系统开启了“减少动态效果”。');
			return;
		}
		const canvas = document.createElement('canvas');
		canvas.className = 'term-matrix-canvas';
		canvas.setAttribute('aria-hidden', 'true');
		root.append(canvas);
		const context = canvas.getContext('2d');
		if (!context) {
			canvas.remove();
			return;
		}
		const width = root.clientWidth;
		const height = root.clientHeight;
		const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
		canvas.width = width * ratio;
		canvas.height = height * ratio;
		context.scale(ratio, ratio);
		const fontSize = 14;
		const columns = Math.max(1, Math.floor(width / fontSize));
		const rows = Math.floor(height / fontSize) + 1;
		const drops = Array.from({ length: columns }, () =>
			Math.floor(Math.random() * rows),
		);
		const glyphs = Array.from(
			'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789碎言博客终端',
		);
		const started = performance.now();
		const duration = 3600;
		let frame = 0;
		let stopped = false;
		const draw = (time: number) => {
			if (stopped) return;
			context.fillStyle = 'rgba(30, 30, 30, 0.16)';
			context.fillRect(0, 0, width, height);
			context.font = `${fontSize}px "Atkinson Hyperlegible Mono", monospace`;
			context.textBaseline = 'top';
			for (let column = 0; column < columns; column++) {
				const glyph =
					glyphs[Math.floor(Math.random() * glyphs.length)];
				const x = column * fontSize;
				const y = drops[column] * fontSize;
				context.fillStyle =
					Math.random() < 0.82 ? '#30d158' : '#b8ffd0';
				context.fillText(glyph, x, y);
				if (y > height && Math.random() > 0.94) drops[column] = 0;
				else drops[column] += 1;
			}
			if (time - started < duration && !stale(runId)) {
				frame = window.requestAnimationFrame(draw);
			} else {
				canvas.style.opacity = '0';
				window.setTimeout(() => canvas.remove(), 320);
			}
		};
		frame = window.requestAnimationFrame(draw);
		await sleep(duration + 360);
		stopped = true;
		window.cancelAnimationFrame(frame);
		canvas.remove();
	};

	const createPetals = () => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const layer = document.createElement('div');
		layer.className = 'term-petals';
		layer.setAttribute('aria-hidden', 'true');
		const glyphs = ['🌸', '✨', '🎉', '🌼', '💮', '⭐'];
		for (let index = 0; index < 28; index++) {
			const petal = document.createElement('span');
			petal.className = 'term-petal';
			petal.textContent = glyphs[index % glyphs.length];
			petal.style.left = `${Math.random() * 100}%`;
			petal.style.fontSize = `${12 + Math.random() * 12}px`;
			petal.style.animationDelay = `${Math.random() * 0.8}s`;
			petal.style.animationDuration = `${2.2 + Math.random() * 1.6}s`;
			petal.style.setProperty('--drift', `${(Math.random() - 0.5) * 140}px`);
			layer.append(petal);
		}
		root.append(layer);
		window.setTimeout(() => layer.remove(), 4800);
	};

	const createSection = (title?: string, meta?: string) => {
		const section = document.createElement('div');
		section.className = 'term-section';
		if (title) {
			const heading = document.createElement('div');
			heading.className = 'term-section-title';
			heading.textContent = title;
			section.append(heading);
		}
		if (meta) {
			const description = document.createElement('div');
			description.className = 'term-meta';
			description.textContent = meta;
			section.append(description);
		}
		return section;
	};

	const createEntry = (
		name: string,
		url: string,
		female = false,
		number?: number,
		stacked = false,
	) => {
		const link = document.createElement('a');
		link.className = 'term-entry';
		link.href = url;
		if (!url.startsWith('mailto:')) {
			link.target = '_blank';
			link.rel = 'noopener noreferrer';
		}
		let head: HTMLElement = link;
		if (stacked) {
			link.classList.add('is-stacked');
			head = document.createElement('span');
			head.className = 'term-entry-head';
		}
		if (number) {
			const indexSpan = document.createElement('span');
			indexSpan.className = 'term-index';
			indexSpan.textContent = `[${number}]`;
			head.append(indexSpan);
		}
		const nameSpan = document.createElement('span');
		nameSpan.className = 'term-entry-name';
		nameSpan.textContent = name;
		head.append(nameSpan);
		if (female) {
			link.classList.add('is-female');
			const femaleMark = document.createElement('span');
			femaleMark.className = 'term-entry-female';
			femaleMark.textContent = '♀';
			femaleMark.title = '女性博主';
			head.append(femaleMark);
		}
		const urlSpan = document.createElement('span');
		urlSpan.className = 'term-entry-url';
		urlSpan.textContent = url;
		if (stacked) {
			link.append(head, urlSpan);
		} else {
			link.append(urlSpan);
		}
		return link;
	};

	const filterByKeyword = <T,>(
		items: T[],
		keyword: string,
		searchable: (item: T) => string[],
	) => {
		if (!keyword) return items;
		const lower = keyword.toLowerCase();
		return items.filter((item) =>
			searchable(item).some((value) => value.toLowerCase().includes(lower)),
		);
	};

	const visibleTags = (post: ArchiveSearchPost) =>
		(post.tags ?? []).filter((tag) => tag.trim().length > 0);

	const createPostRow = (
		post: ArchiveSearchPost,
		showDescription: boolean,
		treeMark = '',
		number?: number,
	) => {
		const link = document.createElement('a');
		link.className = showDescription ? 'term-post term-result' : 'term-post';
		link.href = post.url;
		link.target = '_blank';
		link.rel = 'noopener noreferrer';

		const indexSpan = number
			? (() => {
					const span = document.createElement('span');
					span.className = 'term-index';
					span.textContent = `[${number}]`;
					return span;
				})()
			: null;

		if (treeMark) {
			const tree = document.createElement('span');
			tree.className = 'term-tree';
			tree.setAttribute('aria-hidden', 'true');
			tree.textContent = treeMark;
			if (indexSpan) link.append(indexSpan);
			link.append(tree);
		} else if (!showDescription && indexSpan) {
			link.append(indexSpan);
		}

		const date = document.createElement('time');
		date.className = 'term-post-date';
		date.dateTime = post.date;
		date.textContent = formatTerminalDate(post.date);

		const title = document.createElement('span');
		title.className = 'term-post-title';
		title.textContent = post.title;

		const tags = document.createElement('span');
		tags.className = 'term-post-tags';
		tags.textContent = visibleTags(post)
			.map((tag) => `#${tag}`)
			.join(' ');

		if (showDescription) {
			const head = document.createElement('span');
			head.className = 'term-result-head';
			if (indexSpan) head.append(indexSpan);
			head.append(date, title, tags);
			link.append(head);
			if (post.description) {
				const desc = document.createElement('span');
				desc.className = 'term-desc';
				desc.textContent = post.description;
				link.append(desc);
			}
		} else {
			link.append(date, title);
		}

		return link;
	};

	const loadIndex = (): Promise<ArchiveSearchPost[]> => {
		if (indexCache) return Promise.resolve(indexCache);
		if (!pendingIndex) {
			pendingIndex = fetch(`${import.meta.env.BASE_URL}search-index.json`)
				.then((response) => {
					if (!response.ok) {
						throw new Error(`HTTP ${response.status}`);
					}
					return response.json() as Promise<ArchiveSearchPost[]>;
				})
				.then((posts) => {
					indexCache = posts;
					return posts;
				})
				.finally(() => {
					pendingIndex = null;
				});
		}
		return pendingIndex;
	};

	const stale = (runId: number) => runId !== activeRun;

	const sortByDateDesc = (posts: ArchiveSearchPost[]) =>
		posts
			.slice()
			.sort(
				(a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
			);

	const tokenize = (text: string): { tokens: string[] } | { error: string } => {
		const tokens: string[] = [];
		const characters = Array.from(text);
		let current = '';
		let quote: string | null = null;
		let inToken = false;
		for (let index = 0; index < characters.length; index++) {
			const character = characters[index];
			if (quote) {
				if (quote === '"' && character === '\\' && index + 1 < characters.length) {
					current += characters[++index];
				} else if (character === quote) {
					quote = null;
				} else {
					current += character;
				}
			} else if (character === '\\' && index + 1 < characters.length) {
				current += characters[++index];
				inToken = true;
			} else if (character === '"' || character === "'") {
				quote = character;
				inToken = true;
			} else if (/\s/.test(character)) {
				if (inToken) {
					tokens.push(current);
					current = '';
					inToken = false;
				}
			} else {
				current += character;
				inToken = true;
			}
		}
		if (quote) return { error: '未闭合的引号' };
		if (inToken) tokens.push(current);
		return { tokens };
	};

	const closestCommand = (name: string) => {
		let best: string | null = null;
		let bestDistance = Infinity;
		for (const command of COMMANDS) {
			const rows = command.length + 1;
			const columns = name.length + 1;
			const matrix: number[][] = Array.from({ length: rows }, () =>
				new Array<number>(columns).fill(0),
			);
			for (let row = 0; row < rows; row++) matrix[row][0] = row;
			for (let column = 0; column < columns; column++) matrix[0][column] = column;
			for (let row = 1; row < rows; row++) {
				for (let column = 1; column < columns; column++) {
					const cost =
						command[row - 1].toLowerCase() === name[column - 1].toLowerCase()
							? 0
							: 1;
					matrix[row][column] = Math.min(
						matrix[row - 1][column] + 1,
						matrix[row][column - 1] + 1,
						matrix[row - 1][column - 1] + cost,
					);
				}
			}
			const distance = matrix[rows - 1][columns - 1];
			if (distance < bestDistance) {
				bestDistance = distance;
				best = command;
			}
		}
		return bestDistance <= 2 ? best : null;
	};

	const runLs = async (args: string[], runId: number) => {
		let arg = '';
		for (const token of args) {
			if (token === '-h' || token === '--help') {
				await streamText(COMMAND_HELP.ls, 22, runId);
				return;
			}
			if (token.startsWith('-') && token.length > 1) {
				appendMessage(`ls: 不支持选项 '${token}'`, true);
				return;
			}
			if (arg) {
				appendMessage('ls: 参数过多', true);
				return;
			}
			arg = token;
		}

		let posts: ArchiveSearchPost[];
		try {
			posts = await loadIndex();
		} catch (error) {
			if (stale(runId)) return;
			appendMessage(
				`ls: 无法读取归档索引（${error instanceof Error ? error.message : '未知错误'}）`,
				true,
			);
			return;
		}
		if (stale(runId)) return;

		const yearMatch = /^(\d{4})$/.exec(arg);
		const monthMatch = /^(\d{4})[-/](\d{1,2})$/.exec(arg);

		if (monthMatch) {
			const monthKey = `${monthMatch[1]}-${String(Number(monthMatch[2])).padStart(2, '0')}`;
			const matched = sortByDateDesc(
				posts.filter((post) =>
					formatTerminalDate(post.date).startsWith(monthKey),
				),
			);
			if (matched.length === 0) {
				appendMessage(`ls: 没有找到 ${monthKey} 的文章`);
				return;
			}
			const group = document.createElement('div');
			group.className = 'term-group';
			group.textContent = `${monthKey}  (${matched.length})`;
			output.append(group);
			scrollToBottom();
			await sleep(16);
			const list = document.createElement('div');
			list.className = 'term-list';
			output.append(list);
			const collected: { label: string; url: string }[] = [];
			for (let index = 0; index < matched.length; index++) {
				if (stale(runId)) return;
				const treeMark = index === matched.length - 1 ? '└─' : '├─';
				const number = index + 1;
				list.append(
					createPostRow(matched[index], false, treeMark, number),
				);
				collected.push({ label: matched[index].title, url: matched[index].url });
				scrollToBottom();
				await sleep(12);
			}
			enterLinkMode(collected);
			return;
		}

		if (yearMatch) {
			const year = yearMatch[1];
			const matched = sortByDateDesc(
				posts.filter((post) => formatTerminalDate(post.date).startsWith(year)),
			);
			if (matched.length === 0) {
				appendMessage(`ls: 没有找到 ${year} 年的文章`);
				return;
			}
			await streamText(`${year} 年 · 共 ${matched.length} 篇`, 20, runId);
			if (stale(runId)) return;

			const byMonth = new Map<string, ArchiveSearchPost[]>();
			matched.forEach((post) => {
				const key = formatTerminalDate(post.date).slice(0, 7);
				const list = byMonth.get(key) ?? [];
				list.push(post);
				byMonth.set(key, list);
			});

			const collected: { label: string; url: string }[] = [];
			let number = 0;
			for (const [month, list] of Array.from(byMonth.entries()).sort(([a], [b]) =>
				b.localeCompare(a),
			)) {
				if (stale(runId)) return;
				const group = document.createElement('div');
				group.className = 'term-group';
				group.textContent = `${month}  (${list.length})`;
				output.append(group);
				scrollToBottom();
				await sleep(16);
				const container = document.createElement('div');
				container.className = 'term-list';
				output.append(container);
				for (let index = 0; index < list.length; index++) {
					if (stale(runId)) return;
					const treeMark = index === list.length - 1 ? '└─' : '├─';
					number += 1;
					container.append(
						createPostRow(list[index], false, treeMark, number),
					);
					collected.push({ label: list[index].title, url: list[index].url });
					scrollToBottom();
					await sleep(12);
				}
			}
			enterLinkMode(collected);
			return;
		}

		if (arg) {
			appendMessage('ls: 参数无效，用法: ls [年份|年月]，例：ls 2026', true);
			return;
		}

		const counts = new Map<string, number>();
		posts.forEach((post) => {
			const year = formatTerminalDate(post.date).slice(0, 4);
			counts.set(year, (counts.get(year) ?? 0) + 1);
		});
		const years = Array.from(counts.entries()).sort(([a], [b]) =>
			b.localeCompare(a),
		);
		if (years.length === 0) {
			appendMessage('ls: 暂时还没有文章');
			return;
		}
		const lines = [
			'年份  篇数',
			...years.map(([year, count]) => `${year}  ${String(count).padStart(4)}`),
			'',
			`共 ${posts.length} 篇 · ${years.length} 个年份`,
			`使用 ls <年份> 查看该年文章，例如 ls ${years[0][0]}`,
		];
		await streamText(lines.join('\n'), 22, runId);
	};

	const runFind = async (args: string[], runId: number) => {
		if (args[0] === '-h' || args[0] === '--help') {
			await streamText(COMMAND_HELP.find, 22, runId);
			return;
		}
		const keyword = args.join(' ').trim();
		if (!keyword) {
			appendMessage(
				'find: 缺少关键词，用法: find <关键词>，例：find 博客',
				true,
			);
			return;
		}
		let posts: ArchiveSearchPost[];
		try {
			posts = await loadIndex();
		} catch (error) {
			if (stale(runId)) return;
			appendMessage(
				`find: 无法读取归档索引（${error instanceof Error ? error.message : '未知错误'}）`,
				true,
			);
			return;
		}
		if (stale(runId)) return;

		const lowerKeyword = keyword.toLowerCase();
		const matched = sortByDateDesc(
			posts.filter((post) => {
				const titleMatch = post.title.toLowerCase().includes(lowerKeyword);
				const descriptionMatch = (post.description ?? '')
					.toLowerCase()
					.includes(lowerKeyword);
				const tagsMatch = visibleTags(post).some((tag) =>
					tag.toLowerCase().includes(lowerKeyword),
				);
				return titleMatch || descriptionMatch || tagsMatch;
			}),
		);

		if (matched.length === 0) {
			appendMessage(`find: 没有找到包含「${keyword}」的文章`);
			return;
		}
		await streamText(
			`找到 ${matched.length} 篇包含「${keyword}」的文章`,
			20,
			runId,
		);
		if (stale(runId)) return;
		const list = document.createElement('div');
		list.className = 'term-list';
		output.append(list);
		const collected: { label: string; url: string }[] = [];
		for (let index = 0; index < matched.length; index++) {
			if (stale(runId)) return;
			const post = matched[index];
			const treeMark = index === matched.length - 1 ? '└─' : '├─';
			list.append(createPostRow(post, false, treeMark, index + 1));
			collected.push({ label: post.title, url: post.url });
			scrollToBottom();
			await sleep(14);
		}
		enterLinkMode(collected);
	};

	const runCommand = async (raw: string, runId: number) => {
		const parsed = tokenize(raw);
		if ('error' in parsed) {
			appendMessage(`bash: ${parsed.error}`, true);
			return;
		}
		const tokens = parsed.tokens;
		if (tokens.length === 0) return;
		const command = tokens[0].toLowerCase();
		const args = tokens.slice(1);

		if (command === 'clear') {
			clearScreen();
			return;
		}
		if (command === 'boom') {
			await runBoom(raw.trim(), runId);
			return;
		}

		appendEcho(raw.trim());
		scrollToBottom();
		await sleep(1000);
		if (stale(runId)) return;

		switch (command) {
			case 'help': {
				const target = args[0]?.toLowerCase().replace(/\?$/, '');
				if (target) {
					const text = COMMAND_HELP[target];
					if (text) await streamText(text, 22, runId);
					else appendMessage(`help: 没有 ${target} 的帮助主题`, true);
				} else {
					await renderHelp(runId);
				}
				break;
			}
			case 'ls':
				await runLs(args, runId);
				break;
			case 'find':
				await runFind(args, runId);
				break;
			case 'info':
				await renderInfo(runId);
				break;
			case 'about': {
				const about = config.about;
				if (!about) {
					appendMessage('about: 关于页配置不可用', true);
					break;
				}
				await streamText(
					[
						'关于',
						...about.meItems.map((item) => `  ${item}`),
					].join('\n'),
					22,
					runId,
				);
				break;
			}
			case 'fuck': {
				const about = config.about;
				if (!about) {
					appendMessage('fuck: 关于页配置不可用', true);
					break;
				}
				await streamText(
					[
						'在干嘛？',
						...about.nowItems.map((item) => `  ${item}`),
					].join('\n'),
					22,
					runId,
				);
				break;
			}
			case 'links':
			case 'blogroll': {
				const source = command === 'links' ? config.links : config.blogroll;
				if (!source) {
					appendMessage(`${command}: 配置不可用`, true);
					break;
				}
				const keyword = args.join(' ').trim();
				const matched = filterByKeyword(source.items ?? [], keyword, (item) => [
					item.name,
					item.url,
				]);
				const section = createSection(
					`${source.title}  (${matched.length}${keyword ? ` / ${source.items.length}` : ''})`,
					source.description,
				);
				output.append(section);
				scrollToBottom();
				await sleep(16);
				if (stale(runId)) return;
				const collected: { label: string; url: string }[] = [];
				if (matched.length === 0) {
					const empty = document.createElement('div');
					empty.className = 'term-notice';
					empty.textContent = `没有找到包含「${keyword}」的条目`;
					section.append(empty);
				} else {
					const list = document.createElement('div');
					list.className = 'term-list is-stacked';
					section.append(list);
					for (let index = 0; index < matched.length; index++) {
						if (stale(runId)) return;
						const item = matched[index];
						const number = index + 1;
						list.append(
							createEntry(
								item.name,
								item.url,
								'female' in item && item.female === true,
								number,
								true,
							),
						);
						collected.push({ label: item.name, url: item.url });
						scrollToBottom();
						await sleep(12);
					}
				}
				const notice =
					command === 'links' && 'notice' in source ? source.notice : '';
				if (notice) {
					if (stale(runId)) return;
					const noticeEl = document.createElement('div');
					noticeEl.className = 'term-notice';
					noticeEl.textContent = notice;
					section.append(noticeEl);
				}
				scrollToBottom();
				if (!stale(runId)) enterLinkMode(collected);
				break;
			}
			case 'projects': {
				const source = config.projects;
				if (!source) {
					appendMessage('projects: 项目配置不可用', true);
					break;
				}
				const keyword = args.join(' ').trim();
				const matched = filterByKeyword(
					source.items ?? [],
					keyword,
					(project) => [project.name],
				);
				const section = createSection(
					`${source.title}  (${matched.length}${keyword ? ` / ${source.items.length}` : ''})`,
					source.description,
				);
				output.append(section);
				scrollToBottom();
				await sleep(16);
				const collected: { label: string; url: string }[] = [];
				let number = 0;
				if (matched.length === 0) {
					const empty = document.createElement('div');
					empty.className = 'term-notice';
					empty.textContent = `没有找到包含「${keyword}」的项目`;
					section.append(empty);
				}
				for (const project of matched) {
					if (stale(runId)) return;
					const block = document.createElement('div');
					block.className = 'term-project';
					const heading = document.createElement('div');
					heading.className = 'term-group';
					const tech = (project.techStack ?? []).join(', ');
					heading.textContent = `${project.name}${tech ? `  [${tech}]` : ''}`;
					const desc = document.createElement('div');
					desc.className = 'term-project-desc';
					desc.textContent = project.description;
					block.append(heading, desc);
					const links = document.createElement('div');
					links.className = 'term-list is-stacked';
					(project.repos ?? []).forEach((repo) => {
						number += 1;
						links.append(createEntry(repo.label, repo.url, false, number, true));
						collected.push({
							label: `${project.name} · ${repo.label}`,
							url: repo.url,
						});
					});
					if (project.demoUrl) {
						number += 1;
						links.append(createEntry('Demo', project.demoUrl, false, number, true));
						collected.push({
							label: `${project.name} · Demo`,
							url: project.demoUrl,
						});
					}
					block.append(links);
					section.append(block);
					scrollToBottom();
					await sleep(24);
				}
				if (!stale(runId)) enterLinkMode(collected);
				break;
			}
			case 'contact': {
				const items = config.social ?? [];
				const section = createSection(
					'联系方式与社交链接',
					'点击条目在新窗口打开，邮件将调用系统邮件客户端',
				);
				const list = document.createElement('div');
				list.className = 'term-list is-stacked';
				section.append(list);
				output.append(section);
				scrollToBottom();
				await sleep(16);
				const collected: { label: string; url: string }[] = [];
				for (let index = 0; index < items.length; index++) {
					if (stale(runId)) return;
					const item = items[index];
					const number = index + 1;
					list.append(createEntry(item.name, item.url, false, number, true));
					collected.push({ label: item.name, url: item.url });
					scrollToBottom();
					await sleep(14);
				}
				if (!stale(runId)) enterLinkMode(collected);
				break;
			}
			case 'rss': {
				const site = config.site;
				if (!site) {
					appendMessage('rss: 站点配置不可用', true);
					break;
				}
				await streamText(
					[
						'RSS 订阅',
						`  地址    ${site.rss}`,
						'  格式    RSS 2.0',
						'  内容    最新 50 篇已发布文章',
					].join('\n'),
					22,
					runId,
				);
				break;
			}
			case 'coffee': {
				const sponsor = config.sponsor;
				if (!sponsor) {
					appendMessage('coffee: 赞赏配置不可用', true);
					break;
				}
				createPetals();
				await streamText(
					[
						sponsor.title,
						'',
						...sponsor.description
							.split('\n')
							.map((line) => `  ${line}`),
					].join('\n'),
					24,
					runId,
				);
				if (stale(runId)) return;
				const imageWrap = document.createElement('div');
				imageWrap.className = 'term-sponsor-image';
				const image = document.createElement('img');
				image.src = sponsor.code;
				image.alt = '赞赏码';
				image.loading = 'lazy';
				imageWrap.append(image);
				output.append(imageWrap);
				scrollToBottom();
				await sleep(120);
				if (stale(runId)) return;
				await streamText(
					[
						'赞赏记录',
						...(sponsor.records ?? []).map(
							(record) =>
								`  ${record.date}  ${record.amount}  ${record.name}  ${record.message}`,
						),
					].join('\n'),
					24,
					runId,
				);
				break;
			}
			case 'today':
				await runToday(runId);
				break;
			case 'matrix':
				await runMatrix(runId);
				break;
			case 'linkle':
				await startLinkle(runId);
				break;
			default: {
				const suggestion = closestCommand(command);
				appendMessage(
					[
						`bash: ${command}: command not found`,
						...(suggestion
							? [`你是不是想输入 ${suggestion}？`]
							: []),
						'输入 help 查看可用命令',
					].join('\n'),
					true,
				);
				break;
			}
		}
	};

	input.addEventListener('focus', () => {
		root.classList.add('is-focused');
		if (!window.matchMedia('(min-width: 768px)').matches) {
			keepPromptVisible();
		}
	});
	input.addEventListener('blur', () => root.classList.remove('is-focused'));
	input.addEventListener('compositionstart', () => {
		composing = true;
		clearCompletion();
		renderPrompt();
	});
	input.addEventListener('compositionupdate', () => {
		renderPrompt();
		scrollToBottom();
	});
	input.addEventListener('compositionend', () => {
		composing = false;
		renderPrompt();
		computeCompletion();
		scrollToBottom();
	});
	input.addEventListener('input', () => {
		renderPrompt();
		if (linkMode || linkle) clearCompletion();
		else computeCompletion();
		scrollToBottom();
	});
	input.addEventListener('keyup', renderPrompt);
	document.addEventListener('selectionchange', () => {
		if (document.activeElement === input) renderPrompt();
	});

	input.addEventListener('keydown', (event) => {
		if (booting) return;
		const key = event.key;

		if (linkle) {
			if (key === 'Escape') {
				event.preventDefault();
				exitLinkle();
				appendMessage('已退出 linkle');
				return;
			}
			if (key === 'Tab' || key === 'ArrowUp' || key === 'ArrowDown') {
				event.preventDefault();
				return;
			}
		}

		if (linkMode) {
			if (key === 'Escape') {
				event.preventDefault();
				exitLinkMode();
				return;
			}
			if (key === 'Tab' || key === 'ArrowUp' || key === 'ArrowDown') {
				event.preventDefault();
				return;
			}
		}

		if (key === 'Tab') {
			event.preventDefault();
			handleTab();
			return;
		}
		if (key === 'ArrowLeft' || key === 'ArrowRight') {
			clearCompletion();
			return;
		}
		if (key === 'ArrowDown' || key === 'ArrowUp') {
			if (!completion) computeCompletion();
			if (!completion || completion.candidates.length < 2) return;
			event.preventDefault();
			const delta = key === 'ArrowDown' ? 1 : -1;
			completion.index =
				(completion.index + delta + completion.candidates.length) %
				completion.candidates.length;
			if (completion.applied) applyActiveCompletion(false);
			renderCompletions();
		}
	});

	completionsEl.addEventListener('pointerdown', (event) => {
		if (!completion) return;
		const row = (event.target as Element).closest('.term-completion');
		if (!row) return;
		const rows = Array.from(completionsEl.children);
		const index = rows.indexOf(row);
		if (index < 0) return;
		event.preventDefault();
		completion.index = index;
		completion.applied = true;
		if (completion.candidates.length === 1) {
			applyActiveCompletion(true);
			clearCompletion();
			return;
		}
		applyActiveCompletion(false);
		renderCompletions();
	});

	window.addEventListener('keydown', (event) => {
		if (booting || !running) return;
		const key = event.key;
		if (key === 'Enter') {
			event.preventDefault();
			typeaheadEnter = true;
			return;
		}
		if (key === 'Backspace') {
			event.preventDefault();
			typeahead = Array.from(typeahead).slice(0, -1).join('');
			return;
		}
		if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
			event.preventDefault();
			typeahead += key;
		}
	});

	form.addEventListener('submit', (event) => {
		event.preventDefault();
		if (booting) return;
		if (running) return;
		if (linkle) {
			const raw = input.value.trim();
			updateInput('');
			if (raw) void handleLinkleAnswer(raw);
			return;
		}
		if (linkMode) {
			const raw = input.value.trim();
			updateInput('');
			if (raw === '0') {
				exitLinkMode();
				return;
			}
			if (!raw) return;
			const index = Number(raw);
			if (
				!Number.isInteger(index) ||
				index < 1 ||
				index > linkMode.links.length
			) {
				appendMessage(
					`序号无效，请输入 1-${linkMode.links.length}，按 Esc 或输入 0 退出`,
					true,
				);
				return;
			}
			const item = linkMode.links[index - 1];
			openLink(item.url);
			appendMessage(`已打开 [${index}] ${item.label}`);
			return;
		}
		if (!completion) computeCompletion();
		if (completion && completion.candidates.length > 0) {
			const active =
				completion.candidates[completion.index] ??
				completion.candidates[0];
			const before = input.value;
			if (completion.applied) {
				applyActiveCompletion(true);
			} else if (active !== completion.token) {
				applyActiveCompletion(true);
			}
			const changed = input.value !== before;
			clearCompletion();
			renderPrompt();
			if (changed) {
				scrollToBottom(true);
				return;
			}
		}
		clearCompletion();
		const raw = input.value;
		if (!raw.trim()) {
			updateInput('');
			clearCompletion();
			appendEcho('');
			scrollToBottom(true);
			return;
		}
		const trimmed = raw.trim();
		updateInput('');
		running = true;
		typeahead = '';
		typeaheadEnter = false;
		const runId = ++activeRun;
		output.setAttribute('aria-live', 'off');
		setBusy(true);
		scrollToBottom(true);
		void runCommand(trimmed, runId).finally(() => {
			if (runId !== activeRun) return;
			running = false;
			setBusy(false);
			clearCompletion();
			output.setAttribute('aria-live', 'polite');
			const pendingText = typeahead;
			const autoSubmit = typeaheadEnter;
			typeahead = '';
			typeaheadEnter = false;
			if (pendingText) {
				updateInput(pendingText);
				renderPrompt();
				if (autoSubmit && pendingText.trim()) {
					form.requestSubmit();
					return;
				}
			} else {
				renderPrompt();
			}
			focusInput(true);
		});
	});

	scroll.addEventListener('click', (event) => {
		if ((event.target as Element).closest('a')) return;
		focusInput(true);
	});

	const initialOutput = () => {
		output.replaceChildren();
		appendEcho('help');
		const container = document.createElement('div');
		container.className = 'term-output term-help';
		TERMINAL_HELP_TEXT.split('\n').forEach((line) =>
			container.append(buildHelpLine(line)),
		);
		output.append(container);
		scrollToBottom(true);
	};

	const enableTerminal = () => {
		setBusy(false);
		setTyping(false);
		clearCompletion();
		input.readOnly = false;
		booting = false;
		void loadIndex()
			.then(() => {
				if (!running && !booting) computeCompletion();
			})
			.catch(() => undefined);
		skipBoot = false;
		output.setAttribute('aria-live', 'polite');
		updateInput('');
		focusInput();
	};

	const typeCommand = async (command: string) => {
		setTyping(true);
		let buffer = '';
		updateInput('');
		for (const character of Array.from(command)) {
			if (skipBoot) break;
			buffer += character;
			updateInput(buffer);
			const pause =
				character === ' ' ? 85 + Math.random() * 35 : 28 + Math.random() * 52;
			await delay(pause);
		}
		if (skipBoot) return;
		await delay(140 + Math.random() * 160);
		setTyping(false);
	};

	const playBoot = async () => {
		focusInput();
		await delay(380);
		if (skipBoot) return false;

		await typeCommand('help');
		if (skipBoot) return false;
		appendEcho('help');
		updateInput('');
		setBusy(true);
		await delay(1000);
		if (skipBoot) return false;
		await renderHelp();
		if (skipBoot) return false;
		await delay(120);
		if (skipBoot) return false;
		return true;
	};

	const startBoot = async () => {
		input.readOnly = true;
		output.setAttribute('aria-live', 'off');
		output.replaceChildren();

		const reduceMotion = window.matchMedia(
			'(prefers-reduced-motion: reduce)',
		).matches;

		if (reduceMotion) {
			initialOutput();
			enableTerminal();
			return;
		}

		const completed = await playBoot();
		if (!completed) {
			output.setAttribute('aria-live', 'off');
			initialOutput();
		}
		enableTerminal();
	};

	const dismissPageLoader = () => {
		const loader = document.querySelector<HTMLElement>('[data-page-loader]');
		window.clearTimeout(window.__suiyanMotionTimer);
		document.documentElement.classList.remove('motion-loading', 'motion-active');
		document.documentElement.classList.add('motion-finished');
		if (!loader) return;
		loader.classList.add('is-leaving');
		window.setTimeout(() => loader.remove(), 660);
	};

	const waitForPageLoader = async () => {
		const loader = document.querySelector<HTMLElement>('[data-page-loader]');
		if (!loader) return;
		const reduceMotion = window.matchMedia(
			'(prefers-reduced-motion: reduce)',
		).matches;
		if (
			reduceMotion ||
			!document.documentElement.classList.contains('motion-active')
		) {
			loader.remove();
			document.documentElement.classList.remove(
				'motion-loading',
				'motion-active',
			);
			return;
		}
		if (loader.dataset.cycleComplete !== 'true') {
			await Promise.race([
				new Promise<void>((resolve) => {
					loader.addEventListener(
						'suiyan:loader-cycle-complete',
						() => resolve(),
						{ once: true },
					);
				}),
				sleep(5000),
				skipPromise,
			]);
		}
		dismissPageLoader();
	};

	const startWithLoader = async () => {
		await waitForPageLoader();
		await startBoot();
	};

	void startWithLoader();
}
