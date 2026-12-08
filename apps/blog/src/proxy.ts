import { NextResponse, type NextRequest } from "next/server";
import { getConfiguredAdminPath } from "@/lib/security";

export function proxy(req: NextRequest) {
  const pathname = req.nextUrl.pathname;

  // Chặn tuyệt đối các đường dẫn quản trị phổ biến để tránh bị dò
  if (
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    pathname === "/wp-admin" ||
    pathname.startsWith("/wp-admin/") ||
    pathname === "/login"
  ) {
    return new NextResponse("Not Found", {
      status: 404,
      headers: {
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow",
      },
    });
  }

  const adminPath = getConfiguredAdminPath();
  const isPortal =
    pathname.startsWith("/api/portal") ||
    Boolean(adminPath && (pathname === `/${adminPath}` || pathname.startsWith(`/${adminPath}/`)));

  const res = NextResponse.next();
  if (isPortal) {
    res.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    res.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
  }
  return res;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|downloads/).*)"],
};
