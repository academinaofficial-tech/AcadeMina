"use client";

import { useState } from "react";

export default function ContactClient() {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError("");

        const form = new FormData(e.currentTarget);
        const payload = Object.fromEntries(
            ["type", "name", "affiliation", "email", "subject", "message", "website"].map((key) => [key, String(form.get(key) ?? "")])
        );

        try {
            const res = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            if (!res.ok) {
                const data = await res.json().catch(() => null);
                throw new Error(data?.error || "送信に失敗しました。");
            }
            setSubmitted(true);
            window.scrollTo({ top: 0, behavior: "smooth" });
        } catch (err) {
            setError(err instanceof Error ? err.message : "送信に失敗しました。");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (submitted) {
        return (
            <div className="max-w-[700px] mx-auto py-24 px-5 text-center">
                <div className="w-20 h-20 rounded-full bg-accent text-white flex items-center justify-center text-4xl mx-auto mb-8 shadow-lg shadow-accent/20">
                    ✓
                </div>
                <h2 className="text-3xl font-black mb-6">お問い合わせを受け付けました</h2>
                <p className="text-gray-500 leading-relaxed mb-12">
                    お問い合わせありがとうございます。内容を確認の上、担当者より数日以内にご連絡させていただきます。
                </p>
                <button
                    onClick={() => setSubmitted(false)}
                    className="action-button inline-block py-4 px-10 font-bold"
                >
                    フォームに戻る
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-[800px] mx-auto my-16 bg-white p-10 md:p-16 rounded-[40px] shadow-2xl shadow-gray-200/50 border border-gray-100">
            <form onSubmit={handleSubmit} className="space-y-10">
                {/* Type Selection */}
                <section>
                    <label className="block text-sm font-black text-gray-400 uppercase tracking-widest mb-6">
                        お問い合わせの種類 <span className="text-accent ml-1">*</span>
                    </label>
                    <div className="flex flex-wrap gap-3">
                        {[["student", "学生として"], ["lab", "研究室・教員として"], ["univ_corp", "大学・企業として"], ["other", "その他"]].map(([value, type]) => (
                            <label key={value} className="relative group flex-1 min-w-[150px]">
                                <input
                                    type="radio"
                                    name="type"
                                    value={value}
                                    required
                                    className="peer absolute inset-0 opacity-0 cursor-pointer z-10"
                                />
                                <div className="py-4 px-6 border-2 border-gray-50 rounded-2xl text-center font-bold text-sm bg-gray-50/30 peer-checked:border-accent peer-checked:bg-blue-50/50 peer-checked:text-accent transition-all group-hover:border-gray-200">
                                    {type}
                                </div>
                            </label>
                        ))}
                    </div>
                </section>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                        <label className="block text-sm font-black text-gray-400 uppercase tracking-widest mb-3">
                            氏名 <span className="text-accent ml-1">*</span>
                        </label>
                        <input
                            type="text"
                            required
                            name="name"
                            maxLength={200}
                            placeholder="例：山田 太郎"
                            className="w-full p-4 rounded-2xl border border-gray-100 font-bold focus:border-accent outline-none bg-gray-50/30 transition-all"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-black text-gray-400 uppercase tracking-widest mb-3">
                            所属 <span className="text-accent ml-1">*</span>
                        </label>
                        <input
                            type="text"
                            required
                            name="affiliation"
                            maxLength={200}
                            placeholder="例：〇〇大学 / 株式会社〇〇"
                            className="w-full p-4 rounded-2xl border border-gray-100 font-bold focus:border-accent outline-none bg-gray-50/30 transition-all"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-black text-gray-400 uppercase tracking-widest mb-3">
                        メールアドレス <span className="text-accent ml-1">*</span>
                    </label>
                    <input
                        type="email"
                        required
                        name="email"
                            maxLength={200}
                            placeholder="yourname@example.com"
                        className="w-full p-4 rounded-2xl border border-gray-100 font-bold focus:border-accent outline-none bg-gray-50/30 transition-all"
                    />
                </div>

                <div>
                    <label className="block text-sm font-black text-gray-400 uppercase tracking-widest mb-3">
                        件名 <span className="text-accent ml-1">*</span>
                    </label>
                    <input
                        type="text"
                        required
                        name="subject"
                            maxLength={200}
                            placeholder="例：研究室情報の掲載について"
                        className="w-full p-4 rounded-2xl border border-gray-100 font-bold focus:border-accent outline-none bg-gray-50/30 transition-all"
                    />
                </div>

                <div>
                    <label className="block text-sm font-black text-gray-400 uppercase tracking-widest mb-3">
                        お問い合わせ内容 <span className="text-accent ml-1">*</span>
                    </label>
                    <textarea
                        required
                        rows={6}
                        name="message"
                            maxLength={2000}
                            placeholder="詳細内容をご記入ください。"
                        className="w-full p-6 rounded-2xl border border-gray-100 font-bold focus:border-accent outline-none bg-gray-50/30 transition-all resize-none"
                    ></textarea>
                </div>

                <div className="pt-4">
                    <label className="flex items-center gap-3 cursor-pointer group">
                        <input type="checkbox" required className="w-5 h-5 accent-accent" />
                        <span className="text-sm font-bold text-gray-400 group-hover:text-gray-600 transition-colors">
                            <a href="/legal" target="_blank" className="underline">プライバシーポリシー</a>に同意する
                        </span>
                    </label>
                </div>

                {/* スパム対策（人には見えない欄。入力されていたら送信を破棄） */}
                <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

                {error && (
                    <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-700">
                        {error}<br />時間をおいて再度お試しいただくか、info@academina.com までご連絡ください。
                    </p>
                )}

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="action-button w-full py-6 font-black text-xl"
                >
                    {isSubmitting ? "送信中..." : "送信する →"}
                </button>
            </form>
        </div>
    );
}
