"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";

export type RailArticle = {
    id: string;
    href: string;
    title: string;
    image?: string;
    context?: string;
    publishedAt?: string;
    dateLabel?: string;
};

export default function ArticleRail({ title, description, href, articles }: {
    title: string;
    description: string;
    href: string;
    articles: RailArticle[];
}) {
    const id = useId();
    const rail = useRef<HTMLUListElement>(null);
    const [edges, setEdges] = useState({ left: false, right: false });

    useEffect(() => {
        const list = rail.current;
        if (!list) return;

        const updateEdges = () => {
            const left = list.scrollLeft > 2;
            const right = list.scrollWidth - list.clientWidth - list.scrollLeft > 2;
            setEdges((current) => current.left === left && current.right === right ? current : { left, right });
        };
        const observer = new ResizeObserver(updateEdges);
        observer.observe(list);
        list.addEventListener("scroll", updateEdges, { passive: true });
        updateEdges();

        return () => {
            observer.disconnect();
            list.removeEventListener("scroll", updateEdges);
        };
    }, [articles.length]);

    function scrollOneCard(direction: -1 | 1) {
        const list = rail.current;
        if (!list || list.children.length < 2) return;
        const stride = list.children[1].getBoundingClientRect().left - list.children[0].getBoundingClientRect().left;
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        list.scrollBy({ left: stride * direction, behavior: reducedMotion ? "auto" : "smooth" });
    }

    return (
        <section aria-labelledby={`${id}-title`} className="min-w-0">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-x-5 gap-y-3 md:mb-6">
                <div>
                    <h2 id={`${id}-title`} className="text-2xl font-extrabold tracking-tight text-text md:text-3xl">{title}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 md:text-base">{description}</p>
                </div>
                <div className="flex items-center gap-3">
                    <Link href={href} className="editorial-link" aria-label={`${title}の一覧を見る`}>一覧を見る <span aria-hidden="true">→</span></Link>
                    {articles.length > 1 && (
                        <div className="flex gap-2">
                            <button type="button" aria-label={`${title}の前のカードへ`} aria-controls={`${id}-cards`} disabled={!edges.left} onClick={() => scrollOneCard(-1)} className="action-button size-9 text-base font-bold">←</button>
                            <button type="button" aria-label={`${title}の次のカードへ`} aria-controls={`${id}-cards`} disabled={!edges.right} onClick={() => scrollOneCard(1)} className="action-button size-9 text-base font-bold">→</button>
                        </div>
                    )}
                </div>
            </div>

            {articles.length ? (
                <ul id={`${id}-cards`} ref={rail} className="article-rail" tabIndex={0} aria-label={`${title}の記事カード`}>
                    {articles.map((article) => (
                        <li key={article.id} className="min-w-0 snap-start">
                            <Link href={article.href} className="editorial-card group flex h-full flex-col overflow-hidden focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent">
                                {article.image && (
                                    <img src={article.image} alt="" loading="lazy" decoding="async" className="aspect-video w-full object-cover" />
                                )}
                                <div className="flex flex-1 flex-col gap-2.5 p-4 sm:p-5">
                                    {article.context && <p className="line-clamp-2 text-xs font-bold leading-relaxed text-accent">{article.context}</p>}
                                    <h3 className="font-extrabold leading-relaxed break-words text-text group-hover:text-accent">{article.title}</h3>
                                    <div className="mt-auto flex items-center justify-between gap-3 pt-2 text-xs tabular-nums text-slate-600">
                                        {article.dateLabel ? <time dateTime={article.publishedAt}>{article.dateLabel}</time> : <span />}
                                        <span aria-hidden="true" className="text-base text-accent">→</span>
                                    </div>
                                </div>
                            </Link>
                        </li>
                    ))}
                </ul>
            ) : <p className="rounded-md border border-border bg-white p-5 text-sm text-slate-600">掲載中の記事はありません。</p>}
        </section>
    );
}
