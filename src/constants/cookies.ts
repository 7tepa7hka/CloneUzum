/**
 * Раньше эта константа экспортировалась прямо из src/app/api/city/route.ts —
 * Next.js разрешает route.ts экспортировать только строго определённый
 * набор имён (GET/POST/dynamic/revalidate и т.п.), любой другой именованный
 * экспорт валит билд с ошибкой типов ("... is not a valid Route export
 * field"). На dev-сервере (next dev) эта проверка не включена, поэтому
 * баг проявился только на билде для Vercel — вынесено в отдельный файл.
 */
export const CITY_COOKIE_NAME = "delivery_city";
