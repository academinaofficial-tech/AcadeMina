import { Metadata } from 'next';
import Button from '@/components/ui/Button';
import PageIntro from '@/components/ui/PageIntro';

export const metadata: Metadata = {
  title: '近日公開 | AcadeMina',
  description: '現在準備中です。公開までもうしばらくお待ちください。',
};

export default function ComingSoonPage() {
  return (
    <main className="mt-20 min-h-screen bg-gray-50">
      <PageIntro title="近日公開予定" description={metadata.description}>
        <Button href="/" className="px-8 text-sm">トップページに戻る</Button>
      </PageIntro>
    </main>
  );
}
