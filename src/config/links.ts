
// 友链页与博客聚合区块标题描述
export const LINKS_PAGE_TITLE = '记忆碎片';
export const LINKS_PAGE_DESCRIPTION_LEAD = '随机散落在这个世界角落里的思想和意识的碎片。';
export const LINKS_PAGE_DESCRIPTION = `${LINKS_PAGE_DESCRIPTION_LEAD}图标说明：♀＝女性，代码符号＝技术，咖啡杯＝生活，大脑＝思想，点赞＝推荐。`;
export const BLOG_AGGREGATION_TITLE = '信仰聚合';
export const BLOG_AGGREGATION_DESCRIPTION = '发现更多有趣的灵魂。';

export type FriendLink = {
  site_name: string;
  site_url: string;
  // 以下图标标记可以任意组合，按需设为 true
  is_female?: boolean;
  is_tech?: boolean;
  is_life?: boolean;
  is_thought?: boolean;
  is_recommended?: boolean;
};

export type BlogAggregation = {
  site_name: string;
  site_url: string;
  is_recommended?: boolean;
};

// 友链列表
export const LINKS: FriendLink[] = [
  { site_name: '鹅玉', site_url: 'https://eyu.at/', is_female: true, is_tech: true, is_life: true, is_thought: true, is_recommended: true },
  { site_name: '非理勿试', site_url: 'https://www.ntiy.com', is_tech: true, is_life: true, is_thought: true },
  { site_name: 'Cytrogen的个人博客', site_url: 'https://blog.cytrogen.icu/', is_female: true, is_life: true, is_thought: true, is_recommended: true },
  { site_name: '风·影', site_url: 'https://Vind.ink', is_life: true },
  { site_name: 'liWanr', site_url: 'https://liwanr.com', is_tech: true, is_life: true, is_thought: true, is_recommended: true },
  { site_name: '莫比乌斯', site_url: 'https://mobius.blog/', is_thought: true, is_recommended: true },
  { site_name: '太隐', site_url: 'https://wangyurui.com/', is_tech: true, is_thought: true, is_recommended: true },
  { site_name: '水拍石', site_url: 'https://www.leitao.cn/', is_life: true, is_thought: true },
  { site_name: '素生', site_url: 'https://z.arlmy.me', is_life: true, is_thought: true, is_recommended: true },
  { site_name: '阮一峰的网络日志', site_url: 'https://www.ruanyifeng.com/blog', is_tech: true, is_thought: true, is_recommended: true },
  { site_name: '优世界', site_url: 'https://usj.cc', is_tech: true, is_life: true },
  { site_name: '愆伏', site_url: 'https://www.tortorse.com', is_tech: true, is_life: true, is_thought: true },
  { site_name: '枫林灯语', site_url: 'https://blog.mfwt.top', is_tech: true, is_life: true, is_thought: true },
  { site_name: 'Obaby', site_url: 'https://zhongxiaojie.cn', is_female: true, is_tech: true, is_life: true, is_recommended: true },
  { site_name: '崔话记', site_url: 'https://cuixiping.com/', is_life: true, is_thought: true },
  { site_name: 'CC的数字花园', site_url: 'https://cyrus19.cc', is_life: true, is_thought: true },
  { site_name: '秋风于渭水', site_url: 'https://www.tjsky.net', is_tech: true },
  { site_name: '八咫乌', site_url: 'https://www.vergilisme.com', is_tech: true, is_life: true },
  { site_name: '老T博客', site_url: 'https://lawtee.com', is_life: true, is_thought: true },
  { site_name: '一派胡言', site_url: 'https://yipai.me', is_tech: true, is_life: true, is_thought: true },
  { site_name: '理论派', site_url: 'https://sliun.com/', is_thought: true, is_recommended: true },
  { site_name: '揆机', site_url: 'https://pathos.page/', is_thought: true },
  { site_name: '白熊阿丸的小屋', site_url: 'https://blog.bxaw.name', is_life: true, is_thought: true },
  { site_name: 'Yihui Xie', site_url: 'https://yihui.org/cn', is_tech: true, is_life: true },
  { site_name: 'Owen的博客', site_url: 'https://www.owenyoung.com', is_tech: true, is_life: true, is_thought: true },
  { site_name: '映屿', site_url: 'https://www.glowisle.me', is_tech: true, is_life: true, is_thought: true },
  { site_name: 'ScarSu', site_url: 'https://www.scarsu.com', is_female: true, is_tech: true, is_life: true, is_thought: true },
  { site_name: '图灵技术域', site_url: 'http://www.omegaxyz.com', is_tech: true },
  { site_name: 'So!azy', site_url: 'https://blog.solazy.me/', is_life: true, is_thought: true },
  { site_name: 'immarcus', site_url: 'https://immarcus.com/', is_life: true, is_thought: true },
  { site_name: '只是玩玩', site_url: 'https://1900.live/', is_tech: true, is_life: true, is_thought: true },
  { site_name: '姓王者的博客', site_url: 'https://xingwangzhe.fun/', is_tech: true },
  { site_name: '極客死亡計劃', site_url: 'https://www.geedea.pro/', is_tech: true, is_life: true, is_thought: true },
  { site_name: '时歌的博客', site_url: 'https://www.lapis.cafe/', is_tech: true, is_thought: true },
  { site_name: '收錄 · CRIVU', site_url: 'https://cbc688.com/', is_life: true, is_thought: true },
  { site_name: 'LQQ', site_url: 'https://lqq.ai/', is_female: true, is_tech: true, is_thought: true },
  { site_name: '刘果', site_url: 'https://www.liu-guo.com/', is_tech: true, is_life: true, is_thought: true },
  { site_name: '槐序的序章', site_url: 'https://prologue.dev/', is_tech: true, is_thought: true },
  { site_name: '荒野菲克', site_url: 'https://ficor.net/', is_tech: true, is_life: true, is_thought: true },
  { site_name: 'LiMhy_Blog', site_url: 'https://lilog.cn', is_tech: true, is_life: true },
  { site_name: '允赫先森', site_url: 'https://www.3v.hk/', is_tech: true, is_life: true },
  { site_name: '刘郎阁', site_url: 'https://liuz.cn/', is_tech: true, is_life: true },
  { site_name: '土木坛子', site_url: 'https://tumutanzi.com/', is_life: true, is_thought: true },
  { site_name: 'François Baldassari', site_url: 'https://blog.baldassari.me/', is_tech: true, is_life: true, is_thought: true },
  { site_name: '旅行漫记', site_url: 'https://synyan.cn/', is_life: true, is_thought: true },
  { site_name: '智言自语', site_url: 'https://zyzu.top/', is_tech: true, is_life: true },
  { site_name: '倦意博客', site_url: 'https://jyblog.com', is_tech: true, is_life: true, is_thought: true },
  { site_name: "魏文超's Blog", site_url: 'https://www.weiwenchao.com/', is_life: true, is_thought: true },
  { site_name: 'caleb_blog', site_url: 'https://caleb.is-a.dev/blog', is_tech: true },
  { site_name: '陈杨树下', site_url: 'https://www.demochen.com', is_tech: true, is_life: true, is_thought: true },
  { site_name: '流动', site_url: 'https://liudon.com/', is_tech: true, is_life: true, is_recommended: true },
  { site_name: '闪界', site_url: 'https://flashj.cn/', is_tech: true, is_life: true, is_thought: true, is_recommended: true },
  { site_name: '孤斗', site_url: 'https://d-d.design/', is_tech: true, is_life: true },
  { site_name: 'Mayx的博客', site_url: 'https://mabbs.github.io/', is_tech: true, is_recommended: true },
];

