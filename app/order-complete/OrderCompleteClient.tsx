"use client";

import { Exam } from "@prisma/client";
import Link from "next/link";
import { useState, useEffect } from "react";
import Button from "@/components/ui/Button";
import PageIntro from "@/components/ui/PageIntro";
import { useSearchParams } from "next/navigation";
import DownloadPdfButton from "@/app/mypage/DownloadPdfButton";
import { useCartStore } from "@/lib/cartStore";

interface OrderCompleteClientProps {
    allExams: Exam[];
}

export default function OrderCompleteClient({ allExams }: OrderCompleteClientProps) {
    const [order, setOrder] = useState<{ orderId: string; items: string[] } | null>(null);
    const [mounted, setMounted] = useState(false);
    const [verifying, setVerifying] = useState(false);

    const searchParams = useSearchParams();
    const clearCart = useCartStore((s) => s.clearCart);

    useEffect(() => {
        setMounted(true);

        const verifyPayment = async () => {
            const sessionId = searchParams.get("session_id");
            if (!sessionId) return;

            setVerifying(true);
            try {
                const res = await fetch("/api/purchase/verify", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ session_id: sessionId }),
                });
                const data = await res.json();
                if (data.examIds) {
                    // 決済が確認できたのでカートを空にする
                    clearCart();
                    setOrder({ orderId: sessionId.slice(-8).toUpperCase(), items: data.examIds });
                }
            } catch (error) {
                console.error("Verification failed:", error);
            } finally {
                setVerifying(false);
            }
        };

        verifyPayment();
    }, []);

    if (!mounted) return null;

    if (verifying) {
        return (
            <PageIntro title="決済を確認中" description="確認が完了すると、購入した教材が表示されます。" />
        );
    }

    if (!order) {
        return (
            <PageIntro title="注文情報が見つかりませんでした" description="購入済みの教材はマイページから確認できます。">
                <Button href="/exam-store">
                    教材ストアへ戻る
                </Button>
            </PageIntro>
        );
    }

    const purchasedItems = order.items
        .map(id => allExams.find(e => e.id === id))
        .filter((e): e is Exam => !!e);

    const recommendations = allExams
        .filter(e => !order.items.includes(e.id))
        .slice(0, 3);

    return (
        <div>
            <PageIntro title="ご購入ありがとうございます！" description="決済が完了しました。購入した教材をダウンロードできます。" />
            <div className="mx-auto max-w-[800px] px-5 py-12">
                {/* Success Card */}
                <div className="bg-white rounded-[40px] p-10 md:p-16 text-center border border-gray-100 shadow-2xl shadow-blue-500/5 mb-16">
                    <div className="inline-flex items-center gap-2 bg-gray-50 px-6 py-3 rounded-2xl text-sm font-bold border border-gray-100 mb-12">
                        <span className="text-gray-400 uppercase tracking-widest">Order ID:</span>
                        <span className="text-accent italic font-black text-lg">{order.orderId}</span>
                    </div>

                    <div className="bg-blue-50/50 border-2 border-blue-100 rounded-[32px] p-8 md:p-10 text-left mb-12">
                        <h2 className="text-xl font-black mb-6 flex items-center gap-3">
                            <span className="w-2 h-6 bg-accent rounded-full"></span>
                            購入した教材
                        </h2>
                        <div className="space-y-4">
                            {purchasedItems.map(item => (
                                <div key={item.id} className="flex items-center gap-4 p-5 bg-white rounded-2xl border border-blue-100 shadow-sm">
                                    <div className="w-12 h-12 bg-accent rounded-xl flex items-center justify-center text-white text-xl shrink-0">
                                        📄
                                    </div>
                                    <div className="flex-1">
                                        <div className="text-sm font-bold leading-tight mb-1">{item.title}</div>
                                        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">PDF Content</div>
                                    </div>
                                    <DownloadPdfButton examId={item.id} hasPdfKey={!!item.pdfKey} />
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="flex flex-col md:flex-row gap-4 justify-center">
                        <Button href="/mypage">
                            マイページで確認する
                        </Button>
                        <Button href="/exam-store">
                            教材ストアに戻る
                        </Button>
                    </div>
                </div>

                {/* Cross-sell */}
                {recommendations.length > 0 && (
                    <div>
                        <h2 className="text-2xl font-black mb-8 flex items-center gap-3">
                            こちらもおすすめ
                            <span className="text-[10px] font-bold text-gray-300 bg-gray-100 px-2 py-1 rounded">Recommended</span>
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {recommendations.map(rec => (
                                <Link
                                    key={rec.id}
                                    href={`/exam/product/${rec.id}`}
                                    className="bg-white border border-gray-100 rounded-2xl overflow-hidden hover:shadow-xl transition-all group"
                                >
                                    <div className="h-32 bg-gray-100 bg-cover bg-center" style={{ backgroundImage: `url("${rec.image || "/images/exam.png"}")` }}></div>
                                    <div className="p-4">
                                        <div className="text-[10px] font-bold text-accent mb-2 uppercase tracking-widest">{rec.category}</div>
                                        <div className="text-sm font-bold line-clamp-2 h-10 group-hover:text-accent transition-colors leading-tight mb-4">
                                            {rec.title}
                                        </div>
                                        <div className="text-lg font-black italic">¥{rec.price.toLocaleString()}</div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
