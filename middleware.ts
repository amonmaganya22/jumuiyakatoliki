import { NextRequest, NextResponse } from "next/server";

const protectedRoutes = ["/dashboard", "/meetings", "/prayer-book", "/admin", "/finance", "/leadership"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtected = protectedRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
  if (!isProtected) {
    return NextResponse.next();
  }

  if (!request.cookies.has("jumuiya_session")) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}
