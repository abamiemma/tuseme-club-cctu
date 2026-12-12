import { useState, type FormEvent } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  Heart,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import type { ConcernStatus, PageKey } from "../types";
import { useClub } from "../lib/store";
import { useAuth } from "../lib/auth";
import { useSettings } from "../lib/settings";
import { concernCategories } from "../lib/meta";
import { relativeShort } from "../lib/date";
import {
  Badge,
  Button,
  Field,
  PageHeader,
  Select,
  Textarea,
  Toggle,
} from "../components/ui";
import { cn } from "../utils/cn";

export function SpeakOut({
  onNavigate,
  publicMode = false,
}: {
  onNavigate: (page: PageKey) => void;
  publicMode?: boolean;
}) {
  const { addConcern, data, updateConcernStatus } = useClub();
  const { perms } = useAuth();
  const { settings } = useSettings();
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [category, setCategory] = useState(concernCategories[0]);
  const [message, setMessage] = useState("");
  const [year, setYear] = useState("Prefer not to say");
  const [anonymous, setAnonymous] = useState(true);
  const [understood, setUnderstood] = useState(false);
  const [reference, setReference] = useState<string | null>(null);
  const [showTracker, setShowTracker] = useState(false);
  const [statusFilter, setStatusFilter] = useState<"All" | ConcernStatus>("All");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!message.trim() || !understood || sending) return;
    setSending(true);
    setSendError(null);
    try {
      const ref = await addConcern({
        category,
        message: message.trim(),
        anonymous,
        year: year === "Prefer not to say" ? undefined : year,
      });
      setReference(ref);
      setMessage("");
      setUnderstood(false);
      setAnonymous(true);
      setYear("Prefer not to say");
    } catch (error) {
      setSendError(
        error instanceof Error
          ? error.message
          : "Something went wrong and your message was not sent. Please try again."
      );
    } finally {
      setSending(false);
    }
  };

  const concerns = data.concerns
    .filter((concern) => statusFilter === "All" || concern.status === statusFilter)
    .slice(0, 6);
  const openConcerns = data.concerns.filter((c) => c.status !== "Resolved").length;

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Confidential · Safe · Yours"
        title="Speak Out"
        description="A private channel to the Welfare & Discipline team. Share what's happening, ask for support, or tell us what needs to change."
        actions={
          <Button variant="outline" onClick={() => document.getElementById("support-contacts")?.scrollIntoView({ behavior: "smooth" })}>
            <Phone size={14} /> Support contacts
          </Button>
        }
      />

      <section className="relative overflow-hidden rounded-[24px] bg-plum-950 text-white">
        <div className="pointer-events-none absolute -right-14 -top-20 h-64 w-64 rounded-full bg-teal-600/40 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-20 left-1/3 h-44 w-44 rounded-full bg-sun-400/20 blur-2xl" />
        <div className="hero-texture pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative grid gap-6 p-6 sm:p-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.15em] text-white/70">
              <Lock size={10} className="text-sun-400" /> Your words stay protected
            </span>
            <h2 className="mt-4 max-w-lg font-display text-[30px] font-extrabold leading-[1.02] tracking-[-0.035em] sm:text-[38px]">
              You don't have to carry it alone.
              <span className="block font-serif font-normal italic tracking-normal text-sun-400">
                Let us speak out.
              </span>
            </h2>
            <p className="mt-3 max-w-lg text-[12px] leading-relaxed text-white/55">
              Whether it's academic pressure, harassment, your wellbeing or something you witnessed — the
              welfare team will listen with respect. You can choose to stay anonymous.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {[
                { icon: <Lock size={11} />, text: "Confidential by design" },
                { icon: <Users size={11} />, text: "Name optional" },
                { icon: <Clock size={11} />, text: `Response within ${settings.responseHours} hours` },
              ].map((item) => (
                <span
                  key={item.text}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[9.5px] font-medium text-white/65"
                >
                  {item.icon} {item.text}
                </span>
              ))}
            </div>
          </div>
          <div className="relative hidden lg:block">
            <div className="rounded-2xl border border-white/15 bg-white/[0.06] p-5 backdrop-blur-sm">
              <span className="text-[44px] font-serif leading-none text-sun-400">“</span>
              <p className="mt-1 font-serif text-[21px] italic leading-snug text-white/90">
                Speaking up is not trouble-making. It is the first act of change.
              </p>
              <div className="mt-4 flex items-center gap-2 border-t border-white/10 pt-3">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-teal-600/30 text-teal-100">
                  <Heart size={12} />
                </span>
                <p className="text-[9.5px] leading-tight text-white/45">
                  TUSEME welfare promise
                  <br />
                  <span className="text-white/70">Heard. Respected. Acted on.</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="xl:col-span-7">
          {reference ? (
            <div className="card relative overflow-hidden p-6 sm:p-8">
              <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-green-100/60" />
              <div className="relative">
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-green-100 text-green-600">
                  <CheckCircle2 size={24} />
                </span>
                <h2 className="mt-4 font-display text-[24px] font-extrabold tracking-[-0.02em] text-ink">
                  Your concern is safe with us.
                </h2>
                <p className="mt-2 max-w-md text-[12px] leading-relaxed text-ink-soft">
                  Thank you for trusting the TUSEME welfare team. A member of the team will review your
                  message and respond through follow-up channels within {settings.responseHours} hours.
                </p>
                <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-line bg-canvas/70 px-3.5 py-2.5">
                  <Lock size={13} className="text-teal-600" />
                  <span className="text-[10px] text-muted">Your reference</span>
                  <span className="font-display text-[14px] font-extrabold tracking-wide text-ink">
                    {reference}
                  </span>
                </div>
                <p className="mt-2 text-[9.5px] leading-relaxed text-muted">
                  Keep this reference. It helps the team follow up without revealing your identity.
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Button variant="primary" onClick={() => setReference(null)}>
                    Submit another concern
                  </Button>
                  <Button
                    variant="outline"
                    className={cn(!perms.concerns && "hidden")}
                    onClick={() => {
                      setShowTracker(true);
                      window.setTimeout(
                        () =>
                          document
                            .getElementById("response-tracker")
                            ?.scrollIntoView({ behavior: "smooth", block: "start" }),
                        60
                      );
                    }}
                  >
                    <ShieldCheck size={13} /> Welfare team view
                  </Button>
                  <button
                    onClick={() => onNavigate("overview")}
                    className="inline-flex h-10 items-center gap-1.5 px-2 text-[11.5px] font-semibold text-muted hover:text-ink"
                  >
                    {publicMode ? "Back to sign in" : "Back to overview"} <ArrowRight size={12} />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} className="card overflow-hidden">
              <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
                <div>
                  <h2 className="font-display text-[17px] font-extrabold tracking-[-0.02em] text-ink">
                    Share a concern
                  </h2>
                  <p className="mt-0.5 text-[10.5px] text-muted">There are no wrong words here.</p>
                </div>
                <Badge tone="teal">
                  <ShieldCheck size={10} /> Confidential
                </Badge>
              </div>
              <div className="space-y-4 p-5 sm:p-6">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Field label="What is this about?">
                    <Select value={category} onChange={(e) => setCategory(e.target.value)}>
                      {concernCategories.map((item) => (
                        <option key={item}>{item}</option>
                      ))}
                    </Select>
                  </Field>
                  <Field label="Your level" hint="optional">
                    <Select value={year} onChange={(e) => setYear(e.target.value)}>
                      <option>Prefer not to say</option>
                      <option>1st Year</option>
                      <option>2nd Year</option>
                      <option>3rd Year</option>
                      <option>Staff</option>
                    </Select>
                  </Field>
                </div>
                <Field label="Tell us what's happening">
                  <Textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share as much or as little as you feel comfortable with. What happened? How has it affected you? What kind of support would help?"
                    className="min-h-[170px]"
                    maxLength={900}
                    required
                  />
                  <div className="mt-1 flex items-center justify-between text-[9.5px] text-muted">
                    <span>You can leave out names and details you don't want to share.</span>
                    <span>{message.length}/900</span>
                  </div>
                </Field>
                <Toggle
                  checked={anonymous}
                  onChange={setAnonymous}
                  label="Keep me anonymous"
                  description="Your name will not appear to the welfare team. If you need ongoing support, you can choose to share contact details later."
                />
                <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-line px-3.5 py-3 transition hover:border-plum-300">
                  <input
                    type="checkbox"
                    checked={understood}
                    onChange={(e) => setUnderstood(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#261243]"
                    required
                  />
                  <span className="text-[10px] leading-relaxed text-ink-soft">
                    I understand this is a confidential support channel, not an emergency service. If I am
                    in immediate danger, I will contact campus security or call 112.
                  </span>
                </label>
                {sendError && (
                  <p
                    role="alert"
                    className="rounded-xl border border-rose-100 bg-rose-100/60 px-3 py-2 text-[10.5px] font-medium leading-relaxed text-rose-600"
                  >
                    {sendError}
                  </p>
                )}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
                  <p className="flex items-center gap-1.5 text-[9.5px] text-muted">
                    <Lock size={10} /> Only the welfare team can view this.
                  </p>
                  <Button
                    type="submit"
                    variant="accent"
                    disabled={!message.trim() || !understood || sending}
                  >
                    <Send size={14} /> {sending ? "Sending…" : "Send privately"}
                  </Button>
                </div>
              </div>
            </form>
          )}

          <div id="support-contacts" className="mt-4 card overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
              <div>
                <h3 className="text-[12.5px] font-bold text-ink">Where else you can get support</h3>
                <p className="text-[10px] text-muted">Cape Coast Technical University & community</p>
              </div>
              <Badge tone="green">Free & confidential</Badge>
            </div>
            <div className="grid gap-px bg-line sm:grid-cols-2">
              {[
                {
                  name: "Counselling & Guidance Unit",
                  detail: "Confidential one-to-one counselling for students",
                  contact: settings.contactCounselling,
                  icon: <Heart size={14} />,
                  tint: "text-teal-600 bg-teal-100",
                },
                {
                  name: "Dean of Students' Affairs",
                  detail: "Student welfare, safety & discipline",
                  contact: settings.contactDean,
                  icon: <ShieldCheck size={14} />,
                  tint: "text-plum-700 bg-plum-100",
                },
                {
                  name: "SRC Welfare Desk",
                  detail: "Peer support & student advocacy",
                  contact: settings.contactSrc,
                  icon: <Users size={14} />,
                  tint: "text-orange-600 bg-orange-100",
                },
                {
                  name: "Emergency services",
                  detail: "If you are in immediate danger",
                  contact: "112 / Campus Security",
                  icon: <Phone size={14} />,
                  tint: "text-rose-600 bg-rose-100",
                },
              ].map((contact) => (
                <div key={contact.name} className="bg-white p-3.5">
                  <div className="flex items-center gap-2">
                    <span className={cn("grid h-7 w-7 place-items-center rounded-lg", contact.tint)}>
                      {contact.icon}
                    </span>
                    <p className="text-[10.5px] font-bold text-ink">{contact.name}</p>
                  </div>
                  <p className="mt-1.5 text-[9.5px] leading-relaxed text-muted">{contact.detail}</p>
                  <p className="mt-1 flex items-center gap-1 text-[9.5px] font-semibold text-plum-700">
                    <Mail size={9.5} /> {contact.contact}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-4 xl:col-span-5">
          <div className="card overflow-hidden">
            <div className="border-b border-line px-5 py-3.5">
              <h3 className="text-[12.5px] font-bold text-ink">What happens next</h3>
              <p className="text-[10px] text-muted">Our welfare promise to you</p>
            </div>
            <div className="p-4">
              {[
                {
                  step: "Receive",
                  title: "We listen, without judgement",
                  text: `A welfare team member reads your concern and acknowledges it within ${settings.responseHours} hours.`,
                },
                {
                  step: "Respond",
                  title: "We agree on the next step",
                  text: "If you shared contact details, we reach out. Otherwise, we share guidance through the reference channel.",
                },
                {
                  step: "Refer",
                  title: "We connect you to support",
                  text: "Where needed, we refer to counselling, the Dean's office or protection services — with your consent.",
                },
                {
                  step: "Follow up",
                  title: "We don't just close the case",
                  text: "We check in, protect your privacy, and learn as a club how to make things safer.",
                },
              ].map((item, index) => (
                <div key={item.step} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-plum-900 text-[9px] font-bold text-white">
                      {index + 1}
                    </span>
                    {index < 3 && <span className="my-1 w-px flex-1 bg-line" />}
                  </div>
                  <div className="pb-4">
                    <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-orange-600">{item.step}</p>
                    <p className="mt-0.5 text-[11px] font-semibold text-ink">{item.title}</p>
                    <p className="mt-0.5 text-[10px] leading-relaxed text-muted">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-teal-100 bg-teal-100/40 p-4">
            <div className="flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-white text-teal-600">
                <Lock size={13} />
              </span>
              <p className="text-[11.5px] font-bold text-ink">Who sees my concern?</p>
            </div>
            <p className="mt-2 text-[10px] leading-relaxed text-ink-soft">
              Only the Welfare & Discipline Coordinator, the Secretary and the Patron/Matron. Details are not
              shared in club meetings or on the announcements feed. If there is an immediate safeguarding
              risk, the team may need to escalate to the institution's protection office in line with policy.
            </p>
            <button
              onClick={() => onNavigate("constitution")}
              className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-teal-600 hover:underline"
            >
              Read Article 9 & our safeguarding policy <ChevronRight size={11} />
            </button>
          </div>

          <div className="flex items-start gap-2 px-1">
            <Sparkles size={12} className="mt-0.5 shrink-0 text-orange-500" />
            <p className="text-[9.5px] leading-relaxed text-muted">
              This form is a safe first step. It is not a replacement for emergency services or professional
              medical care.
            </p>
          </div>
        </div>
      </div>

      {perms.concerns && (
      <section id="response-tracker" className="card scroll-mt-24 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-4 sm:px-5">
          <div>
            <h2 className="font-display text-[15px] font-extrabold tracking-[-0.01em] text-ink">
              Response tracker
            </h2>
            <p className="text-[10.5px] text-muted">
              Welfare team workspace · {openConcerns} open {openConcerns === 1 ? "concern" : "concerns"}
            </p>
          </div>
          <Button variant={showTracker ? "soft" : "outline"} size="sm" onClick={() => setShowTracker((v) => !v)}>
            <ShieldCheck size={13} /> {showTracker ? "Hide team view" : "Open team view"}
          </Button>
        </div>
        {showTracker ? (
          <>
            <div className="no-scrollbar flex gap-1 overflow-x-auto border-b border-line px-4 py-2.5">
              {(["All", "Received", "In review", "Referred", "Resolved"] as ("All" | ConcernStatus)[]).map(
                (status) => (
                  <button
                    key={status}
                    onClick={() => setStatusFilter(status)}
                    className={cn(
                      "shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold transition",
                      statusFilter === status
                        ? "bg-plum-900 text-white"
                        : "bg-canvas text-muted hover:text-ink"
                    )}
                  >
                    {status}
                  </button>
                )
              )}
            </div>
            <div className="divide-y divide-line/70">
              {concerns.map((concern) => (
                <div key={concern.id} className="px-4 py-3.5 sm:px-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-[11px] font-extrabold tracking-wide text-ink">
                      {concern.ref}
                    </span>
                    <Badge tone="neutral">{concern.category}</Badge>
                    {concern.anonymous && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-teal-100 px-2 py-0.5 text-[9px] font-semibold text-teal-600">
                        <Lock size={8} /> anonymous
                      </span>
                    )}
                    <span className="ml-auto flex items-center gap-1 text-[9px] text-muted">
                      <Clock size={9} /> {relativeShort(concern.submittedAt)}
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 max-w-3xl text-[10.5px] leading-relaxed text-ink-soft">
                    {concern.message}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className="flex items-center gap-1 text-[9px] text-muted">
                      <MapPin size={9} /> {concern.year ?? "Level not shared"}
                    </span>
                    <div className="ml-auto flex items-center gap-1.5">
                      <span className="text-[9px] text-muted">Status</span>
                      <select
                        value={concern.status}
                        onChange={(e) => updateConcernStatus(concern.id, e.target.value as ConcernStatus)}
                        className={cn(
                          "rounded-full border-0 px-2.5 py-1 text-[9.5px] font-bold outline-none",
                          concern.status === "Received"
                            ? "bg-orange-100 text-orange-700"
                            : concern.status === "In review"
                              ? "bg-sun-100 text-sun-600"
                              : concern.status === "Referred"
                                ? "bg-blue-100 text-blue-600"
                                : "bg-green-100 text-green-600"
                        )}
                      >
                        <option>Received</option>
                        <option>In review</option>
                        <option>Referred</option>
                        <option>Resolved</option>
                      </select>
                    </div>
                  </div>
                </div>
              ))}
              {concerns.length === 0 && (
                <p className="px-5 py-8 text-center text-[11px] text-muted">No concerns with this status.</p>
              )}
            </div>
            <div className="border-t border-line bg-canvas/50 px-4 py-2.5">
              <p className="flex items-center gap-1.5 text-[9px] text-muted">
                <MessageCircle size={10} /> Submissions are shown as anonymised entries. Full identities are
                never displayed in the tracker.
              </p>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center px-5 py-9 text-center">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-plum-50 text-plum-500">
              <Lock size={17} />
            </span>
            <p className="mt-2.5 text-[12px] font-semibold text-ink">Restricted to the welfare team</p>
            <p className="mt-1 max-w-sm text-[10px] leading-relaxed text-muted">
              The response tracker shows anonymised insights for the Welfare & Discipline Coordinator and
              Secretary only. Open the team view to review and update follow-up statuses.
            </p>
          </div>
        )}
      </section>
      )}
    </div>
  );
}
