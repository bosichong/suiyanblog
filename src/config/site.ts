// 站点基本信息
export const SITE_TITLE = '碎言';
export const SITE_TITLE_EN = 'SuiYan';
export const SITE_DESCRIPTION = '凡真实的，必会相遇。';
export const SITE_AUTHOR = 'J.sky';
export const HOME_POSTS_COUNT = 16;

// 首页 hero 终端寄语（按行逐行打印）
export const HOME_MESSAGE = [
	'数字拼成的碎片，像是一段故障的代码。',
	'AI生成太多虚假的繁荣，',
	'而人生只有一次，真实无法被替代。',
	'凡真实的，必会相遇。',
];

export interface SiteBackgroundConfig {
	enabled: boolean;
	text: string;
	fallbackText: string;
	color: string;
	fontFamily: string;
	fontSize: number;
	baseFontWeight: number;
	activeFontWeight: number;
	cellWidth: number;
	cellHeight: number;
	baseOpacity: number;
	peakOpacity: number;
	activePerRow: number;
	flashDuration: readonly [number, number];
	idleDuration: readonly [number, number];
	glowBlur: number;
	layerOpacity: number;
	maxPixelRatio: number;
}

// 全站字符背景（Canvas）
export const SITE_BACKGROUND_CONFIG: SiteBackgroundConfig = {
	// 总开关；关闭后不会渲染背景层
	enabled: true,
	// 留空时自动使用当前页面标题，也可以固定写成 'suiyan'
	text: 'suiyan.cc',
	fallbackText: 'suiyan',
	// Canvas 颜色和字体均支持 CSS 变量
	color: 'var(--terminal-signal)',
	fontFamily: 'var(--font-mono)',
	fontSize: 28,
	baseFontWeight: 400,
	activeFontWeight: 700,
	// 字符网格的横向与纵向间距（px）
	cellWidth: 17,
	cellHeight: 35,
	// 静态底纹与闪动峰值的透明度
	baseOpacity: 0.01,
	peakOpacity: 1,
	// 每行网格平均参与闪动的字符数
	activePerRow: 0.75,
	// 单次闪动时长范围（秒）
	flashDuration: [1, 3.5],
	// 两次闪动之间的随机等待时间（秒）
	idleDuration: [2, 7],
	// 闪动字符的发光半径（px）
	glowBlur: 16,
	// 整个背景层的透明度
	layerOpacity: 1,
	// 高分屏像素倍率上限，用于控制性能与内存占用
	maxPixelRatio: 2,
};