// 博客聚合平台
export const BLOG_AGGREGATIONS: BlogAggregation[] = [
  { site_name: 'indi', site_url: 'https://indi.blog/' },
  { site_name: '博友圈', site_url: 'https://www.boyouquan.com' },
  { site_name: 'BlogFinder', site_url: 'https://bf.zzxworld.com', is_recommended: true },
  { site_name: 'BlogsClub', site_url: 'https://www.blogsclub.org/apply.html?inviteCode=8f2cd654', is_recommended: true },
  { site_name: '若梦博客', site_url: 'https://www.rmbk.cc' },
  { site_name: '有个站', site_url: 'https://www.ygz.ink' },
  { site_name: '博客大联盟', site_url: 'https://bo.ke/' },
  { site_name: '笔墨迹', site_url: 'https://bimoji.cn/' },
  { site_name: '你来啦！', site_url: 'https://nilai.la/' },
  { site_name: '十年之约', site_url: 'https://www.foreverblog.cn' },
  { site_name: '博客汇', site_url: 'https://bloghui.com/' },
  { site_name: '中文博客琅琊榜', site_url: 'https://github.com/qianguyihao/blog-list' },
  { site_name: '博客雷达', site_url: 'https://rss.nooj.cn/welcome' },
  { site_name: 'Ye Olde Blogroll', site_url: 'https://blogroll.org/' },
  { site_name: 'Blogosphere', site_url: 'https://blogosphere.app/' },
  { site_name: 'PersonalSit.es', site_url: 'https://personalsit.es/' },
  { site_name: 'Bear Blog', site_url: 'https://bearblog.dev/discover/' },
  { site_name: '聚合阅读', site_url: 'https://lilog.cn/is/index.php' },
  { site_name: 'Amber 琥珀', site_url: 'https://amber.pub/' },
];

// 友链页提示
export const LINKS_NOTICE = '本站不接受任何主动链接交换的请求，本页面的链接均为站长个人喜好。—— J.sky';
