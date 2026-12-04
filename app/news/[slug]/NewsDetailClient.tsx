"use client";

import { formatDate, type NewsArticle } from "@/lib/cms";
import Image from "next/image";
import Link from "next/link";
import { PageHeading } from "@/components/ui/PageIntro";

interface NewsDetailClientProps {
    article: NewsArticle;
}

export default function NewsDetailClient({ article }: NewsDetailClientProps) {
    return (
        <main className="mt-20 min-h-screen bg-gray-50/50 pb-24">
            {/* パンくずリスト */}
            <nav className="py-4 px-6 md:px-10 text-xs text-gray-500 bg-white border-b border-gray-100 flex items-center gap-2 overflow-x-auto whitespace-nowrap">
                <Link href="/" className="hover:text-blue-600 font-bold transition-colors">TOP</Link>
                <span>&gt;</span>
                <Link href="/news" className="hover:text-blue-600 font-bold transition-colors">News</Link>
                <span>&gt;</span>
                <span className="font-semibold text-gray-800 truncate max-w-[200px]">{article.title}</span>
            </nav>

            <article className="max-w-[860px] mx-auto pt-10 px-5 md:px-0">
                {/* 🌟 1. ヘッダー：左に黒のアクセントラインを入れた美しいカード */}
                <header className="bg-white p-8 md:p-12 rounded-3xl shadow-sm border border-gray-200 mb-8 relative overflow-hidden">
                    {/* 左側の黒いライン装飾 */}
                    <div className="absolute top-0 left-0 w-2 h-full bg-black"></div>

                    <PageHeading
                        title={article.title}
                        description={article.metaDescription?.trim()}
                        centered
                        className="mb-8"
                    />
                    <div className="flex flex-wrap items-center justify-center gap-4">
                        <time dateTime={article.publishedAt} className="text-gray-500 text-sm font-bold tracking-wide flex items-center gap-2">
                            {/* 時計アイコン */}
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                            {formatDate(article.publishedAt)}
                        </time>
                    </div>
                </header>

                {article.eyecatch?.url && (
                    <div className="relative mb-8 aspect-video overflow-hidden rounded-3xl bg-gray-100">
                        <Image src={article.eyecatch.url} alt="" fill sizes="(max-width: 860px) 100vw, 860px" className="object-cover" />
                    </div>
                )}

                {/* 🌟 2. 本文：白背景のカードにして読みやすさを極限まで高める */}
                <div className="bg-white p-8 md:p-12 rounded-3xl shadow-sm border border-gray-200 mb-16">
                    <div
                        className="text-gray-700 text-[1rem] leading-[2] whitespace-pre-wrap break-words [&_a]:text-accent [&_a]:underline [&_a]:underline-offset-4 [&_a]:font-semibold [&_a:hover]:opacity-70"
                        dangerouslySetInnerHTML={{
                            __html: article.content || "お知らせの内容は現在準備中です。"
                        }}
                    />
                </div>

                {/* 🌟 3. フッター：一覧に戻るリンク（ボタン風） */}
                <footer className="text-center">
                    <Link
                        href="/news"
                        className="action-button inline-flex items-center justify-center gap-3 px-10 py-4 font-bold"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                        ニュース一覧に戻る
                    </Link>
                </footer>
            </article>
        </main>
    );
}
