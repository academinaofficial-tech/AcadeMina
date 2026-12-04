// トップページ「Who We Are」の大学写真。画像は public/images/universities/ に置く。
// Wikimedia Commons の CC 画像はクレジット表記が必須（フッターに表示）
export type PhotoCredit = { author: string; license: string; licenseUrl: string; source: string };
export const MEMBER_UNIVERSITIES: { name: string; image?: string; credit?: PhotoCredit }[] = [
  {
    name: "東京大学",
    image: "/images/universities/utokyo.jpg",
    credit: {
      author: "Kakidai",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      source: "https://commons.wikimedia.org/wiki/File:Yasuda_Auditorium_-_Tokyo_University_3.jpg",
    },
  },
  {
    name: "京都大学",
    image: "/images/universities/kyoto.jpg",
    credit: {
      author: "Soraie8288",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      source: "https://commons.wikimedia.org/wiki/File:Kyoto_University_Clock_Tower.jpg",
    },
  },
  {
    name: "東京科学大学",
    image: "/images/universities/isct.jpg",
    credit: {
      author: "03",
      license: "CC BY 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
      source: "https://commons.wikimedia.org/wiki/File:Institute_of_Science_Tokyo_2.jpg",
    },
  },
  {
    name: "東北大学",
    image: "/images/universities/tohoku.jpg",
    credit: {
      author: "XIllfromTOKYO",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
      source: "https://commons.wikimedia.org/wiki/File:Tohoku_university_-_Kawanai_campus_entrance.JPG",
    },
  },
];
