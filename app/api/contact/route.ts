import { NextResponse } from "next/server";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

const typeLabels: Record<string, string> = {
  student: "学生として",
  lab: "研究室・教員として",
  univ_corp: "大学・企業として",
  other: "その他",
};

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

// 同一IPからの連続送信を制限（サーバーのインスタンス単位の簡易制限）
const RATE_LIMIT = 3;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const recentSubmissions = new Map<string, number[]>();

function isRateLimited(ip: string) {
  const now = Date.now();
  const times = (recentSubmissions.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (times.length >= RATE_LIMIT) return true;
  recentSubmissions.set(ip, [...times, now]);
  return false;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const field = (key: string, max: number) => String(body?.[key] ?? "").trim().slice(0, max);

    // ボット用の見えない欄が埋まっていたら、成功を装って破棄
    if (field("website", 200)) return NextResponse.json({ success: true });

    const type = field("type", 20);
    const name = field("name", 100);
    const affiliation = field("affiliation", 200);
    const email = field("email", 200);
    const subject = field("subject", 200);
    const message = field("message", 2000);

    if (!name || !email || !subject || !message) {
      return NextResponse.json({ error: "必須項目が入力されていません。" }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "メールアドレスの形式が正しくありません。" }, { status: 400 });
    }

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
    if (isRateLimited(ip)) {
      return NextResponse.json({ error: "短時間に送信が集中しています。しばらくしてから再度お試しください。" }, { status: 429 });
    }

    const typeLabel = typeLabels[type] || "その他";
    const safe = {
      name: escapeHtml(name),
      affiliation: escapeHtml(affiliation || "未記入"),
      email: escapeHtml(email),
      subject: escapeHtml(subject),
      message: escapeHtml(message),
    };

    // 運営への通知メール
    await resend.emails.send({
      from: "AcadeMina Contact <send@academina.com>",
      to: "info@academina.com",
      replyTo: email,
      subject: `【お問い合わせ】${subject.replace(/[\r\n]/g, " ")}（${name.replace(/[\r\n]/g, " ")}様より）`,
      html: `
        <h2>AcadeMina お問い合わせフォームより新しいメッセージ</h2>
        <p><strong>お問い合わせ種類:</strong> ${typeLabel}</p>
        <p><strong>氏名:</strong> ${safe.name}</p>
        <p><strong>所属:</strong> ${safe.affiliation}</p>
        <p><strong>メールアドレス:</strong> ${safe.email}</p>
        <p><strong>件名:</strong> ${safe.subject}</p>
        <hr />
        <h3>お問い合わせ内容:</h3>
        <p style="white-space: pre-wrap;">${safe.message}</p>
      `,
    });

    // ユーザーへの自動返信（入力内容は載せない：第三者宛ての迷惑メール送信に悪用されないため）
    await resend.emails.send({
      from: "AcadeMinaサポート <send@academina.com>",
      to: email,
      subject: "【AcadeMina】お問い合わせを受け付けました",
      html: `
        <p>AcadeMinaへのお問い合わせありがとうございます。</p>
        <p>内容を確認のうえ、担当者より順次ご返信いたします。</p>
        <p>お心当たりのない場合は、このメールを破棄してください。</p>
        <hr />
        <p>このメールは送信専用です。</p>
        <p>AcadeMina 運営チーム</p>
      `,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Contact API Error:", error);
    return NextResponse.json({ error: "送信に失敗しました。" }, { status: 500 });
  }
}
