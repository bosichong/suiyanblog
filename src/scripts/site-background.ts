import type { SiteBackgroundConfig } from '../consts';

interface GlyphPosition {
	x: number;
	y: number;
	char: string;
}

interface ActiveGlyph extends GlyphPosition {
	flashStart: number;
	flashEnd: number;
	nextFlashAt: number;
}

const root = document.querySelector<HTMLElement>('[data-site-background]');
const baseCanvas = document.querySelector<HTMLCanvasElement>('[data-site-background-base]');
const activeCanvas = document.querySelector<HTMLCanvasElement>('[data-site-background-active]');

if (root && baseCanvas && activeCanvas) {
	const baseContext = baseCanvas.getContext('2d');
	const activeContext = activeCanvas.getContext('2d');
	const rawConfig = root.dataset.siteBackgroundConfig;

	if (baseContext && activeContext && rawConfig) {
		let config: SiteBackgroundConfig | null = null;
		try {
			config = JSON.parse(rawConfig) as SiteBackgroundConfig;
		} catch {
			config = null;
		}

		if (config?.enabled) {
			void initSiteBackground(config, root, baseCanvas, activeCanvas, baseContext, activeContext);
		}
	}
}

async function initSiteBackground(
	config: SiteBackgroundConfig,
	root: HTMLElement,
	baseCanvas: HTMLCanvasElement,
	activeCanvas: HTMLCanvasElement,
	baseContext: CanvasRenderingContext2D,
	activeContext: CanvasRenderingContext2D,
) {
	const clamp = (value: number, min: number, max: number) =>
		Math.min(max, Math.max(min, Number.isFinite(value) ? value : min));
	const resolveRange = (range: readonly [number, number]) => {
		const first = Number.isFinite(range?.[0]) ? Math.max(0, range[0]) : 0;
		const second = Number.isFinite(range?.[1]) ? Math.max(0, range[1]) : first;
		return [Math.min(first, second), Math.max(first, second)] as const;
	};
	const randomBetween = (range: readonly [number, number]) =>
		range[0] + Math.random() * (range[1] - range[0]);

	const fontSize = Math.max(8, config.fontSize);
	const baseFontWeight = clamp(config.baseFontWeight, 100, 900);
	const activeFontWeight = clamp(config.activeFontWeight, 100, 900);
	const cellWidth = Math.max(8, config.cellWidth);
	const cellHeight = Math.max(8, config.cellHeight);
	const baseOpacity = clamp(config.baseOpacity, 0, 1);
	const peakOpacity = clamp(config.peakOpacity, 0, 1);
	const activePerRow = Math.max(0, config.activePerRow);
	const flashDuration = resolveRange(config.flashDuration);
	const idleDuration = resolveRange(config.idleDuration);
	const glowBlur = Math.max(0, config.glowBlur);
	const maxPixelRatio = clamp(config.maxPixelRatio, 0.5, 3);
	const layerOpacity = clamp(config.layerOpacity, 0, 1);

	root.style.opacity = String(layerOpacity);

	const probe = document.createElement('span');
	probe.style.position = 'absolute';
	probe.style.visibility = 'hidden';
	probe.style.pointerEvents = 'none';
	probe.style.color = config.color || 'var(--terminal-signal)';
	probe.style.fontFamily = config.fontFamily || 'monospace';
	document.body.append(probe);
	const computed = window.getComputedStyle(probe);
	const resolvedColor = computed.color || '#30d158';
	const resolvedFontFamily = computed.fontFamily || 'monospace';
	probe.remove();

	const baseFont = `${baseFontWeight} ${fontSize}px ${resolvedFontFamily}`;
	const activeFont = `${activeFontWeight} ${fontSize}px ${resolvedFontFamily}`;
	const sourceText =
		config.text?.trim() ||
		document.title.split(/[|｜]/)[0]?.trim() ||
		config.fallbackText ||
		'suiyan';
	const normalizedText = sourceText.toLowerCase().replace(/\s+/g, '_');
	const repeatedText = normalizedText.includes('_') ? `${normalizedText}_` : normalizedText;
	const characters = Array.from(repeatedText || 'suiyan');

	const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
	const maxCanvasPixels = 5_000_000;
	let viewportWidth = 1;
	let viewportHeight = 1;
	let rowCount = 1;
	let positions: GlyphPosition[] = [];
	let activeGlyphs: ActiveGlyph[] = [];
	let frameId = 0;
	let resizeFrameId = 0;
	let running = false;

	const getPixelRatio = () => {
		const desired = Math.min(window.devicePixelRatio || 1, maxPixelRatio);
		const areaCap = Math.sqrt(maxCanvasPixels / Math.max(1, viewportWidth * viewportHeight));
		return Math.max(0.25, Math.min(desired, areaCap));
	};

	const resizeCanvas = (canvas: HTMLCanvasElement, ratio: number) => {
		canvas.width = Math.max(1, Math.round(viewportWidth * ratio));
		canvas.height = Math.max(1, Math.round(viewportHeight * ratio));
	};

	const drawBase = (ratio: number) => {
		baseContext.setTransform(ratio, 0, 0, ratio, 0, 0);
		baseContext.clearRect(0, 0, viewportWidth, viewportHeight);
		baseContext.font = baseFont;
		baseContext.textAlign = 'start';
		baseContext.textBaseline = 'top';
		baseContext.fillStyle = resolvedColor;
		baseContext.shadowBlur = 0;
		baseContext.globalAlpha = baseOpacity;

		for (const position of positions) {
			baseContext.fillText(position.char, position.x, position.y);
		}
	};

	const createPositions = () => {
		const columns = Math.ceil(viewportWidth / cellWidth);
		rowCount = Math.ceil(viewportHeight / cellHeight);
		positions = [];

		for (let row = 0; row < rowCount; row += 1) {
			for (let column = 0; column < columns; column += 1) {
				positions.push({
					x: column * cellWidth,
					y: row * cellHeight,
					char: characters[column % characters.length],
				});
			}
		}
	};

	const assignRandomPosition = (glyph: ActiveGlyph) => {
		const position = positions[Math.floor(Math.random() * positions.length)];
		glyph.x = position.x;
		glyph.y = position.y;
		glyph.char = position.char;
	};

	const createActiveGlyphs = (now: number) => {
		const count = Math.max(0, Math.round(rowCount * activePerRow));
		activeGlyphs = Array.from({ length: count }, () => {
			const position = positions[Math.floor(Math.random() * positions.length)];
			return {
				x: position.x,
				y: position.y,
				char: position.char,
				flashStart: -1,
				flashEnd: -1,
				nextFlashAt: now + randomBetween(idleDuration) * 1000,
			};
		});
	};

	const clearActive = () => {
		activeContext.clearRect(0, 0, viewportWidth, viewportHeight);
	};

	const drawFrame = (now: number) => {
		if (!running) return;

		clearActive();
		activeContext.font = activeFont;
		activeContext.textAlign = 'start';
		activeContext.textBaseline = 'top';
		activeContext.fillStyle = resolvedColor;
		activeContext.shadowColor = resolvedColor;
		activeContext.shadowBlur = glowBlur;

		for (const glyph of activeGlyphs) {
			if (now >= glyph.nextFlashAt) {
				assignRandomPosition(glyph);
				glyph.flashStart = now;
				glyph.flashEnd = now + randomBetween(flashDuration) * 1000;
				glyph.nextFlashAt = glyph.flashEnd + randomBetween(idleDuration) * 1000;
			}

			if (now < glyph.flashStart || now >= glyph.flashEnd) continue;

			const progress = (now - glyph.flashStart) / Math.max(1, glyph.flashEnd - glyph.flashStart);
			const pulse = Math.sin(progress * Math.PI);
			if (pulse <= 0) continue;

			activeContext.globalAlpha = pulse * peakOpacity;
			activeContext.fillText(glyph.char, glyph.x, glyph.y);
		}

		frameId = window.requestAnimationFrame(drawFrame);
	};

	const canAnimate = () =>
		!reduceMotionQuery.matches &&
		document.visibilityState !== 'hidden' &&
		activeGlyphs.length > 0;

	const start = () => {
		if (running || !canAnimate()) return;
		running = true;
		frameId = window.requestAnimationFrame(drawFrame);
	};

	const stop = () => {
		running = false;
		window.cancelAnimationFrame(frameId);
		clearActive();
	};

	const rescheduleActiveGlyphs = () => {
		const now = performance.now();
		for (const glyph of activeGlyphs) {
			glyph.flashStart = -1;
			glyph.flashEnd = -1;
			glyph.nextFlashAt = now + randomBetween(idleDuration) * 1000;
		}
	};

	const syncMotionState = () => {
		if (reduceMotionQuery.matches) {
			stop();
			activeCanvas.style.display = 'none';
			return;
		}

		activeCanvas.style.display = '';
		if (document.visibilityState === 'hidden') {
			stop();
			return;
		}

		rescheduleActiveGlyphs();
		start();
	};

	const reset = () => {
		viewportWidth = Math.max(1, window.innerWidth);
		viewportHeight = Math.max(1, window.innerHeight);
		const ratio = getPixelRatio();

		resizeCanvas(baseCanvas, ratio);
		resizeCanvas(activeCanvas, ratio);
		createPositions();
		drawBase(ratio);
		activeContext.setTransform(ratio, 0, 0, ratio, 0, 0);
		createActiveGlyphs(performance.now());
		clearActive();
		syncMotionState();
	};

	try {
		if ('fonts' in document) {
			await Promise.race([
				Promise.all([document.fonts.load(baseFont), document.fonts.load(activeFont)]),
				new Promise((resolve) => window.setTimeout(resolve, 1500)),
			]);
		}
	} catch {
		// Local fonts may still resolve through the configured fallback stack.
	}

	reset();

	window.addEventListener(
		'resize',
		() => {
			window.cancelAnimationFrame(resizeFrameId);
			resizeFrameId = window.requestAnimationFrame(reset);
		},
		{ passive: true },
	);
	document.addEventListener('visibilitychange', syncMotionState);
	reduceMotionQuery.addEventListener('change', syncMotionState);
	window.addEventListener('pageshow', syncMotionState);
	window.addEventListener('pagehide', stop);
}
