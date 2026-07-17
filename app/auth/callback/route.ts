import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseServer } from "@/lib/supabase/server";

/**
 * OAuth callback — Supabase Google redirect atterra qui col `?code=...`.
 * Scambiamo il code per una sessione (cookie) e:
 * - Se profilo esistente e completo → redirect a `next` (di default "/")
 * - Se nuovo utente Google (profilo mancante o gender=X) → redirect a /onboarding
 *   per farlo scegliere gender + problematica prima di procedere.
 */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") ?? "/";

  if (!code) {
    return NextResponse.redirect(new URL("/accedi?error=oauth_no_code", url));
  }

  const supabase = getSupabaseServer();
  if (!supabase) {
    return NextResponse.redirect(new URL("/accedi?error=supabase_missing", url));
  }

  const { error, data } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return NextResponse.redirect(
      new URL(`/accedi?error=${encodeURIComponent(error.message)}`, url),
    );
  }

  // Verifica profilo — se manca o è incompleto, mandiamo a onboarding
  if (data.user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("gender")
      .eq("id", data.user.id)
      .maybeSingle();

    // Profilo mancante (nuovo Google user) O incompleto (gender = "X")
    if (!profile || profile.gender === "X") {
      const onboardingUrl = new URL("/onboarding", url);
      onboardingUrl.searchParams.set("next", next);
      return NextResponse.redirect(onboardingUrl);
    }
  }

  return NextResponse.redirect(new URL(next, url));
}
