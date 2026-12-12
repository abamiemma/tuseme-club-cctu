import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "./auth";

export type BrandPresetId = "tuseme" | "cctu" | "fawe" | "partnership";

export interface WorkspaceSettings {
  clubName: string;
  meaning: string;
  tagline: string;
  university: string;
  office: string;
  email: string;
  motto: string;
  preset: BrandPresetId;
  showCctuCrest: boolean;
  showFaweLogo: boolean;
  customLogo: string | null;
  chairName: string;
  patronName: string;
  secretaryEmail: string;
  dues: number;
  meetingCadence: string;
  gaQuorum: number;
  approvalLimit: number;
  responseHours: number;
  contactCounselling: string;
  contactDean: string;
  contactSrc: string;
  setupStep: number;
  setupComplete: boolean;
}

const STORAGE_KEY = "tuseme-workspace-settings-v1";

export const defaultSettings: WorkspaceSettings = {
  clubName: "TUSEME Club",
  meaning: "Let us speak out",
  tagline: "Speak out. Be heard. Lead change.",
  university: "Cape Coast Technical University",
  office: "Office of the Dean of Students' Affairs",
  email: "tuseme@cctu.edu.gh",
  motto: "Every voice counts",
  preset: "tuseme",
  showCctuCrest: true,
  showFaweLogo: true,
  customLogo: null,
  chairName: "Ama Mensah",
  patronName: "Mr. Emmanuel Tetteh",
  secretaryEmail: "abena.ofori@cctu.edu.gh",
  dues: 20,
  meetingCadence: "Twice per semester",
  gaQuorum: 50,
  approvalLimit: 300,
  responseHours: 48,
  contactCounselling: "Visit the unit in person · add phone in Setup",
  contactDean: "Visit the Dean's office · add email in Setup",
  contactSrc: "Student Centre · add details in Setup",
  setupStep: 1,
  setupComplete: false,
};

const tusemeVars: Record<string, string> = {
  "--color-plum-950": "#190b2e",
  "--color-plum-900": "#261243",
  "--color-plum-800": "#321956",
  "--color-plum-700": "#412270",
  "--color-plum-600": "#57338e",
  "--color-plum-500": "#7047ac",
  "--color-plum-400": "#946fce",
  "--color-plum-300": "#b89ae0",
  "--color-plum-200": "#d9c9ee",
  "--color-plum-100": "#ece4f8",
  "--color-plum-50": "#f6f1fc",
  "--color-orange-700": "#b8460c",
  "--color-orange-600": "#d95a12",
  "--color-orange-500": "#f2721f",
  "--color-orange-400": "#ff8f4a",
  "--color-orange-200": "#ffd2b3",
  "--color-orange-100": "#ffe6d5",
  "--color-orange-50": "#fff4ec",
  "--color-sun-600": "#b88100",
  "--color-sun-500": "#eaa800",
  "--color-sun-400": "#ffc93c",
  "--color-sun-200": "#ffe38f",
  "--color-sun-100": "#fff0bf",
  "--color-sun-50": "#fff9e6",
};

const cctuVars: Record<string, string> = {
  "--color-plum-950": "#08234f",
  "--color-plum-900": "#0d2f62",
  "--color-plum-800": "#123d7d",
  "--color-plum-700": "#174c99",
  "--color-plum-600": "#1d5cb5",
  "--color-plum-500": "#2a6fd0",
  "--color-plum-400": "#5b93e0",
  "--color-plum-300": "#8fb6ea",
  "--color-plum-200": "#c2d6f4",
  "--color-plum-100": "#dce9fa",
  "--color-plum-50": "#eff6fe",
  "--color-orange-700": "#a32813",
  "--color-orange-600": "#bd301a",
  "--color-orange-500": "#d33a1e",
  "--color-orange-400": "#e8664d",
  "--color-orange-200": "#f6c7bc",
  "--color-orange-100": "#fbe0d9",
  "--color-orange-50": "#fdf0ec",
  "--color-sun-600": "#b38600",
  "--color-sun-500": "#d9a600",
  "--color-sun-400": "#ffd21f",
  "--color-sun-200": "#ffe98a",
  "--color-sun-100": "#fff3bc",
  "--color-sun-50": "#fffaeb",
};

const faweVars: Record<string, string> = {
  "--color-plum-950": "#0b0730",
  "--color-plum-900": "#1b1464",
  "--color-plum-800": "#241b7d",
  "--color-plum-700": "#2e2397",
  "--color-plum-600": "#3b2eb0",
  "--color-plum-500": "#5648c6",
  "--color-plum-400": "#8378d9",
  "--color-plum-300": "#b1a9e8",
  "--color-plum-200": "#d5d0f3",
  "--color-plum-100": "#e9e6f9",
  "--color-plum-50": "#f4f3fc",
  "--color-orange-700": "#8f6200",
  "--color-orange-600": "#bd8300",
  "--color-orange-500": "#f0a800",
  "--color-orange-400": "#fcc23f",
  "--color-orange-200": "#ffe5a3",
  "--color-orange-100": "#fff1c7",
  "--color-orange-50": "#fff9e8",
  "--color-sun-600": "#b38600",
  "--color-sun-500": "#d9a600",
  "--color-sun-400": "#fcb316",
  "--color-sun-200": "#ffe08a",
  "--color-sun-100": "#ffefbc",
  "--color-sun-50": "#fff9e6",
};

