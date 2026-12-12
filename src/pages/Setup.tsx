import { useRef, useState, type ChangeEvent, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Image as ImageIcon,
  Info,
  Landmark,
  Mail,
  Palette,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Upload,
  UserRound,
  Users,
  Wand2,
  X,
} from "lucide-react";
import type { PageKey } from "../types";
import { useClub } from "../lib/store";
import { partnerLogos, palettes, useSettings, type BrandPresetId } from "../lib/settings";
import {
  Badge,
  Button,
  Field,
  PageHeader,
  ProgressBar,
  Select,
  TextInput,
} from "../components/ui";
import { cn } from "../utils/cn";

const steps = [
  { n: 1, label: "Club identity", blurb: "Name, motto and contact", icon: Building2 },
  { n: 2, label: "Brand colours", blurb: "Match CCTU & FAWE", icon: Palette },
  { n: 3, label: "Logos & partners", blurb: "Crests, chapter marks", icon: ImageIcon },
  { n: 4, label: "Leadership", blurb: "Chair, patron, secretary", icon: Users },
  { n: 5, label: "Operations", blurb: "Dues, quorum, response", icon: Clock },
  { n: 6, label: "Review & finish", blurb: "Confirm your setup", icon: CheckCircle2 },
];

function StepShell({
  title,
  blurb,
  children,
}: {
  title: string;
  blurb: string;
  children: ReactNode;
}) {
  return (
    <div className="card overflow-hidden">
      <div className="border-b border-line px-5 py-4">
        <h2 className="font-display text-[17px] font-extrabold tracking-[-0.02em] text-ink">{title}</h2>
        <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted">{blurb}</p>
      </div>
      <div className="space-y-4 p-5">{children}</div>
    </div>
  );
}

