import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export interface BackendConfig {
  url: string;
  key: string;
}

export type ConfigSource = "env" | "file" | "device";

const DEVICE_KEY = "tuseme-backend-config-v1";
let cached: { id: string; client: SupabaseClient } | null = null;

const validUrl = (value: unknown): value is string =>
  typeof value === "string" && /^https?:\/\/.{4,}/.test(value.trim());

/**
 * Where the connection details come from, in priority order:
 *  1. Build-time environment variables (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY)
 *  2. A config.json file served next to the site (easy to edit without rebuilding)
 *  3. This browser only (used while testing from the Go live page)
 */
export async function loadConfig(): Promise<{ config: BackendConfig | null; source: ConfigSource | null }> {
  const envUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  if (validUrl(envUrl) && envKey) {
    return { config: { url: envUrl.trim(), key: envKey.trim() }, source: "env" };
  }

  try {
    // Relative on purpose: works at a domain root and when hosted in a sub-folder.
    const response = await fetch("config.json", { cache: "no-store" });
    if (response.ok) {
      const json = (await response.json()) as { supabaseUrl?: string; supabaseAnonKey?: string };
      if (validUrl(json.supabaseUrl) && json.supabaseAnonKey) {
        return {
          config: { url: json.supabaseUrl.trim(), key: json.supabaseAnonKey.trim() },
          source: "file",
        };
      }
    }
  } catch {
    // No config file (or not JSON): fall through.
  }

  try {
    const raw = localStorage.getItem(DEVICE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as BackendConfig;
      if (validUrl(parsed.url) && parsed.key) return { config: parsed, source: "device" };
    }
  } catch {
    // ignore
  }
  return { config: null, source: null };
}

export function getClient(config: BackendConfig): SupabaseClient {
  const id = `${config.url}|${config.key}`;
  if (cached?.id === id) return cached.client;
  const client = createClient(config.url, config.key, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  });
  cached = { id, client };
  return client;
}

export function saveDeviceConfig(config: BackendConfig) {
  localStorage.setItem(DEVICE_KEY, JSON.stringify(config));
}

export function clearDeviceConfig() {
  localStorage.removeItem(DEVICE_KEY);
}

export interface ConnectionTest {
  status: "ok" | "no-tables" | "error";
  message: string;
}

export async function testConnection(config: BackendConfig): Promise<ConnectionTest> {
  if (!validUrl(config.url)) {
    return { status: "error", message: "That doesn't look like a project URL. It should start with https://" };
  }
  if (!config.key.trim()) return { status: "error", message: "Paste the project's anon (public) key." };
  try {
    const probe = createClient(config.url.trim(), config.key.trim(), {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
        storageKey: "tuseme-connection-test",
      },
    });
    const { error } = await probe.from("settings").select("id").limit(0);
    if (!error) return { status: "ok", message: "Connected. The database script has been run." };
    const message = error.message?.trim() || "Connection failed. Check the Project URL, public key and API permissions.";
    if (error.code === "PGRST205" || error.code === "42P01" || /does not exist|schema cache/i.test(message)) {
      return {
        status: "no-tables",
        message: "Connected to your project, but the database script hasn't been run yet (step 2).",
      };
    }
    return { status: "error", message };
  } catch (error) {
    return {
      status: "error",
      message: error instanceof Error ? error.message : "Could not reach the project. Check the URL.",
    };
  }
}