const partnershipVars: Record<string, string> = {
  "--color-plum-950": "#170d3a",
  "--color-plum-900": "#241457",
  "--color-plum-800": "#2f1a70",
  "--color-plum-700": "#3c2289",
  "--color-plum-600": "#4b2ca5",
  "--color-plum-500": "#6243bf",
  "--color-plum-400": "#8d74d4",
  "--color-plum-300": "#b7a6e5",
  "--color-plum-200": "#d8cef3",
  "--color-plum-100": "#ebe5f9",
  "--color-plum-50": "#f5f2fc",
  "--color-orange-700": "#123a78",
  "--color-orange-600": "#174a93",
  "--color-orange-500": "#1e5cb0",
  "--color-orange-400": "#4d82cc",
  "--color-orange-200": "#bfd4ef",
  "--color-orange-100": "#dbe8f9",
  "--color-orange-50": "#eff5fd",
  "--color-sun-600": "#b38600",
  "--color-sun-500": "#d9a600",
  "--color-sun-400": "#ffd21f",
  "--color-sun-200": "#ffe98a",
  "--color-sun-100": "#fff3bc",
  "--color-sun-50": "#fffaeb",
};

export const palettes: Record<
  BrandPresetId,
  { label: string; blurb: string; vars: Record<string, string>; swatches: string[] }
> = {
  tuseme: {
    label: "TUSEME purple",
    blurb: "The original poster palette — deep plum, vibrant orange and sunshine yellow.",
    vars: tusemeVars,
    swatches: ["#261243", "#f2721f", "#ffc93c", "#f7f4ee"],
  },
  cctu: {
    label: "CCTU blue & gold",
    blurb: "Institutional blue with the crest's gold, flame red and academic white.",
    vars: cctuVars,
    swatches: ["#0d2f62", "#1e5aa8", "#ffd21f", "#d33a1e"],
  },
  fawe: {
    label: "FAWE navy & amber",
    blurb: "FAWE Ghana chapter navy with the warm amber of the Africa mark.",
    vars: faweVars,
    swatches: ["#1b1464", "#2e2397", "#fcb316", "#f0a800"],
  },
  partnership: {
    label: "Partnership blend",
    blurb: "TUSEME plum, CCTU blue and FAWE gold in a balanced, institution-friendly palette.",
    vars: partnershipVars,
    swatches: ["#241457", "#1e5cb0", "#ffd21f", "#f0a800"],
  },
};

function loadSettings(): WorkspaceSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...defaultSettings, ...(JSON.parse(raw) as Partial<WorkspaceSettings>) };
  } catch {
    // ignore broken storage
  }
  return defaultSettings;
}

interface SettingsContextValue {
  settings: WorkspaceSettings;
  update: (patch: Partial<WorkspaceSettings>) => void;
  applyPreset: (preset: BrandPresetId) => void;
  reset: () => void;
  isConfigured: boolean;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const { client, perms, status } = useAuth();
  const [settings, setSettings] = useState<WorkspaceSettings>(loadSettings);
  const dirty = useRef(false);
  const remoteLoaded = useRef(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // private browsing
    }
  }, [settings]);

  // When connected to the shared database, branding is shared by everyone.
  useEffect(() => {
    if (!client || status === "local") return;
    let cancelled = false;
    client
      .from("settings")
      .select("data")
      .eq("id", "workspace")
      .maybeSingle()
      .then(({ data }) => {
        if (cancelled) return;
        remoteLoaded.current = true;
        if (data?.data) {
          setSettings((prev) => ({ ...prev, ...(data.data as Partial<WorkspaceSettings>) }));
        }
      });
    return () => {
      cancelled = true;
    };
  }, [client, status, perms.approved]);

  useEffect(() => {
    if (!client || !perms.admin || status === "local" || !dirty.current) return;
    const timer = window.setTimeout(() => {
      dirty.current = false;
      client.from("settings").upsert({ id: "workspace", data: settings });
    }, 800);
    return () => window.clearTimeout(timer);
  }, [settings, client, perms.admin, status]);

  useEffect(() => {
    const root = document.documentElement;
    const vars = palettes[settings.preset]?.vars ?? tusemeVars;
    Object.entries(vars).forEach(([key, value]) => root.style.setProperty(key, value));
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.setAttribute("content", vars["--color-plum-950"]);
  }, [settings.preset]);

  const update = useCallback((patch: Partial<WorkspaceSettings>) => {
    dirty.current = true;
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);
  const applyPreset = useCallback((preset: BrandPresetId) => {
    dirty.current = true;
    setSettings((prev) => ({ ...prev, preset }));
  }, []);
  const reset = useCallback(() => {
    dirty.current = true;
    setSettings(defaultSettings);
  }, []);

  const value = useMemo(
    () => ({ settings, update, applyPreset, reset, isConfigured: settings.setupComplete }),
    [settings, update, applyPreset, reset]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used inside SettingsProvider");
  return ctx;
}

export function brandLabel(preset: BrandPresetId) {
  return palettes[preset]?.label ?? "TUSEME purple";
}

export const partnerLogos = {
  cctu: { src: "./logos/cctu-crest.svg", name: "Cape Coast Technical University", short: "CCTU crest" },
  fawe: { src: "./logos/fawe-ghana.svg", name: "FAWE Ghana Chapter", short: "FAWE Ghana" },
};
