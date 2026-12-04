"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { SignedIn, SignedOut, UserButton } from "@clerk/nextjs";
import { MAIN_NAV_ITEMS } from "@/lib/navigation";
import { useCartStore } from "@/lib/cartStore";

export default function Header() {
    const pathname = usePathname() || "";
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const cartCount = useCartStore((s) => s.items.length);
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);

    useEffect(() => {
        if (isMenuOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [isMenuOpen]);

    useEffect(() => {
        setIsMenuOpen(false);
    }, [pathname]);

    const matches = (navPath: string) => pathname === navPath || pathname.startsWith(`${navPath}/`);
    // 商材詳細ページは教材ストアの一部として扱う
    const isActive = (navPath: string) => matches(navPath) || (navPath === "/exam-store" && matches("/exam/product"));

    return (
        <header className="fixed inset-x-0 top-0 z-header bg-white shadow-[inset_0_-1px_0_var(--color-border)]">
            <div className="site-container flex h-20 items-center justify-between gap-3 lg:gap-6">
                <Link href="/" className="flex shrink-0 items-center gap-2 rounded-sm text-navy focus-visible:outline-2 focus-visible:outline-accent">
                    <span className="relative h-8 w-10 shrink-0 overflow-hidden" aria-hidden="true">
                        <Image src="/images/icon.png" alt="" width={58} height={58} className="absolute -top-[7px] -left-[9px] max-w-none" />
                    </span>
                    <span className="text-xl leading-none font-black tracking-tight sm:text-2xl">AcadeMina</span>
                </Link>

                <nav aria-label="メインナビゲーション" className="ml-auto hidden h-full items-center md:flex">
                    {MAIN_NAV_ITEMS.map((item) => (
                        <Link key={item.href} href={item.href} aria-current={isActive(item.href) ? "page" : undefined} className={`flex h-full items-center border-b-2 px-2.5 text-sm font-bold whitespace-nowrap hover:bg-surface hover:text-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent lg:px-5 ${isActive(item.href) ? "border-accent text-accent" : "border-transparent text-text"}`}>
                            {item.label}
                        </Link>
                    ))}
                </nav>

                <div className="flex shrink-0 items-center">
                    <Link href="/cart" aria-label={mounted && cartCount > 0 ? `カート（${cartCount}点）` : "カート"} className="relative mr-1 flex size-11 items-center justify-center rounded-md text-text hover:text-accent focus-visible:outline-2 focus-visible:outline-accent md:mr-4">
                        <svg xmlns="http://www.w3.org/2000/svg" className="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        {mounted && cartCount > 0 && (
                            <span aria-hidden="true" className="absolute top-1 right-1 flex size-4 items-center justify-center rounded-full bg-accent text-[10px] leading-none font-black text-white">
                                {cartCount > 9 ? "9+" : cartCount}
                            </span>
                        )}
                    </Link>
                    <div className="hidden items-center gap-3 whitespace-nowrap md:flex lg:gap-6">
                        <SignedOut>
                            <Link href="/account/login" className="action-button px-4 py-2 text-[0.85rem] font-bold">ログイン</Link>
                            <Link href="/account/signup" className="action-button px-4 py-2 text-[0.85rem] font-bold">新規登録</Link>
                        </SignedOut>
                        <SignedIn>
                            <div className="flex items-center gap-5">
                                <Link href="/mypage" className="action-button px-4 py-2 text-[0.85rem] font-bold whitespace-nowrap">
                                    マイページ
                                </Link>
                                <UserButton afterSignOutUrl="/" appearance={{ elements: { userButtonAvatarBox: "w-8 h-8" } }} />
                            </div>
                        </SignedIn>
                    </div>

                    <button type="button" aria-label={isMenuOpen ? "メニューを閉じる" : "メニューを開く"} aria-expanded={isMenuOpen} className="z-menu flex size-11 cursor-pointer flex-col items-center justify-center gap-[5px] md:hidden" onClick={() => setIsMenuOpen(!isMenuOpen)}>
                        <span className={`block w-6 h-[2.5px] transition-all duration-300 ${isMenuOpen ? "bg-white rotate-45 translate-y-[7.5px]" : "bg-text"}`} />
                        <span className={`block w-6 h-[2.5px] transition-all duration-300 ${isMenuOpen ? "bg-white opacity-0" : "bg-text"}`} />
                        <span className={`block w-6 h-[2.5px] transition-all duration-300 ${isMenuOpen ? "bg-white -rotate-45 -translate-y-[7.5px]" : "bg-text"}`} />
                    </button>
                </div>
            </div>

            {/* Mobile Menu Overlay */}
            {isMenuOpen && (
                <div className="fixed inset-0 z-overlay overflow-y-auto bg-navy px-6 pt-24 pb-10 md:hidden">
                    <nav aria-label="メインナビゲーション" className="flex flex-col gap-6 text-white">
                        {MAIN_NAV_ITEMS.map((item) => (
                            <Link key={item.href} href={item.href} onClick={() => setIsMenuOpen(false)} className="text-lg font-bold">
                                {item.label}
                            </Link>
                        ))}

                        <div className="pt-10 border-t border-white/10 flex flex-col gap-8">
                            <SignedOut>
                                <Link href="/account/login" onClick={() => setIsMenuOpen(false)} className="w-fit rounded-md border border-white px-4 py-2 text-xl font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">ログイン</Link>
                                <Link href="/account/signup" onClick={() => setIsMenuOpen(false)} className="text-xl font-bold">新規登録</Link>
                            </SignedOut>
                            <SignedIn>
                                <Link href="/mypage" onClick={() => setIsMenuOpen(false)} className="text-xl font-bold">マイページ</Link>
                                <div className="flex items-center gap-3">
                                    <UserButton afterSignOutUrl="/" showName appearance={{ elements: { userButtonAvatarBox: "w-10 h-10", userButtonOuterIdentifier: "text-white font-bold text-lg" } }} />
                                </div>
                            </SignedIn>
                        </div>
                    </nav>
                </div>
            )}
        </header>
    );
}
