// Place any global data in this file.
// You can import this data from anywhere in your site by using the `import` keyword.

// 博客基本信息
export const SITE_TITLE = '碎言';
export const SITE_TITLE_EN = 'SuiYan';
export const SITE_DESCRIPTION = '「代码构造秩序，故障揭示真实。算法推演世界，信仰重构未来。」';
export const SITE_AUTHOR = 'J.sky';
export const HOME_POSTS_COUNT = 16;

// 页面标题和描述
export const LINKS_PAGE_TITLE = '记忆碎片';
export const LINKS_PAGE_DESCRIPTION = '随机散落在这个世界角落里的意识与思想的碎片。';
export const BLOG_AGGREGATION_TITLE = '信仰聚合';
export const BLOG_AGGREGATION_DESCRIPTION = '发现更多有趣的灵魂。';
export const PROJECTS_PAGE_TITLE = '源代码';
export const PROJECTS_PAGE_DESCRIPTION = '一些并不完整的代码，用途不一，努力重构中。';

// 赞赏页面配置
export const SPONSOR_CONFIG = {
  title: '赞赏支持',
  description: `如果我的文章对你有帮助，或者你就是钱多得没地方花——欢迎请我喝杯咖啡，或者给我家那位"四脚吞金兽"续点口粮。

☕ 一杯咖啡 = 我代码写得飞起，bug 退散，头发还能再撑一阵
🐕 一份狗粮 = 我家狗子终于闭嘴了，我也能在半夜安静敲键盘，不用跟它对嚎

你的每一分打赏，都在阻止我转行去送外卖。大恩不言谢，祝你代码永无报错，摸鱼不被抓包！`,
  sponsorCode: 'https://www.suiyan.cc/assets/images/zs.jpg',
  records: [
    { name: '熬夜可乐xiong', amount: '¥6.66', date: '2026-01-02', message: '新年快乐！' },
    { name: '密斯特Li', amount: '¥1.8', date: '2025-11-20', message: '坚持写博客不容易，支持一下' },
    { name: 'yyf520', amount: '¥1.23', date: '2025-05-12', message: '加油' },
    { name: '匿名', amount: '¥18.88', date: '2025-01-05', message: '支持!' },
    { name: '豆子', amount: '¥5', date: '2024-12-15', message: '感谢博主分享' },
    { name: 'Zzxlb', amount: '¥1.99', date: '2024-11-08', message: '...123' }
  ]
};


// 导航菜单项
export const MENU_ITEMS = [
  { name: 'Home', href: '/', icon: 'home' },
  // { name: 'Tags', href: '/tags', icon: 'tag' },
  { name: 'Links', href: '/links', icon: 'link-variant' },
  { name: 'About', href: '/about', icon: 'information-outline' },
];

