import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import OnboardingForm from "./OnboardingForm";
import PageIntro from "@/components/ui/PageIntro";
import { safeRedirectPath } from "@/lib/safeRedirect";

export default async function OnboardingPage({ searchParams }: { searchParams: { redirect?: string; edit?: string } }) {
    const isEdit = searchParams.edit === "1";
    const redirectTo = safeRedirectPath(searchParams.redirect);
    // 0. すでにプロフィールがある場合はマイページへ
    const { userId } = await auth();
    const user = await currentUser();

    if (!userId || !user) redirect("/account/login");
    const userEmail = user.emailAddresses[0].emailAddress;

    const profile = await prisma.profile.findFirst({
        include: { interestThemes: { select: { id: true } } },
        where: {
            OR: [
                { id: userId },
                { email: userEmail }
            ]
        }
    });

    if (profile) {
        // もし「1メアド1アカウント」でClerkのID(userId)が変わってしまっていた場合、
        // 既存プロフィールのIDを最新のClerk IDに同期させてマイページへ飛ばす
        if (profile.id !== userId) {
            try {
                await prisma.profile.update({
                    where: { email: userEmail },
                    data: { id: userId }
                });
            } catch (err) {
                console.error("Failed to sync profile ID:", err);
            }
        }
        // 編集（?edit=1）でなければ、登録済みの人は戻り先かマイページへ
        if (!isEdit) redirect(redirectTo || "/mypage");
    }

    // 1. 大学・学部・専攻のマスターデータを取得
    const universities = await prisma.university.findMany({
        include: {
            faculties: {
                include: {
                    departments: true,
                },
            },
        },
        orderBy: { name: "asc" },
    });

    // 2. テーマグループとテーマのマスターデータを取得
    const themeGroups = await prisma.themeGroup.findMany({
        include: {
            themes: true,
        },
        orderBy: { name: "asc" },
    });

    return (
        <main className="mt-20 min-h-screen bg-white pb-[100px]">
            <PageIntro
                title={profile ? "プロフィール編集" : "プロフィール登録"}
                description={profile ? "登録内容を変更できます。" : "あなたに合った教材を提案するために、現在の状況や志望校を教えてください。"}
            />
            <div className="mx-auto mt-10 max-w-[800px] px-5 sm:px-10">
                <OnboardingForm
                    universities={universities}
                    themeGroups={themeGroups}
                    initialProfile={profile ? {
                        university: profile.university,
                        faculty: profile.faculty,
                        department: profile.department,
                        grade: profile.grade,
                        careerPath: profile.careerPath,
                        targetSchools: Array.isArray(profile.targetSchools) ? (profile.targetSchools as any[]) : [],
                        themeIds: profile.interestThemes.map((t) => t.id),
                    } : null}
                />
            </div>
        </main>
    );
}
