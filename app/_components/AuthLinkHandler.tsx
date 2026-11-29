// app/_components/AuthLinkHandler.tsx
"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { createClient } from "@/utils/supabase/client";

/**
 * Safety net for email links.
 *
 * 1. After a confirmed email, /auth/confirm redirects to /?confirmed=1. Show a toast and
 *    remove the flag from the address bar.
 * 2. If Supabase ever redirects with tokens in the URL hash (#access_token=...), which
 *    happens when the default email template is still in use, remove them from the address
 *    bar right away and revoke that session, so a live token never sits in browser history.
 */
export default function AuthLinkHandler() {
  useEffect(() => {
    const url = new URL(window.location.href);
    const hash = new URLSearchParams(url.hash.replace(/^#/, ""));

    const confirmedFlag = url.searchParams.get("confirmed") === "1";
    const accessToken = hash.get("access_token");
    const refreshToken = hash.get("refresh_token");
    const hashError = hash.get("error_code") || hash.get("error");

    if (!confirmedFlag && !accessToken && !hashError) return;

    // Clean the address bar BEFORE anything else (and before any Supabase client exists,
    // so it can't read the hash and start a session on its own)
    url.hash = "";
    url.searchParams.delete("confirmed");
    window.history.replaceState(null, "", url.pathname + url.search);

    if (hashError) {
      toast.error("That verification link is invalid or has expired.", {
        description: "Sign up again to get a new one.",
      });
      return;
    }

    // Tokens arrived in the URL: the email is already confirmed, so just revoke them
    if (accessToken && refreshToken) {
      const supabase = createClient();
      supabase.auth
        .setSession({ access_token: accessToken, refresh_token: refreshToken })
        .then(() => supabase.auth.signOut({ scope: "local" }))
        .catch(() => {});
    }

    toast.success("Email confirmed", {
      description: "Your account is ready. Sign in to continue.",
      duration: 8000,
      action: {
        label: "Sign in",
        onClick: () => window.location.assign("/login"),
      },
    });
  }, []);

  return null;
}
