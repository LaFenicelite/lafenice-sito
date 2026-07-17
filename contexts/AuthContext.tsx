"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Gender, ProblemSlug } from "@/lib/care-system";
import { getSupabaseBrowser } from "@/lib/supabase/client";

/**
 * AuthContext — punto unico per la logica di autenticazione.
 *
 * Modalità dinamica:
 * - Se NEXT_PUBLIC_SUPABASE_URL + NEXT_PUBLIC_SUPABASE_ANON_KEY sono definite
 *   → usa Supabase reale (Google OAuth, email/password, sessione persistente).
 * - Altrimenti → fallback mock con localStorage per far continuare lo sviluppo.
 *
 * Nessun componente del sito conosce questa distinzione — legge solo useAuth().
 */

export interface AuthUser {
  email: string;
  name: string;
  gender: Gender;
  problem: ProblemSlug;
  currentPoints: number;
  cumulatedPoints: number;
  daysWithUs: number;
  productsInRitual: number;
  actionsCompleted: number;
  lastActivityDays: number;
  createdAt: string;
}

export interface RegisterInput {
  email: string;
  password: string;
  name: string;
  gender: Gender;
  problem: ProblemSlug;
}

interface AuthResult {
  ok: boolean;
  error?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<AuthResult>;
  loginWithGoogle: () => Promise<AuthResult>;
  register: (data: RegisterInput) => Promise<AuthResult>;
  logout: () => Promise<void>;
  updateUser: (patch: Partial<AuthUser>) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const MOCK_STORAGE_KEY = "lafenice:auth";

// ═══════════════════════════════════════════════════════════════════════
// PROVIDER — decide runtime tra Supabase e mock
// ═══════════════════════════════════════════════════════════════════════

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [supabase, setSupabase] = useState<ReturnType<typeof getSupabaseBrowser>>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Init Supabase client (solo client-side)
  useEffect(() => {
    setSupabase(getSupabaseBrowser());
  }, []);

