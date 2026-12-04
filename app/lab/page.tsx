import type { Metadata } from "next";
import Link from "next/link";

// メンテナンス中。再開時は LabInsightClient（prisma.lab.findMany で取得）を戻し、
// next.config.js の /lab/:path+ 転送と middleware.ts の "/lab" を外す
export const metadata: Metadata = {
  title: "メンテナンス中 | AcadeMina",
  description: "研究室検索は現在メンテナンス中です。",
  robots: { index: false },
};

export default function Page() {
  return (
    <main className="mt-20 flex min-h-[calc(100svh-5rem)] flex-col items-center justify-center px-5 py-10 text-center">
      <h1 className="text-2xl font-bold md:text-3xl">メンテナンス中</h1>
      <p className="mt-12 text-base leading-[2.2] md:text-lg">
        ご不便おかけしております。<br />
        現在、定期メンテナンス中です。<br />
        ご理解いただきまして、ありがとうございます。
      </p>
      <Link href="/contact" className="mt-12 inline-block border-2 border-black px-12 py-4 text-sm hover:bg-black hover:text-white">
        お問い合わせ
      </Link>
    </main>
  );
}
