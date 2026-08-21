import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";
import { NextResponse } from "next/server";

const { auth } = NextAuth(authConfig);

const STATIC_FILE =
  /\.(?:png|jpg|jpeg|gif|webp|svg|ico|css|js|map|txt|xml|woff2?)$/i;

export default auth((req) => {
  const path = req.nextUrl.pathname;

  // Never gate public assets behind auth (breaks Next/Image + logos)
  if (STATIC_FILE.test(path)) {
    return NextResponse.next();
  }

  const isLoggedIn = !!req.auth;
  const isLogin = path.startsWith("/login");
  const isSignup = path.startsWith("/signup");
  const isForgot = path.startsWith("/forgot-password");
  const isChangePassword = path.startsWith("/change-password");
  const isPasswordApi = path.startsWith("/api/password");
  const isPublicAuthApi =
    path.startsWith("/api/auth") || path.startsWith("/api/signup");

  if (isLoggedIn && (isLogin || isSignup || isForgot)) {
    const mustChange = Boolean(req.auth?.user?.mustChangePassword);
    if (mustChange) {
      return NextResponse.redirect(
        new URL("/change-password", req.nextUrl.origin),
      );
    }
    return NextResponse.redirect(new URL("/dashboard", req.nextUrl.origin));
  }

  if (
    !isLoggedIn &&
    !isLogin &&
    !isSignup &&
    !isForgot &&
    !isPasswordApi &&
    !isPublicAuthApi &&
    !path.startsWith("/api/")
  ) {
    return NextResponse.redirect(new URL("/login", req.nextUrl.origin));
  }

  if (
    isLoggedIn &&
    req.auth?.user?.mustChangePassword &&
    !isChangePassword &&
    !isPasswordApi &&
    !path.startsWith("/api/auth")
  ) {
    return NextResponse.redirect(
      new URL("/change-password", req.nextUrl.origin),
    );
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
