export interface ArchiveTerminalStats {
	siteTitle: string;
	runningDays: number;
	postCount: number;
	totalCharacters: number;
	averageCharacters: number;
	averagePostsPerMonth: number;
	yearCount: number;
	activeMonthCount: number;
	tagCount: number;
	firstPostDate: string | null;
	latestPostDate: string | null;
}

export interface ArchiveSearchPost {
	title: string;
	description: string;
	tags: string[];
	url: string;
	date: string;
}

export interface TerminalSiteConfig {
	site: {
		title: string;
		titleEn: string;
		description: string;
		author: string;
		url: string;
		rss: string;
	};
	links: {
		title: string;
		description: string;
		notice: string;
		items: { name: string; url: string; female: boolean }[];
	};
	blogroll: {
		title: string;
		description: string;
		items: { name: string; url: string }[];
	};
	projects: {
		title: string;
		description: string;
		items: {
			name: string;
			description: string;
			techStack: string[];
			repos: { label: string; url: string }[];
			demoUrl?: string;
		}[];
	};
	social: { name: string; url: string }[];
	about: {
		meTitle: string;
		meItems: string[];
		nowTitle: string;
		nowItems: string[];
	};
	sponsor: {
		title: string;
		description: string;
		code: string;
		records: {
			name: string;
			amount: string;
			date: string;
			message: string;
		}[];
	};
}

const pad = (value: number) => String(value).padStart(2, '0');

export function formatTerminalDate(date: string | Date) {
	const value = typeof date === 'string' ? new Date(date) : date;
	return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
}

export function formatTerminalDateLong(date: string | Date | null) {
	if (!date) return '暂无';
	const value = typeof date === 'string' ? new Date(date) : date;
	return `${value.getFullYear()}年${value.getMonth() + 1}月${value.getDate()}日`;
}

export function formatScanOutput(stats: ArchiveTerminalStats) {
	return [
		`${stats.siteTitle} 已经运行了 ${stats.runningDays} 天，发布了 ${stats.postCount} 篇文章，共 ${stats.totalCharacters} 字。`,
		'',
		`最早发布于 ${formatTerminalDateLong(stats.firstPostDate)}，最近更新于 ${formatTerminalDateLong(stats.latestPostDate)}`,
		'',
		`平均每篇  ${stats.averageCharacters} 字`,
		`月均发布  ${stats.averagePostsPerMonth} 篇`,
		`时间跨度  ${stats.yearCount} 年`,
		`有效月份  ${stats.activeMonthCount} 个月`,
		`标签数量  ${stats.tagCount} 个`,
		`累计字数  ${stats.totalCharacters} 字`,
	].join('\n');
}

export const TERMINAL_HELP_TEXT = [
	'可用命令',
	'  ls [年份|年月]  查看文章年份列表，或某一年 / 某个月的文章，例：ls 2026',
	'  find <关键词>   在标题、描述、标签中搜索文章，例：find 博客',
	'  info            查看站点基本信息',
	'  about           查看关于站长',
	'  fuck?           查看站长在干嘛',
	'  links [关键词]  查看友链列表，可按名称或网址筛选（支持单字）',
	'  blogroll [词]   查看博客聚合平台列表，可按名称或网址筛选（支持单字）',
	'  projects [词]   查看开源项目列表，按项目名称筛选',
	'  contact         查看联系方式与社交链接',
	'  rss             查看 RSS 订阅地址',
	'  coffee          请站长喝咖啡（查看赞赏支持与赞赏记录）',
	'  neofetch        查看站点终端系统信息',
	'  today           查看历史上的今天发布的文章',
	'  matrix          来一场绿色字符雨',
	'  linkle          猜友链 · 记忆大考验',
	'  help [命令]     显示帮助',
	'  clear           清空终端输出',
	'  Boom            千万不要输入这个命令！！！',
	'',
	'提示：输入命令时会显示补全提示，↑/↓ 或 Tab 切换候选；按回车先补全，再次回车才执行。',
	'      点击文章条目会在新窗口打开；带序号列表可输入序号打开链接，按 Esc 或输入 0 退出。',
].join('\n');
