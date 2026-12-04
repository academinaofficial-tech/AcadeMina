import { SignIn } from "@clerk/nextjs";
import AuthLayout, { authAppearance } from "@/components/auth/AuthLayout";
import { safeRedirectPath } from "@/lib/safeRedirect";

export default function LoginPage({ searchParams }: { searchParams: { redirect_url?: string } }) {
    // 戻り先（?redirect_url=）は Clerk がログイン後に使う。新規登録へ切り替えても引き継ぐ
    const redirectUrl = safeRedirectPath(searchParams.redirect_url);
    const signupHref = redirectUrl ? `/account/signup?redirect_url=${encodeURIComponent(redirectUrl)}` : "/account/signup";
    // ログイン画面から Google で新規作成された場合も、プロフィール入力を経由させる
    const onboardingUrl = redirectUrl ? `/onboarding?redirect=${encodeURIComponent(redirectUrl)}` : "/onboarding";

    return (
        <AuthLayout title="ログイン" switchLabel="はじめてご利用の方" switchHref={signupHref} switchText="無料新規会員登録">
            <SignIn routing="path" path="/account/login" signUpUrl={signupHref} signUpForceRedirectUrl={onboardingUrl} appearance={authAppearance} />
        </AuthLayout>
    );
}
