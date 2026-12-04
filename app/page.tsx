import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getArticles, getNews, formatDate } from "@/lib/cms";
import ArticleRail, { type RailArticle } from "@/components/ui/ArticleRail";
import HomeSignupLink from "@/components/ui/HomeSignupLink";
import { MEMBER_UNIVERSITIES } from "@/lib/universities";

export const metadata: Metadata = {
  title: "AcadeMina（アカデミナ）｜大学院受験の過去問・合格体験記・研究室情報",
  description:
    "大学院進学を目指すなら AcadeMina。難関大合格者による院試過去問の解答解説、合格体験記、研究計画書の書き方、研究室の選び方まで、院試突破に必要な情報をすべて提供します。",
  alternates: {
    canonical: "https://www.academina.com",
  },
};


export default async function Page() {
  const [{ contents: articles }, { contents: news }] = await Promise.all([
    getArticles({ limit: 100 }),
    getNews({ limit: 3 }),
  ]);

  const columns: RailArticle[] = articles
    .filter((article) => article.category?.article_type === "column")
    .slice(0, 5)
    .map((article) => ({
      id: article.id,
      title: article.title,
      href: `/column/${article.slug || article.id}`,
      image: article.eyecatch?.url,
      context: article.category?.category,
      publishedAt: article.publishedAt,
      dateLabel: article.publishedAt ? formatDate(article.publishedAt) : undefined,
    }));

  const stories: RailArticle[] = articles
    .filter((article) => article.category?.article_type === "story")
    .slice(0, 5)
    .map((article) => {
      const school = article.school_info || article;
      return {
        id: article.id,
        title: article.title,
        href: `/story/${article.slug || article.id}`,
        image: article.eyecatch?.url,
        context: [school.university, school.faculty, school.major].filter(Boolean).join(" / "),
        publishedAt: article.publishedAt,
        dateLabel: article.publishedAt ? formatDate(article.publishedAt) : undefined,
      };
    });

  return (
    <main className="mt-20">
      <section className="home-hero">
        <Image
          src="/images/exam-hero.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[65%_center] lg:object-center"
        />
        <div className="site-container flex min-h-[max(29rem,calc(100svh-5rem))] items-end py-10 md:min-h-[max(26rem,calc(100svh-5rem))] md:items-center md:py-14">
          <div className="relative z-10">
            <p className="mb-5 flex items-center gap-3 text-sm font-bold tracking-[0.12em] text-accent-light">
              <span aria-hidden="true" className="h-px w-7 bg-current" />
              大学院入試対策
            </p>
            <h1 className="text-[clamp(1.4rem,7.25vw,2.5rem)] leading-[1.2] font-black tracking-tight md:text-[clamp(2.1rem,4.2vw,3.75rem)]">
              「本当」の院試対策を、
              <span className="block text-accent-light">ここから。</span>
            </h1>
            <p className="mt-5 max-w-[34rem] text-base leading-[1.85] text-white/90 md:mt-7 md:text-lg">
              大学院入試の過去問解説と、先輩の合格体験記。<br className="hidden lg:block" />
              志望する大学・研究科から、自分に合う対策を探せます。
            </p>
            <HomeSignupLink />
          </div>
        </div>
      </section>

      <section className="site-container pt-16 pb-10 md:pt-24 md:pb-13" aria-labelledby="news-heading">
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,3fr)] md:gap-x-8">
          <h2 id="news-heading" className="text-xl font-extrabold tracking-tight text-text md:text-2xl">お知らせ</h2>
          <div className="min-w-0">
            {news.length ? (
              <ul className="divide-y divide-border border-y border-border">
                {news.map((article) => (
                  <li key={article.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:gap-5">
                    <time dateTime={article.publishedAt} className="w-24 shrink-0 text-sm font-medium tabular-nums text-slate-600">{formatDate(article.publishedAt)}</time>
                    <p className="text-sm font-semibold leading-relaxed break-words text-text md:text-base">{article.title}</p>
                  </li>
                ))}
              </ul>
            ) : <p className="text-sm text-slate-600">現在、お知らせはありません。</p>}
            <div className="mt-4 text-right">
              <Link href="/news" className="editorial-link inline-flex items-center gap-2">一覧はこちら <span aria-hidden="true">→</span></Link>
            </div>
          </div>
        </div>
      </section>

      <div id="about" className="scroll-mt-20">
        <section className="py-[120px] px-5 sm:px-10 max-w-[800px] mx-auto text-center">
          <h2 className="text-[1.2rem] font-bold mb-[60px] inline-block border-b border-black pb-2.5">Our Core Purpose</h2>
          <div className="font-serif text-[1.1rem] leading-[2.4] mb-10 text-center">
            <p>
              先進国の中で、日本の大学院進学率は異常なほど低い水準にあります。<br />
              「知」への探求心を持ちながらも、情報の非対称性や将来への不安から、<br />
              研究の道を諦めてしまう学生があまりにも多いのが現状です。
            </p>
            <br />
            <p>
              私たちは、<strong className="font-bold bg-[linear-gradient(transparent_70%,#e6eeff_70%)]">院進における学生の「不」をなくす</strong>ために存在します。<br />
              わからない、見つからない、対策できない。<br />
              そんな障壁を取り除き、誰でも気軽に、当たり前のように大学院進学に挑戦できる。<br />
              そんな環境を作ることで、次世代の研究者を増やしていきます。
            </p>
          </div>
        </section>

        <section className="bg-[#111] text-white py-[100px] px-5 sm:px-10">
          <div className="max-w-[1240px] mx-auto flex flex-col xl:flex-row items-center gap-[48px] xl:gap-[50px]">
            <div className="xl:flex-1 xl:min-w-0">
              <h2 className="text-[2.5rem] font-extrabold mb-[30px] font-sans">Who We Are</h2>
              <p className="text-[1rem] leading-[2] opacity-90">
                このサービスを運営しているのは、実際に院試を経験し、<br />
                アカデミアの道を選んだ現役の東京大学や東京科学大学などの大学院生たちです。<br /><br />
                私たち自身もかつて、情報の少なさや研究室選びの難しさに苦悩しました。<br />
                同じ痛みを経験した当事者だからこそ、<br />
                本当に必要な情報、本当に欲しかった支援を届けることができます。<br />
                私たちは、あなたの挑戦の、一番近くにいる伴走者です。
              </p>
            </div>
            <ul className="grid w-full max-w-[760px] grid-cols-2 gap-2 xl:w-[46%] xl:max-w-none xl:shrink-0" aria-label="運営メンバーの在籍大学">
              {MEMBER_UNIVERSITIES.map((university) => (
                <li key={university.name} className="relative aspect-[4/3] overflow-hidden rounded-sm bg-white/10">
                  {university.image ? (
                    <Image src={university.image} alt={university.name} fill sizes="(min-width: 1280px) 290px, (min-width: 768px) 380px, 50vw" className="object-cover" />
                  ) : (
                    <span className="flex h-full items-center justify-center p-3 text-center text-sm font-bold text-white/80">{university.name}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="py-[120px] px-5 sm:px-10 max-w-[1200px] mx-auto">
          <div className="text-center mb-[80px]">
            <h2 className="text-[2rem] font-extrabold mb-2.5">Our Solutions</h2>
            <p>2つのアプローチで、院進のペインを解消します。</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-[60px]">
            <div className="bg-white p-[50px] border border-border">
              <h3 className="text-[1.5rem] font-extrabold mb-5 flex flex-wrap items-center gap-3 text-accent">
                研究室検索
                <span className="rounded-full border border-slate-300 px-3 py-0.5 text-xs font-bold text-slate-500">現在メンテナンス中</span>
              </h3>
              <span className="font-bold font-serif text-[1.1rem] mb-5 block">「やりたい研究はあるが、<br />自分に合う研究室が見つからない」</span>
              <p className="text-[0.95rem] text-[#555] leading-[1.8]">
                研究室の実態は、外からはブラックボックスになりがちです。研究室検索は、テーマや条件から最適な研究室を横断的に検索できるデータベース。教授の人柄や研究環境など、リアルな情報でミスマッチを防ぎます。
              </p>
            </div>
            <div className="flex flex-col bg-white p-[50px] border border-border">
              <h3 className="text-[1.5rem] font-extrabold mb-5 block text-accent">教材ストア・合格体験記</h3>
              <span className="font-bold font-serif text-[1.1rem] mb-5 block">「院試の情報が閉鎖的で、<br />十分な対策ができない」</span>
              <p className="text-[0.95rem] text-[#555] leading-[1.8]">
                大学受験と違い、院試は圧倒的に情報不足です。過去問の解答解説から合格者の体験記、研究計画書の書き方まで、合格に必要な「武器」を網羅的に提供します。
              </p>
              <div className="mt-auto flex flex-wrap gap-x-6 gap-y-2 pt-6">
                <Link href="/exam-store" className="editorial-link inline-flex items-center gap-2">教材ストアを見る <span aria-hidden="true">→</span></Link>
                <Link href="/story" className="editorial-link inline-flex items-center gap-2">合格体験記を読む <span aria-hidden="true">→</span></Link>
              </div>
            </div>
          </div>
        </section>
      </div>

      <div className="border-y border-border bg-surface">
        <div className="site-container space-y-10 py-10 md:space-y-14 md:py-14">
          <ArticleRail
            title="合格体験記"
            description="先輩たちがどんな勉強をし、志望校の院試にどう備えたのかを紹介します。"
            href="/story"
            articles={stories}
          />
          <ArticleRail
            title="院試コラム"
            description="勉強法、研究室選び、研究計画書の書き方など、準備に役立つ記事をまとめています。"
            href="/column"
            articles={columns}
          />
        </div>
      </div>

      <section className="py-[120px] px-5 sm:px-10 bg-[#fafafa] text-center border-t border-border" aria-labelledby="contact-heading">
        <div className="max-w-[800px] mx-auto">
          <h2 id="contact-heading" className="text-[2rem] font-extrabold mb-5 font-sans">お問い合わせ</h2>
          <p className="text-[1.1rem] text-[#666] mb-10 leading-[1.8]">
            研究室掲載のご依頼、サービスへのご質問、<br className="hidden md:block" />
            提携のご相談など、お気軽にお問い合わせください。
          </p>
          <Link
            href="/contact"
            className="inline-block py-4 px-10 bg-[#2d2f31] text-white rounded-full font-bold text-[1.1rem] transition-all duration-300 hover:bg-[#0044cc] hover:-translate-y-1 hover:shadow-[0_10px_20px_rgba(0,68,204,0.2)]"
          >
            Contact Us
          </Link>
        </div>
      </section>
    </main>
  );
}
