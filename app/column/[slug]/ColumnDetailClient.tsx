"use client";

import { formatDate } from "@/lib/cms"; // ※ご自身の環境に合わせてパスを確認してください
import Link from "next/link";
import Button from "@/components/ui/Button";
import { PageHeading } from "@/components/ui/PageIntro";

// ==========================================
// 📦 page.tsxから渡されるデータの型を定義
// ==========================================
interface ColumnArticle {
    id: string;
    title: string;
    content: string;
    description?: string;
    metaDescription?: string;
    meta_description?: string;
    publishedAt: string;
    eyecatch?: { url: string; width: number; height: number };
    category?: { category: string; article_type: string };
    author?: string;
}

interface ColumnDetailClientProps {
    article: ColumnArticle;
}

// ==========================================
// 🎨 クライアントコンポーネント本体
// ==========================================
export default function ColumnDetailClient({ article }: ColumnDetailClientProps) {
    if (!article) return <div className="text-center py-20">記事が見つかりませんでした。</div>;

    const imgUrl = article.eyecatch?.url;
    // article_typeが存在しない場合はデフォルトで通常のコラム扱いにする安全対策
    const isNews = article.category?.article_type === "news";

    return (
        <article className="max-w-[860px] mx-auto py-16 px-6 lg:px-0">

            {/* 2. ヘッダーセクション (タイトル → カテゴリ＆日付・著者) */}
            <header className="mb-12">
                <PageHeading
                    title={article.title}
                    description={article.description?.trim() || article.meta_description?.trim() || article.metaDescription?.trim()}
                    centered
                    className="mb-8"
                />

                {/* カテゴリ(左) と 日付・著者(右) を横並びに配置 */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 pb-5">

                    {/* 左側：カテゴリ (少し目立たせるために背景色と丸みを追加) */}
                    <div className="text-gray-700 font-bold text-sm bg-gray-100 px-4 py-1.5 rounded-full border border-gray-200">
                        {article.category?.category || "コラム"}
                    </div>

                    {/* 右側：日付・著者 */}
                    <div className="flex items-center gap-4 text-gray-500 text-sm font-medium">
                        <span>{formatDate(article.publishedAt)}</span>
                        <span className="w-1 h-1 bg-gray-300 rounded-full" />
                        <span>{article.author || "AcadeMina編集部"}</span>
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

            {/* 3. 本文セクション (microCMSから送られてきたHTMLを展開) */}
            <div className="column-content">
                <div dangerouslySetInnerHTML={{ __html: article.content }} />
            </div>

            {/* 4. フッターセクション (戻るボタン) */}
            <footer className="mt-24 pt-10 border-t border-gray-100 text-center">
                <p className="text-gray-400 mb-8 font-medium">最後まで読んでいただきありがとうございます。</p>
                <Button href={isNews ? "/news" : "/column"}>
                    ← {isNews ? "ニュース一覧に戻る" : "コラム一覧に戻る"}
                </Button>
            </footer>
        </article>
    );
}