// 链接
export const LINKS = [
  { site_name: '鹅玉', site_url: 'https://eyu.at/', is_female: true },
  { site_name: '非理勿试', site_url: 'https://www.ntiy.com' },
  { site_name: 'Cytrogen的个人博客', site_url: 'https://blog.cytrogen.icu/', is_female: true },
  { site_name: '风·墨', site_url: 'https://Vind.ink' },
  { site_name: 'liWanr', site_url: 'https://liwanr.com' },
  { site_name: '莫比乌斯', site_url: 'https://mobius.blog/' },
  { site_name: '太隐', site_url: 'https://wangyurui.com/' },
  { site_name: '水拍石', site_url: 'https://www.leitao.cn/' },
  { site_name: '素生', site_url: 'https://z.arlmy.me' },
  { site_name: '阮一峰的网络日志', site_url: 'https://www.ruanyifeng.com/blog' },
  { site_name: '优世界', site_url: 'https://usj.cc' },
  { site_name: '愆伏', site_url: 'https://www.tortorse.com' },
  { site_name: '枫林灯语', site_url: 'https://blog.mfwt.top' },
  { site_name: 'Obaby', site_url: 'https://zhongxiaojie.com', is_female: true },
  { site_name: 'CC的数字花园', site_url: 'https://cyrus19.cc' },
  { site_name: '秋风于渭水', site_url: 'https://www.tjsky.net' },
  { site_name: '八咫乌', site_url: 'https://www.vergilisme.com' },
  { site_name: '老T博客', site_url: 'https://lawtee.com' },
  { site_name: '一派胡言', site_url: 'https://yipai.me' },
  { site_name: '理论派', site_url: 'https://sliun.com/' },
  { site_name: '揆机', site_url: 'https://pathos.page/' },
  { site_name: '白熊阿丸的小屋', site_url: 'https://blog.bxaw.name' },
  { site_name: 'Yihui Xie', site_url: 'https://yihui.org/cn' },
  { site_name: 'Owen的博客', site_url: 'https://www.owenyoung.com' },
  { site_name: '映屿', site_url: 'https://www.glowisle.me' },
  { site_name: 'ScarSu', site_url: 'https://www.scarsu.com', is_female: true },
  { site_name: '图灵技术域', site_url: 'http://www.omegaxyz.com' },
  { site_name: 'So!azy', site_url: 'https://blog.solazy.me/' },
  { site_name: 'immarcus', site_url: 'https://immarcus.com/' },
  { site_name: '只是玩玩', site_url: 'https://1900.live/' },
  { site_name: '姓王者的博客', site_url: 'https://xingwangzhe.fun/' },
  { site_name: '極客死亡計劃', site_url: 'https://www.geedea.pro/' },
  { site_name: '时歌的博客', site_url: 'https://www.lapis.cafe/' },
  { site_name: '收錄 · CRIVU', site_url: 'https://cbc688.com/' },
  { site_name: 'LQQ', site_url: 'https://lqq.ai/', is_female: true },
  { site_name: '刘果', site_url: 'https://www.liu-guo.com/' },
  { site_name: '槐序的序章', site_url: 'https://prologue.dev/' },
  { site_name: '荒野菲克', site_url: 'https://ficor.net/' },
  { site_name: 'LiMhy_Blog', site_url: 'https://lilog.cn' },
  { site_name: '允赫先森', site_url: 'https://www.3v.hk/' },
  { site_name: '刘郎阁', site_url: 'https://liuz.cn/' },
  { site_name: '土木坛子', site_url: 'https://tumutanzi.com/' },
  { site_name: 'François Baldassari', site_url: 'https://blog.baldassari.me/' },
  { site_name: '旅行漫记', site_url: 'https://synyan.cn/' },
  { site_name: '智言自语', site_url: 'https://zyzu.top/' },
  { site_name: '倦意博客', site_url: 'https://jyblog.com' },
  { site_name: "魏文超's Blog", site_url: 'https://www.weiwenchao.com/' },
  { site_name: 'caleb_blog', site_url: 'https://caleb.is-a.dev/blog' },
  { site_name: '陈杨树下', site_url: 'https://www.demochen.com' },
  { site_name: '流动', site_url: 'https://liudon.com/' },
];

// 博客聚合平台
export const BLOG_AGGREGATIONS = [
  { site_name: 'indi', site_url: 'https://indi.blog/' },
  { site_name: '博友圈', site_url: 'https://www.boyouquan.com' },
  { site_name: 'BlogFinder', site_url: 'https://bf.zzxworld.com' },
  { site_name: 'BlogsClub', site_url: 'https://www.blogsclub.org/apply.html?inviteCode=8f2cd654' },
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
];

