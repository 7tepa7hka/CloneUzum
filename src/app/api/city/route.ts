import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { CITY_COOKIE_NAME } from "@/constants/cookies";

/**
 * GET, а не POST — ссылка в дропдауне должна работать и как обычный <a>
 * (SEO-краулер, открытие в новой вкладке), деградация без JS сохраняется.
 */
export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get("slug");
  const referer = request.headers.get("referer") ?? "/";

  if (!slug) {
    return NextResponse.redirect(new URL(referer));
  }

  const city = await prisma.city.findUnique({ where: { slug } });
  if (!city) {
    return NextResponse.redirect(new URL(referer));
  }

  const response = NextResponse.redirect(new URL(referer));
  response.cookies.set(CITY_COOKIE_NAME, slug, {
    maxAge: 60 * 60 * 24 * 365,
    path: "/",
    sameSite: "lax",
  });
  return response;
}
