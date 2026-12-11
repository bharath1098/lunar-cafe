import { NextRequest, NextResponse } from "next/server";
import { writeStore } from "@/lib/db";
import { getStore } from "@/lib/store";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

function publicError(err: unknown, fallback: string) {
  const message = err instanceof Error ? err.message : "";
  if (
    !message ||
    /is not a function|TURBOPACK|TypeError|ReferenceError|Cannot read|ECONN|ENOENT/i.test(
      message,
    )
  ) {
    return fallback;
  }
  return message;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const step = String(body.step || "");
    const email = String(body.email || "").trim().toLowerCase();
    const ip = clientIp(req);

    if (
      !rateLimit(`forgot:${email || ip}`, 8, 15 * 60_000) ||
      !rateLimit(`forgot-ip:${ip}`, 30, 15 * 60_000)
    ) {
      return NextResponse.json(
        { error: "Too many attempts. Wait a few minutes and try again." },
        { status: 429 },
      );
    }

    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Enter a valid email" }, { status: 400 });
    }

    const store = await getStore();
    const user = store.staff.find((s) => s.email.toLowerCase() === email && s.active);

    if (step === "check") {
      if (!user) {
        return NextResponse.json(
          { error: "No staff account with that email" },
          { status: 404 },
        );
      }
      return NextResponse.json({ ok: true, email: user.email });
    }

    if (step === "reset") {
      if (!user) {
        return NextResponse.json(
          { error: "No staff account with that email" },
          { status: 404 },
        );
      }
      const password = String(body.password || "");
      if (password.length < 6) {
        return NextResponse.json(
          { error: "Password must be at least 6 characters" },
          { status: 400 },
        );
      }
      if (password === user.password) {
        return NextResponse.json(
          { error: "Choose a different password" },
          { status: 400 },
        );
      }
      user.password = password;
      store.auditLog.unshift({
        id: crypto.randomUUID(),
        at: new Date().toISOString(),
        actor: user.email,
        action: "password_reset_forgot",
        detail: user.email,
      });
      store.auditLog = store.auditLog.slice(0, 500);
      await writeStore(store);
      return NextResponse.json({ ok: true, email: user.email });
    }

    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: publicError(err, "Could not reset password. Please try again.") },
      { status: 400 },
    );
  }
}
