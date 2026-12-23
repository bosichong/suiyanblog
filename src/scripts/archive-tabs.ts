import { animate } from 'motion/mini';

type Point = { x: number; y: number };

type Particle = {
	x: number;
	y: number;
	vx: number;
	vy: number;
	life: number;
	maxLife: number;
	size: number;
	color: string;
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
const CLICK_BEAT = 130;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const sleep = (milliseconds: number) =>
	new Promise<void>((resolve) => window.setTimeout(resolve, milliseconds));

const distanceBetween = (from: Point, to: Point) =>
	Math.hypot(to.x - from.x, to.y - from.y);

const pointerTransform = (point: Point, rotation = 0) =>
	`translate3d(${point.x}px, ${point.y}px, 0) rotate(${rotation}deg)`;

const curveSamples = (from: Point, to: Point): Point[] => {
	const distance = Math.max(distanceBetween(from, to), 1);
	const normalX = -(to.y - from.y) / distance;
	const normalY = (to.x - from.x) / distance;
	const bend = Math.max(45, Math.min(240, distance * 0.45)) *
		(Math.random() < 0.5 ? 1 : -1);
	const controlOne = {
		x: from.x + (to.x - from.x) * 0.28 + normalX * bend * 0.9,
		y: from.y + (to.y - from.y) * 0.28 + normalY * bend * 0.9,
	};
	const controlTwo = {
		x: from.x + (to.x - from.x) * 0.72 + normalX * bend * 0.5,
		y: from.y + (to.y - from.y) * 0.72 + normalY * bend * 0.5,
	};
	const samples: Point[] = [];
	for (let index = 0; index <= 24; index++) {
		const t = index / 24;
		const inverse = 1 - t;
		samples.push({
			x:
				inverse ** 3 * from.x +
				3 * inverse ** 2 * t * controlOne.x +
				3 * inverse * t ** 2 * controlTwo.x +
				t ** 3 * to.x,
			y:
				inverse ** 3 * from.y +
				3 * inverse ** 2 * t * controlOne.y +
				3 * inverse * t ** 2 * controlTwo.y +
				t ** 3 * to.y,
		});
	}
	return samples;
};

const tiltForSamples = (samples: Point[]) =>
	samples.map((_, index) => {
		const previous = samples[Math.max(0, index - 1)];
		const next = samples[Math.min(samples.length - 1, index + 1)];
		const deltaX = next.x - previous.x;
		const deltaY = next.y - previous.y;
		const angle =
			deltaX === 0 && deltaY === 0
				? 0
				: (Math.atan2(deltaY, deltaX) * 180) / Math.PI;
		return Math.max(-15, Math.min(15, angle * 0.18));
	});

const elementPoint = (element: Element): Point => {
	const rect = element.getBoundingClientRect();
	return {
		x: Math.min(
			Math.max(rect.left + Math.min(rect.width * 0.65, 90), 12),
			window.innerWidth - 12,
		),
		y: rect.top + Math.min(rect.height * 0.5, 60),
	};
};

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

const createStage = () => {
	const width = window.innerWidth;
	const height = window.innerHeight;
	const layer = document.createElement('div');
	layer.className = 'motion-drawing-layer';
	layer.setAttribute('aria-hidden', 'true');
	const guideLayer = document.createElement('div');
	guideLayer.className = 'motion-guide-layer';
	layer.append(guideLayer);
	const canvas = document.createElement('canvas');
	canvas.className = 'motion-spark-layer';
	layer.append(canvas);
	const context = canvas.getContext('2d');
	const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
	canvas.width = width * pixelRatio;
	canvas.height = height * pixelRatio;
	context?.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
	document.body.append(layer);

	const particles: Particle[] = [];
	let frame: number | undefined;
	let lastTime = 0;

	const render = (time: number) => {
		if (!context) return;
		const delta = Math.min((time - lastTime) / 1000, 0.033);
		lastTime = time;
		context.clearRect(0, 0, width, height);
		context.lineCap = 'round';

		for (let index = particles.length - 1; index >= 0; index--) {
			const particle = particles[index];
			particle.life -= delta;
			if (particle.life <= 0) {
				particles.splice(index, 1);
				continue;
			}
			particle.vx *= 0.982;
			particle.vy += 360 * delta;
			particle.x += particle.vx * delta;
			particle.y += particle.vy * delta;
			const alpha = Math.min(1, particle.life / particle.maxLife);
			const speed = Math.hypot(particle.vx, particle.vy);
			const tail = speed > 0 ? Math.min(9, speed * 0.025) : 0;
			context.strokeStyle = `rgba(${particle.color}, ${alpha * 0.82})`;
			context.lineWidth = Math.max(0.8, particle.size * 0.72);
			context.beginPath();
			context.moveTo(particle.x, particle.y);
			context.lineTo(
				particle.x - (speed > 0 ? (particle.vx / speed) * tail : 0),
				particle.y - (speed > 0 ? (particle.vy / speed) * tail : 0),
			);
			context.stroke();
			context.fillStyle = `rgba(${particle.color}, ${alpha})`;
			context.beginPath();
			context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
			context.fill();
		}

		frame = particles.length > 0
			? window.requestAnimationFrame(render)
			: undefined;
	};

	const emitSparks = (point: Point, color: string) => {
		if (!context) return;
		for (let index = 0; index < 18; index++) {
			const angle = Math.random() * Math.PI * 2;
			const speed = 70 + Math.random() * 190;
			const life = 0.32 + Math.random() * 0.2;
			particles.push({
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
		if (particles.length > 220) particles.splice(0, particles.length - 220);
		if (frame === undefined) {
			lastTime = performance.now();
			frame = window.requestAnimationFrame(render);
		}
	};

	const destroy = () => {
		if (frame !== undefined) window.cancelAnimationFrame(frame);
		particles.length = 0;
		layer.remove();
	};

	return { width, height, layer, guideLayer, emitSparks, destroy };
};

const travelPointer = async (
	pointer: HTMLElement,
	from: Point,
	to: Point,
) => {
	const samples = curveSamples(from, to);
	const tilts = tiltForSamples(samples);
	const duration = 0.34 + Math.min(0.34, distanceBetween(from, to) / 1800);
	await animate(
		pointer,
		{
			transform: samples.map((point, index) =>
				pointerTransform(point, tilts[index]),
			),
		},
		{ duration, ease: POINTER_EASE },
	).finished.catch(() => undefined);
	pointer.style.transform = pointerTransform(to);
};

const exitPointer = async (pointer: HTMLElement, from: Point) => {
	pointer.classList.remove('is-working');
	const margin = 90 + Math.random() * 140;
	const side = Math.floor(Math.random() * 4);
	const target: Point =
		side === 0
			? { x: Math.random() * window.innerWidth, y: -margin }
			: side === 1
				? { x: window.innerWidth + margin, y: Math.random() * window.innerHeight }
				: side === 2
					? { x: Math.random() * window.innerWidth, y: window.innerHeight + margin }
					: { x: -margin, y: Math.random() * window.innerHeight };
	const samples = curveSamples(from, target);
	const duration = 0.55 + Math.min(0.3, distanceBetween(from, target) / 2000);
	await Promise.allSettled([
		animate(
			pointer,
			{
				transform: samples.map((point) => pointerTransform(point)),
			},
			{ duration, ease: POINTER_EASE },
		).finished,
		animate(pointer, { opacity: [1, 1, 0] }, { duration }).finished,
	]);
};

const drawGuideFrame = async (
	stage: ReturnType<typeof createStage>,
	element: Element,
	color: string,
) => {
	const rect = element.getBoundingClientRect();
	if (rect.bottom < 0 || rect.top > stage.height) return;

	const top = Math.max(1, Math.min(rect.top, stage.height - 1));
	const bottom = Math.max(1, Math.min(rect.bottom, stage.height - 1));
	const left = Math.max(1, Math.min(rect.left, stage.width - 1));
	const right = Math.max(1, Math.min(rect.right, stage.width - 1));
	const frame = document.createElement('div');
	frame.className = 'motion-guide-frame';
	stage.guideLayer.append(frame);

	const edges = [
		{
			orientation: 'horizontal',
			start: { x: 0, y: top },
			end: { x: stage.width, y: top },
			clipStart: 'inset(0 100% 0 0)',
		},
		{
			orientation: 'vertical',
			start: { x: right, y: 0 },
			end: { x: right, y: stage.height },
			clipStart: 'inset(0 0 100% 0)',
		},
		{
			orientation: 'horizontal',
			start: { x: stage.width, y: bottom },
			end: { x: 0, y: bottom },
			clipStart: 'inset(0 0 0 100%)',
		},
		{
			orientation: 'vertical',
			start: { x: left, y: stage.height },
			end: { x: left, y: 0 },
			clipStart: 'inset(100% 0 0 0)',
		},
	] as const;

	await Promise.all(
		edges.map(async (edge, index) => {
			const delay = index * 0.018;
			const line = document.createElement('span');
			line.className = `motion-guide-line is-${edge.orientation}`;
			line.style.setProperty('--guide-rgb', color);
			if (edge.orientation === 'horizontal') {
				line.style.left = '0';
				line.style.top = `${edge.start.y}px`;
				line.style.width = `${stage.width}px`;
			} else {
				line.style.left = `${edge.start.x}px`;
				line.style.top = '0';
				line.style.height = `${stage.height}px`;
			}
			frame.append(line);

			const helper = createPointer(index + 1, edge.start);
			helper.classList.add('is-guide');
			helper.style.opacity = '1';
			stage.layer.append(helper);

			await Promise.allSettled([
				animate(
					helper,
					{
						transform: [
							pointerTransform(edge.start),
							pointerTransform(edge.end),
						],
					},
					{ duration: 0.18, delay, ease: POINTER_EASE },
				).finished,
				animate(
					line,
					{ clipPath: [edge.clipStart, 'inset(0 0 0 0)'] },
					{ duration: 0.18, delay, ease: POINTER_EASE },
				).finished,
			]);
			helper.remove();
		}),
	);
	frame.remove();
};

const readTitle = (element: HTMLElement) =>
	element.dataset.typeText ?? element.textContent?.trim() ?? '';

const typeTitle = async (element: HTMLElement, delay: number) => {
	const text = readTitle(element);
	element.textContent = '';
	await sleep(delay * 1000);
	element.classList.add('is-typing');
	const textNode = document.createTextNode('');
	element.append(textNode);
	for (const character of Array.from(text)) {
		textNode.appendData(character);
		await sleep(30);
	}
	element.textContent = text;
	element.classList.remove('is-typing');
};

const monthsOf = (panel: HTMLElement) =>
	Array.from(panel.querySelectorAll<HTMLElement>('[data-motion-month]'));

const rowsOf = (month: HTMLElement) =>
	Array.from(month.querySelectorAll<HTMLElement>(':scope > .post-item'));

const restorePanel = (panel: HTMLElement) => {
	monthsOf(panel).forEach((month) => {
		month.style.removeProperty('opacity');
		month.style.removeProperty('clip-path');
		rowsOf(month).forEach((row) => row.style.removeProperty('animation'));
	});
	panel.querySelectorAll<HTMLElement>('[data-typewriter]').forEach((element) => {
		element.textContent = readTitle(element);
		element.classList.remove('is-typing');
	});
};

const hidePanel = (panel: HTMLElement) => {
	monthsOf(panel).forEach((month) => {
		month.style.opacity = '0';
		month.style.clipPath = 'inset(0 100% 0 0)';
		rowsOf(month).forEach((row) => {
			row.style.animation = 'none';
		});
		month.querySelectorAll<HTMLElement>('[data-typewriter]').forEach((element) => {
			if (!element.dataset.typeText) {
				element.dataset.typeText = element.textContent?.trim() ?? '';
			}
			element.textContent = '';
			element.classList.remove('is-typing');
		});
	});
};

const revealMonth = (
	month: HTMLElement,
	pending: Set<Promise<unknown>>,
) => {
	rowsOf(month).forEach((row) => row.style.removeProperty('animation'));
	const scan = animate(
		month,
		{
			opacity: [0, 1],
			clipPath: ['inset(0 100% 0 0)', 'inset(0 0 0 0)'],
		},
		{ duration: 0.55, ease: EASE },
	);
	const cleanup = scan.finished
		.catch(() => undefined)
		.then(() => {
			month.style.removeProperty('opacity');
			month.style.removeProperty('clip-path');
		});
	pending.add(cleanup);
	cleanup.finally(() => pending.delete(cleanup));

	month.querySelectorAll<HTMLElement>('[data-typewriter]').forEach((element, index) => {
		const job = typeTitle(element, 0.15 + index * 0.08).catch(() => undefined);
		pending.add(job);
		job.finally(() => pending.delete(job));
	});
};

const playDrawTransition = async (panel: HTMLElement) => {
	const months = monthsOf(panel);
	if (months.length === 0) return;

	const stage = createStage();
	const queue = [...months];
	const pointerCount = Math.min(4, months.length);
	const pending = new Set<Promise<unknown>>();

	try {
		await Promise.all(
			Array.from({ length: pointerCount }, async (_, index) => {
				const origin: Point = {
					x: window.innerWidth * (0.12 + Math.random() * 0.76),
					y: window.innerHeight * (0.16 + Math.random() * 0.62),
				};
				const color = POINTER_COLORS[index % POINTER_COLORS.length];
				const pointer = createPointer(index, origin);
				stage.layer.append(pointer);
				const position = { ...origin };

				await sleep(index * 60);
				pointer.style.opacity = '1';
				pointer.classList.add('is-working');

				while (queue.length > 0) {
					const month = queue.shift();
					if (!month) break;

					const target = elementPoint(month);
					await travelPointer(pointer, position, target);
					pointer.classList.remove('is-revealing');
					void pointer.offsetWidth;
					pointer.classList.add('is-revealing');
					stage.emitSparks(target, color);

					const guide = drawGuideFrame(stage, month, color).catch(() => undefined);
					pending.add(guide);
					guide.finally(() => pending.delete(guide));

					// 鼠标先点一下，再绘制内容
					await sleep(CLICK_BEAT);
					revealMonth(month, pending);
					position.x = target.x;
					position.y = target.y;
				}

				await exitPointer(pointer, position);
			}),
		);
		await Promise.allSettled(Array.from(pending));
	} finally {
		stage.destroy();
	}
};

const tablist = document.querySelector<HTMLElement>('[data-motion-archive-years]');
if (tablist) {
	const tabs = Array.from(
		tablist.querySelectorAll<HTMLButtonElement>('[data-year-tab]'),
	);
	const panels = new Map<string, HTMLElement>();
	document
		.querySelectorAll<HTMLElement>('[data-year-panel]')
		.forEach((panel) => {
			panels.set(panel.dataset.yearPanel ?? '', panel);
		});

	let switching = false;

	const selectYear = async (year: string) => {
		const tab = tabs.find((item) => item.dataset.yearTab === year);
		const target = panels.get(year);
		if (!tab || !target || switching) return;
		if (tab.getAttribute('aria-selected') === 'true') return;

		switching = true;
		const animateSwitch =
			!reduceMotion.matches &&
			!document.documentElement.classList.contains('motion-active');

		try {
			if (animateSwitch) {
				hidePanel(target);
			} else {
				restorePanel(target);
			}

			tabs.forEach((item) => {
				const selected = item.dataset.yearTab === year;
				item.setAttribute('aria-selected', String(selected));
				item.tabIndex = selected ? 0 : -1;
			});
			panels.forEach((panel, panelYear) => {
				panel.hidden = panelYear !== year;
			});
			const firstMonth = target.querySelector<HTMLDetailsElement>('details');
			if (firstMonth && !firstMonth.open) firstMonth.open = true;

			if (animateSwitch) {
				await playDrawTransition(target);
			}
		} finally {
			restorePanel(target);
			switching = false;
		}
	};

	tabs.forEach((tab) => {
		tab.addEventListener('click', () => {
			void selectYear(tab.dataset.yearTab ?? '');
		});
	});

	tablist.addEventListener('keydown', (event) => {
		const currentIndex = tabs.findIndex(
			(tab) => tab.getAttribute('aria-selected') === 'true',
		);
		let nextIndex = -1;
		if (event.key === 'ArrowRight') {
			nextIndex = (currentIndex + 1) % tabs.length;
		} else if (event.key === 'ArrowLeft') {
			nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
		} else if (event.key === 'Home') {
			nextIndex = 0;
		} else if (event.key === 'End') {
			nextIndex = tabs.length - 1;
		}
		if (nextIndex === -1 || nextIndex === currentIndex || tabs.length === 0) return;
		event.preventDefault();
		const next = tabs[nextIndex];
		next.focus();
		void selectYear(next.dataset.yearTab ?? '');
	});
}