  // ─── Bootstrap sessione: Supabase o mock ─────────────────────────────
  useEffect(() => {
    if (supabase === null && typeof window !== "undefined") {
      // Fallback mock: leggi da localStorage
      try {
        const raw = localStorage.getItem(MOCK_STORAGE_KEY);
        if (raw) setUser(JSON.parse(raw));
      } catch {}
      setIsLoading(false);
      return;
    }

    if (!supabase) return;

    let cancelled = false;

    // Rete di sicurezza: dopo 8 secondi forziamo comunque isLoading=false.
    // 8s dà tempo a Supabase anche con network lento; 4s era troppo aggressivo
    // e faceva scattare il "non loggato apparente" prima che l'hydration finisse.
    const safetyTimeout = window.setTimeout(() => {
      if (!cancelled) {
        console.warn("[Auth] safety timeout — isLoading forzato a false");
        setIsLoading(false);
      }
    }, 8000);

    // Supabase attivo: leggi sessione corrente + sottoscrivi a cambi
    (async () => {
      try {
        const { data } = await supabase.auth.getUser();
        if (data.user && !cancelled) {
          const hydrated = await hydrateUserFromSupabase(supabase, data.user);
          if (!cancelled) setUser(hydrated);
        }
      } catch (err) {
        console.error("[Auth] bootstrap failed:", err);
      } finally {
        // isLoading SEMPRE a false alla fine, altrimenti "Un momento…" infinito
        if (!cancelled) {
          window.clearTimeout(safetyTimeout);
          setIsLoading(false);
        }
      }
    })();

    const { data: sub } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === "SIGNED_OUT") {
        setUser(null);
        return;
      }
      if (session?.user) {
        try {
          const hydrated = await hydrateUserFromSupabase(supabase, session.user);
          if (!cancelled) setUser(hydrated);
        } catch (err) {
          console.error("[Auth] state change hydration failed:", err);
        }
      }
    });

    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimeout);
      sub.subscription.unsubscribe();
    };
  }, [supabase]);

  // Persist mock su ogni cambio
  useEffect(() => {
    if (supabase !== null || isLoading) return; // solo in modalità mock
    if (typeof window === "undefined") return;
    try {
      if (user) localStorage.setItem(MOCK_STORAGE_KEY, JSON.stringify(user));
      else localStorage.removeItem(MOCK_STORAGE_KEY);
    } catch {}
  }, [user, supabase, isLoading]);

  // ─── Login ───────────────────────────────────────────────────────────
  const login = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      if (supabase) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) return { ok: false, error: mapAuthError(error.message) };
        return { ok: true };
      }
      // MOCK
      if (!email.includes("@")) return { ok: false, error: "Email non valida" };
      if (!password || password.length < 4)
        return { ok: false, error: "Password troppo corta" };
      await new Promise((r) => setTimeout(r, 300));
      setUser(makeDemoLoginUser(email));
      return { ok: true };
    },
    [supabase],
  );

  // ─── Google OAuth ────────────────────────────────────────────────────
  const loginWithGoogle = useCallback(async (): Promise<AuthResult> => {
    if (supabase) {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=/`,
        },
      });
      if (error) return { ok: false, error: mapAuthError(error.message) };
      return { ok: true };
    }
    // MOCK
    await new Promise((r) => setTimeout(r, 400));
    setUser(makeGoogleLoginUser());
    return { ok: true };
  }, [supabase]);

  // ─── Register ────────────────────────────────────────────────────────
  const register = useCallback(
    async (data: RegisterInput): Promise<AuthResult> => {
      if (supabase) {
        const { error, data: signup } = await supabase.auth.signUp({
          email: data.email,
          password: data.password,
          options: {
            data: {
              name: data.name,
              gender: data.gender,
              problem: data.problem,
            },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=/`,
          },
        });
        if (error) return { ok: false, error: mapAuthError(error.message) };
        // Crea riga profile nel DB (RLS permissive per l'insert dell'auth.uid())
        if (signup.user) {
          await supabase.from("profiles").insert({
            id: signup.user.id,
            name: data.name,
            gender: data.gender,
            problem: data.problem,
            current_points: 15,
            cumulated_points: 15,
          });
        }
        return { ok: true };
      }
      // MOCK
      if (!data.email.includes("@")) return { ok: false, error: "Email non valida" };
      if (!data.password || data.password.length < 8)
        return { ok: false, error: "Password troppo corta (min 8)" };
      if (!data.name?.trim()) return { ok: false, error: "Nome mancante" };
      await new Promise((r) => setTimeout(r, 300));
      setUser(makeNewUser(data));
      return { ok: true };
    },
    [supabase],
  );

  // ─── Logout ──────────────────────────────────────────────────────────
  const logout = useCallback(async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem(MOCK_STORAGE_KEY);
      } catch {}
    }
  }, [supabase]);

  const updateUser = useCallback((patch: Partial<AuthUser>) => {
    setUser((prev) => (prev ? { ...prev, ...patch } : prev));
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: !!user,
      isLoading,
      login,
      loginWithGoogle,
      register,
      logout,
      updateUser,
    }),
    [user, isLoading, login, loginWithGoogle, register, logout, updateUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth() va usato dentro <AuthProvider>");
  return ctx;
}

// ═══════════════════════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════════════════════

