interface BlogStatsPost {
	data: {
		time: string;
		tags?: readonly string[];
		draft?: boolean;
	};
	body?: string;
}

export function calculateBlogStats<T extends BlogStatsPost>(posts: T[], now = new Date()) {
	const nowTime = now.getTime();
	const publishedPosts = posts
		.filter(
			(post) =>
				post.data.draft !== true &&
				new Date(post.data.time).getTime() <= nowTime,
		)
		.sort(
			(a, b) =>
				new Date(a.data.time).valueOf() - new Date(b.data.time).valueOf(),
		);

	const firstPostDate = publishedPosts[0]
		? new Date(publishedPosts[0].data.time)
		: null;
	const latestPost = publishedPosts.at(-1);
	const latestPostDate = latestPost ? new Date(latestPost.data.time) : null;
	const runningDays = firstPostDate
		? Math.max(0, Math.floor((nowTime - firstPostDate.getTime()) / 86_400_000))
		: 0;
	const totalCharacters = publishedPosts.reduce((total, post) => {
		const body = post.body?.replace(/\s/g, '') ?? '';
		return total + Array.from(body).length;
	}, 0);

	const years = new Set<number>();
	const months = new Set<string>();
	const tags = new Set<string>();
	publishedPosts.forEach((post) => {
		const date = new Date(post.data.time);
		years.add(date.getFullYear());
		months.add(`${date.getFullYear()}-${date.getMonth() + 1}`);
		post.data.tags?.forEach((tag) => tags.add(tag));
	});

	const postCount = publishedPosts.length;
	const activeMonthCount = months.size;

	return {
		publishedPosts,
		postCount,
		runningDays,
		totalCharacters,
		averageCharacters:
			postCount > 0 ? Math.round(totalCharacters / postCount) : 0,
		averagePostsPerMonth:
			activeMonthCount > 0
				? Number((postCount / activeMonthCount).toFixed(1))
				: 0,
		firstPostDate,
		latestPostDate,
		yearCount: years.size,
		activeMonthCount,
		tagCount: tags.size,
	};
}
