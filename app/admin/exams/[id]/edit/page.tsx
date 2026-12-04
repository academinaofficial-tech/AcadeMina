import { prisma } from "@/lib/prisma";
import { currentUser } from "@clerk/nextjs/server";
import { redirect, notFound } from "next/navigation";
import AdminExamEditClient from "./AdminExamEditClient";
import PageIntro from "@/components/ui/PageIntro";

export const metadata = {
    title: "教材編集 | Admin | AcadeMina",
};

export default async function AdminExamEditPage({ params }: { params: { id: string } }) {
    const user = await currentUser();
    const role = (user?.publicMetadata as any)?.role;
    if (role !== "admin") redirect("/");

    const [exam, universities] = await Promise.all([
        prisma.exam.findUnique({
            where: { id: params.id },
            include: {
                department: {
                    include: {
                        faculty: {
                            include: { university: true },
                        },
                    },
                },
            },
        }),
        prisma.university.findMany({
            include: {
                faculties: {
                    include: { departments: true },
                },
            },
        }),
    ]);

    if (!exam) notFound();

    return (
        <main className="mt-20 min-h-screen bg-gray-50/50">
            <PageIntro title="教材を編集" description={exam.title} />
            <div className="mx-auto max-w-4xl px-5 py-12">
                <AdminExamEditClient exam={exam} hierarchy={universities} />
            </div>
        </main>
    );
}
