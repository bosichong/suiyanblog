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

	const selectYear = (year: string) => {
		const tab = tabs.find((item) => item.dataset.yearTab === year);
		const target = panels.get(year);
		if (!tab || !target) return;
		if (tab.getAttribute('aria-selected') === 'true') return;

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
	};

	tabs.forEach((tab) => {
		tab.addEventListener('click', () => {
			selectYear(tab.dataset.yearTab ?? '');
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
		selectYear(next.dataset.yearTab ?? '');
	});
}
