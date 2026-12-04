import { MetadataRoute } from 'next';
import { getArticles } from '@/lib/cms';
import { prisma } from '@/lib/prisma';

async function getAllContents<T>(getPage: (options: { limit: number; offset: number }) => Promise<{ contents: T[]; totalCount: number }>) {
    const limit = 100;
    const contents: T[] = [];
    for (let offset = 0; ; offset += limit) {
        const page = await getPage({ limit, offset });
        contents.push(...page.contents);
        if (page.contents.length === 0 || offset + limit >= page.totalCount) return contents;
    }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = 'https://www.academina.com';

    // ==========================================
    // 1. 固定ページ
    // ==========================================
    const staticPaths = [
        '',
        '/exam-store',
        '/column',
        '/news',
        '/story',
        '/contact',
        '/legal',
    ];

    const staticPages = staticPaths.map((route) => ({
        url: `${baseUrl}${route}`,
        lastModified: new Date("2026-04-02"),
        changeFrequency: 'weekly' as const,
        priority: route === '' ? 1.0 : 0.8,
    }));

    // ==========================================
    // 2. 動的ページ（microCMSから取得する記事ページ）
    // ==========================================
    const [articles, exams] = await Promise.all([
        getAllContents(getArticles),
        prisma.exam.findMany({ select: { id: true, updatedAt: true } }),
    ]);

    const articlePages: MetadataRoute.Sitemap = articles.flatMap(article => {
        const type = article.category?.article_type;
        const categoryName = article.category?.name?.toLowerCase();
        if (type === 'news' || categoryName === 'news' || article.subcategory === 'NEWS') return [];

        const section = type === 'story' || categoryName === 'story' || categoryName === '合格体験記' ? 'story' : 'column';
        return [{
            url: `${baseUrl}/${section}/${encodeURIComponent(article.slug || article.id)}`,
            lastModified: new Date(article.updatedAt || article.publishedAt),
            changeFrequency: 'monthly' as const,
            priority: 0.6,
        }];
    });

    // 商材詳細ページ
    const examPages: MetadataRoute.Sitemap = exams.map((exam) => ({
        url: `${baseUrl}/exam/product/${exam.id}`,
        lastModified: exam.updatedAt,
        changeFrequency: 'monthly' as const,
        priority: 0.7,
    }));

    return [...staticPages, ...articlePages, ...examPages];
}
