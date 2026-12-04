import type Stripe from "stripe";
import { prisma } from "@/lib/prisma";

// 決済完了セッションから購入記録を作る。Stripe Webhook と購入完了ページの確認処理の両方から呼ばれるため、
// 同じセッションを何度処理しても購入記録とクーポン使用回数が二重にならないようにする
export async function recordPurchasesFromSession(session: Stripe.Checkout.Session) {
    const userId = session.metadata?.userId;
    const examIds = session.metadata?.cartIds?.split(",").filter(Boolean) || [];
    const couponCode = session.metadata?.couponCode;

    if (!userId || examIds.length === 0) {
        throw new Error("Session metadata is missing userId or cartIds");
    }

    await prisma.$transaction(async (tx) => {
        const alreadyRecorded = await tx.purchase.findFirst({ where: { stripeId: session.id } });
        if (alreadyRecorded) return;

        // 以前に別の決済で購入済みの教材は重ねて作らない
        const owned = await tx.purchase.findMany({
            where: { profileId: userId, examId: { in: examIds } },
            select: { examId: true },
        });
        const ownedIds = new Set(owned.map((p) => p.examId));

        await tx.purchase.createMany({
            data: examIds
                .filter((examId) => !ownedIds.has(examId))
                .map((examId) => ({ profileId: userId, examId, stripeId: session.id })),
        });

        if (couponCode) {
            await tx.coupon.update({
                where: { code: couponCode },
                data: { usedCount: { increment: 1 } },
            });
        }
    });

    return { userId, examIds };
}