// 开源项目列表
export const PROJECTS = [
  {
    name: 'PrimarySchoolMathematics',
    description: '孩子上小学一年级了，加减乘除的口算就要开始练习了，利用Python开发了一套自动生成小学生口算题的小应用。支持设置各算数项和结果的取值范围、多步运算符号、生成求结果或求算数项的算式，最多支持3步算式题。',
    repoUrls: [
      { label: 'GitHub', url: 'https://github.com/bosichong/PrimarySchoolMathematics' },
      { label: 'Gitee', url: 'https://gitee.com/J_Sky/PrimarySchoolMathematics' },
    ],
    demoUrl: 'https://www.suiyan.cc/demo/psm',
    techStack: ['Python', 'JavaScript', 'Vue.js'],
    relatedPosts: ['83', '101', '20241107085752', '20201202155245'],
  },
  {
    name: 'BabyLog',
    description: '岁月如风，唯有此忆。一款用来记录孩子成长过程的日记应用，那年今天、全文搜索、身高体重图表展示，支持多个宝贝和多位家长共同记录。前后端分离架构，已维护12年。',
    repoUrls: [
      { label: 'GitHub', url: 'https://github.com/bosichong/BabyLog' },
      { label: 'Gitee', url: 'https://gitee.com/J_Sky/BabyLog' },
    ],
    techStack: ['JavaScript', 'Express.js', 'Next.js', 'SQLite', 'Vue.js'],
    relatedPosts: ['20250302060242'],
  },
  {
    name: 'suiyanblog',
    description: '基于 Astro 构建的个人博客系统，支持 Markdown 写作、RSS 订阅、标签分类、全文搜索、评论系统、多主题切换等功能。当前你所看到的网站就是这个项目的产物。',
    repoUrls: [
      { label: 'GitHub', url: 'https://github.com/bosichong/suiyanblog' },
      { label: 'Gitee', url: 'https://gitee.com/J_Sky/suiyan' },
    ],
    demoUrl: 'https://www.suiyan.cc',
    techStack: ['Astro', 'TypeScript', 'Tailwind CSS'],
    relatedPosts: ['20260312073320', '20241016221206', '20240729222957'],
  },
  {
    name: 'python_rss_subscription',
    description: '使用 Python 结合 feedparser 模块编写的图形化私人 RSS 订阅阅读器。支持多源订阅、并发采集、本地缓存、已读状态持久化与采集失败记录，单击预览即标记已读，界面简洁，适合 RSS 订阅爱好者。',
    repoUrls: [
      { label: 'GitHub', url: 'https://github.com/bosichong/python_rss_subscription' },
    ],
    techStack: ['Python'],
    relatedPosts: ['20260107012506', '20230729151214', '20260113104932'],
  },
  {
    name: 'PyKeyBoardFairy',
    description: 'Python 编写的简单版键盘精灵，可以模拟键盘和鼠标操作，替代游戏中的卡键盘和鼠标宏。轻量易用，适合需要自动化按键操作的场景。',
    repoUrls: [
      { label: 'GitHub', url: 'https://github.com/bosichong/PyKeyBoardFairy' },
    ],
    techStack: ['Python'],
    relatedPosts: ['20210521155450', '20260113104932'],
  },
  {
    name: 'flash-thoughts',
    description: '随手记录灵感闪念，像备忘录一样简单，像日记一样有序。一个 OpenClaw 技能，支持语音输入，快速捕捉稍纵即逝的想法。',
    repoUrls: [
      { label: 'GitHub', url: 'https://github.com/bosichong/flash-thoughts' },
    ],
    techStack: ['Python'],
    relatedPosts: ['20260320113900'],
  },
  {
    name: 'edge-tts_tk_gui',
    description: '基于 Microsoft Edge TTS API 的图形化文字转语音工具，使用 Python 和 Tkinter 开发。支持多种语音和音色选择、批量文本转语音、自定义语速和音调等参数。',
    repoUrls: [
      { label: 'GitHub', url: 'https://github.com/bosichong/edge-tts_tk_gui' },
    ],
    techStack: ['Python'],
    relatedPosts: ['20260226080637'],
  },
  {
    name: 'Godot_tutorial',
    description: 'Godot 4 实用视频教程中文版的配套代码仓库，涵盖 GDScript、信号系统、碰撞检测、瓦片地图、补间动画等核心知识点，适合新手入门和进阶学习。',
    repoUrls: [
      { label: 'GitHub', url: 'https://github.com/bosichong/Godot_tutorial' },
      { label: 'Gitee', url: 'https://gitee.com/J_Sky/Godot_tutorial' },
    ],
    demoUrl: 'https://www.bilibili.com/video/BV1cmqvBZEW4',
    techStack: ['GDScript'],
    relatedPosts: ['20260118111831', '20251230122510', '20251114010459', '20251201013459', '20251203012735'],
  },
  {
    name: 'PyDirectoryComparison',
    description: '基于 Python、Tkinter 构建的可视化目录文件同步工具，支持双向同步、文件比较、预览模式、智能冲突检测等功能。适用于照片备份、文档同步、数据迁移等场景。',
    repoUrls: [
      { label: 'GitHub', url: 'https://github.com/bosichong/PyDirectoryComparison' },
      { label: 'Gitee', url: 'https://gitee.com/J_Sky/PyDirectoryComparison' },
    ],
    techStack: ['Python'],
    relatedPosts: ['49', '20260120142316'],
  },
  {
    name: 'pte_test',
    description: '化学元素周期表测试应用，基于 Vite + React + TypeScript 构建。包含全部118个化学元素，支持中英文双向测试，随机出题，实时反馈答题结果并统计正确率。',
    repoUrls: [
      { label: 'GitHub', url: 'https://github.com/bosichong/pte_test' },
    ],
    techStack: ['TypeScript', 'React', 'Vite'],
    relatedPosts: ['20260113104932'],
  },
  {
    name: 'jianceen',
    description: '基于 Next.js 构建的在线考试平台，支持创建、管理和参加各种类型的考试。提供题库 JSON 管理、答题时间控制、自动评分等功能，适合学习成果检测。',
    repoUrls: [
      { label: 'GitHub', url: 'https://github.com/bosichong/jianceen' },
      { label: 'Gitee', url: 'https://gitee.com/J_Sky/jianceen' },
    ],
    techStack: ['JavaScript', 'Next.js', 'Tailwind CSS'],
  },
  {
    name: 'Matrix',
    description: '黑客帝国矩阵字符雨 JavaScript 代码生成器，支持自定义字符、颜色、速度、密度等参数，生成炫酷的 Matrix 风格动画效果。',
    repoUrls: [
      { label: 'GitHub', url: 'https://github.com/bosichong/Matrix' },
    ],
    demoUrl: 'https://www.suiyan.cc/matrix/index.html',
    techStack: ['JavaScript', 'Vue.js'],
    relatedPosts: ['20230607211438', '20230612091630', '77'],
  },
  {
    name: 'Link-Validator',
    description: '检测对方网站友情链接页面是否添加了自己网站链接的 JavaScript 脚本。支持 Node.js 运行，自动爬取指定 URL 并验证友链是否存在。',
    repoUrls: [
      { label: 'GitHub', url: 'https://github.com/bosichong/Link-Validator' },
    ],
    techStack: ['JavaScript', 'Node.js'],
    relatedPosts: ['20230508090813'],
  },
  {
    name: 'JianCe',
    description: '简测 - 一个简单易用的在线答题应用，支持单选题、多选题、判断题、简答题四种题型，适合检验学习成果。可自定义题库，支持答题计时和错题回顾。',
    repoUrls: [
      { label: 'GitHub', url: 'https://github.com/bosichong/JianCe' },
      { label: 'Gitee', url: 'https://gitee.com/J_Sky/jiance' },
    ],
    demoUrl: 'https://suiyan.cc/demo/jiance/',
    techStack: ['Vue.js', 'Naive UI', 'Pinia'],
    relatedPosts: ['20230424194612'],
  },
  {
    name: 'MyDjangoBlog',
    description: '基于 Django 框架构建的个人博客系统，支持 Markdown 写作、文章分类、后台管理、分页等功能。曾运行于 17python.com，是 Django 学习入门的参考项目。',
    repoUrls: [
      { label: 'GitHub', url: 'https://github.com/bosichong/MyDjangoBlog' },
    ],
    techStack: ['Python', 'Django', 'SQLite'],
    relatedPosts: ['4'],
  },
  {
    name: 'WordTest',
    description: '基于 Django 构建的小学生英文单词背写检测考试系统。支持自定义题库、在线考试、成绩记录、错题分析等功能，帮助孩子掌握单词拼写。',
    repoUrls: [
      { label: 'GitHub', url: 'https://github.com/bosichong/WordTest' },
      { label: 'Gitee', url: 'https://gitee.com/J_Sky/WordTest' },
    ],
    techStack: ['Python', 'Django'],
    relatedPosts: ['103'],
  },
];

