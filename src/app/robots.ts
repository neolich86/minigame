import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/serverLang";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/auth/", "/me", "/login"] },
      // 검색 유입이 없는 수집 로봇(AI 학습용·SEO 분석 도구)은 막음 — 매번 서버 렌더링이 돌아 Vercel CPU 를 많이 씀.
      // 구글·빙·네이버·다음 검색 로봇과 AI 검색(ChatGPT·Perplexity 검색)은 그대로 허용.
      { userAgent: ["GPTBot", "CCBot", "Bytespider", "meta-externalagent", "Amazonbot", "anthropic-ai", "ClaudeBot", "Google-Extended", "Applebot-Extended", "cohere-ai", "Diffbot", "Omgilibot", "ImagesiftBot", "AhrefsBot", "SemrushBot", "MJ12bot", "DotBot", "PetalBot", "DataForSeoBot", "BLEXBot", "SeekportBot", "serpstatbot"], disallow: "/" },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
