import { NextResponse } from "next/server";
import { setSessionCookie, validateCredentials } from "@/lib/auth/server";

export async function POST(request: Request) {
  const body = (await request.json()) as {
    username?: string;
    password?: string;
  };

  if (!body.username || !body.password) {
    return NextResponse.json({ message: "Missing credentials" }, { status: 400 });
  }

  if (!validateCredentials(body.username, body.password)) {
    return NextResponse.json({ message: "Invalid credentials" }, { status: 401 });
  }

  await setSessionCookie(body.username);

  return NextResponse.json({ ok: true });
}