// 社交媒体链接
export const SNS_LINKS = [
  {
    name: 'GitHub',
    url: 'https://github.com/bosichong',
    icon: 'mdi:github'
  },
  {
    name: 'Projects',
    url: '/projects',
    icon: 'mdi:folder-open',
    target: '_self'
  },
  {
    name: 'Email',
    url: 'mailto:285911@gmail.com',
    icon: 'mdi:email'
  },
  {
    name: 'Mastodon',
    url: 'https://mastodon.social/@J_sky',
    icon: 'mdi:mastodon'
  },
  {
    name: 'RSS',
    url: '/feed.xml',
    icon: 'simple-icons:rss'
  }
];

// 评论系统配置
export const COMMENTS_CONFIG = {
  // 全站评论开关：设为 true 时关闭所有文章的评论。
  // 单篇文章也可以在 frontmatter 中设置 comments: false 单独关闭。
  disabled: false,
  twikoo: {
    envId: 'https://twikoo.suiyan.cc/.netlify/functions/twikoo',
  },
  // 评论关闭时的提示文案：全站关闭与单篇文章关闭分别配置，便于单独修改
  closedNotices: {
    // 全站关闭（COMMENTS_CONFIG.disabled = true）时展示
    siteWide: {
      title: '评论功能已关闭',
      description: '本站暂不开放评论。',
    },
    // 单篇文章关闭（frontmatter 中 comments: false）时展示
    post: {
      title: '评论功能已关闭',
      description: '本篇文章暂不开放评论。',
    },
  },
};

