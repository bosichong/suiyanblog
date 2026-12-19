const { chromium } = require('playwright');

(async () => {
	const browser = await chromium.launch({ executablePath: '/home/bosi/.cache/ms-playwright/chromium-1217/chrome-linux64/chrome' });
	const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
	const errors = [];
	page.on('pageerror', (e) => errors.push(String(e)));
	page.on('console', (m) => {
	if (m.type() === 'error') errors.push(m.text());
	if (m.text().includes('[hero-terminal]')) console.log('LOG:', m.text());
});

	await page.goto('http://localhost:4321/', { waitUntil: 'domcontentloaded' });

	for (let i = 0; i < 24; i++) {
		await page.waitForTimeout(1000);
		const state = await page.evaluate(() => {
			const root = document.documentElement.className;
			const hero = document.querySelector('.hero');
			const terminal = document.querySelector('[data-hero-terminal]');
			const output = document.querySelector('[data-terminal-output]');
			return {
				root,
				heroClass: hero?.className,
				terminalHidden: terminal?.hidden,
				lines: output?.childElementCount ?? 0,
				firstLine: output?.firstElementChild?.textContent?.slice(0, 20) ?? '',
				heroVisible: hero ? getComputedStyle(hero).opacity : null,
			};
		});
		console.log(`t=${i + 1}s`, JSON.stringify(state));
	}
	console.log('ERRORS:', errors.length ? errors : 'none');
	await browser.close();
})();
