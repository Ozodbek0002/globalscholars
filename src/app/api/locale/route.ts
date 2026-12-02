import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json();
  const locale = ["uz", "ru", "en"].includes(body.locale) ? body.locale : "uz";
  const response = NextResponse.json({ locale });
  response.cookies.set("gs_locale", locale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return response;
}
