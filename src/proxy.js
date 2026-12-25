// react/next stuff
import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

// Sends a visitor without a login from the dashboard to the login page with a real 307.
// A redirect in page.jsx comes too late for that: loading.jsx has already sent the status 200.
// This only chooses the page, the API still checks the session on every request.
export async function proxy(request) {
  const token = await getToken({ req: request });

  if (!token) {
    return NextResponse.redirect(new URL("/dashboard/login", request.url));
  }

  return NextResponse.next();
}

// only the dashboard itself, never /dashboard/login and /dashboard/register
export const config = { matcher: "/dashboard" };
