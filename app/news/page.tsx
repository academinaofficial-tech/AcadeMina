import { getNews, formatDate } from "@/lib/cms";
import type { Metadata } from "next";
import PageIntro from "@/components/ui/PageIntro";

export const metadata: Metadata = {
  title: "お知らせ一覧｜AcadeMinaの最新情報・機能追加・更新情報",
  description:
    "AcadeMinaの最新ニュースや機能追加、コンテンツ更新、重要なお知らせをまとめたページです。サービスの変更点や新着情報をすばやく確認できます。",
};

export default async function NewsListPage() {
    const { contents: newsArticles } = await getNews({ limit: 100 });

    return (
        <main className="mt-20 bg-white min-h-screen pb-24">
            
            <PageIntro title="お知らせ" description="運営からのお知らせ・最新情報" />

            <div className="site-container py-10 md:py-14">
                {newsArticles.length === 0 ? (
                    <div className="text-center text-gray-500 py-20 font-medium">
                        現在、お知らせはありません。
                    </div>
                ) : (
                    <ul className="list-none border-y border-border">
                        {newsArticles.map((news) => (
                            <li key={news.id} className="flex flex-col border-b border-border px-2 py-5 last:border-b-0 md:flex-row md:items-baseline md:px-4">
                                <time dateTime={news.publishedAt} className="mb-2 shrink-0 text-sm font-bold text-gray-500 md:mb-0 md:w-[120px]">
                                    {formatDate(news.publishedAt)}
                                </time>
                                <span className="flex-1 font-bold leading-relaxed text-text md:text-lg">{news.title}</span>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </main>
    );
}
