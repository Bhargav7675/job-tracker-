import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";

export default NextAuth(authConfig).auth;

export const config = {
  matcher: [
    "/",
    "/dashboard/:path*",
    "/applications/:path*",
    "/resumes/:path*",
    "/settings/:path*",
    "/calendar/:path*",
    "/insights/:path*",
    "/timeline/:path*",
    "/contacts/:path*",
  ],
};
