export { auth as middleware } from "@/lib/auth";

export const config = {
  matcher: ["/((?!signin|signup|api/auth|api/signup|api/health|_next/static|_next/image|favicon.ico).*)"],
};
