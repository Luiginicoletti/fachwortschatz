import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/** POST que só calcula e não grava nada no banco. */
const READ_ONLY_POST_ALLOWLIST = new Set(["/api/prompt-builder"]);

export function proxy(request: NextRequest) {
  if (process.env.NEXT_PUBLIC_READ_ONLY !== "true") {
    return NextResponse.next();
  }
  if (SAFE_METHODS.has(request.method)) {
    return NextResponse.next();
  }

  const pathname = request.nextUrl.pathname.replace(/\/+$/, "");
  if (request.method === "POST" && READ_ONLY_POST_ALLOWLIST.has(pathname)) {
    return NextResponse.next();
  }

  return NextResponse.json(
    {
      error:
        "This instance is read-only. Run the project locally to edit the corpus.",
    },
    { status: 403 },
  );
}

export const config = {
  matcher: "/api/:path*",
};
