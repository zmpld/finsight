// app/auth/confirm/route.ts
import { type NextRequest, NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/utils/supabase/server";

// Only these link types may be confirmed here
const ALLOWED_TYPES: EmailOtpType[] = ["signup", "email"];

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;

  // Always land on the same clean URL: no tokens, no hash, no open-redirect surface
  const home = request.nextUrl.clone();
  home.pathname = "/";
  home.search = "";
  home.hash = "";

  if (tokenHash && type && ALLOWED_TYPES.includes(type)) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });

    if (!error) {
      // The email is now confirmed. End the temporary session so the person signs in
      // explicitly. "local" only clears this browser, never the user's other devices.
      await supabase.auth.signOut({ scope: "local" });
      home.search = "?confirmed=1";
      return NextResponse.redirect(home);
    }
  }

  const login = request.nextUrl.clone();
  login.pathname = "/login";
  login.search = "?error=confirm_failed";
  login.hash = "";
  return NextResponse.redirect(login);
}
