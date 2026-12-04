import { getArticles, getSchools } from "@/lib/cms";
import StoryClient from "./StoryClient";
import PageIntro from "@/components/ui/PageIntro";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "大学院の合格体験記一覧｜大学・研究科別に先輩のリアルな院試対策を検索",
  description:
    "大学院受験を突破した先輩たちの合格体験記を一覧で読めるページです。大学・研究科・専攻ごとに絞り込みながら、勉強法、面接対策、研究計画書の実例を探せます。",
};

export default async function Page() {
    // 1. 体験記の記事を取得
    const data = await getArticles({ limit: 100 });
    // 会員限定の本文（content）は一覧では使わないので、画面側に渡さない
    const storyArticles = data.contents
        .filter((a: any) => a.category?.article_type === "story")
        .map(({ content, ...rest }: any) => rest);

    // 2. 大学・専攻マスタの全データを取得
    const schoolData = await getSchools(); // 💡引数なしでOKです！
    const masterSchools = schoolData.contents || [];

    return (
        <main className="mt-20 bg-surface min-h-screen">
            <PageIntro
                title={<>合格体験記<span className="sr-only">｜大学院合格体験記</span></>}
                description={<>
                    難関大学院を突破した先輩たちのリアルな軌跡。<br />
                    志望校の体験記を絞り込んで、合格へのヒントを見つけましょう。
                </>}
            />

            <StoryClient 
                initialArticles={storyArticles} 
                masterSchools={masterSchools} 
            />
        </main>
    );
}
