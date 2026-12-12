import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { getClient, loadConfig, type ConfigSource } from "./backend";

export type Role =
  | "pending"
  | "member"
  | "executive"
  | "secretary"
  | "treasurer"
  | "welfare"
  | "patron"
  | "admin";

export const roleLabels: Record<Role, string> = {
  pending: "Awaiting approval",
  member: "Member",
  executive: "Executive",
  secretary: "Secretary",
  treasurer: "Treasurer",
  welfare: "Welfare & Discipline",
  patron: "Patron / Matron",
  admin: "Administrator",
};

export const assignableRoles: Role[] = [
  "member",
  "executive",
  "secretary",
  "treasurer",
  "welfare",
  "patron",
  "admin",
];

export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  role: Role;
  member_id: string | null;
  created_at?: string;
}

export interface Permissions {
  approved: boolean;
  edit: boolean;
  money: boolean;
  viewMoney: boolean;
  concerns: boolean;
  admin: boolean;
}

const allowAll: Permissions = {
  approved: true,
  edit: true,
  money: true,
  viewMoney: true,
  concerns: true,
  admin: true,
};
const denyAll: Permissions = {
  approved: false,
  edit: false,
  money: false,
  viewMoney: false,
  concerns: false,
  admin: false,
};

export function permsFor(role: Role): Permissions {
  const exec = ["executive", "secretary", "treasurer", "welfare", "admin"].includes(role);
  return {
    approved: role !== "pending",
    edit: exec,
    money: role === "treasurer" || role === "admin",
    viewMoney: exec || role === "patron",
    concerns: ["welfare", "secretary", "patron", "admin"].includes(role),
    admin: role === "admin",
  };
}

export type AuthStatus = "booting" | "local" | "signed-out" | "signed-in";

interface AuthContextValue {
  status: AuthStatus;
  client: SupabaseClient | null;
  source: ConfigSource | null;
  session: Session | null;
  profile: Profile | null;
  role: Role;
  perms: Permissions;
  recovery: boolean;
  signIn: (email: string, password: string) => Promise<string | null>;
  signUp: (
    name: string,
    email: string,
    password: string
  ) => Promise<{ error?: string; needsConfirm?: boolean }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<string | null>;
  updatePassword: (password: string) => Promise<string | null>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const redirectUrl = () => `${window.location.origin}${window.location.pathname}`;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("booting");
  const [client, setClient] = useState<SupabaseClient | null>(null);
  const [source, setSource] = useState<ConfigSource | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [recovery, setRecovery] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let unsubscribe: (() => void) | undefined;

    (async () => {
      const { config, source: found } = await loadConfig();
      if (cancelled) return;
      if (!config) {
        setStatus("local");
        return;
      }
      const instance = getClient(config);
      setClient(instance);
      setSource(found);

      const { data: subscription } = instance.auth.onAuthStateChange((event, next) => {
        setSession(next);
        if (event === "PASSWORD_RECOVERY") setRecovery(true);
        if (event === "SIGNED_OUT") {
          setProfile(null);
          setRecovery(false);
        }
        setStatus(next ? "signed-in" : "signed-out");
      });
      unsubscribe = () => subscription.subscription.unsubscribe();

      const { data } = await instance.auth.getSession();
      if (cancelled) return;
      setSession(data.session);
      setStatus(data.session ? "signed-in" : "signed-out");
    })();

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, []);

  const userId = session?.user.id ?? null;

  const fetchProfile = useCallback(
    async (isCancelled: () => boolean) => {
      if (!client || !userId) return;
      // The profile is created by a database trigger just after sign-up, so retry briefly.
      for (let attempt = 0; attempt < 5 && !isCancelled(); attempt += 1) {
        const { data } = await client.from("profiles").select("*").eq("id", userId).maybeSingle();
        if (data) {
          if (!isCancelled()) setProfile(data as Profile);
          return;
        }
        await new Promise((resolve) => window.setTimeout(resolve, 700));
      }
    },
    [client, userId]
  );

  useEffect(() => {
    if (!client || !userId) {
      setProfile(null);
      return;
    }
    let cancelled = false;
    fetchProfile(() => cancelled);
    return () => {
      cancelled = true;
    };
  }, [client, userId, fetchProfile]);

  const role: Role = status === "local" ? "admin" : (profile?.role ?? "pending");
  const perms = useMemo<Permissions>(() => {
    if (status === "local") return allowAll;
    if (!profile) return denyAll;
    return permsFor(profile.role);
  }, [status, profile]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      if (!client) return "Not connected to the club database.";
      const { error } = await client.auth.signInWithPassword({ email: email.trim(), password });
      return error ? error.message : null;
    },
    [client]
  );

  const signUp = useCallback(
    async (name: string, email: string, password: string) => {
      if (!client) return { error: "Not connected to the club database." };
      const { data, error } = await client.auth.signUp({
        email: email.trim(),
        password,
        options: { data: { full_name: name.trim() }, emailRedirectTo: redirectUrl() },
      });
      if (error) return { error: error.message };
      return { needsConfirm: !data.session };
    },
    [client]
  );

  const signOut = useCallback(async () => {
    if (client) await client.auth.signOut();
  }, [client]);

  const resetPassword = useCallback(
    async (email: string) => {
      if (!client) return "Not connected to the club database.";
      const { error } = await client.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: redirectUrl(),
      });
      return error ? error.message : null;
    },
    [client]
  );

  const updatePassword = useCallback(
    async (password: string) => {
      if (!client) return "Not connected to the club database.";
      const { error } = await client.auth.updateUser({ password });
      if (!error) setRecovery(false);
      return error ? error.message : null;
    },
    [client]
  );

  const refreshProfile = useCallback(async () => {
    await fetchProfile(() => false);
  }, [fetchProfile]);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      client,
      source,
      session,
      profile,
      role,
      perms,
      recovery,
      signIn,
      signUp,
      signOut,
      resetPassword,
      updatePassword,
      refreshProfile,
    }),
    [
      status,
      client,
      source,
      session,
      profile,
      role,
      perms,
      recovery,
      signIn,
      signUp,
      signOut,
      resetPassword,
      updatePassword,
      refreshProfile,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
