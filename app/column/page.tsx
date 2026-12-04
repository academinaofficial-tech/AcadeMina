import { getArticles } from "@/lib/cms";
import Link from "next/link";
import ColumnClient from "./ColumnClient";
import PageIntro from "@/components/ui/PageIntro";

export const metadata = {
  title: "大学院受験コラム｜院試対策・研究室選び・研究計画書の書き方まとめ",
  description: "院試の勉強法、研究室選びのポイント、研究計画書の書き方など、大学院受験に役立つコラムを発信しています。難関大合格者のリアルな経験をもとにした情報で、院試突破をサポートします。",
};

export default async function Page() {
  const data = await getArticles({ limit: 100 });

  // ① categoryの中にある article_type が "column" のものだけを抽出する
  const columnArticles = data.contents.filter((a: any) => {
    return a.category?.article_type === "column";
  });

  const featuredArticle = columnArticles.length > 0 ? columnArticles[0] : null;

  return (
    <main className="mt-20 bg-surface min-h-screen">
      <PageIntro
        title={<>院試コラム<span className="sr-only">｜大学院受験コラム</span></>}
        description={<>
          院試対策の戦略、合格者の体験、研究室選びのリアル。<br />
          あなたの挑戦を後押しするナレッジを発信しています。
        </>}
      />

      <ColumnClient
        initialArticles={columnArticles}
        featuredArticle={featuredArticle}
      />

      <section className="bg-navy px-5 py-14 text-center text-white md:py-20">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-extrabold mb-6">教材ストアもチェック</h2>
          <p className="mb-7 text-base leading-relaxed text-blue-100 md:text-lg">
            過去問解説、研究計画書テンプレなど、院試の「武器」はこちら。
          </p>
          <Link
            className="action-button inline-block px-12 py-5 font-bold text-lg"
            href="/exam-store"
          >
            教材ストアへ →
          </Link>
        </div>
      </section>
    </main>
  );
}