export function Setup({ onNavigate }: { onNavigate: (page: PageKey) => void }) {
  const { settings, update, applyPreset, reset } = useSettings();
  const { notify } = useClub();
  const [step, setStep] = useState(Math.min(6, Math.max(1, settings.setupStep || 1)));
  const fileRef = useRef<HTMLInputElement>(null);

  const go = (next: number) => {
    const clamped = Math.min(6, Math.max(1, next));
    setStep(clamped);
    update({ setupStep: clamped });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const uploadLogo = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 300_000) {
      notify("Please use a logo under 300 KB for this demo workspace", "warn");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => update({ customLogo: String(reader.result) });
    reader.readAsDataURL(file);
  };

  const finish = () => {
    update({ setupComplete: true, setupStep: 6 });
    notify("Workspace configured — your branding and club details are live", "success");
    onNavigate("overview");
  };

  const progress = Math.round((step / 6) * 100);
  const active = steps[step - 1];

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Workspace configuration"
        title="Set up TUSEME, step by step"
        description="Add the university crest and FAWE Ghana chapter mark, choose a matching palette, then confirm the club details that appear across the workspace."
        actions={
          <>
            <Button variant="outline" onClick={() => onNavigate("overview")}>
              Back to workspace
            </Button>
            <Button variant="accent" onClick={finish}>
              <Check size={14} /> Finish setup
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <aside className="space-y-4 xl:col-span-3">
          <div className="card overflow-hidden xl:sticky xl:top-[88px]">
            <div className="border-b border-line bg-plum-900 px-4 py-4 text-white">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-sun-400">
                  Setup progress
                </p>
                <span className="text-[10px] font-semibold text-white/60">{progress}%</span>
              </div>
              <ProgressBar value={progress} tone="sun" className="mt-2.5 bg-white/15" />
              <p className="mt-2 text-[10px] text-white/50">
                Step {step} of 6 · {active.label}
              </p>
            </div>
            <nav className="p-2">
              {steps.map((item) => {
                const Icon = item.icon;
                const done = item.n < step || (settings.setupComplete && item.n !== step);
                return (
                  <button
                    key={item.n}
                    onClick={() => go(item.n)}
                    className={cn(
                      "focus-ring flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-left transition",
                      step === item.n ? "bg-plum-50" : "hover:bg-canvas"
                    )}
                  >
                    <span
                      className={cn(
                        "grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[10px] font-bold",
                        step === item.n
                          ? "bg-plum-900 text-sun-400"
                          : done
                            ? "bg-green-100 text-green-600"
                            : "bg-canvas text-muted"
                      )}
                    >
                      {done && step !== item.n ? <Check size={13} /> : <Icon size={13} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={cn(
                          "block truncate text-[11.5px] font-semibold",
                          step === item.n ? "text-plum-900" : "text-ink"
                        )}
                      >
                        {item.label}
                      </span>
                      <span className="block truncate text-[9.5px] text-muted">{item.blurb}</span>
                    </span>
                    {step === item.n && <ArrowRight size={13} className="shrink-0 text-plum-500" />}
                  </button>
                );
              })}
            </nav>
            <div className="border-t border-line bg-canvas/50 p-3">
              <button
                onClick={() => {
                  reset();
                  setStep(1);
                  notify("Configuration reset to club defaults", "warn");
                }}
                className="inline-flex items-center gap-1.5 text-[10px] font-bold text-muted transition hover:text-plum-700"
              >
                <RotateCcw size={11} /> Reset configuration
              </button>
            </div>
          </div>

          <div className="card p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-bold text-ink">
              <Wand2 size={12} className="text-orange-500" /> Quick start
            </p>
            <ol className="mt-2 space-y-2">
              {[
                "Enter the club's official name and contact email.",
                "Pick a palette drawn from the CCTU crest and FAWE mark.",
                "Switch on the partner logos you're authorised to use.",
                "Confirm leadership, dues and response times, then finish.",
              ].map((text, index) => (
                <li key={text} className="flex gap-2 text-[10px] leading-relaxed text-muted">
                  <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-plum-100 text-[8.5px] font-bold text-plum-700">
                    {index + 1}
                  </span>
                  {text}
                </li>
              ))}
            </ol>
          </div>
        </aside>

        <div className="space-y-4 xl:col-span-9">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {steps.map((item) => (
                <span
                  key={item.n}
                  className={cn(
                    "h-1.5 rounded-full transition-all",
                    item.n === step ? "w-7 bg-orange-500" : item.n < step ? "w-4 bg-plum-400" : "w-4 bg-line"
                  )}
                />
              ))}
              <span className="ml-1 text-[10px] font-semibold text-muted">
                {active.label}
              </span>
            </div>
            <Badge tone={settings.setupComplete ? "green" : "sun"}>
              {settings.setupComplete ? "Configured" : "Draft setup"}
            </Badge>
          </div>

          {step === 1 && (
            <StepShell
              title="1. Club identity"
              blurb="These details appear in the sidebar, dashboards and partner-facing pages. Keep them consistent with the ratified constitution."
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Club name">
                  <TextInput
                    value={settings.clubName}
                    onChange={(e) => update({ clubName: e.target.value })}
                    placeholder="TUSEME Club"
                  />
                </Field>
                <Field label="Meaning of TUSEME" hint="Kiswahili">
                  <TextInput
                    value={settings.meaning}
                    onChange={(e) => update({ meaning: e.target.value })}
                    placeholder="Let us speak out"
                  />
                </Field>
              </div>
              <Field label="Tagline">
                <TextInput
                  value={settings.tagline}
                  onChange={(e) => update({ tagline: e.target.value })}
                  placeholder="Speak out. Be heard. Lead change."
                />
              </Field>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="University">
                  <TextInput
                    value={settings.university}
                    onChange={(e) => update({ university: e.target.value })}
                  />
                </Field>
                <Field label="Host office">
                  <TextInput
                    value={settings.office}
                    onChange={(e) => update({ office: e.target.value })}
                  />
                </Field>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Official email">
                  <TextInput
                    type="email"
                    value={settings.email}
                    onChange={(e) => update({ email: e.target.value })}
                    placeholder="tuseme@cctu.edu.gh"
                  />
                </Field>
                <Field label="Club motto">
                  <TextInput
                    value={settings.motto}
                    onChange={(e) => update({ motto: e.target.value })}
                    placeholder="Every voice counts"
                  />
                </Field>
              </div>
              <div className="flex items-start gap-2 rounded-xl border border-plum-100 bg-plum-50 p-3">
                <Info size={13} className="mt-0.5 shrink-0 text-plum-600" />
                <p className="text-[10px] leading-relaxed text-plum-800/80">
                  The club's official name is “TUSEME CLUB of Cape Coast Technical University”. The Chairperson
                  must be a girl and the TUSEME teacher is a full founding member (Articles 1 & 6).
                </p>
              </div>
            </StepShell>
          )}

          {step === 2 && (
            <StepShell
              title="2. Brand colours"
              blurb="Pick a palette sampled from the official marks. It applies instantly across buttons, calendars and dashboards."
            >
              <div className="grid gap-3 sm:grid-cols-2">
                {(Object.entries(palettes) as [BrandPresetId, (typeof palettes)[BrandPresetId]][]).map(
                  ([id, palette]) => (
                    <button
                      key={id}
                      onClick={() => applyPreset(id)}
                      className={cn(
                        "focus-ring rounded-xl border p-3.5 text-left transition",
                        settings.preset === id
                          ? "border-plum-700 bg-plum-50/60 shadow-soft"
                          : "border-line bg-white hover:border-plum-200"
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[12px] font-bold text-ink">{palette.label}</p>
                          <p className="mt-0.5 text-[9.5px] leading-relaxed text-muted">{palette.blurb}</p>
                        </div>
                        <span
                          className={cn(
                            "grid h-5 w-5 shrink-0 place-items-center rounded-full border",
                            settings.preset === id
                              ? "border-plum-900 bg-plum-900 text-white"
                              : "border-line text-transparent"
                          )}
                        >
                          <Check size={11} />
                        </span>
                      </div>
                      <div className="mt-2.5 flex overflow-hidden rounded-lg border border-black/5">
                        {palette.swatches.map((swatch) => (
                          <span key={swatch} className="h-7 flex-1" style={{ background: swatch }} />
                        ))}
                      </div>
                    </button>
                  )
                )}
              </div>
              <div className="rounded-xl border border-line bg-white p-4">
                <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted">Live preview</p>
                <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row">
                  <div className="flex-1 rounded-xl bg-plum-900 p-3.5 text-white">
                    <p className="text-[8px] font-bold uppercase tracking-[0.14em] text-sun-400">
                      {settings.clubName}
                    </p>
                    <p className="mt-1 font-display text-[16px] font-extrabold leading-tight">
                      {settings.tagline}
                    </p>
                    <div className="mt-2.5 flex gap-1.5">
                      <span className="rounded-md bg-sun-400 px-2 py-1 text-[8.5px] font-bold text-plum-950">
                        Primary
                      </span>
                      <span className="rounded-md bg-orange-500 px-2 py-1 text-[8.5px] font-bold text-white">
                        Accent
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-1 items-center gap-3 rounded-xl border border-line bg-canvas/50 p-3.5">
                    {settings.showCctuCrest && (
                      <img src={partnerLogos.cctu.src} alt="CCTU crest preview" className="h-10 w-10 object-contain" />
                    )}
                    {settings.showFaweLogo && (
                      <img src={partnerLogos.fawe.src} alt="FAWE Ghana preview" className="h-10 w-10 object-contain" />
                    )}
                    <div>
                      <p className="text-[10px] font-bold text-ink">Official marks</p>
                      <p className="text-[9px] leading-tight text-muted">Never recolour partner logos.</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-2 rounded-xl bg-sun-50 p-3">
                <ShieldCheck size={13} className="mt-0.5 shrink-0 text-sun-600" />
                <p className="text-[10px] leading-relaxed text-ink-soft">
                  Keep contrast readable: use white text on the darkest shade and dark plum text on yellow.
                  The crest should stay on a light background, and the FAWE mark never gets cropped.
                </p>
              </div>
            </StepShell>
          )}

          {step === 3 && (
            <StepShell
              title="3. Logos & partners"
              blurb="Confirm which official marks to display. The crest belongs to CCTU and the FAWE mark to its Ghana Chapter — only display marks your club is authorised to use."
            >
              {[
                {
                  key: "showCctuCrest" as const,
                  logo: partnerLogos.cctu,
                  title: "Cape Coast Technical University crest",
                  text: "The institutional crest. Displayed in the workspace footer alongside the host office.",
                },
                {
                  key: "showFaweLogo" as const,
                  logo: partnerLogos.fawe,
                  title: "FAWE Ghana Chapter",
                  text: "Forum for African Women Educationalists. Shown as a partner and affiliation mark.",
                },
              ].map((item) => (
                <div key={item.key} className="flex flex-col gap-3 rounded-xl border border-line p-3.5 sm:flex-row sm:items-center">
                  <div className="grid h-16 w-20 shrink-0 place-items-center rounded-lg border border-line bg-white p-1">
                    <img src={item.logo.src} alt={item.logo.name} className="max-h-full max-w-full object-contain" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] font-bold text-ink">{item.title}</p>
                    <p className="mt-0.5 text-[10px] leading-relaxed text-muted">{item.text}</p>
                  </div>
                  <button
                    role="switch"
                    aria-checked={settings[item.key]}
                    onClick={() => update({ [item.key]: !settings[item.key] })}
                    className={cn(
                      "focus-ring inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition",
                      settings[item.key] ? "bg-plum-900" : "bg-ink/15"
                    )}
                    aria-label={`Toggle ${item.title}`}
                  >
                    <span
                      className={cn(
                        "h-5 w-5 rounded-full bg-white shadow-sm transition-transform",
                        settings[item.key] && "translate-x-5"
                      )}
                    />
                  </button>
                </div>
              ))}

              <div className="rounded-xl border border-dashed border-line bg-canvas/40 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="grid h-16 w-20 shrink-0 place-items-center rounded-lg border border-line bg-white p-1">
                    {settings.customLogo ? (
                      <img src={settings.customLogo} alt="Club's uploaded logo" className="max-h-full max-w-full object-contain" />
                    ) : (
                      <ImageIcon size={20} className="text-muted/50" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] font-bold text-ink">Your club logo</p>
                    <p className="mt-0.5 text-[10px] leading-relaxed text-muted">
                      Optional. Upload a PNG, JPG or SVG under 300 KB to sit beside the official marks.
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <input
                        ref={fileRef}
                        type="file"
                        accept="image/png,image/jpeg,image/svg+xml"
                        onChange={uploadLogo}
                        className="hidden"
                      />
                      <Button size="sm" variant="outline" onClick={() => fileRef.current?.click()}>
                        <Upload size={12} /> Upload logo
                      </Button>
                      {settings.customLogo && (
                        <Button size="sm" variant="ghost" onClick={() => update({ customLogo: null })}>
                          <X size={12} /> Remove
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-line bg-white p-4">
                <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted">Partner strip preview</p>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  {settings.showCctuCrest && (
                    <div className="flex items-center gap-2">
                      <img src={partnerLogos.cctu.src} alt="CCTU crest" className="h-9 w-9 object-contain" />
                      <div>
                        <p className="text-[9px] font-bold text-ink">Cape Coast Technical University</p>
                        <p className="text-[8px] text-muted">{settings.office}</p>
                      </div>
                    </div>
                  )}
                  {settings.showFaweLogo && (
                    <div className="flex items-center gap-2 border-line pl-3 sm:border-l">
                      <img src={partnerLogos.fawe.src} alt="FAWE Ghana" className="h-9 w-9 object-contain" />
                      <div>
                        <p className="text-[9px] font-bold text-ink">FAWE Ghana Chapter</p>
                        <p className="text-[8px] text-muted">Forum for African Women Educationalists</p>
                      </div>
                    </div>
                  )}
                  {settings.customLogo && (
                    <div className="flex items-center gap-2 border-line pl-3 sm:border-l">
                      <img src={settings.customLogo} alt="Club logo" className="h-9 w-9 object-contain" />
                      <p className="text-[9px] font-bold text-ink">{settings.clubName}</p>
                    </div>
                  )}
                </div>
              </div>
            </StepShell>
          )}

          {step === 4 && (
            <StepShell
              title="4. Leadership & contacts"
              blurb="Who signs off and who members can reach. These names appear on setup summaries and the welfare channel."
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Chairperson" hint="must be a girl">
                  <TextInput
                    value={settings.chairName}
                    onChange={(e) => update({ chairName: e.target.value })}
                  />
                </Field>
                <Field label="Patron / Matron" hint="founding member">
                  <TextInput
                    value={settings.patronName}
                    onChange={(e) => update({ patronName: e.target.value })}
                  />
                </Field>
              </div>
              <Field label="Secretary email">
                <TextInput
                  type="email"
                  value={settings.secretaryEmail}
                  onChange={(e) => update({ secretaryEmail: e.target.value })}
                />
              </Field>
              <div className="rounded-xl border border-line bg-canvas/40 p-3.5">
                <p className="text-[11px] font-bold text-ink">Support contacts shown on Speak Out</p>
                <p className="mt-0.5 text-[10px] leading-relaxed text-muted">
                  Use the real details students can rely on, such as a phone number, an email or an office
                  location. These appear under “Where else you can get support”.
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  <Field label="Counselling unit">
                    <TextInput
                      value={settings.contactCounselling}
                      onChange={(e) => update({ contactCounselling: e.target.value })}
                      placeholder="Phone or location"
                    />
                  </Field>
                  <Field label="Dean's office">
                    <TextInput
                      value={settings.contactDean}
                      onChange={(e) => update({ contactDean: e.target.value })}
                      placeholder="Email or location"
                    />
                  </Field>
                  <Field label="SRC welfare desk">
                    <TextInput
                      value={settings.contactSrc}
                      onChange={(e) => update({ contactSrc: e.target.value })}
                      placeholder="Hours or location"
                    />
                  </Field>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-line bg-canvas/40 p-3">
                  <div className="flex items-center gap-2">
                    <span className="grid h-7 w-7 place-items-center rounded-lg bg-plum-100 text-plum-700">
                      <Landmark size={13} />
                    </span>
                    <p className="text-[10.5px] font-bold text-ink">Institution</p>
                  </div>
                  <p className="mt-1.5 text-[10px] leading-relaxed text-muted">
                    {settings.university}, {settings.office}. The Dean endorses club recognition and amending
                    instruments.
                  </p>
                </div>
                <div className="rounded-xl border border-line bg-canvas/40 p-3">
                  <div className="flex items-center gap-2">
                    <span className="grid h-7 w-7 place-items-center rounded-lg bg-teal-100 text-teal-600">
                      <ShieldCheck size={13} />
                    </span>
                    <p className="text-[10.5px] font-bold text-ink">Safeguarding</p>
                  </div>
                  <p className="mt-1.5 text-[10px] leading-relaxed text-muted">
                    Serious welfare or harassment matters are referred to the institution's protection office
                    (Article 9.2.5).
                  </p>
                </div>
              </div>
            </StepShell>
          )}

          {step === 5 && (
            <StepShell
              title="5. Operations"
              blurb="Defaults for meetings, dues and the welfare line. The constitution remains the final authority."
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Semester membership dues (GHS)">
                  <TextInput
                    type="number"
                    min={0}
                    value={settings.dues}
                    onChange={(e) => update({ dues: Number(e.target.value) })}
                  />
                </Field>
                <Field label="General Assembly cadence">
                  <Select
                    value={settings.meetingCadence}
                    onChange={(e) => update({ meetingCadence: e.target.value })}
                  >
                    <option>Twice per semester</option>
                    <option>Once per month</option>
                    <option>Once per semester</option>
                    <option>As needed</option>
                  </Select>
                </Field>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="General Assembly quorum (%)">
                  <TextInput
                    type="number"
                    min={10}
                    max={100}
                    value={settings.gaQuorum}
                    onChange={(e) => update({ gaQuorum: Number(e.target.value) })}
                  />
                </Field>
                <Field label="Executive approval limit (GHS)">
                  <TextInput
                    type="number"
                    min={0}
                    value={settings.approvalLimit}
                    onChange={(e) => update({ approvalLimit: Number(e.target.value) })}
                  />
                </Field>
              </div>
              <Field label="Speak Out response promise (hours)">
                <TextInput
                  type="number"
                  min={1}
                  value={settings.responseHours}
                  onChange={(e) => update({ responseHours: Number(e.target.value) })}
                />
              </Field>
              <div className="flex items-start gap-2 rounded-xl bg-sun-50 p-3">
                <CreditCard size={13} className="mt-0.5 shrink-0 text-sun-600" />
                <p className="text-[10px] leading-relaxed text-ink-soft">
                  Article 10: spending above GHS {settings.approvalLimit.toLocaleString()} needs prior Executive
                  Committee approval; above GHS 1,000 needs the General Assembly. Election nominations close
                  two weeks before voting in December.
                </p>
              </div>
            </StepShell>
          )}

          {step === 6 && (
            <StepShell
              title="6. Review & finish"
              blurb="Check the workspace configuration. Everything can be changed later from this page."
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-line p-3.5">
                  <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted">Club</p>
                  <p className="mt-1 text-[12.5px] font-bold text-ink">{settings.clubName}</p>
                  <p className="text-[10px] leading-relaxed text-muted">
                    “{settings.meaning}” · {settings.motto}
                  </p>
                  <p className="mt-2 flex items-center gap-1.5 text-[10px] text-ink-soft">
                    <Mail size={11} className="text-plum-500" /> {settings.email}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-[10px] text-ink-soft">
                    <Building2 size={11} className="text-plum-500" /> {settings.university}
                  </p>
                </div>
                <div className="rounded-xl border border-line p-3.5">
                  <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted">Brand</p>
                  <p className="mt-1 text-[12.5px] font-bold text-ink">{palettes[settings.preset].label}</p>
                  <div className="mt-1.5 flex overflow-hidden rounded-md border border-black/5">
                    {palettes[settings.preset].swatches.map((swatch) => (
                      <span key={swatch} className="h-5 flex-1" style={{ background: swatch }} />
                    ))}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2 text-[9px] font-semibold text-ink-soft">
                    {settings.showCctuCrest && (
                      <span className="rounded-full bg-canvas px-2 py-0.5">CCTU crest</span>
                    )}
                    {settings.showFaweLogo && (
                      <span className="rounded-full bg-canvas px-2 py-0.5">FAWE Ghana</span>
                    )}
                    {settings.customLogo && (
                      <span className="rounded-full bg-canvas px-2 py-0.5">Custom logo</span>
                    )}
                  </div>
                </div>
                <div className="rounded-xl border border-line p-3.5">
                  <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted">Leadership</p>
                  <p className="mt-1 flex items-center gap-1.5 text-[10.5px] font-semibold text-ink">
                    <UserRound size={11} className="text-plum-500" /> {settings.chairName} · Chairperson
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-[10.5px] text-ink-soft">
                    <ShieldCheck size={11} className="text-plum-500" /> {settings.patronName} · Patron
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-[10px] text-muted">
                    <Mail size={10} /> {settings.secretaryEmail}
                  </p>
                </div>
                <div className="rounded-xl border border-line p-3.5">
                  <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-muted">Operations</p>
                  <p className="mt-1 text-[10.5px] font-semibold text-ink">GHS {settings.dues} semester dues</p>
                  <p className="mt-1 text-[10px] text-muted">
                    {settings.meetingCadence} · {settings.gaQuorum}% GA quorum
                  </p>
                  <p className="mt-1 text-[10px] text-muted">
                    Executive approval above GHS {settings.approvalLimit} · {settings.responseHours}h response
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2 rounded-xl border border-teal-100 bg-teal-100/40 p-3">
                <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-teal-600" />
                <p className="text-[10px] leading-relaxed text-ink-soft">
                  By finishing, you confirm the club is authorised to use the selected marks. Brand settings
                  are saved to this device and apply immediately across the workspace.
                </p>
              </div>
            </StepShell>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button variant="ghost" onClick={() => go(step - 1)} disabled={step === 1}>
              <ArrowLeft size={14} /> Back
            </Button>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => notify("Setup draft saved on this device", "success")}>
                Save draft
              </Button>
              {step < 6 ? (
                <Button variant="primary" onClick={() => go(step + 1)}>
                  Save & continue <ArrowRight size={14} />
                </Button>
              ) : (
                <Button variant="accent" onClick={finish}>
                  <Check size={14} /> Finish setup
                </Button>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-white px-4 py-3">
            <p className="flex items-start gap-2 text-[9.5px] leading-relaxed text-muted">
              <Sparkles size={11} className="mt-0.5 shrink-0 text-orange-500" />
              Official marks shown here are vector recreations for this club workspace. For print and official
              correspondence, always request the current high-resolution files from the CCTU Office of the Dean
              of Students' Affairs and the FAWE Ghana Chapter secretariat.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
