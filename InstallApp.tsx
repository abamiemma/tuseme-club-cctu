import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { ArrowRight, CheckCircle2, Copy, Download, Share2, Smartphone, Wifi } from "lucide-react";
import { Button, Modal } from "./ui";
import { cn } from "../utils/cn";

interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

type Platform = "ios" | "android" | "desktop";

interface InstallContextValue {
  installed: boolean;
  platform: Platform;
  install: () => Promise<void>;
  showInstructions: () => void;
}

const InstallContext = createContext<InstallContextValue | null>(null);

function isStandalone() {
  return window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

function devicePlatform(): Platform {
  const ua = navigator.userAgent;
  if (/iPad|iPhone|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) {
    return "ios";
  }
  return /Android/i.test(ua) ? "android" : "desktop";
}

export function InstallProvider({ children }: { children: ReactNode }) {
  const [installed, setInstalled] = useState(isStandalone);
  const [platform] = useState(devicePlatform);
  const [prompt, setPrompt] = useState<InstallPromptEvent | null>(null);
  const [instructionsOpen, setInstructionsOpen] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setPrompt(null);
      setInstructionsOpen(false);
    };
    const media = window.matchMedia("(display-mode: standalone)");
    const onDisplayChange = () => setInstalled(isStandalone());

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    media.addEventListener?.("change", onDisplayChange);

    if (import.meta.env.PROD && window.isSecureContext && "serviceWorker" in navigator) {
      const register = () => {
        // Relative URLs keep installation inside /tuseme-club-cctu/ on GitHub Pages.
        navigator.serviceWorker.register("./sw.js", { scope: "./" }).catch(() => {
          // Install help is still useful when registration is blocked by a browser or network.
        });
      };
      if (document.readyState === "complete") register();
      else window.addEventListener("load", register, { once: true });

      return () => {
        window.removeEventListener("beforeinstallprompt", onPrompt);
        window.removeEventListener("appinstalled", onInstalled);
        media.removeEventListener?.("change", onDisplayChange);
        window.removeEventListener("load", register);
      };
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      media.removeEventListener?.("change", onDisplayChange);
    };
  }, []);

  const install = useCallback(async () => {
    if (installed) return;
    if (!prompt) {
      setInstructionsOpen(true);
      return;
    }
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      setPrompt(null);
      if (choice.outcome === "accepted") setInstalled(true);
      else setInstructionsOpen(true);
    } catch {
      setPrompt(null);
      setInstructionsOpen(true);
    }
  }, [installed, prompt]);

  const showInstructions = useCallback(() => setInstructionsOpen(true), []);
  const value = useMemo(() => ({ installed, platform, install, showInstructions }), [installed, platform, install, showInstructions]);
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}`);
      setLinkCopied(true);
    } catch {
      setLinkCopied(false);
    }
  };

  return (
    <InstallContext.Provider value={value}>
      {children}
      <Modal
        open={instructionsOpen}
        onClose={() => setInstructionsOpen(false)}
        title="Install TUSEME on your device"
        subtitle="Open the Club straight from your home screen. No app store or APK required."
        size="sm"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-xl bg-plum-50 p-3">
            <img src="./icons/tuseme-192.png" alt="TUSEME app icon" className="h-12 w-12 rounded-xl" />
            <div>
              <p className="text-[13px] font-bold text-ink">TUSEME Club</p>
              <p className="text-[11px] text-muted">Your Club workspace, one tap away</p>
            </div>
          </div>

          {platform === "ios" ? (
            <ol className="space-y-3 text-[12px] leading-relaxed text-ink-soft">
              <li className="flex gap-3"><span className="font-bold text-plum-700">01</span><span>Open this website in <strong>Safari</strong> on your iPhone or iPad.</span></li>
              <li className="flex gap-3"><span className="font-bold text-plum-700">02</span><span>Tap the <strong>Share</strong> button <Share2 size={14} className="inline-block align-[-2px]" /> and choose <strong>Add to Home Screen</strong>.</span></li>
              <li className="flex gap-3"><span className="font-bold text-plum-700">03</span><span>Keep <strong>Open as Web App</strong> enabled if shown, then tap <strong>Add</strong>.</span></li>
            </ol>
          ) : platform === "android" ? (
            <ol className="space-y-3 text-[12px] leading-relaxed text-ink-soft">
              <li className="flex gap-3"><span className="font-bold text-plum-700">01</span><span>Open this website in <strong>Chrome</strong> or <strong>Samsung Internet</strong>.</span></li>
              <li className="flex gap-3"><span className="font-bold text-plum-700">02</span><span>Tap the browser's <strong>three-dot menu</strong>, then choose <strong>Install app</strong> or <strong>Add to Home screen</strong>.</span></li>
              <li className="flex gap-3"><span className="font-bold text-plum-700">03</span><span>Confirm <strong>Install</strong>. The TUSEME icon will appear with your other apps.</span></li>
            </ol>
          ) : (
            <ol className="space-y-3 text-[12px] leading-relaxed text-ink-soft">
              <li className="flex gap-3"><span className="font-bold text-plum-700">01</span><span>Open this website in <strong>Chrome</strong> or <strong>Microsoft Edge</strong>.</span></li>
              <li className="flex gap-3"><span className="font-bold text-plum-700">02</span><span>Click the <strong>install icon</strong> at the right of the address bar, or choose <strong>Install this site as an app</strong> from the browser menu.</span></li>
              <li className="flex gap-3"><span className="font-bold text-plum-700">03</span><span>Confirm installation to open TUSEME in its own window.</span></li>
            </ol>
          )}

          <p className="flex items-start gap-2 rounded-xl border border-sun-200 bg-sun-50 p-3 text-[11px] leading-relaxed text-ink-soft">
            <Wifi size={14} className="mt-0.5 shrink-0 text-sun-600" />
            Use a regular browser tab, not Incognito. You still need internet to sign in, use shared
            Club records or send a Speak Out message. Installing does not bypass account approval.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" className="flex-1" onClick={copyLink}>
              {linkCopied ? <CheckCircle2 size={15} /> : <Copy size={15} />}
              {linkCopied ? "App link copied" : "Copy link to share"}
            </Button>
            <Button variant="outline" onClick={() => setInstructionsOpen(false)}>Close</Button>
          </div>
        </div>
      </Modal>
    </InstallContext.Provider>
  );
}

export function useInstallApp() {
  const context = useContext(InstallContext);
  if (!context) throw new Error("useInstallApp must be used inside InstallProvider");
  return context;
}

export function InstallAppButton({
  appearance = "compact",
  className,
}: {
  appearance?: "compact" | "auth" | "sidebar" | "mobile";
  className?: string;
}) {
  const { installed, install } = useInstallApp();
  if (installed) return null;

  if (appearance === "auth") {
    return (
      <button
        type="button"
        onClick={install}
        className={cn("focus-ring group flex w-full items-center gap-3 rounded-2xl border border-plum-200 bg-plum-50 p-4 text-left transition hover:border-plum-400 hover:bg-plum-100", className)}
      >
        <img src="./icons/tuseme-192.png" alt="" className="h-10 w-10 shrink-0 rounded-xl" />
        <span className="min-w-0 flex-1">
          <span className="block text-[12.5px] font-bold text-ink">Install the TUSEME app</span>
          <span className="mt-0.5 block text-[10.5px] leading-relaxed text-ink-soft">Add it to your home screen. No app store needed.</span>
        </span>
        <ArrowRight size={15} className="shrink-0 text-plum-700 transition group-hover:translate-x-0.5" />
      </button>
    );
  }

  if (appearance === "sidebar") {
    return (
      <button type="button" onClick={install} className={cn("focus-ring flex w-full items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2.5 text-left text-[11px] font-bold text-white/80 transition hover:bg-white/10 hover:text-white", className)}>
        <Download size={15} className="shrink-0 text-sun-400" /> Install TUSEME app
      </button>
    );
  }

  if (appearance === "mobile") {
    return (
      <button type="button" onClick={install} className={cn("flex w-full items-center gap-3 rounded-lg px-2.5 py-2.5 text-left text-[13px] font-medium text-white/80 transition hover:bg-white/5", className)}>
        <Smartphone size={16} className="text-sun-400" /> Install TUSEME app
      </button>
    );
  }

  return (
    <button type="button" onClick={install} className={cn("focus-ring inline-flex h-9 items-center gap-1.5 rounded-lg border border-line bg-white px-3 text-[11px] font-semibold text-plum-800 transition hover:border-plum-300 hover:bg-plum-50", className)}>
      <Download size={13} /> <span className="hidden lg:inline">Install app</span><span className="lg:hidden">Install</span>
    </button>
  );
}