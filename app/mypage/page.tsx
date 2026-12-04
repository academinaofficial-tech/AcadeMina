import type { Metadata } from "next";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
// 👇 波括弧付きの正しいインポート！
import { prisma } from "@/lib/prisma";
import DownloadPdfButton from "./DownloadPdfButton";
import PageIntro from "@/components/ui/PageIntro";

export const metadata: Metadata = {
  title: "マイページ | AcadeMina",
};

// コンテンツを混ぜるための共通の型
type MixedContent = {
  id: string;
  title: string;
  category: string;
  imageUrl: string | null;
  date: Date;
  link: string;
  source: "exam" | "microcms";
};

export default async function MyPage() {
  // ==========================================
  // 🚨 1. 関所（ログイン＆オンボーディング確認）
  // ==========================================
  const user = await currentUser();
  if (!user) {
    return (
      <main className="mt-20 min-h-screen bg-gray-50">
        <PageIntro title="ログインが必要です" description="マイページを表示するにはログインしてください。">
          <Link href="/account/login" className="action-button inline-block px-6 py-3 font-bold">ログイン画面へ</Link>
        </PageIntro>
      </main>
    );
  }

  const email = user.emailAddresses[0]?.emailAddress;
  const profile = await prisma.profile.findFirst({
    where: { OR: [{ id: user.id }, ...(email ? [{ email }] : [])] },
    include: { purchases: { include: { exam: true } } }
  });

  if (!profile) {
    redirect("/onboarding");
  }

  // ==========================================
  // 2. コンテンツの取得（Prisma ＋ microCMS）
  // ==========================================
  let mixedContents: MixedContent[] = [];

  // ① Prismaから「新着教材」を取得
  const latestExams = await prisma.exam.findMany({
    orderBy: { createdAt: "desc" },
    take: 3,
  });
  
  const examContents: MixedContent[] = latestExams.map(exam => ({
    id: exam.id,
    title: exam.title,
    category: exam.category || "教材",
    imageUrl: exam.image,
    date: exam.createdAt,
    link: `/exam/product/${exam.id}`,
    source: "exam",
  }));
  mixedContents = [...mixedContents, ...examContents];

  // ② microCMSから「コラム・合格体験記」を取得
  const endpoint = "columns"; 
  const domain = process.env.MICROCMS_SERVICE_ID;
  const apiKey = process.env.MICROCMS_API_KEY;

  if (domain && apiKey) {
    try {
      const res = await fetch(`https://${domain}.microcms.io/api/v1/${endpoint}?limit=3`, {
        headers: { "X-MICROCMS-API-KEY": apiKey },
        next: { revalidate: 60 } 
      });

      if (res.ok) {
        const data = await res.json();
        const cmsContents: MixedContent[] = data.contents.filter((item: any) => item.category?.article_type !== "news").map((item: any) => {
          const articleType = item.category?.article_type || "";
          const displayCategory = item.category?.category || articleType || "コンテンツ";

          const section = articleType === "story" ? "story" : "column";
          const linkPath = `/${section}/${item.slug || item.id}`;

          return {
            id: item.id,
            title: item.title,
            category: displayCategory,
            imageUrl: item.eyecatch?.url || null,
            date: new Date(item.publishedAt || item.createdAt),
            link: linkPath,
            source: "microcms",
          };
        });
        
        mixedContents = [...mixedContents, ...cmsContents];
      }
    } catch (error) {
      console.error("❌ 通信に失敗しました:", error);
    }
  }

  // ③ 混ぜたコンテンツを「日付の新しい順」に並び替えて、上位3件だけ残す
  mixedContents.sort((a, b) => b.date.getTime() - a.date.getTime());
  const displayContents = mixedContents.slice(0, 3);

  // 表示用の変数準備
  const userName = profile.firstName ? `${profile.lastName} ${profile.firstName}` : user.firstName || user.username || "ゲスト";
  const purchases = profile.purchases || [];

  return (
    <main className="mt-20 min-h-screen bg-gray-50 pb-24">
      <PageIntro title="マイページ" description="購入した教材やプロフィールを確認できます。" />
      <div className="mx-auto max-w-[1200px] px-5 pt-10">

        {/* --- プロフィールセクション --- */}
        <section className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 md:p-10 mb-8 flex flex-col md:flex-row items-center md:items-start gap-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-accent/5 rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl"></div>
          <div className="w-28 h-28 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-full flex items-center justify-center text-accent text-4xl font-extrabold shadow-inner shrink-0 z-10">
            {userName.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 text-center md:text-left z-10 w-full">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
              <h2 className="text-2xl font-extrabold tracking-tight text-black md:text-3xl">
                ようこそ、{userName} さん
              </h2>
              <Link href="/onboarding?edit=1" className="text-sm font-bold text-gray-500 hover:text-black underline transition-colors whitespace-nowrap">
                ⚙️ プロフィール編集
              </Link>
            </div>
            <p className="text-gray-700 mb-6 font-bold text-lg">
              {profile.university} {profile.faculty || ""} {profile.department || ""} ({profile.grade})
            </p>
            <div className="flex flex-wrap gap-3 justify-center md:justify-start">
              <span className="bg-blue-50 border border-blue-100 text-blue-700 px-4 py-2 rounded-xl font-bold text-sm">
                🎯 目標: {profile.targetUniversity || "未設定"}
              </span>
              <span className="bg-gray-100 border border-gray-200 text-gray-700 px-4 py-2 rounded-xl font-bold text-sm">
                💡 興味: {profile.interests.length > 0 ? profile.interests.join(" / ") : "未設定"}
              </span>
            </div>
          </div>
        </section>

        {/* 2カラムレイアウト */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* 左側カラム (購入履歴) */}
          <div className="lg:col-span-2 space-y-8">
            <section className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 relative overflow-hidden group">
              <h2 className="text-2xl font-black border-b-4 border-black pb-3 mb-8 inline-block tracking-tight">
                購入済みの教材
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 z-10 relative">
                {purchases.length > 0 ? (
                  purchases.map(p => (
                    <Link key={p.id} href={`/exam/product/${p.examId}`} className="block border border-gray-100 rounded-2xl p-6 hover:shadow-lg hover:border-accent/30 transition-all bg-white group/card">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="bg-accent text-white text-[0.7rem] font-bold px-2 py-1 rounded-md tracking-wider">PURCHASED</span>
                      </div>
                      <h3 className="font-extrabold text-lg mb-3 leading-snug group-hover/card:text-accent transition-colors">{p.exam.title}</h3>
                      <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{p.exam.category}</div>
                      <div className="mt-4 text-xs text-gray-400 font-bold">購入日: {new Date(p.createdAt).toLocaleDateString()}</div>
                      
                      <DownloadPdfButton examId={p.examId} hasPdfKey={!!p.exam.pdfKey} />
                    </Link>
                  ))
                ) : (
                  <div className="col-span-full py-12 text-center border-2 border-dashed border-gray-100 rounded-2xl">
                    <p className="text-gray-400 font-bold">購入済みの教材はありません</p>
                    <Link href="/exam-store" className="inline-block mt-4 text-sm font-black text-accent hover:underline">
                      教材ストアへ進む →
                    </Link>
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* 右側カラム */}
          <div className="space-y-8">
            <section className="bg-white rounded-3xl shadow-sm border border-gray-100 p-7">
              <h2 className="text-xl font-black mb-6 flex items-center gap-2">
                ⚡️ おすすめコンテンツ
              </h2>
              <div className="space-y-5">
                {displayContents.length > 0 ? (
                  displayContents.map(content => (
                    <Link key={content.id} href={content.link} className="flex gap-4 group">
                      <div className="w-[84px] h-[84px] bg-gray-100 rounded-xl shrink-0 overflow-hidden relative border border-gray-200 group-hover:border-accent/40 transition-colors">
                        {content.imageUrl ? (
                          <img src={content.imageUrl} alt={content.title} className="w-full h-full object-cover" />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center text-gray-400 font-bold text-xs bg-gradient-to-br from-gray-50 to-gray-200">IMG</div>
                        )}
                      </div>
                      <div className="flex flex-col justify-center">
                        <p className={`text-[0.65rem] font-extrabold tracking-wide mb-1 uppercase ${content.source === 'microcms' ? 'text-blue-500' : 'text-accent'}`}>
                          {content.category}
                        </p>
                        <h3 className="font-extrabold text-sm group-hover:text-accent group-hover:underline line-clamp-2 leading-tight">
                          {content.title}
                        </h3>
                      </div>
                    </Link>
                  ))
                ) : (
                  <p className="text-sm text-gray-500 font-bold text-center py-4">コンテンツはまだありません。</p>
                )}
              </div>
            </section>
          </div>

        </div>
      </div>
    </main>
  );
}
