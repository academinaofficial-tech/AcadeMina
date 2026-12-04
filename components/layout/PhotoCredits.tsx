"use client";

import { usePathname } from "next/navigation";
import { MEMBER_UNIVERSITIES } from "@/lib/universities";

// 大学写真はトップページだけで使うので、クレジットもトップページのフッターにだけ出す
export default function PhotoCredits() {
    const pathname = usePathname();
    if (pathname !== "/") return null;

    const credited = MEMBER_UNIVERSITIES.flatMap(({ name, credit }) => credit ? [{ name, credit }] : []);
    if (!credited.length) return null;

    return (
        <p className="text-[10px] leading-relaxed text-slate-400">
            写真:{" "}
            {credited.map(({ name, credit }, i) => (
                <span key={name}>
                    {i > 0 && " / "}
                    {name} <a href={credit.source} target="_blank" rel="noopener noreferrer" className="hover:underline">{credit.author}</a>
                    {" "}(<a href={credit.licenseUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">{credit.license}</a>)
                </span>
            ))}
            {" "}via Wikimedia Commons
        </p>
    );
}
