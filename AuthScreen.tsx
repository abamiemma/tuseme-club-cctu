import { useState, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Loader2,
  Lock,
  Mail,
  MessageCircle,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../lib/auth";
import { partnerLogos, useSettings } from "../lib/settings";
import { SpeakOut } from "../pages/SpeakOut";
import { LogoMark } from "./Layout";
import { Button, Field, TextInput } from "./ui";
import { InstallAppButton } from "./InstallApp";
import { cn } from "../utils/cn";

type Mode = "signin" | "signup" | "forgot" | "recovery";

function PartnerMarks({ className }: { className?: string }) {
  const { settings } = useSettings();
  return (
    <div className={cn("flex items-center gap-2", className)}>
      {settings.showCctuCrest && (
        <img
          src={partnerLogos.cctu.src}
          alt="Cape Coast Technical University crest"
          className="h-9 w-9 rounded-full bg-white object-contain p-1"
        />
      )}
      {settings.showFaweLogo && (
        <img
          src={partnerLogos.fawe.src}
          alt="FAWE Ghana Chapter logo"
          className="h-9 w-9 rounded-full bg-white object-contain p-0.5"
        />
      )}
      {settings.customLogo && (
        <img
          src={settings.customLogo}
          alt={`${settings.clubName} logo`}
          className="h-9 w-9 rounded-full bg-white object-contain p-0.5"
        />
      )}
    </div>
  );
}

export function Splash({ label = "Loading the TUSEME workspace…" }: { label?: string }) {
  return (
    <div className="grid min-h-screen place-items-center bg-plum-950 text-white">
      <div className="flex flex-col items-center gap-4">
        <LogoMark className="h-14 w-14" />
        <div className="flex items-center gap-2 text-[12px] font-medium text-white/60">
          <Loader2 size={14} className="animate-spin text-sun-400" /> {label}
        </div>
      </div>
    </div>
  );
}

export function PendingApproval() {
  const { profile, signOut, refreshProfile } = useAuth();
  const { settings } = useSettings();
  const [checking, setChecking] = useState(false);

  return (
    <div className="grid min-h-screen place-items-center bg-canvas p-4">
      <div className="card w-full max-w-md overflow-hidden">
        <div className="relative bg-plum-900 px-6 py-7 text-white">
          <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-orange-500" />
          <LogoMark className="relative" />
          <h1 className="relative mt-4 font-display text-[24px] font-extrabold leading-tight tracking-[-0.02em]">
            Almost there{profile?.full_name ? `, ${profile.full_name.split(" ")[0]}` : ""}.
          </h1>
          <p className="relative mt-1.5 text-[12px] leading-relaxed text-white/65">
            Your account is waiting for approval by the {settings.clubName} executive.
          </p>
        </div>
        <div className="space-y-4 p-6">
          <div className="flex items-start gap-3 rounded-xl bg-sun-50 p-3.5">
            <Clock size={15} className="mt-0.5 shrink-0 text-sun-600" />
            <p className="text-[11.5px] leading-relaxed text-ink-soft">
              Under Article 3 of the constitution, membership is confirmed by the Executive Committee.
              You'll get full access as soon as an administrator approves <strong>{profile?.email}</strong>.
            </p>
          </div>
          <p className="text-[11px] leading-relaxed text-muted">
            Questions? Write to <span className="font-semibold text-ink">{settings.email}</span>.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="primary"
              disabled={checking}
              onClick={async () => {
                setChecking(true);
                await refreshProfile();
                setChecking(false);
              }}
            >
              {checking ? "Checking…" : "Check again"}
            </Button>
            <Button variant="outline" onClick={() => signOut()}>
              Sign out
            </Button>
          </div>
          <InstallAppButton appearance="auth" />
        </div>
      </div>
    </div>
  );
}

export function AuthScreen() {
  const auth = useAuth();
  const { settings } = useSettings();
  const [view, setView] = useState<"auth" | "speak">("auth");
  const [mode, setMode] = useState<Mode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const activeMode: Mode = auth.recovery ? "recovery" : mode;

  const switchMode = (next: Mode) => {
    setMode(next);
    setError(null);
    setNotice(null);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      if (activeMode === "signin") {
        const problem = await auth.signIn(email, password);
        if (problem) setError(problem);
      } else if (activeMode === "signup") {
        if (password.length < 8) {
          setError("Please choose a password with at least 8 characters.");
        } else {
          const result = await auth.signUp(name, email, password);
          if (result.error) setError(result.error);
          else if (result.needsConfirm)
            setNotice("Account created. Check your email and click the confirmation link, then sign in.");
        }
      } else if (activeMode === "forgot") {
        const problem = await auth.resetPassword(email);
        if (problem) setError(problem);
        else setNotice("If that email has an account, a reset link is on its way.");
      } else {
        if (password.length < 8) {
          setError("Please choose a password with at least 8 characters.");
        } else {
          const problem = await auth.updatePassword(password);
          if (problem) setError(problem);
        }
      }
    } finally {
      setBusy(false);
    }
  };

  if (view === "speak") {
    return (
      <div className="min-h-screen bg-canvas">
        <header className="sticky top-0 z-30 border-b border-line/80 bg-canvas/90 backdrop-blur-xl">
          <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex items-center gap-2.5">
              <LogoMark className="h-9 w-9" />
              <span className="font-display text-[15px] font-extrabold tracking-wide text-ink">
                {settings.clubName.split(" ")[0].toUpperCase()}
              </span>
            </div>
            <Button variant="outline" size="sm" onClick={() => setView("auth")}>
              <ArrowLeft size={13} /> Back to sign in
            </Button>
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-4 pb-16 pt-6 sm:px-6">
          <SpeakOut onNavigate={() => setView("auth")} publicMode />
        </main>
      </div>
    );
  }

  const titles: Record<Mode, { title: string; blurb: string; cta: string }> = {
    signin: { title: "Welcome back", blurb: "Sign in to the club workspace.", cta: "Sign in" },
    signup: {
      title: "Join the workspace",
      blurb: "Create your account. The executive will approve it.",
      cta: "Create account",
    },
    forgot: {
      title: "Reset your password",
      blurb: "We'll email you a link to choose a new one.",
      cta: "Send reset link",
    },
    recovery: {
      title: "Choose a new password",
      blurb: "Use at least 8 characters.",
      cta: "Save new password",
    },
  };
  const copy = titles[activeMode];

  return (
    <div className="grid min-h-screen bg-canvas lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden overflow-hidden bg-plum-950 p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full bg-orange-500" />
        <div className="pointer-events-none absolute -bottom-24 left-1/4 h-56 w-56 rounded-full bg-sun-400/90" />
        <div className="hero-texture pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative flex items-center gap-3">
          <LogoMark />
          <div>
            <p className="font-display text-[19px] font-extrabold leading-none tracking-[0.02em]">
              {settings.clubName.split(" ")[0].toUpperCase()}
            </p>
            <p className="mt-1.5 text-[8.5px] font-semibold uppercase tracking-[0.15em] text-white/45">
              CCTU · {settings.meaning}
            </p>
          </div>
        </div>
        <div className="relative max-w-lg">
          <h1 className="font-display text-[54px] font-extrabold leading-[0.95] tracking-[-0.04em]">
            Speak out.
            <br />
            Be heard.
            <span className="mt-1 block font-serif font-normal italic tracking-normal text-sun-400">
              Lead change.
            </span>
          </h1>
          <p className="mt-5 max-w-md text-[13px] leading-relaxed text-white/60">
            The {settings.clubName} workspace for {settings.university}: plan rehearsals, run outreach,
            keep the books and support every student's voice.
          </p>
          <div className="mt-6 space-y-2.5">
            {[
              { icon: <ShieldCheck size={14} />, text: "Role-based access that follows the constitution" },
              { icon: <Lock size={14} />, text: "Speak Out concerns reach only the welfare team" },
              { icon: <Sparkles size={14} />, text: "Live updates for the whole executive" },
            ].map((item) => (
              <p key={item.text} className="flex items-center gap-2.5 text-[12px] text-white/70">
                <span className="grid h-6 w-6 place-items-center rounded-lg bg-white/10 text-sun-400">
                  {item.icon}
                </span>
                {item.text}
              </p>
            ))}
          </div>
        </div>
        <div className="relative flex items-center justify-between gap-4">
          <PartnerMarks />
          <p className="text-[10px] text-white/40">{settings.office}</p>
        </div>
      </section>

      <section className="flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-[420px]">
          <div className="mb-6 flex items-center gap-2.5 lg:hidden">
            <LogoMark className="h-10 w-10" />
            <div>
              <p className="font-display text-[17px] font-extrabold leading-none text-ink">
                {settings.clubName.split(" ")[0].toUpperCase()}
              </p>
              <p className="mt-1 text-[8.5px] font-semibold uppercase tracking-[0.14em] text-muted">
                CCTU · {settings.meaning}
              </p>
            </div>
          </div>

          <div className="card p-6 sm:p-7">
            <h2 className="font-display text-[24px] font-extrabold tracking-[-0.025em] text-ink">
              {copy.title}
            </h2>
            <p className="mt-1 text-[12px] leading-relaxed text-muted">{copy.blurb}</p>

            <form onSubmit={submit} className="mt-5 space-y-3.5">
              {activeMode === "signup" && (
                <Field label="Full name">
                  <TextInput
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Abena Ofori"
                    autoComplete="name"
                    required
                  />
                </Field>
              )}
              {activeMode !== "recovery" && (
                <Field label="Email">
                  <TextInput
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@cctu.edu.gh"
                    autoComplete="email"
                    required
                  />
                </Field>
              )}
              {activeMode !== "forgot" && (
                <Field label={activeMode === "recovery" ? "New password" : "Password"}>
                  <TextInput
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    autoComplete={activeMode === "signin" ? "current-password" : "new-password"}
                    required
                  />
                </Field>
              )}

              {error && (
                <p
                  role="alert"
                  className="rounded-xl border border-rose-100 bg-rose-100/60 px-3 py-2 text-[11px] font-medium leading-relaxed text-rose-600"
                >
                  {error}
                </p>
              )}
              {notice && (
                <p
                  role="status"
                  className="flex items-start gap-2 rounded-xl border border-green-100 bg-green-100/60 px-3 py-2 text-[11px] font-medium leading-relaxed text-green-600"
                >
                  <CheckCircle2 size={13} className="mt-0.5 shrink-0" /> {notice}
                </p>
              )}

              <Button type="submit" variant="accent" size="lg" className="w-full" disabled={busy}>
                {busy ? (
                  <>
                    <Loader2 size={15} className="animate-spin" /> Please wait…
                  </>
                ) : (
                  <>
                    {copy.cta} <ArrowRight size={15} />
                  </>
                )}
              </Button>
            </form>

            {activeMode === "signin" && (
              <div className="mt-4 flex items-center justify-between text-[11px]">
                <button
                  onClick={() => switchMode("forgot")}
                  className="font-semibold text-muted transition hover:text-plum-700"
                >
                  Forgot password?
                </button>
                <button
                  onClick={() => switchMode("signup")}
                  className="font-bold text-plum-700 hover:underline"
                >
                  Create an account
                </button>
              </div>
            )}
            {activeMode === "signup" && (
              <p className="mt-4 text-center text-[11px] text-muted">
                Already have an account?{" "}
                <button onClick={() => switchMode("signin")} className="font-bold text-plum-700 hover:underline">
                  Sign in
                </button>
              </p>
            )}
            {activeMode === "forgot" && (
              <button
                onClick={() => switchMode("signin")}
                className="mt-4 inline-flex items-center gap-1 text-[11px] font-bold text-plum-700 hover:underline"
              >
                <ArrowLeft size={12} /> Back to sign in
              </button>
            )}
          </div>

          <InstallAppButton appearance="auth" className="mt-4" />

          <button
            onClick={() => setView("speak")}
            className="focus-ring group mt-4 flex w-full items-center gap-3 rounded-2xl border border-sun-200 bg-sun-50 p-4 text-left transition hover:border-sun-400"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sun-400 text-plum-950">
              <MessageCircle size={18} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[12.5px] font-bold text-ink">Need to speak out? No account needed.</span>
              <span className="mt-0.5 block text-[10.5px] leading-relaxed text-ink-soft">
                Send a confidential concern to the welfare team. Your identity is never recorded.
              </span>
            </span>
            <ArrowRight size={15} className="shrink-0 text-ink-soft transition group-hover:translate-x-0.5" />
          </button>

          <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[10px] text-muted">
            <Mail size={11} /> Trouble signing in? Write to {settings.email}
          </p>
          <div className="mt-4 flex justify-center lg:hidden">
            <PartnerMarks className="[&_img]:border [&_img]:border-line" />
          </div>
        </div>
      </section>
    </div>
  );
}
