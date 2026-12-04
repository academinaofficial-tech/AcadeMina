import { ClerkProvider } from "@clerk/nextjs";
import { jaJP } from "@clerk/localizations";

// jaJP の signUp / signIn を丸ごと置き換えると他の文言が英語に戻るので、start だけを部分的に上書きする
const localization = {
    ...jaJP,
    formFieldInputPlaceholder__emailAddress: "メールアドレスを入力してください",
    formFieldInputPlaceholder__password: "パスワードを入力してください",
    formFieldAction__forgotPassword: "パスワードを忘れた方はこちら",
    signUp: {
        ...jaJP.signUp,
        start: {
            ...jaJP.signUp?.start,
            actionText: "すでに会員の方はこちらから",
            actionLink: "ログイン",
        },
    },
    signIn: {
        ...jaJP.signIn,
        start: {
            ...jaJP.signIn?.start,
            actionText: "新規会員登録はこちらから",
            actionLink: "会員登録",
        },
    },
};

export default function AppProviders({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <ClerkProvider
            appearance={{
                elements: {
                    formButtonPrimary: "action-button",
                    socialButtonsBlockButton: "action-button",
                    // ページ側の見出し（PageIntro）があるので、カード内の見出しは出さない
                    header: "!hidden",
                    // 名前は任意項目なので入力欄ごと隠す（Clerk ダッシュボードで無効化するのが本筋）
                    formFieldRow__name: "!hidden",
                },
            }}
            localization={localization}
        >
            {children}
        </ClerkProvider>
    );
}
