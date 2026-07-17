import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Middleware Next.js — protezione server-side delle route + refresh sessione Supabase.
 *
 * Se Supabase non è ancora configurato (env var mancanti), lascia passare tutto
 * (l'AuthContext client-side gestirà la protezione col mock).
 *
 * Rotte protette: /profilo/* — se non loggato, redirect a /accedi.
 */

const PROTECTED_ROUTES = ["/profilo"];

export async function middleware(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Fallback: se Supabase non è configurato → skip middleware auth,
  // la protezione client-side in ProfiloPage gestirà il redirect.
  if (!url || !anon) {
    return NextResponse.next();
  }

  const response = NextResponse.next({ request });

  const supabase = createServerClient(url, anon, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookies) {
        cookies.forEach(({ name, value }) => request.cookies.set(name, value));
        cookies.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  // Refresha la sessione se in scadenza (essenziale per SSR)
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  const isProtected = PROTECTED_ROUTES.some((p) => path.startsWith(p));

  // Rotta protetta senza sessione → /accedi
  if (isProtected && !user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/accedi";
    loginUrl.searchParams.set("next", path);
    return NextResponse.redirect(loginUrl);
  }

  // NOTA: prima qui redirigevamo utenti loggati che vanno su /accedi o /iscriviti
  // verso /profilo. Rimosso per evitare cicli di redirect infiniti quando il
  // client-side auth state e il server-side auth state divergono per qualche istante.
  // Se l'utente è loggato e visita /accedi, mostreremo un messaggio contestuale.

  return response;
}

export const config = {
  matcher: [
    // Esclude asset statici, immagini, API interne di Next
    "/((?!_next/static|_next/image|favicon.ico|logo-lafenice.png|prodotti|.*\\.(?:svg|png|jpg|jpeg|gif|webp|mp4|mov|webm|ico)$).*)",
  ],
};
