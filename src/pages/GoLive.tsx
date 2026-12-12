import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Database,
  Download,
  ExternalLink,
  Globe,
  KeyRound,
  Loader2,
  LogOut,
  Rocket,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  Wifi,
  WifiOff,
} from "lucide-react";
import { assignableRoles, roleLabels, useAuth, type Profile, type Role } from "../lib/auth";
import { clearDeviceConfig, saveDeviceConfig, testConnection, type ConnectionTest } from "../lib/backend";
import { useClub } from "../lib/store";
import { adminSql, schemaSql } from "../data/schemaSql";
import { Badge, Button, Field, PageHeader, Select, TextInput } from "../components/ui";
import { ConfirmModal } from "../components/modals";
import { cn } from "../utils/cn";

function download(name: string, content: string, type = "text/plain") {
  const blob = new Blob([content], { type: `${type};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      size="sm"
      variant="outline"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1800);
        } catch {
          setCopied(false);
        }
      }}
    >
      {copied ? <Check size={12} className="text-green-600" /> : <Copy size={12} />}
      {copied ? "Copied" : label}
    </Button>
  );
}

function Step({
  n,
  title,
  done,
  children,
}: {
  n: number;
  title: string;
  done?: boolean;
  children: ReactNode;
}) {
  return (
    <section className="card overflow-hidden">
      <div className="flex items-center gap-3 border-b border-line px-4 py-3.5 sm:px-5">
        <span
          className={cn(
            "grid h-7 w-7 shrink-0 place-items-center rounded-full font-display text-[11px] font-extrabold",
            done ? "bg-green-100 text-green-600" : "bg-plum-900 text-sun-400"
          )}
        >
          {done ? <Check size={14} /> : n}
        </span>
        <h2 className="flex-1 font-display text-[15px] font-extrabold tracking-[-0.015em] text-ink">{title}</h2>
        {done && <Badge tone="green">Done</Badge>}
      </div>
      <div className="space-y-3 p-4 text-[12px] leading-relaxed text-ink-soft sm:p-5">{children}</div>
    </section>
  );
}

function Code({ children }: { children: ReactNode }) {
  return (
    <code className="rounded-md bg-plum-50 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-plum-800">
      {children}
    </code>
  );
}

export function GoLive() {
  const auth = useAuth();
  const connected = auth.status !== "local";

  const [url, setUrl] = useState("");
  const [key, setKey] = useState("");
  const [test, setTest] = useState<ConnectionTest | null>(null);
  const [testing, setTesting] = useState(false);
  const [email, setEmail] = useState(auth.profile?.email ?? "");
  const [showSql, setShowSql] = useState(false);

  const configJson = useMemo(
    () => JSON.stringify({ supabaseUrl: url.trim(), supabaseAnonKey: key.trim() }, null, 2) + "\n",
    [url, key]
  );

  const runTest = async () => {
    setTesting(true);
    setTest(await testConnection({ url, key }));
    setTesting(false);
  };

  const useOnThisDevice = () => {
    saveDeviceConfig({ url: url.trim(), key: key.trim() });
    window.location.reload();
  };

  const sourceLabel =
    auth.source === "env"
      ? "build settings"
      : auth.source === "file"
        ? "config.json"
        : auth.source === "device"
          ? "this device only"
          : "";

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Make it real"
        title="Go live"
        description="Connect the workspace to a shared database so every member sees the same data, signs in with their own account and the welfare team receives Speak Out messages."
      />

      <section
        className={cn(
          "relative overflow-hidden rounded-2xl border p-4 sm:p-5",
          connected ? "border-green-100 bg-green-100/40" : "border-sun-200 bg-sun-50"
        )}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <span
            className={cn(
              "grid h-10 w-10 shrink-0 place-items-center rounded-xl",
              connected ? "bg-green-100 text-green-600" : "bg-sun-400 text-plum-950"
            )}
          >
            {connected ? <Wifi size={18} /> : <WifiOff size={18} />}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-bold text-ink">
              {connected ? "Connected to the shared club database" : "Running in local demo mode"}
            </p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-ink-soft">
              {connected
                ? `Settings come from ${sourceLabel}. You're signed in as ${auth.profile?.email ?? "…"} (${roleLabels[auth.role]}).`
                : "Everything you add is saved only in this browser. Other members can't see it, and Speak Out messages don't reach the welfare team."}
            </p>
          </div>
          {connected ? (
            <div className="flex flex-wrap gap-2">
              {auth.source === "device" && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    clearDeviceConfig();
                    window.location.reload();
                  }}
                >
                  Disconnect this device
                </Button>
              )}
              <Button size="sm" variant="outline" onClick={() => auth.signOut()}>
                <LogOut size={12} /> Sign out
              </Button>
            </div>
          ) : (
            <Badge tone="sun">Demo data</Badge>
          )}
        </div>
      </section>

      {connected && auth.perms.admin && <AdminTools />}

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-8">
          <Step n={1} title="Create a free Supabase project" done={connected}>
            <p>
              Supabase is the database and sign-in service behind the workspace. The free plan is enough for a
              club.
            </p>
            <ol className="list-decimal space-y-1 pl-5">
              <li>
                Go to{" "}
                <a
                  href="https://supabase.com/dashboard"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-plum-700 hover:underline"
                >
                  supabase.com/dashboard <ExternalLink size={11} />
                </a>{" "}
                and sign in with the club's own email (not a personal one, so it survives handovers).
              </li>
              <li>
                Click <strong>New project</strong>, name it “tuseme-cctu”, choose a strong database password and
                pick the region closest to Ghana.
              </li>
              <li>Wait about two minutes while it finishes setting up.</li>
            </ol>
          </Step>

          <Step n={2} title="Run the database script" done={test?.status === "ok"}>
            <p>
              This creates the tables, the role-based security rules from your constitution and the confidential
              Speak Out inbox. It can be run again safely.
            </p>
            <ol className="list-decimal space-y-1 pl-5">
              <li>
                In Supabase open <strong>SQL Editor → New query</strong>.
              </li>
              <li>Copy the script below, paste it in and press <strong>Run</strong>.</li>
              <li>
                You should see “Success. No rows returned”.
              </li>
            </ol>
            <div className="flex flex-wrap items-center gap-2">
              <CopyButton text={schemaSql} label="Copy script" />
              <Button size="sm" variant="outline" onClick={() => download("tuseme-database.sql", schemaSql)}>
                <Download size={12} /> Download .sql
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setShowSql((v) => !v)}>
                <Database size={12} /> {showSql ? "Hide script" : "Preview script"}
              </Button>
            </div>
            {showSql && (
              <pre className="thin-scroll max-h-72 overflow-auto rounded-xl bg-plum-950 p-3.5 font-mono text-[10px] leading-relaxed text-white/80">
                {schemaSql}
              </pre>
            )}
            <div className="rounded-xl border border-line bg-canvas/50 p-3">
              <p className="text-[10.5px] font-bold text-ink">Who can do what once it's running</p>
              <ul className="mt-1.5 grid gap-x-4 gap-y-1 text-[10.5px] text-muted sm:grid-cols-2">
                <li>
                  <strong className="text-ink-soft">New sign-ups</strong>: wait for approval
                </li>
                <li>
                  <strong className="text-ink-soft">Members</strong>: read, RSVP, update their own tasks
                </li>
                <li>
                  <strong className="text-ink-soft">Executive roles</strong>: manage activities, tasks, notices
                </li>
                <li>
                  <strong className="text-ink-soft">Treasurer</strong>: the only role that edits finances
                </li>
                <li>
                  <strong className="text-ink-soft">Welfare, Secretary, Patron</strong>: read Speak Out
                </li>
                <li>
                  <strong className="text-ink-soft">Administrator</strong>: approves people, sets roles
                </li>
              </ul>
            </div>
          </Step>

          <Step n={3} title="Connect the workspace" done={connected}>
            <p>
              In Supabase open <strong>Project Settings → API</strong>. Copy the <strong>Project URL</strong> and
              the <strong>anon public</strong> key.
            </p>
            <div className="flex items-start gap-2 rounded-xl border border-rose-100 bg-rose-100/40 p-3">
              <AlertTriangle size={13} className="mt-0.5 shrink-0 text-rose-600" />
              <p className="text-[10.5px] leading-relaxed text-ink-soft">
                Use the <strong>anon / public</strong> key only. Never paste the <Code>service_role</Code> key
                anywhere on this site. It bypasses all security.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Project URL">
                <TextInput
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    setTest(null);
                  }}
                  placeholder="https://abcdxyz.supabase.co"
                />
              </Field>
              <Field label="Anon public key">
                <TextInput
                  value={key}
                  onChange={(e) => {
                    setKey(e.target.value);
                    setTest(null);
                  }}
                  placeholder="eyJhbGciOi…"
                />
              </Field>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" variant="primary" onClick={runTest} disabled={testing || !url || !key}>
                {testing ? <Loader2 size={12} className="animate-spin" /> : <Wifi size={12} />} Test connection
              </Button>
              <Button
                size="sm"
                variant="accent"
                disabled={test?.status === "error" || !url || !key}
                onClick={useOnThisDevice}
              >
                <KeyRound size={12} /> Try it on this device
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={!url || !key}
                onClick={() => download("config.json", configJson, "application/json")}
              >
                <Download size={12} /> Download config.json
              </Button>
            </div>
            {test && (
              <p
                role="status"
                className={cn(
                  "flex items-start gap-2 rounded-xl px-3 py-2 text-[11px] font-medium leading-relaxed",
                  test.status === "ok"
                    ? "bg-green-100/70 text-green-600"
                    : test.status === "no-tables"
                      ? "bg-sun-100 text-sun-600"
                      : "bg-rose-100/70 text-rose-600"
                )}
              >
                {test.status === "ok" ? (
                  <CheckCircle2 size={13} className="mt-0.5 shrink-0" />
                ) : (
                  <AlertTriangle size={13} className="mt-0.5 shrink-0" />
                )}
                {test.message}
              </p>
            )}
            <p className="text-[10.5px] text-muted">
              <strong className="text-ink-soft">Try it on this device</strong> is for testing. It only works in
              this browser. For everyone else, use <strong className="text-ink-soft">config.json</strong> in step 6.
            </p>
          </Step>

          <Step n={4} title="Set up sign-in in Supabase">
            <ol className="list-decimal space-y-1.5 pl-5">
              <li>
                Open <strong>Authentication → URL Configuration</strong>. Set <strong>Site URL</strong> to your
                live address (for example <Code>https://tuseme-cctu.netlify.app</Code>) and add it under{" "}
                <strong>Redirect URLs</strong> too.
              </li>
              <li>
                Open <strong>Authentication → Providers</strong> and make sure <strong>Email</strong> is on.
              </li>
              <li>
                Under <strong>Authentication → Sign In / Providers → Email</strong>, decide on{" "}
                <strong>Confirm email</strong>. Leave it on if you set up your own email sender (see below). Turn
                it off if students need to sign in straight after registering.
              </li>
            </ol>
            <div className="flex items-start gap-2 rounded-xl border border-sun-200 bg-sun-50 p-3">
              <AlertTriangle size={13} className="mt-0.5 shrink-0 text-sun-600" />
              <p className="text-[10.5px] leading-relaxed text-ink-soft">
                Supabase's built-in email sender is for testing. It's heavily rate limited and may only deliver to
                your own team. For a real launch, add a custom sender under{" "}
                <strong>Authentication → SMTP Settings</strong> (for example Resend, Brevo or a school mailbox), or
                switch “Confirm email” off.
              </p>
            </div>
          </Step>

          <Step n={5} title="Create your account and make yourself administrator">
            <ol className="list-decimal space-y-1.5 pl-5">
              <li>
                After step 3, reload this page. You'll see the sign-in screen. Choose{" "}
                <strong>Create an account</strong> using the Chairperson's or ICT lead's email.
              </li>
              <li>
                Back in Supabase <strong>SQL Editor</strong>, run the line below with your email to approve
                yourself as administrator:
              </li>
            </ol>
            <Field label="Your email">
              <TextInput
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="chair@cctu.edu.gh"
              />
            </Field>
            <pre className="thin-scroll overflow-x-auto rounded-xl bg-plum-950 p-3.5 font-mono text-[10.5px] leading-relaxed text-sun-200">
              {adminSql(email.trim())}
            </pre>
            <CopyButton text={adminSql(email.trim())} label="Copy line" />
            <p className="text-[10.5px] text-muted">
              You only do this once. After that, administrators approve new people and assign roles from this page.
            </p>
          </Step>

          <Step n={6} title="Publish the site">
            <ol className="list-decimal space-y-1.5 pl-5">
              <li>
                Put your connection details into <Code>config.json</Code> (download it in step 3). Replace the file
                in the project's <Code>public</Code> folder, or in the <Code>dist</Code> folder after building.
              </li>
              <li>
                Run <Code>npm run build</Code>.
              </li>
              <li>
                Upload the <strong>whole</strong> <Code>dist</Code> folder (not just <Code>index.html</Code>) to
                Netlify Drop, Vercel or Cloudflare Pages. The photos and logos live in subfolders.
              </li>
              <li>
                Ask CCTU ICT for a friendly address such as <Code>tuseme.cctu.edu.gh</Code> pointing at the site,
                then use that address as the Site URL in step 4.
              </li>
            </ol>
            <div className="rounded-xl border border-line bg-canvas/50 p-3">
              <p className="text-[10.5px] font-bold text-ink">Pre-launch checklist</p>
              <ul className="mt-1.5 space-y-1 text-[10.5px] text-muted">
                {[
                  "Support contacts on Speak Out are real (Setup → Leadership)",
                  "Demo content cleared (see Admin tools above)",
                  "A welfare coordinator account exists with the Welfare role",
                  "You tested Speak Out from a private window and the welfare account received it",
                  "Official CCTU and FAWE logo files have been requested for print use",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-1.5">
                    <CheckCircle2 size={11} className="mt-0.5 shrink-0 text-plum-400" /> {item}
                  </li>
                ))}
              </ul>
            </div>
          </Step>
        </div>

        <aside className="space-y-4 xl:col-span-4">
          <div className="card p-4">
            <p className="flex items-center gap-1.5 text-[12px] font-bold text-ink">
              <ShieldCheck size={13} className="text-teal-600" /> What stays private
            </p>
            <ul className="mt-2 space-y-1.5 text-[10.5px] leading-relaxed text-muted">
              <li>Speak Out messages never store who sent them, even for signed-in users.</li>
              <li>Only Welfare, Secretary, Patron and Administrator roles can read them.</li>
              <li>The finance ledger is hidden from general members.</li>
              <li>The anon key is public by design. The security rules protect the data.</li>
            </ul>
          </div>
          <div className="card p-4">
            <p className="flex items-center gap-1.5 text-[12px] font-bold text-ink">
              <Globe size={13} className="text-plum-600" /> Good to know
            </p>
            <ul className="mt-2 space-y-1.5 text-[10.5px] leading-relaxed text-muted">
              <li>Everything updates live. When the Treasurer records a payment, others see it.</li>
              <li>
                Member phone numbers are visible to approved members. Keep the directory to what members agreed to
                share.
              </li>
              <li>
                Back up by using Supabase's built-in backups (paid plans) or export tables from the dashboard now
                and then.
              </li>
            </ul>
          </div>
          <div className="rounded-2xl bg-plum-900 p-4 text-white">
            <p className="flex items-center gap-2 text-[12px] font-bold">
              <Rocket size={14} className="text-sun-400" /> Stuck?
            </p>
            <p className="mt-1.5 text-[10.5px] leading-relaxed text-white/55">
              Test connection tells you whether the project is reachable and whether the script ran. Most issues
              are a mistyped URL, the wrong key, or skipping step 2.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function AdminTools() {
  const { client, profile } = useAuth();
  const { data, notify, importSample, resetData, remote } = useClub();
  const [rows, setRows] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const load = useCallback(async () => {
    if (!client) return;
    const { data: list, error } = await client.from("profiles").select("*").order("created_at");
    if (error) notify(`Couldn't load people: ${error.message}`, "warn");
    else setRows((list ?? []) as Profile[]);
    setLoading(false);
  }, [client, notify]);

  useEffect(() => {
    load();
  }, [load]);

  const save = async (id: string, patch: Partial<Pick<Profile, "role" | "member_id">>) => {
    if (!client) return;
    setBusy(id);
    const { error } = await client.from("profiles").update(patch).eq("id", id);
    setBusy(null);
    if (error) notify(`Couldn't update access: ${error.message}`, "warn");
    else {
      notify("Access updated", "success");
      load();
    }
  };

  const sorted = [...rows].sort(
    (a, b) => Number(b.role === "pending") - Number(a.role === "pending") || (a.full_name ?? "").localeCompare(b.full_name ?? "")
  );
  const pending = rows.filter((row) => row.role === "pending").length;

  return (
    <section className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-4 sm:px-5">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-plum-100 text-plum-700">
            <Users size={15} />
          </span>
          <div>
            <h2 className="font-display text-[15px] font-extrabold tracking-[-0.015em] text-ink">
              Admin tools · people & access
            </h2>
            <p className="text-[10.5px] text-muted">
              Approve new accounts, assign roles and link people to their member record.
            </p>
          </div>
        </div>
        {pending > 0 ? (
          <Badge tone="orange">{pending} waiting for approval</Badge>
        ) : (
          <Badge tone="green">No one waiting</Badge>
        )}
      </div>

      {loading ? (
        <p className="flex items-center gap-2 px-5 py-8 text-[11px] text-muted">
          <Loader2 size={13} className="animate-spin" /> Loading people…
        </p>
      ) : (
        <div className="divide-y divide-line/70">
          {sorted.map((row) => (
            <div
              key={row.id}
              className={cn(
                "grid gap-2 px-4 py-3 sm:px-5 md:grid-cols-[1.3fr_0.9fr_1fr_auto] md:items-center md:gap-3",
                row.role === "pending" && "bg-orange-50/50"
              )}
            >
              <div className="min-w-0">
                <p className="truncate text-[12px] font-semibold text-ink">
                  {row.full_name || "Unnamed"} {row.id === profile?.id && <span className="text-muted">(you)</span>}
                </p>
                <p className="truncate text-[10px] text-muted">{row.email}</p>
              </div>
              <Select
                value={row.role}
                disabled={busy === row.id || row.id === profile?.id}
                onChange={(e) => save(row.id, { role: e.target.value as Role })}
                className="h-9 py-0 text-[11.5px]"
                aria-label={`Role for ${row.full_name ?? row.email}`}
              >
                {row.role === "pending" && <option value="pending">Awaiting approval</option>}
                {assignableRoles.map((role) => (
                  <option key={role} value={role}>
                    {roleLabels[role]}
                  </option>
                ))}
              </Select>
              <Select
                value={row.member_id ?? ""}
                disabled={busy === row.id}
                onChange={(e) => save(row.id, { member_id: e.target.value || null })}
                className="h-9 py-0 text-[11.5px]"
                aria-label={`Member record for ${row.full_name ?? row.email}`}
              >
                <option value="">No member record linked</option>
                {data.members.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}
                  </option>
                ))}
              </Select>
              {row.role === "pending" ? (
                <Button size="sm" variant="accent" disabled={busy === row.id} onClick={() => save(row.id, { role: "member" })}>
                  <UserCheck size={12} /> Approve
                </Button>
              ) : (
                <span className="hidden w-[84px] md:block" />
              )}
            </div>
          ))}
          {sorted.length === 0 && <p className="px-5 py-8 text-center text-[11px] text-muted">No accounts yet.</p>}
        </div>
      )}

      {remote && (
        <div className="flex flex-col gap-3 border-t border-line bg-canvas/50 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <p className="text-[11.5px] font-bold text-ink">Club data</p>
            <p className="text-[10.5px] leading-relaxed text-muted">
              {data.members.length} members · {data.activities.length} activities · {data.tasks.length} tasks. Load
              demo content to explore, then clear it before launch.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={async () => {
                setBusy("sample");
                await importSample();
                setBusy(null);
              }}
              disabled={busy === "sample"}
            >
              <Sparkles size={12} /> Load demo content
            </Button>
            <Button size="sm" variant="danger" onClick={() => setConfirmClear(true)}>
              <Trash2 size={12} /> Clear club data
            </Button>
          </div>
        </div>
      )}

      <ConfirmModal
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        onConfirm={() => {
          resetData();
        }}
        title="Clear all shared club data?"
        description="This permanently deletes every member record, activity, task, announcement and transaction for everyone. Accounts and Speak Out messages are not affected."
        confirmLabel="Clear everything"
      />
    </section>
  );
}
