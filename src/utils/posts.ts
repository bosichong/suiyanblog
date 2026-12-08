import { getCollection, type CollectionEntry } from 'astro:content';

export type BlogPost = CollectionEntry<'blog'>;

export function isPublishedBlogPost(post: Pick<BlogPost, 'data'>) {
	return post.data.draft !== true;
}

export async function getPublishedBlogPosts(): Promise<BlogPost[]> {
	return getCollection('blog', isPublishedBlogPost);
}
