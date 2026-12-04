"use client";

import { useAuth } from "@clerk/nextjs";
import Link from "next/link";

const primaryClass = "mt-6 inline-flex min-h-14 w-full max-w-[26rem] items-center justify-between gap-3 rounded-full bg-white px-6 py-3 text-base font-bold text-navy hover:bg-blue-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white motion-safe:transition-colors md:mt-8 md:min-h-16 md:px-8 md:text-lg";

// ヒーローの導線：未ログインは会員登録＋教材ストア、ログイン中は教材ストア
export default function HomeSignupLink() {
    const { isLoaded, isSignedIn } = useAuth();

    if (isLoaded && isSignedIn) {
        return (
            <Link href="/exam-store" className={primaryClass}>
                教材ストアを見る <span aria-hidden="true" className="text-xl">→</span>
            </Link>
        );
    }

    return (
        <div>
            <Link href="/account/signup" className={primaryClass}>
                無料で登録する <span aria-hidden="true" className="text-xl">→</span>
            </Link>
            <p className="mt-4">
                <Link href="/exam-store" className="text-sm font-bold text-white/90 underline underline-offset-4 hover:text-white md:text-base">
                    登録せずに教材を見てみる
                </Link>
            </p>
        </div>
    );
}
