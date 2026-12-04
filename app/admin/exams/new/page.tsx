import { prisma } from "@/lib/prisma";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import AdminExamNewClient from "./AdminExamNewClient";
import PageIntro from "@/components/ui/PageIntro";

export const metadata = {
  title: "教材登録 | Admin | AcadeMina",
};

export default async function AdminExamNewPage() {
  const user = await currentUser();
  const role = (user?.publicMetadata as any)?.role;
  if (role !== "admin") redirect("/");

  const universities = await prisma.university.findMany({
    include: {
      faculties: {
        include: {
          departments: true,
        },
      },
    },
  });

  return (
    <main className="mt-20 min-h-screen bg-gray-50/50">
      <PageIntro title="新しい教材を登録" description="教材の情報や販売価格を入力します。" />
      <div className="mx-auto max-w-4xl px-5 py-12">
        <AdminExamNewClient hierarchy={universities} />
      </div>
    </main>
  );
}
