import { getArticleBySlug } from "@/lib/cms";
import StoryDetailClient from "./StoryDetailClient";
import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@clerk/nextjs/server";

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const articleSlug = params.slug;
  const article = await getArticleBySlug(articleSlug);

  const metaTitle = article?.title || "合格体験記";
  const school = article?.school_info || article;
  const descParts = [
    school?.university,
    school?.faculty,
    school?.major,
  ].filter(Boolean).join(" ");
  const fallbackDescription = descParts
    ? `${descParts}への合格体験記。${article?.title} | AcadeMina`
    : `${article?.title} | 大学院合格者の体験記 | AcadeMina`;
  const metaDescription = article?.meta_description || fallbackDescription;
  const ogImage = article?.eyecatch?.url;

  return {
    title: `${metaTitle} | AcadeMina`,
    description: metaDescription,
    openGraph: {
      title: `${metaTitle} | AcadeMina`,
      description: metaDescription,
      ...(ogImage ? { images: [{ url: ogImage }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: `${metaTitle} | AcadeMina`,
      description: metaDescription,
      ...(ogImage ? { images: [ogImage] } : {}),
    },
  };
}

function getStoryPreview(content?: string | null) {
  const html = content || "";
  const firstH2End = html.indexOf("</h2>");
  if (firstH2End !== -1) return html.slice(0, firstH2End + 5);
  // 見出しがない記事は、最初の段落だけを見せる
  const firstParagraphEnd = html.indexOf("</p>");
  return firstParagraphEnd !== -1 ? html.slice(0, firstParagraphEnd + 4) : "";
}

export default async function Page({ params }: { params: { slug: string } }) {
  const articleSlug = params.slug;
  const found = await getArticleBySlug(articleSlug);
  if (!found) notFound();

  // 会員限定：未ログインには最初の見出し（h2）までしか送らない。全文はページのソースにも含めない
  const { userId } = auth();
  const article = userId ? found : { ...found, content: getStoryPreview(found.content) };

  return (
    <main className="mt-20 min-h-screen">
      <nav className="py-4 px-6 md:px-10 text-xs text-gray-400 bg-gray-50/50 border-b border-gray-100 flex items-center gap-2 overflow-x-auto whitespace-nowrap">
        <Link href="/" className="hover:text-accent font-medium transition-colors">TOP</Link>
        <span>&gt;</span>
        <Link href="/story" className="hover:text-accent font-medium transition-colors">合格体験記</Link>
        <span>&gt;</span>
        <span className="font-semibold text-gray-600 truncate max-w-[200px]">{article?.title}</span>
      </nav>

      <StoryDetailClient article={article} />
    </main>
  );
}
