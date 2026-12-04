"use client";

import { useUser } from "@clerk/nextjs";
import { formatDate } from "@/lib/cms";
import Link from "next/link";
import Button from "@/components/ui/Button";
import { PageHeading } from "@/components/ui/PageIntro";

interface StoryDetailClientProps {
    article: any;
}

export default function StoryDetailClient({ article }: StoryDetailClientProps) {
    const { isSignedIn, isLoaded } = useUser();

    if (!article) return <div className="text-center py-20">体験記が見つかりませんでした。</div>;

    const imgUrl = article.eyecatch?.url;
    // 登録・ログイン後にこの記事へ戻ってこられるようにする
    const returnTo = encodeURIComponent(`/story/${article.slug || article.id}`);
    // 💡 体験記用の大学データを抽出
    const school = article.school_info || article;

    // 未ログイン時はサーバー側（page.tsx）で本文が冒頭だけに切られて届く
    const fullContent = article.content || "";
    const previewContent = fullContent;

    return (
        <article className="max-w-[860px] mx-auto py-16 px-6 lg:px-0">

            {/* 2. ヘッダーセクション (タイトル → カテゴリ＆日付・著者) */}
            {/* 2. ヘッダーセクション (タイトル → 大学情報 ＆ 日付・著者) */}
            <header className="mb-12">
                <PageHeading
                    title={article.title}
                    description={article.description?.trim() || article.meta_description?.trim() || article.metaDescription?.trim()}
                    centered
                    className="mb-8"
                />

                {/* 大学情報(左) と 日付・著者(右) を横並びに配置 */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-5">

                    {/* 左側：大学情報 */}
                    <div className="flex flex-wrap items-center gap-3">
                        {/* 🎓 合格体験記ならではの「大学・専攻バッジ」 */}
                        {school.university && (
                            <div className="text-gray-700 font-bold text-sm bg-gray-100 px-4 py-1.5 rounded-full border border-gray-200 flex items-center gap-2">
                                <span>🎓 {school.university}</span>
                                {school.faculty && <span className="text-gray-400">|</span>}
                                {school.faculty && <span>{school.faculty}</span>}
                                {school.major && <span className="text-gray-400">|</span>}
                                {school.major && <span>{school.major}</span>}
                            </div>
                        )}
                    </div>

                    {/* 右側：日付・著者 */}
                    <div className="flex items-center gap-4 text-gray-500 text-sm font-medium">
                        <span>{formatDate(article.publishedAt)}</span>
                        <span className="w-1 h-1 bg-gray-300 rounded-full" />
                        <span>{article.author || "合格体験記"}</span>
                    </div>
                </div>
            </header>

            {/* アイキャッチ画像 */}
            {imgUrl && (
                <div className="mb-8 -mx-6 lg:-mx-10">
                    <img
                        src={imgUrl}
                        alt={article.title}
                        className="w-full h-auto max-h-[500px] bg-gray-100 rounded-3xl shadow-md object-cover"
                    />
                </div>
            )}

            {/* Content Section */}
            {isLoaded && !isSignedIn ? (
                /* 未ログイン：最初のH2タイトルまで + フェード */
                <div className="relative column-content">
                    <div dangerouslySetInnerHTML={{ __html: previewContent }} />
                    <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-white to-transparent" />
                </div>
            ) : (
                /* ログイン済み：全文 */
                <div className="column-content">
                    <div dangerouslySetInnerHTML={{ __html: fullContent }} />
                </div>
            )}

            {/* 未ログイン時の登録CTA */}
            {isLoaded && !isSignedIn && (
                <div className="mt-4 pb-10 text-center">
                    <p className="text-gray-500 text-sm mb-4">続きを読むには会員登録が必要です</p>
                    <div className="flex flex-col sm:flex-row gap-3 justify-center">
                        <Link
                            href={`/account/signup?redirect_url=${returnTo}`}
                            className="action-button inline-block px-10 py-3 font-bold"
                        >
                            無料で会員登録する
                        </Link>
                        <Link
                            href={`/account/login?redirect_url=${returnTo}`}
                            className="action-button inline-block px-10 py-3 font-bold"
                        >
                            ログイン
                        </Link>
                    </div>
                </div>
            )}

            <footer className="mt-24 pt-10 border-t border-gray-100 text-center">
                <p className="text-gray-400 mb-8 font-medium">最後まで読んでいただきありがとうございます。</p>
                <Button href="/story">
                    ← 体験記一覧に戻る
                </Button>
            </footer>
        </article>
    );
}
