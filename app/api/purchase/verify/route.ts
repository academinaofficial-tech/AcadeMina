import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { recordPurchasesFromSession } from "@/lib/purchases";
import { auth } from "@clerk/nextjs/server";

export async function POST(req: Request) {
    try {
        const { userId } = await auth();
        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { session_id } = await req.json();

        if (!session_id) {
            return NextResponse.json({ error: "Session ID is required" }, { status: 400 });
        }

        // Stripeからセッションの詳細を取得
        const session = await stripe.checkout.sessions.retrieve(session_id);

        if (session.payment_status !== "paid") {
            return NextResponse.json({ error: "Payment not completed" }, { status: 400 });
        }

        // 他人の決済セッションIDで購入記録を作れないよう、購入者本人か確認
        if (session.metadata?.userId !== userId) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        const { examIds } = await recordPurchasesFromSession(session);
        return NextResponse.json({ success: true, examIds });
    } catch (err: any) {
        console.error("Verification Error:", err);
        return NextResponse.json({ error: "verification_failed" }, { status: 500 });
    }
}
