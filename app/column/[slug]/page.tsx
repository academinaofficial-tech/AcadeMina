import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getArticles } from "@/lib/cms"; // 🔥 張本さんの自作関数を読み込む！
import ColumnDetailClient from "./ColumnDetailClient";
import Link from "next/link";

// ==========================================
// 📦 型定義
// ==========================================
type ColumnArticle = {
  id: string;
  title: string;
  meta_description: string;
  eyecatch?: { url: string; width: number; height: number };
  slug: string;
  content: string;
  publishedAt: string;
  category?: { category: string; article_type: string };
  author?: string;
};

// ==========================================
// 🔍 microCMSから「スラッグ」で記事を検索・取得する関数
// ==========================================
async function getColumnBySlug(slug: string): Promise<ColumnArticle | null> {
  // 🔥 張本さんの getArticles 関数を使ってスラッグ検索をかける
  const data = await getArticles({
    filters: `slug[equals]${slug}`,
    limit: 1,
  });
  
  if (data && data.contents && data.contents.length > 0) {
    return data.contents[0];
  }
  return null;
}

// ==========================================
// 🌍 SEO（メタディスクリプション・OGP）の自動設定
// ==========================================
export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const article = await getColumnBySlug(params.slug);

  if (!article) {
    return { title: "記事が見つかりません | AcadeMina" };
  }

  return {
    title: `${article.title} | AcadeMina`,
    description: article.meta_description, // メタディスクリプション反映
    openGraph: {
      title: `${article.title} | AcadeMina`,
      description: article.meta_description,
      images: article.eyecatch ? [article.eyecatch.url] : [],
    },
  };
}

// ==========================================
// 📄 ページ本体の表示処理
// ==========================================
export default async function ColumnDetailPage({ params }: { params: { slug: string } }) {
  const article = await getColumnBySlug(params.slug);

  if (!article) {
    notFound();
  }

  // クライアントコンポーネントへデータを渡す
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    datePublished: article.publishedAt,
    author: { "@type": "Organization", name: "AcadeMina" },
    publisher: {
      "@type": "Organization",
      name: "AcadeMina",
      logo: { "@type": "ImageObject", url: "https://www.academina.com/images/icon.png" },
    },
    ...(article.eyecatch ? { image: article.eyecatch.url } : {}),
    ...(article.meta_description ? { description: article.meta_description } : {}),
  };

  return (
    <main className="mt-20 min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <nav className="py-4 px-6 md:px-10 text-xs text-gray-400 bg-gray-50/50 border-b border-gray-100 flex items-center gap-2 overflow-x-auto whitespace-nowrap">
        <Link href="/" className="hover:text-accent font-medium transition-colors">TOP</Link>
        <span>&gt;</span>
        <Link href="/column" className="hover:text-accent font-medium transition-colors">院試コラム</Link>
        <span>&gt;</span>
        <span className="font-semibold text-gray-600 truncate max-w-[200px]">{article.title}</span>
      </nav>

      <ColumnDetailClient article={article} />
    </main>
  );
}