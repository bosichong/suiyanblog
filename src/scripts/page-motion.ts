import { animate } from 'motion/mini';
import type { AnimationPlaybackControls } from 'motion';

type MotionPage = 'home' | 'links' | 'projects' | 'about' | 'archive' | 'article' | 'tags' | 'static';

type TypewriterJob = {
	element: HTMLElement;
	text: string;
};

type Point = {
	x: number;
	y: number;
};

type SparkParticle = {
	x: number;
	y: number;
	vx: number;
	vy: number;
	life: number;
	maxLife: number;
	size: number;
	color: string;
};

type PointerScene = {
	element: Element;
	reveal: () => void | Promise<void>;
};

type CoreResourcesState = {
	timedOut: boolean;
	degraded: boolean;
	failedResources: string[];
	pendingResources: string[];
};

const EASE = [0.16, 1, 0.3, 1] as const;
const POINTER_EASE = [0.37, 0, 0.63, 1] as const;
const POINTER_COLORS = [
	'255, 95, 86',
	'255, 152, 76',
	'232, 179, 57',
	'62, 207, 142',
	'86, 209, 200',
	'92, 160, 255',
	'154, 130, 255',
	'230, 120, 200',
] as const;
const page = document.body.dataset.motionPage as MotionPage | undefined;
const root = document.documentElement;

const waitFor = (milliseconds: number) =>
	new Promise<void>((resolve) => window.setTimeout(resolve, milliseconds));

const typeDeferredHeadingText = async (
	element: HTMLElement,
	text: string,
	delay: number,
	speed: number,
) => {
	element.textContent = '';
	await waitFor(delay);
	element.classList.add('is-typing');
	const textNode = document.createTextNode('');
	element.append(textNode);

	for (const character of Array.from(text)) {
		textNode.appendData(character);
		await waitFor(speed);
	}
	element.classList.remove('is-typing');
};

function prepareDeferredHeading(heading: HTMLElement) {
	if (heading.hasAttribute('data-motion-heading-deferred')) return;
	heading.setAttribute('data-motion-heading-deferred', 'true');

	Array.from(heading.children).forEach((line) => {
		if (!(line instanceof HTMLElement)) return;
		line.style.opacity = '0';
		line.style.transform = 'translate3d(0, 5px, 0)';
	});
	heading.querySelectorAll<HTMLElement>('[data-typewriter]').forEach((element) => {
		element.dataset.deferredText = element.textContent?.trim() ?? '';
	});
}

function revealDeferredHeading(heading: HTMLElement, delay = 0) {
	if (heading.hasAttribute('data-motion-heading-seen')) return;
	heading.setAttribute('data-motion-heading-seen', 'true');

	const lines = Array.from(heading.children).filter(
		(child): child is HTMLElement =>
			child instanceof HTMLElement &&
			child.tagName !== 'STYLE' &&
			child.tagName !== 'SCRIPT',
	);
	lines.forEach((line, index) => {
		void animate(
			line,
			{
				opacity: [0, 1],
				transform: ['translate3d(0, 5px, 0)', 'translate3d(0, 0, 0)'],
			},
			{
				duration: 0.3,
				delay: delay + index * 0.065,
				ease: EASE,
			},
		).finished.catch(() => undefined);
	});

	heading
		.querySelectorAll<HTMLElement>('[data-typewriter]')
		.forEach((element, index) => {
			const text = element.dataset.deferredText ?? '';
			void typeDeferredHeadingText(
				element,
				text,
				delay * 1000 + 40 + index * 100,
				index === 0 ? 28 : 23,
			);
		});
}

function setupDeferredPageHeadings() {
	if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

	const headings = Array.from(
		document.querySelectorAll<HTMLElement>(
			'.page-heading:not([data-motion-heading-seen]):not([data-motion-heading-deferred])',
		),
	);
	if (headings.length === 0) return;

	if (!('IntersectionObserver' in window)) {
		headings.forEach((heading) => {
			prepareDeferredHeading(heading);
			revealDeferredHeading(heading);
		});
		return;
	}

	const observer = new IntersectionObserver(
		(entries) => {
			entries.forEach((entry) => {
				if (!entry.isIntersecting) return;
				const heading = entry.target as HTMLElement;
				observer.unobserve(heading);
				revealDeferredHeading(heading);
			});
		},
		{ threshold: 0.08, rootMargin: '0px 0px -5% 0px' },
	);

	headings.forEach((heading) => {
		prepareDeferredHeading(heading);
		observer.observe(heading);
	});
}

if (page && root.classList.contains('motion-active')) {
	void initialiseMotion(page).catch(() => {
		const finishMotion = window.__suiyanFinishMotion;
		if (finishMotion) {
			finishMotion(true);
			return;
		}
		root.classList.remove('motion-active', 'motion-loading', 'motion-shell-drawn');
		root.classList.add('motion-finished', 'motion-fallback');
		const appLayout = document.querySelector<HTMLElement>('.app-layout');
		if (appLayout) {
			appLayout.inert = false;
			appLayout.removeAttribute('aria-busy');
		}
		document.querySelector('[data-page-loader]')?.remove();
	});
}

