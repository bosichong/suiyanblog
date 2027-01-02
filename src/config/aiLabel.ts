// AI 创作等级标识配置
export interface AILabelLevel {
	level: number;
	code: string;
	name: string;
	description: string;
}

export const AI_LABEL_LEVELS: AILabelLevel[] = [
	{
		level: 0,
		code: 'HAND',
		name: '手写',
		description: '每一个字都由作者亲手敲出，AI不参与创作。',
	},
	{
		level: 1,
		code: 'FIX',
		name: '修正',
		description: '人类生成内容，AI负责修正文字、语法错误。',
	},
	{
		level: 2,
		code: 'POLISH',
		name: '润色',
		description: '核心由作者创建，AI辅助完成文章的润色、排版、优化。',
	},
	{
		level: 3,
		code: 'DUET',
		name: '协奏',
		description: '人与AI共创，互相启发。',
	},
	{
		level: 4,
		code: 'AUTO',
		name: '自动',
		description: 'AI主导生成，人类审核。',
	},
	{
		level: 5,
		code: 'AUTO+',
		name: '自主',
		description: '完全由AI独立创作，无人工参与。',
	},
];

export const AI_LABEL_CONFIG = {
	eyebrow: 'AI LABEL / 创作等级标识',
	title: 'AI 创作等级标识',
	description: '本站所有文章均标注 AI 创作等级，让读者清楚了解每篇文章的创作方式。',
	scaleStart: 'HAND / 人类主导',
	scaleEnd: 'AUTO+ / AI 自主',
	levels: AI_LABEL_LEVELS,
};
