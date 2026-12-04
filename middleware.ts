import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isUnreleasedApi = createRouteMatcher(["/api/mentor/:path*", "/api/qa/:path*"]);

const isPublicRoute = createRouteMatcher([
    "/",
    "/contact",
    "/coming-soon",
    "/lab", // メンテナンス表示（/lab/* は next.config.js で /lab へ転送）
    "/column(.*)",
    "/exam/product/(.*)",
    "/exam/department/(.*)",
    "/exam-store",
    "/story(.*)",
    "/news(.*)",
    "/legal",
    "/cart",
    "/api/webhooks/clerk",
    "/api/webhooks/stripe",
    "/api/contact",
    "/api/coupons/validate",
    "/api/crm-export",
    "/account/login(.*)",
    "/account/signup(.*)",
    "/onboarding",
]);

export default clerkMiddleware((auth, req) => {
    if (isUnreleasedApi(req)) {
        return NextResponse.json({ error: "Not Found" }, { status: 404 });
    }

    if (!isPublicRoute(req)) {
        auth().protect();
    }
});

export const config = {
    matcher: ["/((?!.+\\.[\\w]+$|_next).*)", "/", "/(api|trpc)(.*)"],
};