async function hydrateUserFromSupabase(
  supabase: NonNullable<ReturnType<typeof getSupabaseBrowser>>,
  authUser: {
    id: string;
    email?: string;
    user_metadata?: Record<string, unknown>;
  },
): Promise<AuthUser> {
  // Carica profilo dal DB. maybeSingle() → null se non esiste (non crasha come .single()).
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", authUser.id)
    .maybeSingle();

  const meta = authUser.user_metadata ?? {};
  const email = authUser.email ?? "";

  // Se il profilo non esiste (caso: primo login via Google), creiamo la riga
  // con dati minimi. Gender resta "X" (placeholder) → l'utente completerà su /onboarding.
  if (!profile) {
    const googleName = (meta.full_name as string) ?? (meta.name as string) ?? guessName(email);
    const { error: insertErr } = await supabase.from("profiles").insert({
      id: authUser.id,
      name: googleName,
      gender: "X", // sentinel "non specificato" — driver del redirect a /onboarding
      problem: "cute-sensibile", // placeholder (l'utente lo sceglierà)
      current_points: 15,
      cumulated_points: 15,
    });
    if (insertErr) {
      console.error("[Auth] profile insert failed:", insertErr);
      // Anche se l'insert fallisce, torniamo dati minimi così l'utente non resta bloccato
    }
    return {
      email,
      name: googleName,
      gender: "X",
      problem: "cute-sensibile",
      currentPoints: 15,
      cumulatedPoints: 15,
      daysWithUs: 0,
      productsInRitual: 0,
      actionsCompleted: 1,
      lastActivityDays: 0,
      createdAt: new Date().toISOString(),
    };
  }

  return {
    email,
    name: (profile.name as string) ?? guessName(email),
    gender: (profile.gender as Gender) ?? "F",
    problem: (profile.problem as ProblemSlug) ?? "cute-sensibile",
    currentPoints: (profile.current_points as number) ?? 15,
    cumulatedPoints: (profile.cumulated_points as number) ?? 15,
    daysWithUs: (profile.days_with_us as number) ?? 0,
    productsInRitual: (profile.products_in_ritual as number) ?? 0,
    actionsCompleted: (profile.actions_completed as number) ?? 1,
    lastActivityDays: (profile.last_activity_days as number) ?? 0,
    createdAt: (profile.created_at as string) ?? new Date().toISOString(),
  };
}

function mapAuthError(msg: string): string {
  const m = msg.toLowerCase();
  if (m.includes("invalid login credentials")) return "Email o password errati";
  if (m.includes("email not confirmed")) return "Verifica la tua email prima di accedere";
  if (m.includes("user already registered")) return "Email già registrata — accedi";
  if (m.includes("password should be at least")) return "Password troppo corta (min 6)";
  if (m.includes("rate limit")) return "Troppi tentativi — riprova tra qualche minuto";
  return msg;
}

function guessName(email: string) {
  return (
    email
      .split("@")[0]
      .replace(/[._-]/g, " ")
      .split(" ")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ") || "Utente"
  );
}

// ─── Mock users (solo per fallback) ─────────────────────────────────────

function makeDemoLoginUser(email: string): AuthUser {
  return {
    email,
    name: guessName(email),
    gender: "F",
    problem: "cute-sensibile",
    currentPoints: 62,
    cumulatedPoints: 620,
    daysWithUs: 47,
    productsInRitual: 3,
    actionsCompleted: 34,
    lastActivityDays: 3,
    createdAt: new Date().toISOString(),
  };
}

function makeGoogleLoginUser(): AuthUser {
  // Mock Google: gender="X" sentinel così anche in modalità mock l'utente viene
  // portato a /onboarding a scegliere Maestro/Maestra prima di continuare
  return {
    email: "elena@gmail.com",
    name: "Elena",
    gender: "X",
    problem: "cute-sensibile",
    currentPoints: 15,
    cumulatedPoints: 15,
    daysWithUs: 0,
    productsInRitual: 0,
    actionsCompleted: 1,
    lastActivityDays: 0,
    createdAt: new Date().toISOString(),
  };
}

function makeNewUser(input: RegisterInput): AuthUser {
  return {
    email: input.email,
    name: input.name,
    gender: input.gender,
    problem: input.problem,
    currentPoints: 15,
    cumulatedPoints: 15,
    daysWithUs: 0,
    productsInRitual: 0,
    actionsCompleted: 1,
    lastActivityDays: 0,
    createdAt: new Date().toISOString(),
  };
}
