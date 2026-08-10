import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

/**
 * Централизованные security-заголовки (п.11 ТЗ — Headers).
 * Аналог helmet для Next.js через next.config.
 */
const securityHeaders = [
  { key: "X-DNS-Prefetch-Control", value: "on" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self)" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,

  // Библиотеки ниже — чисто серверные (Node.js-клиенты БД/очередей/файлового
  // хранилища), их не нужно "зашивать" в JS-бандл функций Vercel — вместо
  // этого Next.js должен require() их напрямую в рантейме Node.js. Без этой
  // настройки сборщик пытается статически проанализировать все internal
  // require() внутри этих пакетов, включая опциональные/динамические (у
  // bullmq — необязательный клиент @valkey/valkey-glide, который физически
  // не установлен) — и падает с "Module not found" на пустом месте, хотя
  // код никогда не выполняет эту ветку. Это официальный механизм Next.js
  // именно для такого класса проблем.
  serverExternalPackages: ["bullmq", "ioredis", "minio", "pino", "isomorphic-dompurify"],

  images: {
    formats: ["image/webp"],
    remotePatterns: [
      // MinIO (self-hosted S3-compatible storage) — см. .env MINIO_PUBLIC_URL
      {
        protocol: "https",
        hostname: process.env.MINIO_PUBLIC_HOSTNAME ?? "localhost",
      },
      // Демо-изображения seed-скрипта (prisma/seed.ts) — в продакшене
      // заменяются на реальные загрузки в MinIO из кабинета продавца/админки.
      { protocol: "https", hostname: "picsum.photos" },
      { protocol: "https", hostname: "loremflickr.com" },
    ],
  },

  experimental: {
    // Максимальное использование Server Components — тяжёлые клиентские
    // библиотеки (recharts, swiper, leaflet) подключаются только там, где
    // реально нужен интерактив (см. п.10.2 ТЗ).
    optimizePackageImports: ["lucide-react", "recharts", "date-fns"],
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },

  async redirects() {
    return [
      // Единый источник правды для устаревших ссылок — избегаем дублей для SEO (п.13)
      { source: "/catalog", destination: "/catalog/all", permanent: false },
    ];
  },
};

export default withNextIntl(nextConfig);
