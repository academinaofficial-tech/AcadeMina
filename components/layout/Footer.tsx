import Link from "next/link";
import PhotoCredits from "@/components/layout/PhotoCredits";
import { FOOTER_COMPANY_LINKS, FOOTER_SERVICE_LINKS, FOOTER_LEGAL_LINKS } from "@/lib/navigation";

const sections = [
    { title: "サービス", links: FOOTER_SERVICE_LINKS },
    { title: "運営", links: FOOTER_COMPANY_LINKS },
    { title: "規約・ポリシー", links: FOOTER_LEGAL_LINKS },
];

const socials = [
    { name: "note", href: "https://note.com/academina", icon: "/images/icon-note.png" },
    { name: "X", href: "https://x.com/AcadeMina_ofc", icon: "/images/icon-x.png" },
    { name: "Instagram", href: "https://www.instagram.com/academina.official/", icon: "/images/icon-instagram.png" },
];

export default function Footer() {
    return (
        <footer className="border-t border-border bg-surface text-text">
            <div className="site-container grid gap-8 py-11 lg:grid-cols-[1fr_2.1fr] lg:gap-14 lg:py-14">
                <div>
                    <Link href="/" className="text-2xl font-black tracking-tight text-navy hover:text-accent">AcadeMina</Link>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">大学院入試の教材と合格体験記</p>
                    <div className="mt-5 flex flex-wrap items-center gap-3">
                        {socials.map((social) => (
                            <a key={social.name} href={social.href} target="_blank" rel="noopener noreferrer" aria-label={social.name} className="inline-flex size-9 items-center justify-center rounded-md border border-border bg-white hover:border-accent">
                                <img src={social.icon} alt="" className="size-[18px] object-contain" />
                            </a>
                        ))}
                    </div>
                </div>
                <nav aria-label="フッターナビゲーション" className="grid grid-cols-2 gap-x-5 gap-y-7 sm:grid-cols-3">
                    {sections.map((section) => (
                        <div key={section.title}>
                            <p className="mb-3 text-sm font-extrabold text-navy">{section.title}</p>
                            <ul className="space-y-2.5 text-sm leading-relaxed text-slate-700">
                                {section.links.map((link) => (
                                    <li key={link.href}>
                                        <Link href={link.href} className="hover:text-accent hover:underline">{link.label}</Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </nav>
            </div>
            <div className="border-t border-border">
                <div className="site-container flex flex-col gap-2 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                    <p className="shrink-0 text-xs text-slate-600">&copy; 2026 AcadeMina. All rights reserved.</p>
                    <PhotoCredits />
                </div>
            </div>
        </footer>
    );
}
