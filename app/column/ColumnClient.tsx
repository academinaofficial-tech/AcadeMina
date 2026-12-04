"use client";

import { useState } from "react";
import Link from "next/link";
import { formatDate } from "@/lib/cms";

interface ColumnClientProps {
    initialArticles: any[];
    featuredArticle: any | null;
}

function ArticleSummary({ description, metaDescription, className }: {
    description?: string | null;
    metaDescription?: string | null;
    className: string;
}) {
    const summary = description?.trim() || metaDescription?.trim();
    return summary ? <p className={className}>{summary}</p> : null;
}

export default function ColumnClient({ initialArticles, featuredArticle }: ColumnClientProps) {
    const [articles, setArticles] = useState(initialArticles);
    const [selectedCategory, setSelectedCategory] = useState("all");

    const dynamicCategories = Array.from(
        new Set(initialArticles.map(a => a.category?.category).filter(Boolean))
    ) as string[];

    const categories = ["all", ...dynamicCategories];

    const filterByCategory = (cat: string) => {
        setSelectedCategory(cat);
        if (cat === "all") {
            setArticles(initialArticles);
        } else {
            const filtered = initialArticles.filter(a => a.category?.category === cat);
            setArticles(filtered);
        }
    };

    return (
        <div className="site-container py-10 md:py-14">
            {featuredArticle && (
                <div className="mb-12 md:mb-16">
                    <h2 className="mb-5 border-b-2 border-navy pb-3 text-2xl font-extrabold">最新の記事</h2>
                    <Link href={`/column/${featuredArticle.slug || featuredArticle.id}`} className="group block no-underline text-inherit">
                        <div className="editorial-card grid overflow-hidden md:grid-cols-2">
                            <div
                                className="min-h-52 bg-surface bg-cover bg-center md:min-h-[300px]"
                                style={{ backgroundImage: `url("${featuredArticle.eyecatch?.url || '/images/exam.png'}")` }}
                            />
                            <div className="flex flex-col justify-center p-6 md:p-9">
                                <h3 className="mb-4 text-2xl leading-tight font-extrabold group-hover:text-accent md:text-3xl">{featuredArticle.title}</h3>
                                <ArticleSummary
                                    description={featuredArticle.description}
                                    metaDescription={featuredArticle.metaDescription}
                                    className="text-gray-500 leading-relaxed mb-6 line-clamp-3"
                                />
                                <div className="text-sm text-gray-400 font-medium">
                                    {formatDate(featuredArticle.publishedAt)} / {featuredArticle.category?.category}
                                </div>
                            </div>
                        </div>
                    </Link>
                </div>
            )}

            <div className="border-t border-border pt-8">
                <div className="mb-6 flex flex-col justify-between gap-5 md:flex-row md:items-end">
                    <div>
                        <h2 className="text-3xl font-extrabold tracking-tight mb-2 flex items-center gap-3">
                            {selectedCategory === "all" ? "全ての記事" : selectedCategory}
                        </h2>
                        <p className="text-gray-400 text-sm font-medium">{articles.length} 件の記事があります</p>
                    </div>

                    <div className="flex gap-2 flex-wrap">
                        {categories.map(cat => (
                            <button
                                key={cat}
                                aria-pressed={selectedCategory === cat}
                                className="action-button px-5 py-2 text-xs font-bold"
                                onClick={() => filterByCategory(cat)}
                            >
                                {cat === "all" ? "すべて" : cat}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {articles.map((a) => (
                        <Link key={a.id} href={`/column/${a.slug || a.id}`} className="group no-underline text-inherit">
                            <div className="editorial-card flex h-full flex-col overflow-hidden">
                                <div
                                    className="h-48 bg-gray-100 bg-cover bg-center"
                                    style={{ backgroundImage: `url("${a.eyecatch?.url || '/images/exam.png'}")` }}
                                />
                                <div className="p-6 flex-1 flex flex-col">
                                    <div className="text-[10px] font-bold text-accent mb-2 uppercase tracking-widest">{a.category?.category || 'Column'}</div>
                                    <h3 className="text-lg font-bold leading-snug mb-3 group-hover:text-accent transition-colors line-clamp-2">{a.title}</h3>
                                    <ArticleSummary
                                        description={a.description}
                                        metaDescription={a.metaDescription}
                                        className="text-sm text-gray-500 leading-relaxed mb-4 line-clamp-2"
                                    />
                                    <div className="mt-auto flex flex-wrap justify-between gap-2 border-t border-border pt-3 text-xs font-medium text-slate-600">
                                        <span>{formatDate(a.publishedAt)}</span>
                                        <span>{a.author || 'AcadeMina編集部'}</span>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>

                {articles.length === 0 && (
                    <div className="text-center py-20 text-gray-400 border-2 border-dashed border-gray-100 rounded-3xl">
                        記事が見つかりませんでした。
                    </div>
                )}
            </div>
        </div>
    );
}