async function initialiseMotion(currentPage: MotionPage) {
	let typewriters: TypewriterJob[] = [];
	const animations: AnimationPlaybackControls[] = [];
	const animatedElements = new Set<Element>();
	const pendingMotions = new Set<Promise<unknown>>();
	const timers = new Set<number>();
	const sleepResolvers = new Map<number, () => void>();
	const resourceAbortController = new AbortController();
	let stopped = false;
	let drawGuideFrame: (element: Element) => void = () => {};
	let emitClickSparks: (point: Point, color: string) => void = () => {};
	let stopSparks: () => void = () => {};

	const sleep = (milliseconds: number) =>
		new Promise<void>((resolve) => {
			const timer = window.setTimeout(() => {
				timers.delete(timer);
				sleepResolvers.delete(timer);
				resolve();
			}, milliseconds);
			timers.add(timer);
			sleepResolvers.set(timer, resolve);
		});

	let pageShakeTimer: number | undefined;
	const triggerPageShake = () => {
		const target = document.querySelector<HTMLElement>('.main-container');
		if (!target || stopped) return;
		if (Math.random() >= 0.05) return;

		target.classList.remove('is-motion-impact');
		void target.offsetWidth;
		target.classList.add('is-motion-impact');
		if (pageShakeTimer !== undefined) {
			window.clearTimeout(pageShakeTimer);
			timers.delete(pageShakeTimer);
		}
		const timer = window.setTimeout(() => {
			target.classList.remove('is-motion-impact');
			if (pageShakeTimer === timer) pageShakeTimer = undefined;
			timers.delete(timer);
		}, 180);
		pageShakeTimer = timer;
		timers.add(timer);
	};

	const setPageBusy = (busy: boolean) => {
		const appLayout = document.querySelector<HTMLElement>('.app-layout');
		if (!appLayout) return;
		appLayout.inert = busy;
		if (busy) {
			appLayout.setAttribute('aria-busy', 'true');
		} else {
			appLayout.removeAttribute('aria-busy');
		}
	};

	const dismissLoader = (animated = false) => {
		setPageBusy(false);
		const loader = document.querySelector<HTMLElement>('[data-page-loader]');
		if (!loader) return Promise.resolve();
		loader.classList.add('is-leaving');
		loader.setAttribute('aria-hidden', 'true');
		if (!animated) {
			loader.remove();
			return Promise.resolve();
		}
		return new Promise<void>((resolve) => {
			window.setTimeout(() => {
				loader.remove();
				resolve();
			}, 340);
		});
	};

	const finish = (fallback = false) => {
		if (stopped) return;
		stopped = true;
		window.clearTimeout(window.__suiyanMotionTimer);
		timers.forEach((timer) => {
			window.clearTimeout(timer);
			sleepResolvers.get(timer)?.();
		});
		sleepResolvers.clear();
		timers.clear();
		animations.forEach((animation) => animation.stop());
		animatedElements.forEach((element) => {
			if (!(element instanceof HTMLElement || element instanceof SVGElement)) return;
			element.style.removeProperty('opacity');
			element.style.removeProperty('transform');
			element.style.removeProperty('clip-path');
			element.style.removeProperty('will-change');
		});
		stopSparks();
		document.querySelector('.is-motion-impact')?.classList.remove('is-motion-impact');
		document.querySelector('.motion-drawing-layer')?.remove();
		typewriters.forEach(({ element, text }) => {
			element.textContent = text;
			element.classList.remove('is-typing');
		});
		setupDeferredPageHeadings();
		window.__suiyanFinishMotion = undefined;
		void dismissLoader();
		root.classList.remove('motion-active', 'motion-loading', 'motion-shell-drawn');
		root.classList.add('motion-finished');
		root.classList.toggle('motion-fallback', fallback);
	};

	window.__suiyanFinishMotion = finish;

	const motionAnimate = (
		element: Element,
		keyframes: Record<string, string | number | Array<string | number>>,
		options: Record<string, unknown> = {},
		track = true,
	) => {
		const animation = animate(element, keyframes, {
			ease: EASE,
			...options,
		});
		animatedElements.add(element);
		animations.push(animation);
		if (track) {
			const completion = animation.finished.catch(() => undefined);
			pendingMotions.add(completion);
			completion.then(() => pendingMotions.delete(completion));
		}
		return animation;
	};

	const scanFrame = (element: Element, delay = 0) => {
		return motionAnimate(
			element,
			{
				opacity: [0, 1],
				clipPath: ['inset(0 100% 0 0)', 'inset(0 0 0 0)'],
			},
			{ duration: 0.55, delay },
		);
	};

	const reveal = (
		element: Element,
		delay = 0,
		options: { duration?: number; distance?: number } = {},
	) => {
		const duration = options.duration ?? 0.42;
		const distance = options.distance ?? 8;
		return motionAnimate(
			element,
			{
				opacity: [0, 1],
				transform: [`translate3d(0, ${distance}px, 0)`, 'translate3d(0, 0, 0)'],
			},
			{ duration, delay },
		);
	};

	const revealNavItem = (item: Element, index: number) => {
		return motionAnimate(
			item,
			{
				opacity: [0, 1],
				transform: ['scale(0.72)', 'scale(1)'],
			},
			{ duration: 0.3, delay: index * 0.025 },
		);
	};

	const animateLinkItems = (items: Iterable<Element>, start: number, stagger = 0.065) => {
		Array.from(items).forEach((item, index) => {
			const delay = start + index * stagger;
			reveal(item, delay, { duration: 0.34, distance: 7 });

			const date = item.querySelector('.post-date');
			if (date) reveal(date, delay + 0.05, { duration: 0.3, distance: 0 });

			const target = item.querySelector<HTMLElement>('[data-typewriter]');
			if (target) scheduleTypewriter(target, delay + 0.12);
		});
	};

	const scheduledTypewriters = new WeakSet<HTMLElement>();
	const scheduleTypewriter = (element: HTMLElement, delay: number, speed = 30) => {
		if (scheduledTypewriters.has(element)) return;
		const job = typewriters.find(({ element: candidate }) => candidate === element);
		if (!job) return;
		scheduledTypewriters.add(element);
		const completion = sleep(delay * 1000).then(() => {
			if (stopped) return;
			return typeText(job, speed);
		});
		pendingMotions.add(completion);
		completion.then(() => pendingMotions.delete(completion));
	};

	const typeText = async (job: TypewriterJob, speed: number) => {
		const characters = Array.from(job.text);
		job.element.textContent = '';
		const textNode = document.createTextNode('');
		job.element.append(textNode);
		job.element.classList.add('is-typing');
		const frameDelay = Math.max(24, speed);
		const chunkSize = Math.max(1, Math.round(frameDelay / speed));

		for (let index = 0; index < characters.length; index += chunkSize) {
			if (stopped) return;
			textNode.appendData(
				characters.slice(index, index + chunkSize).join(''),
			);
			await sleep(frameDelay);
		}

		job.element.classList.remove('is-typing');
	};

	const animatePageHeading = (heading: Element, delay = 0, force = false) => {
		const rect = heading.getBoundingClientRect();
		if (!force && (rect.bottom <= 0 || rect.top >= window.innerHeight * 0.92)) return;

		heading.setAttribute('data-motion-heading-seen', 'true');
		const lines = Array.from(heading.children).filter(
			(child): child is HTMLElement =>
				child instanceof HTMLElement &&
				child.tagName !== 'STYLE' &&
				child.tagName !== 'SCRIPT',
		);

		lines.forEach((line, index) => {
			reveal(line, delay + index * 0.065, { duration: 0.3, distance: 5 });
		});

		heading
			.querySelectorAll<HTMLElement>('[data-typewriter]')
			.forEach((text, index) => {
				scheduleTypewriter(text, delay + 0.04 + index * 0.1, index === 0 ? 28 : 23);
			});
	};

	const pointerTransform = (point: Point, scale = 1, rotation = 0) =>
		`translate3d(${point.x}px, ${point.y}px, 0) scale(${scale}) rotate(${rotation}deg)`;

	const distanceBetween = (from: Point, to: Point) =>
		Math.hypot(to.x - from.x, to.y - from.y);

	const pointerTiltAngles = (points: Point[]) =>
		points.map((_, index) => {
			const previous = points[Math.max(0, index - 1)];
			const next = points[Math.min(points.length - 1, index + 1)];
			const deltaX = next.x - previous.x;
			const deltaY = next.y - previous.y;
			const angle =
				deltaX === 0 && deltaY === 0
					? 0
					: (Math.atan2(deltaY, deltaX) * 180) / Math.PI;
			return Math.max(-15, Math.min(15, angle * 0.18));
		});

	const animatePointerPath = async (
		pointer: Element,
		points: Point[],
		duration: number,
		delay = 0,
	) => {
		const tilts = pointerTiltAngles(points);
		await motionAnimate(
			pointer,
			{
				transform: points.map((point, index) =>
					pointerTransform(point, 1, tilts[index]),
				),
			},
			{ duration, delay, ease: POINTER_EASE },
			false,
		).finished.catch(() => undefined);
	};

	const createCurve = (from: Point, to: Point, direction: number) => {
		const distance = Math.max(distanceBetween(from, to), 1);
		const normalX = -(to.y - from.y) / distance;
		const normalY = (to.x - from.x) / distance;
		const bend = Math.max(45, Math.min(260, distance * 0.5)) * direction;
		const controlOne = {
			x: from.x + (to.x - from.x) * 0.26 + normalX * bend * 0.9,
			y: from.y + (to.y - from.y) * 0.26 + normalY * bend * 0.9,
		};
		const controlTwo = {
			x: from.x + (to.x - from.x) * 0.72 + normalX * bend * 0.55,
			y: from.y + (to.y - from.y) * 0.72 + normalY * bend * 0.55,
		};
		const samples: Point[] = [];

		for (let index = 0; index <= 28; index++) {
			const progress = index / 28;
			const inverse = 1 - progress;
			samples.push({
				x:
					inverse ** 3 * from.x +
					3 * inverse ** 2 * progress * controlOne.x +
					3 * inverse * progress ** 2 * controlTwo.x +
					progress ** 3 * to.x,
				y:
					inverse ** 3 * from.y +
					3 * inverse ** 2 * progress * controlOne.y +
					3 * inverse * progress ** 2 * controlTwo.y +
					progress ** 3 * to.y,
			});
		}

		return samples;
	};

	const travelPointer = async (
		pointer: Element,
		from: Point,
		to: Point,
		duration: number,
		direction: number,
	) => {
		const samples = createCurve(from, to, direction);
		await animatePointerPath(pointer, samples, duration);
	};

	const revealedFrames = new WeakSet<Element>();
	const revealFrame = (element: Element) => {
		if (revealedFrames.has(element)) return;
		revealedFrames.add(element);
		scanFrame(element);
	};

	const scenePoint = (element: Element): Point => {
		const rect = element.getBoundingClientRect();
		return {
			x: Math.min(
				Math.max(rect.left + Math.min(rect.width * 0.65, 90), 12),
				window.innerWidth - 12,
			),
			y: rect.top + Math.min(rect.height * 0.5, 60),
		};
	};

	const pulsePointer = (pointer: Element) => {
		pointer.classList.remove('is-revealing');
		void (pointer as HTMLElement).offsetWidth;
		pointer.classList.add('is-revealing');
		const timer = window.setTimeout(() => {
			timers.delete(timer);
			pointer.classList.remove('is-revealing');
		}, 320);
		timers.add(timer);
	};

	const revealScene = async (scene: PointerScene, pointer?: Element) => {
		if (pointer) {
			pulsePointer(pointer);
			const color =
				(pointer as HTMLElement).style.getPropertyValue('--pointer-rgb') ||
				POINTER_COLORS[0];
			emitClickSparks(scenePoint(scene.element), color);
		}
		const revealCompletion = scene.reveal();
		triggerPageShake();
		drawGuideFrame(scene.element);
		await revealCompletion;
	};

	const runPointerJourney = async (scenes: PointerScene[]) => {
		if (scenes.length === 0) return;

		const viewportWidth = window.innerWidth;
		const viewportHeight = window.innerHeight;
		const layer = document.createElement('div');
		layer.className = 'motion-drawing-layer';
		layer.setAttribute('aria-hidden', 'true');
		const guideLayer = document.createElement('div');
		guideLayer.className = 'motion-guide-layer';
		layer.append(guideLayer);
		const sparkCanvas = document.createElement('canvas');
		sparkCanvas.className = 'motion-spark-layer';
		layer.append(sparkCanvas);
		const sparkContext = sparkCanvas.getContext('2d');
		const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
		sparkCanvas.width = viewportWidth * pixelRatio;
		sparkCanvas.height = viewportHeight * pixelRatio;
		sparkContext?.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

		const randomBetween = (minimum: number, maximum: number) =>
			minimum + Math.random() * (maximum - minimum);
		const createOutsidePoint = (): Point => {
			const margin = randomBetween(90, 220);
			const side = Math.floor(Math.random() * 4);
			if (side === 0) {
				return { x: randomBetween(0, viewportWidth), y: -margin };
			}
			if (side === 1) {
				return { x: viewportWidth + margin, y: randomBetween(0, viewportHeight) };
			}
			if (side === 2) {
				return { x: randomBetween(0, viewportWidth), y: viewportHeight + margin };
			}
			return { x: -margin, y: randomBetween(0, viewportHeight) };
		};
		const origins: Point[] = Array.from({ length: 8 }, () => ({
			x: randomBetween(viewportWidth * 0.08, viewportWidth * 0.92),
			y: randomBetween(viewportHeight * 0.14, viewportHeight * 0.78),
		}));

		const pointerMarkup = `
			<svg viewBox="0 0 24 28" aria-hidden="true">
				<path d="M2 2v20l5.3-4.8 4.1 8.5 3.8-1.8-4-8.3H19L2 2Z"
					fill="#fff" stroke="currentColor" stroke-width="1.8"
					stroke-linejoin="round" />
			</svg>
		`;
		const createPointer = (index: number, point: Point) => {
			const pointer = document.createElement('div');
			const color = POINTER_COLORS[index % POINTER_COLORS.length];
			pointer.className = 'motion-pointer';
			pointer.style.color = `rgb(${color})`;
			pointer.style.setProperty('--pointer-rgb', color);
			pointer.style.transform = pointerTransform(point);
			pointer.innerHTML = pointerMarkup;
			return pointer;
		};

		const pointers = origins.map((origin, index) => {
			const pointer = createPointer(index, origin);
			layer.append(pointer);
			return pointer;
		});

		document.body.append(layer);
		const currentPositions = origins.map((origin) => ({ ...origin }));
		const workQueue = [...scenes];

		const exitPointer = async (pointer: Element, pointerIndex: number) => {
			pointer.classList.remove('is-working');
			const from = currentPositions[pointerIndex];
			const target = createOutsidePoint();
			const samples = createCurve(
				from,
				target,
				Math.random() < 0.5 ? 1 : -1,
			);
			const duration = 0.55 + Math.min(0.3, distanceBetween(from, target) / 2000);
			await Promise.all([
				animatePointerPath(pointer, samples, duration),
				motionAnimate(
					pointer,
					{ opacity: [1, 1, 0] },
					{ duration, ease: POINTER_EASE },
					false,
				).finished.catch(() => undefined),
			]);
		};

		const maxGuideFrames = 2;
		const maxQueuedGuideFrames = 6;
		let activeGuideFrames = 0;
		const guideWaiters: Array<() => void> = [];
		const acquireGuideSlot = () => {
			if (activeGuideFrames < maxGuideFrames) {
				activeGuideFrames++;
				return Promise.resolve();
			}
			return new Promise<void>((resolve) => guideWaiters.push(resolve));
		};
		const releaseGuideSlot = () => {
			const next = guideWaiters.shift();
			if (next) {
				next();
				return;
			}
			activeGuideFrames--;
		};

		const drawGuideFrameEffect = async (element: Element) => {
			await acquireGuideSlot();
			let frame: HTMLElement | undefined;

			try {
				if (stopped) return;
				const rect = element.getBoundingClientRect();
				if (rect.bottom < 0 || rect.top > viewportHeight) return;

				const top = Math.max(1, Math.min(rect.top, viewportHeight - 1));
				const bottom = Math.max(1, Math.min(rect.bottom, viewportHeight - 1));
				const left = Math.max(1, Math.min(rect.left, viewportWidth - 1));
				const right = Math.max(1, Math.min(rect.right, viewportWidth - 1));

				frame = document.createElement('div');
				frame.className = 'motion-guide-frame';
				guideLayer.append(frame);

				const edges = [
					{
						orientation: 'horizontal',
						start: { x: 0, y: top },
						end: { x: viewportWidth, y: top },
						clipStart: 'inset(0 100% 0 0)',
					},
					{
						orientation: 'vertical',
						start: { x: right, y: 0 },
						end: { x: right, y: viewportHeight },
						clipStart: 'inset(0 0 100% 0)',
					},
					{
						orientation: 'horizontal',
						start: { x: viewportWidth, y: bottom },
						end: { x: 0, y: bottom },
						clipStart: 'inset(0 0 0 100%)',
					},
					{
						orientation: 'vertical',
						start: { x: left, y: viewportHeight },
						end: { x: left, y: 0 },
						clipStart: 'inset(100% 0 0 0)',
					},
				] as const;
				const colorOffset = Math.floor(
					Math.random() * POINTER_COLORS.length,
				);

				await Promise.all(
					edges.map(async (edge, index) => {
						const delay = index * 0.018;
						const colorIndex = (colorOffset + index) % POINTER_COLORS.length;
						const color = POINTER_COLORS[colorIndex];
						const line = document.createElement('span');
						line.className = `motion-guide-line is-${edge.orientation}`;
						line.style.setProperty('--guide-rgb', color);
						if (edge.orientation === 'horizontal') {
							line.style.left = '0';
							line.style.top = `${edge.start.y}px`;
							line.style.width = `${viewportWidth}px`;
						} else {
							line.style.left = `${edge.start.x}px`;
							line.style.top = '0';
							line.style.height = `${viewportHeight}px`;
						}
						frame?.append(line);

						const helper = createPointer(colorIndex, edge.start);
						helper.classList.add('is-guide');
						(helper as HTMLElement).style.opacity = '1';
						layer.append(helper);

						await Promise.all([
							animatePointerPath(
								helper,
								[edge.start, edge.end],
								0.18,
								delay,
							),
							motionAnimate(
								line,
								{ clipPath: [edge.clipStart, 'inset(0 0 0 0)'] },
								{ duration: 0.18, delay, ease: POINTER_EASE },
								false,
							).finished.catch(() => undefined),
						]);
						helper.remove();
					}),
				);
			} finally {
				frame?.remove();
				releaseGuideSlot();
			}
		};

		drawGuideFrame = (element) => {
			if (
				activeGuideFrames + guideWaiters.length >=
				maxGuideFrames + maxQueuedGuideFrames
			) {
				return;
			}
			const completion = drawGuideFrameEffect(element);
			pendingMotions.add(completion);
			completion.then(
				() => pendingMotions.delete(completion),
				() => pendingMotions.delete(completion),
			);
		};

		const sparks: SparkParticle[] = [];
		const maxSparks = 220;
		let sparkAnimationFrame: number | undefined;
		let resolveSparkDrain: (() => void) | undefined;
		let lastSparkTime = 0;

		const beginSparkLifecycle = () => {
			if (resolveSparkDrain) return;
			const completion = new Promise<void>((resolve) => {
				resolveSparkDrain = resolve;
			});
			pendingMotions.add(completion);
			completion.then(
				() => pendingMotions.delete(completion),
				() => pendingMotions.delete(completion),
			);
		};
		const endSparkLifecycle = () => {
			const resolve = resolveSparkDrain;
			resolveSparkDrain = undefined;
			resolve?.();
		};

		const renderSparks = (time: number) => {
			if (!sparkContext) return;
			const delta = Math.min((time - lastSparkTime) / 1000, 0.033);
			lastSparkTime = time;
			sparkContext.clearRect(0, 0, viewportWidth, viewportHeight);
			sparkContext.lineCap = 'round';

			for (let index = sparks.length - 1; index >= 0; index--) {
				const particle = sparks[index];
				particle.life -= delta;
				if (particle.life <= 0) {
					sparks.splice(index, 1);
					continue;
				}

				particle.vx *= 0.982;
				particle.vy += 360 * delta;
				particle.x += particle.vx * delta;
				particle.y += particle.vy * delta;

				const alpha = Math.min(1, particle.life / particle.maxLife);
				const speed = Math.hypot(particle.vx, particle.vy);
				const tail = Math.min(9, speed * 0.025);
				const tailX = speed > 0 ? (particle.vx / speed) * tail : 0;
				const tailY = speed > 0 ? (particle.vy / speed) * tail : 0;

				sparkContext.strokeStyle = `rgba(${particle.color}, ${alpha * 0.82})`;
				sparkContext.lineWidth = Math.max(0.8, particle.size * 0.72);
				sparkContext.beginPath();
				sparkContext.moveTo(particle.x, particle.y);
				sparkContext.lineTo(particle.x - tailX, particle.y - tailY);
				sparkContext.stroke();

				sparkContext.fillStyle = `rgba(${particle.color}, ${alpha})`;
				sparkContext.beginPath();
				sparkContext.arc(
					particle.x,
					particle.y,
					particle.size,
					0,
					Math.PI * 2,
				);
				sparkContext.fill();
			}

			if (sparks.length > 0) {
				sparkAnimationFrame = window.requestAnimationFrame(renderSparks);
			} else {
				sparkAnimationFrame = undefined;
				endSparkLifecycle();
			}
		};

		emitClickSparks = (point, color) => {
			if (!sparkContext || stopped) return;
			beginSparkLifecycle();

			for (let index = 0; index < 18; index++) {
				const angle = Math.random() * Math.PI * 2;
				const speed = 70 + Math.random() * 190;
				const life = 0.32 + Math.random() * 0.2;
				sparks.push({
					x: point.x,
					y: point.y,
					vx: Math.cos(angle) * speed,
					vy: Math.sin(angle) * speed * 0.72 - 45,
					life,
					maxLife: life,
					size: 0.8 + Math.random() * 1.5,
					color,
				});
			}

			if (sparks.length > maxSparks) {
				sparks.splice(0, sparks.length - maxSparks);
			}
			if (sparkAnimationFrame === undefined) {
				lastSparkTime = performance.now();
				sparkAnimationFrame = window.requestAnimationFrame(renderSparks);
			}
		};

		stopSparks = () => {
			sparks.length = 0;
			if (sparkAnimationFrame !== undefined) {
				window.cancelAnimationFrame(sparkAnimationFrame);
				sparkAnimationFrame = undefined;
			}
			sparkContext?.clearRect(0, 0, viewportWidth, viewportHeight);
			endSparkLifecycle();
		};

		try {
			let shellDrawn = false;
			const markShellDrawn = () => {
				if (shellDrawn) return;
				shellDrawn = true;
				root.classList.add('motion-shell-drawn');
			};

			await Promise.all(
				pointers.map(async (pointer, index) => {
					await sleep(index * 45);
					if (stopped) return;

					(pointer as HTMLElement).style.opacity = '1';
					pointer.classList.add('is-working');
					markShellDrawn();

					while (!stopped) {
						const scene = workQueue.shift();
						if (!scene) break;

						const current = currentPositions[index];
						const target = scenePoint(scene.element);
						const duration =
							0.34 + Math.min(0.34, distanceBetween(current, target) / 1800);
						await travelPointer(
							pointer,
							current,
							target,
							duration,
							Math.random() < 0.5 ? 1 : -1,
						);
						if (stopped) return;
						await revealScene(scene, pointer);
						currentPositions[index] = target;
					}

					if (!stopped) await exitPointer(pointer, index);
				}),
			);

			if (!stopped) {
				await Promise.allSettled(Array.from(pendingMotions));
			}
		} finally {
			drawGuideFrame = () => {};
			emitClickSparks = () => {};
			stopSparks();
			layer.remove();
		}
	};

	const buildPointerScenes = () => {
		const scenes: PointerScene[] = [];
		document.querySelectorAll<HTMLElement>('[data-motion-nav-item]').forEach((item, index) => {
			scenes.push({
				element: item,
				reveal: () => revealNavItem(item, index),
			});
		});
		if (currentPage === 'home') {
			const hero = document.querySelector('.hero');
			const avatar = document.querySelector('[data-motion-avatar]');
			const heroContent = document.querySelector('.hero-text');
			const heroTitle = document.querySelector('.hero-title');
			const intro = document.querySelector<HTMLElement>('.hero-desc [data-typewriter]');
			const list = document.querySelector('.category-section');
			const postItems = document.querySelectorAll<HTMLElement>('.category-section .post-item');

			if (avatar) {
				scenes.push({
					element: avatar,
					reveal: () => {
						if (hero) revealFrame(hero);
						motionAnimate(
							avatar,
							{
								opacity: [0, 1],
								transform: ['scale(0.72)', 'scale(1)'],
								clipPath: [
									'inset(0 0 100% 0 round 50%)',
									'inset(0 0 0 0 round 50%)',
								],
							},
							{ duration: 0.55 },
						);
					},
				});
			}
			if (heroContent) {
				scenes.push({
					element: heroContent,
					reveal: () => {
						if (hero) revealFrame(hero);
						reveal(heroContent, 0, { duration: 0.38, distance: 7 });
						if (heroTitle) reveal(heroTitle, 0.04, { duration: 0.32, distance: 4 });
						if (intro) scheduleTypewriter(intro, 0.08, 32);
					},
				});
			}
			postItems.forEach((item) => {
				scenes.push({
					element: item,
					reveal: () => {
						if (list) revealFrame(list);
						animateLinkItems([item], 0, 0);
					},
				});
			});
		} else if (currentPage === 'links') {
			const sections = document.querySelectorAll<HTMLElement>(
				'.link-section, .site-info-section',
			);
			const siteInfoCard = document.querySelector<HTMLElement>('.site-info-card');
			const siteInfoItems = siteInfoCard?.querySelectorAll<HTMLElement>(
				'.site-info-identity, .site-info-field, .site-info-copy--all',
			);

			sections.forEach((section) => {
				const heading = section.querySelector<HTMLElement>('.page-heading');
				if (heading) {
					scenes.push({
						element: heading,
						reveal: () => {
							revealFrame(section);
							animatePageHeading(heading, 0.02, true);
						},
					});
				}

				section
					.querySelectorAll<HTMLElement>('.link-list > li')
					.forEach((item) => {
						scenes.push({
							element: item,
							reveal: () => {
								revealFrame(section);
								animateLinkItems([item], 0, 0);
							},
						});
					});

				if (section.classList.contains('site-info-section') && siteInfoCard) {
					scenes.push({
						element: siteInfoCard,
						reveal: () => {
							reveal(siteInfoCard, 0, {
								duration: 0.34,
								distance: 7,
							});
							siteInfoItems?.forEach((item, index) =>
								reveal(item, 0.04 + index * 0.025, {
									duration: 0.28,
									distance: 4,
								}),
							);
						},
					});
				}

				const next = section.nextElementSibling;
				if (next instanceof HTMLElement && next.classList.contains('divider')) {
					scenes.push({
						element: next,
						reveal: () =>
							motionAnimate(
								next,
								{ opacity: [0, 1], transform: ['scaleX(0)', 'scaleX(1)'] },
								{ duration: 0.35 },
							),
					});
				}
			});
		} else if (currentPage === 'projects') {
			const header = document.querySelector<HTMLElement>('[data-motion-project-header]');
			const cards = document.querySelectorAll<HTMLElement>('[data-motion-project-card]');

			if (header) {
				scenes.push({
					element: header,
					reveal: () => {
						revealFrame(header);
						animatePageHeading(header, 0.02);
					},
				});
			}

			cards.forEach((card) => {
				scenes.push({
					element: card,
					reveal: () => {
						reveal(card, 0, { duration: 0.34, distance: 7 });
						card
							.querySelectorAll<HTMLElement>('[data-typewriter]')
							.forEach((text) => scheduleTypewriter(text, 0.08, 26));
					},
				});
			});
		} else if (currentPage === 'tags') {
			const header = document.querySelector<HTMLElement>('.tags-header');
			const flow = document.querySelector<HTMLElement>('.tags-flow');

			if (header) {
				scenes.push({
					element: header,
					reveal: () => {
						reveal(header, 0, { duration: 0.4, distance: 8 });
						animatePageHeading(header, 0.04);
					},
				});
			}

			if (flow) {
				const tags = Array.from(flow.querySelectorAll<HTMLElement>('[data-motion-tag]'));
				const groupCount = Math.min(8, tags.length);
				const tagGroups = Array.from({ length: groupCount }, (_, groupIndex) => {
					const start = Math.floor((tags.length * groupIndex) / groupCount);
					const end = Math.floor((tags.length * (groupIndex + 1)) / groupCount);
					return tags.slice(start, end);
				});

				tagGroups.forEach((group) => {
					const anchor = group[Math.floor(group.length / 2)];
					scenes.push({
						element: anchor,
						reveal: () => {
							group.forEach((tag, index) => {
								const delay = index * 0.018;
								scanFrame(tag, delay);
								tag.querySelectorAll<HTMLElement>('[data-typewriter]').forEach(
									(text) => scheduleTypewriter(text, delay + 0.03, 14),
								);
							});
						},
					});
				});
			}
		} else if (currentPage === 'about') {
			const title = document.querySelector<HTMLElement>('[data-motion-page-title]');
			const pageHeader = title?.closest<HTMLElement>('.page-heading');
			const sections = document.querySelectorAll<HTMLElement>('[data-motion-section]');

			if (pageHeader) {
				scenes.push({
					element: pageHeader,
					reveal: () => {
						reveal(pageHeader, 0, { duration: 0.32, distance: 6 });
						if (title) reveal(title, 0.04, { duration: 0.3, distance: 4 });
						animatePageHeading(pageHeader, 0.04);
					},
				});
			}

			sections.forEach((section) => {
				const heading = section.querySelector<HTMLElement>(':scope > .page-heading');
				if (!heading) return;

				const contentChildren = Array.from(section.children)
					.filter(
						(child): child is HTMLElement =>
							child instanceof HTMLElement &&
							child !== heading &&
							child.tagName !== 'STYLE',
					);

				contentChildren.forEach((content) => {
					const isItemList =
						content.tagName === 'UL' ||
						content.classList.contains('faq-list');
					if (!isItemList) return;
					Array.from(content.children).forEach((item) => {
						if (item instanceof HTMLElement) {
							item.setAttribute('data-motion-item', '');
						}
					});
				});

				scenes.push({
					element: heading,
					reveal: () => {
						revealFrame(section);
						reveal(heading, 0.02, { duration: 0.3, distance: 5 });
						animatePageHeading(heading, 0.02, true);
					},
				});

				contentChildren.forEach((content) => {
					scenes.push({
						element: content,
						reveal: () => {
							revealFrame(section);
							reveal(content, 0, { duration: 0.3, distance: 5 });

							const isItemList =
								content.tagName === 'UL' ||
								content.classList.contains('faq-list');
							if (!isItemList) return;

							Array.from(content.children).forEach((item, index) => {
								if (!(item instanceof HTMLElement)) return;
								reveal(item, 0.08 + index * 0.03, {
									duration: 0.26,
									distance: 4,
								});
							});
						},
					});
				});
			});
		} else if (currentPage === 'article') {
			const hero = document.querySelector<HTMLElement>('[data-motion-scene="article-hero"]');
			const title = document.querySelector<HTMLElement>('[data-motion-article-title]');
			const titleText = title?.querySelector<HTMLElement>('[data-typewriter]');
			const metaItems = document.querySelectorAll<HTMLElement>('[data-motion-meta-item]');
			const tagsRegion = document.querySelector<HTMLElement>('[data-motion-tags]');
			const tags = tagsRegion?.querySelectorAll<HTMLElement>('[data-motion-article-tag]') ?? [];
			const tagLabel = tagsRegion?.querySelector<HTMLElement>(
				'.tag-label [data-typewriter]',
			);
			const body = document.querySelector<HTMLElement>('[data-motion-scene="article-body"]');
			const feedback = document.querySelector<HTMLElement>(
				'[data-motion-scene="article-feedback"]',
			);
			const comments = document.querySelector<HTMLElement>(
				'[data-motion-scene="article-comments"]',
			);

			if (hero) {
				scenes.push({
					element: hero,
					reveal: () => reveal(hero, 0, { duration: 0.45, distance: 10 }),
				});
			}
			if (title) {
				scenes.push({
					element: title,
					reveal: () => {
						reveal(title, 0, { duration: 0.34, distance: 6 });
						if (titleText) scheduleTypewriter(titleText, 0.08, 32);
					},
				});
			}
			metaItems.forEach((item) => {
				scenes.push({
					element: item,
					reveal: () => {
						reveal(item, 0, {
							duration: 0.28,
							distance: 4,
						});
						item
							.querySelectorAll<HTMLElement>('[data-typewriter]')
							.forEach((text, index) =>
								scheduleTypewriter(text, 0.05 + index * 0.12, 26),
							);
					},
				});
			});
			let tagsRegionRevealed = false;
			if (tagLabel) {
				scenes.push({
					element: tagLabel,
					reveal: () => {
						if (tagsRegion && !tagsRegionRevealed) {
							tagsRegionRevealed = true;
							reveal(tagsRegion, 0, {
								duration: 0.28,
								distance: 4,
							});
						}
						scheduleTypewriter(tagLabel, 0.05, 26);
					},
				});
			}
			tags.forEach((tag) => {
				scenes.push({
					element: tag,
					reveal: () => {
						if (tagsRegion && !tagsRegionRevealed) {
							tagsRegionRevealed = true;
							reveal(tagsRegion, 0, {
								duration: 0.28,
								distance: 4,
							});
						}
						reveal(tag, 0, {
							duration: 0.24,
							distance: 3,
						});
						tag
							.querySelectorAll<HTMLElement>('[data-typewriter]')
							.forEach((text) =>
								scheduleTypewriter(text, 0.05, 26),
							);
					},
				});
			});
			[body, feedback, comments].forEach((element) => {
				if (!element) return;
				scenes.push({
					element,
					reveal: () => reveal(element, 0, { duration: 0.42, distance: 8 }),
				});
			});
		} else if (currentPage === 'archive') {
			const header = document.querySelector('[data-motion-archive-header]');
			const months = document.querySelectorAll<HTMLElement>('[data-motion-month]');

			if (header) {
				scenes.push({
					element: header,
					reveal: () => {
						revealFrame(header);
						const heading = header.querySelector<HTMLElement>('.page-heading');
						if (heading) animatePageHeading(heading, 0.04);
					},
				});
			}
			months.forEach((month) => {
				scenes.push({
					element: month,
					reveal: () => revealFrame(month),
				});
				month.querySelectorAll<HTMLElement>('.post-item').forEach((item) => {
					scenes.push({
						element: item,
						reveal: () => {
							revealFrame(month);
							animateLinkItems([item], 0, 0);
						},
					});
				});
			});
		} else {
			document.querySelectorAll<HTMLElement>('[data-motion-scene]').forEach((element) => {
				scenes.push({
					element,
					reveal: () => {
						reveal(element, 0, { duration: 0.42, distance: 8 });
						const headings = [
							...(element.classList.contains('page-heading') ? [element] : []),
							...element.querySelectorAll<HTMLElement>('.page-heading'),
						];
						headings.forEach((heading, index) =>
							animatePageHeading(heading, 0.05 + index * 0.08),
						);
					},
				});
			});

			// 文章列表（如标签页）：逐条入场 + 标题打字机型
			document.querySelectorAll<HTMLElement>('.post-item').forEach((item) => {
				scenes.push({
					element: item,
					reveal: () => animateLinkItems([item], 0, 0),
				});
			});
		}

		if (currentPage === 'home') {
			const more = document.querySelector('.view-more');
			if (more) {
				scenes.push({
					element: more,
					reveal: () => reveal(more, 0, { duration: 0.3, distance: 4 }),
				});
			}
		}

		const footer = document.querySelector('[data-motion-footer]');
		if (footer) {
			scenes.push({
				element: footer,
				reveal: () => {
					reveal(footer, 0, { duration: 0.38, distance: 6 });
					footer
						.querySelectorAll<HTMLElement>('[data-typewriter]')
						.forEach((text, index) =>
							scheduleTypewriter(text, 0.08 + index * 0.12, 26),
						);
				},
			});
		}

		return scenes;
	};

	try {
		const ready = await waitForPageReady();
		if (!ready || stopped || !root.classList.contains('motion-active')) {
			finish(true);
			return;
		}

		typewriters = collectTypewriters();
		const loader = document.querySelector<HTMLElement>('[data-page-loader]');
		void dismissLoader(loader?.classList.contains('is-active') ?? false);
		root.classList.remove('motion-loading');
		if (stopped || !root.classList.contains('motion-active')) {
			finish(true);
			return;
		}

		const scenes = buildPointerScenes();
		window.clearTimeout(window.__suiyanMotionTimer);
		window.__suiyanMotionTimer = window.setTimeout(() => finish(true), 10000);
		await runPointerJourney(scenes);
		if (!stopped) {
			await sleep(120);
			finish();
		}
	} catch {
		finish(true);
	}

	async function waitForPageReady() {
		const state = await Promise.race([
			waitForCoreResources(),
			sleep(8000).then<CoreResourcesState>(() => ({
				timedOut: true,
				degraded: true,
				failedResources: [],
				pendingResources: pendingCoreResources(),
			})),
		]);
		resourceAbortController.abort();
		const loader = document.querySelector<HTMLElement>('[data-page-loader]');
		const minimumVisibleDuration = Number(
			loader?.dataset.minimumVisibleDuration ?? 0,
		);
		const loaderStartedAt = Number(loader?.dataset.startedAt);
		if (
			loader &&
			minimumVisibleDuration > 0 &&
			!Number.isFinite(Number(loader.dataset.visibleAt))
		) {
			await Promise.race([
				new Promise<void>((resolve) =>
					window.requestAnimationFrame(() =>
						window.requestAnimationFrame(() => resolve()),
					),
				),
				sleep(100),
			]);
		}
		const loaderVisibleAt = Number(
			loader?.dataset.visibleAt ?? loaderStartedAt,
		);
		if (
			Number.isFinite(minimumVisibleDuration) &&
			minimumVisibleDuration > 0 &&
			Number.isFinite(loaderVisibleAt)
		) {
			const remaining =
				minimumVisibleDuration - (performance.now() - loaderVisibleAt);
			if (remaining > 0) await sleep(remaining);
		}
		if (stopped) return false;

		window.__suiyanCoreResourcesReady = state;
		window.dispatchEvent(
			new CustomEvent<CoreResourcesState>('suiyan:core-resources-ready', {
				detail: state,
			}),
		);

		if (stopped) return false;
		if (!document.hidden) {
			await Promise.race([
				new Promise<void>((resolve) =>
					window.requestAnimationFrame(() => resolve()),
				),
				sleep(100),
			]);
		}
		return root.classList.contains('motion-active');
	}

	async function waitForCoreResources(): Promise<CoreResourcesState> {
		if (document.readyState === 'loading') {
			await new Promise<void>((resolve) => {
				document.addEventListener('DOMContentLoaded', () => resolve(), { once: true });
			});
		}

		const stylesheets = coreStylesheets();
		const stylesheetResults = await Promise.all(
			stylesheets.map(async (link) => ({
				name: `stylesheet:${link.href}`,
				loaded: await waitForStylesheet(link, resourceAbortController.signal),
			})),
		);
		const failedResources = stylesheetResults
			.filter(({ loaded }) => !loaded)
			.map(({ name }) => name);

		if ('fonts' in document) {
			try {
				await document.fonts.ready;
			} catch {
				failedResources.push('font-set');
			}
			Array.from(document.fonts)
				.filter((font) => font.status === 'error')
				.map((font) => `font:${font.family}`)
				.forEach((font) => failedResources.push(font));
		}

		const uniqueFailures = Array.from(new Set(failedResources));
		return {
			timedOut: false,
			degraded: uniqueFailures.length > 0,
			failedResources: uniqueFailures,
			pendingResources: [],
		};
	}

	function coreStylesheets() {
		return Array.from(
			document.querySelectorAll<HTMLLinkElement>('link[rel~="stylesheet"]'),
		).filter((link) => {
			if (link.disabled) return false;
			const stylesheetUrl = new URL(link.href, window.location.href);
			return stylesheetUrl.origin === window.location.origin;
		});
	}

	function pendingCoreResources() {
		const pending = coreStylesheets()
			.filter((link) => stylesheetState(link) === 'pending')
			.map((link) => `stylesheet:${link.href}`);

		if ('fonts' in document) {
			Array.from(document.fonts)
				.filter((font) => font.status === 'loading')
				.map((font) => `font:${font.family}`)
				.forEach((font) => pending.push(font));
		}

		return Array.from(new Set(pending));
	}

	function stylesheetState(link: HTMLLinkElement): 'loaded' | 'failed' | 'pending' {
		if (link.sheet) return 'loaded';

		const resourceEntry = performance
			.getEntriesByName(link.href, 'resource')
			.at(-1) as (PerformanceResourceTiming & { responseStatus?: number }) | undefined;
		const responseStatus = resourceEntry?.responseStatus;
		if (typeof responseStatus === 'number' && responseStatus > 0) {
			return responseStatus >= 400 ? 'failed' : 'loaded';
		}
		if (resourceEntry && resourceEntry.responseEnd > 0) return 'failed';
		return 'pending';
	}

	function waitForStylesheet(link: HTMLLinkElement, signal: AbortSignal) {
		const state = stylesheetState(link);
		if (state !== 'pending') return Promise.resolve(state === 'loaded');
		if (signal.aborted) return Promise.resolve(false);

		return new Promise<boolean>((resolve) => {
			const finish = (loaded: boolean) => {
				link.removeEventListener('load', handleLoad);
				link.removeEventListener('error', handleError);
				signal.removeEventListener('abort', handleAbort);
				resolve(loaded);
			};
			const handleLoad = () => finish(true);
			const handleError = () => finish(false);
			const handleAbort = () => finish(false);
			link.addEventListener('load', handleLoad, { once: true, signal });
			link.addEventListener('error', handleError, { once: true, signal });
			signal.addEventListener('abort', handleAbort, { once: true });
		});
	}

	function collectTypewriters() {
		const jobs: TypewriterJob[] = [];
		document.querySelectorAll<HTMLElement>('[data-typewriter]').forEach((element) => {
			const text = element.dataset.typeText ?? element.textContent?.trim() ?? '';
			const articleTitle = element.closest<HTMLElement>('[data-motion-article-title]');
			if (articleTitle) {
				articleTitle.style.minHeight = `${articleTitle.getBoundingClientRect().height}px`;
			}
			if (element.hasAttribute('data-typewriter-reserve')) {
				element.style.display = 'inline-block';
				element.style.minWidth = `${element.getBoundingClientRect().width}px`;
			}
			jobs.push({ element, text });
			element.textContent = '';
		});
		return jobs;
	}
}

declare global {
	interface Window {
		__suiyanMotionTimer?: number;
		__suiyanFinishMotion?: (fallback?: boolean) => void;
		__suiyanCoreResourcesReady?: CoreResourcesState;
	}
}

window.addEventListener('pageshow', (event) => {
	if (event.persisted) window.__suiyanFinishMotion?.(true);
});
