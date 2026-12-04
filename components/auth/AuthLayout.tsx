import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import type { Appearance } from "@clerk/types";

// ログイン・新規登録の Clerk コンポーネント用。見出しや「はじめてご利用の方」はページ側で出す
export const authAppearance: Appearance = {
    layout: {
        socialButtonsPlacement: "bottom",
        socialButtonsVariant: "blockButton",
    },
    variables: {
        colorPrimary: "#1948ae",
        fontSize: "1rem",
        borderRadius: "0.25rem",
    },
    elements: {
        rootBox: "w-full",
        cardBox: "w-full max-w-none !shadow-none !border-0 !rounded-none !bg-transparent",
        card: "w-full !bg-transparent !shadow-none !border-0 !p-0 gap-6",
        header: "!hidden",
        footerAction: "!hidden",
        footer: "!bg-none !bg-transparent [&>*]:!border-0",
        // ラベルは画面上は出さず（読み上げ用に残す）、プレースホルダーで案内する
        formFieldLabel: "!sr-only",
        formFieldInput: "!h-14 !rounded-sm !border-0 !bg-white !px-5 !text-base !shadow-none focus:!ring-2 focus:!ring-accent/40",
        // 「パスワードを忘れた方はこちら」を入力欄の下・右寄せにする
        formField__password: "flex flex-col",
        formFieldLabelRow__password: "order-last mt-2 justify-end",
        formFieldAction: "!text-xs !font-normal !text-accent hover:!underline",
        formButtonPrimary: "!h-14 !rounded-sm !border-0 !bg-accent !text-lg !font-bold !text-white !shadow-none hover:!opacity-90 normal-case",
        dividerRow: "my-1",
        dividerText: "!text-base !text-slate-600",
        dividerLine: "!bg-transparent",
        socialButtonsBlockButton: "!h-14 !rounded-sm !border !border-slate-300 !bg-white !shadow-none hover:!bg-slate-50",
        socialButtonsBlockButtonText: "!text-lg !font-bold !text-text",
    },
};

export default function AuthLayout({ title, children, switchLabel, switchHref, switchText, note }: {
    title: string;
    children: ReactNode;
    switchLabel: string;
    switchHref: string;
    switchText: string;
    note?: ReactNode;
}) {
    return (
        <main className="mt-20 bg-white px-4 py-8 md:px-8 md:py-6">
            <div className="mx-auto grid max-w-[1260px] overflow-hidden rounded-xl md:min-h-[calc(100svh-8rem)] md:grid-cols-2">
                <div className="hidden items-center justify-center bg-navy md:flex">
                    <div className="flex items-center gap-4 text-white">
                        <span className="relative h-16 w-20 shrink-0 overflow-hidden" aria-hidden="true">
                            <Image src="/images/icon.png" alt="" width={116} height={116} className="absolute -top-[14px] -left-[18px] max-w-none brightness-0 invert" />
                        </span>
                        <span className="text-5xl font-black tracking-tight">AcadeMina</span>
                    </div>
                </div>

                <div className="flex flex-col items-center justify-center bg-[#f3f7fe] px-6 py-14 sm:px-12">
                    <div className="w-full max-w-[400px]">
                        <h1 className="mb-10 text-center text-3xl font-bold tracking-wide text-accent">{title}</h1>
                        {children}

                        <div className="mt-12 flex items-center gap-4 text-sm text-slate-600">
                            <span className="h-px flex-1 bg-slate-300" />
                            {switchLabel}
                            <span className="h-px flex-1 bg-slate-300" />
                        </div>
                        <p className="mt-5 text-center">
                            <Link href={switchHref} className="font-bold text-text underline underline-offset-4 hover:text-accent">
                                <span aria-hidden="true">» </span>{switchText}
                            </Link>
                        </p>
                        {note && <div className="mt-8 text-center text-xs leading-relaxed text-slate-500">{note}</div>}
                    </div>
                </div>
            </div>
        </main>
    );
}
