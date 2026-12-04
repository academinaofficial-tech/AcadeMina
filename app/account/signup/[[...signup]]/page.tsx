import { SignUp } from "@clerk/nextjs";
import Link from "next/link";
import AuthLayout, { authAppearance } from "@/components/auth/AuthLayout";
import { safeRedirectPath } from "@/lib/safeRedirect";

export default function SignupPage({ searchParams }: { searchParams: { redirect_url?: string } }) {
    // 登録後はプロフィール入力（オンボーディング）を経て、元のページ（?redirect_url=）へ戻す
    const redirectUrl = safeRedirectPath(searchParams.redirect_url);
    const onboardingUrl = redirectUrl ? `/onboarding?redirect=${encodeURIComponent(redirectUrl)}` : "/onboarding";
    const loginHref = redirectUrl ? `/account/login?redirect_url=${encodeURIComponent(redirectUrl)}` : "/account/login";

    return (
        <AuthLayout
            title="新規会員登録"
            switchLabel="すでに会員の方"
            switchHref={loginHref}
            switchText="ログイン"
            note={<>登録することで<Link href="/legal" className="mx-0.5 font-bold text-text hover:underline">利用規約・プライバシーポリシー</Link>に同意したものとみなされます。</>}
        >
            <SignUp routing="path" path="/account/signup" signInUrl={loginHref} forceRedirectUrl={onboardingUrl} appearance={authAppearance} />
        </AuthLayout>
    );
}
