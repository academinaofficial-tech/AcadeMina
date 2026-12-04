/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.microcms-assets.io",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      {
        source: "/images/(.*)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      // ✅ www統一：academina.com → www.academina.com（最優先）
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'academina.com' }],
        destination: 'https://www.academina.com/:path*',
        permanent: true,
      },

      // ✅ 古いURL構造からの転送
      {
        source: '/column-detail',
        destination: '/column',
        permanent: true,
      },
      { source: '/about', destination: '/#about', permanent: true },

      // 研究室検索はメンテナンス中（/lab でメンテナンス表示。詳細ページも一覧へ）
      { source: '/lab/:path+', destination: '/lab', permanent: false },

      // 廃止したカート・レジ（教材は商品ページから1点ずつ購入）
      { source: '/cart', destination: '/exam-store', permanent: false },
      { source: '/checkout', destination: '/exam-store', permanent: false },

      // 非公開の機能への旧URL
      { source: '/news/:path+', destination: '/news', permanent: false },
      { source: '/mentors/:path*', destination: '/', permanent: false },
      { source: '/qa/:path*', destination: '/', permanent: false },
      { source: '/exam/mentor/:path*', destination: '/', permanent: false },
      { source: '/exam/qa/:path*', destination: '/', permanent: false },
      { source: '/mypage/mentor/:path*', destination: '/mypage', permanent: false },
      { source: '/admin/mentor/:path*', destination: '/mypage', permanent: false },
      { source: '/admin/qa/:path*', destination: '/mypage', permanent: false },

      // ✅ 古い.htmlファイルからの転送
      { source: '/index.html', destination: '/', permanent: true },
      { source: '/about.html', destination: '/#about', permanent: true },
      { source: '/exam', destination: '/exam-store', permanent: true },
      { source: '/exam.html', destination: '/exam-store', permanent: true },
      { source: '/exam-store.html', destination: '/exam-store', permanent: false },
      { source: '/exam-detail.html', destination: '/exam-detail', permanent: false },
      { source: '/lab.html', destination: '/lab', permanent: false },
      { source: '/signup.html', destination: '/signup', permanent: true },
      { source: '/contact.html', destination: '/contact', permanent: true },
      { source: '/mypage.html', destination: '/mypage', permanent: true },
      { source: '/legal.html', destination: '/legal', permanent: true },
    ];
  },
};

module.exports = nextConfig;
