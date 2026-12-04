// 外部サイトへの転送（オープンリダイレクト）を防ぐため、サイト内のパスだけを通す
export function safeRedirectPath(value: unknown, fallback = ""): string {
    if (typeof value !== "string") return fallback;
    if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
    return value;
}
