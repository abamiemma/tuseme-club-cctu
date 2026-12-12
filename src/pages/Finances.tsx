import { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Download,
  Plus,
  Receipt,
  Search,
  ShieldCheck,
  Trash2,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import type { Transaction } from "../types";
import { useClub } from "../lib/store";
import { useAuth } from "../lib/auth";
import { fmt } from "../lib/date";
import { formatGHS } from "../lib/meta";
import {
  Avatar,
  Badge,
  Button,
  EmptyState,
  PageHeader,
  ProgressBar,
  TextInput,
} from "../components/ui";
import { ConfirmModal, TransactionModal } from "../components/modals";
import { cn } from "../utils/cn";

type Filter = "All" | "Income" | "Expenses" | "Pending";

export function Finances() {
  const { data, toggleApproval, deleteTransaction } = useClub();
  const { perms } = useAuth();
  const [filter, setFilter] = useState<Filter>("All");
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [deleting, setDeleting] = useState<Transaction | null>(null);

  const income = data.transactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);
  const expenses = data.transactions
    .filter((t) => t.type === "expense" && t.approved)
    .reduce((sum, t) => sum + t.amount, 0);
  const pending = data.transactions.filter((t) => t.type === "expense" && !t.approved);
  const pendingValue = pending.reduce((sum, t) => sum + t.amount, 0);
  const balance = income - expenses;
  const treasurer = data.members.find((m) => m.role === "Treasurer");

  const transactions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...data.transactions]
      .filter((t) => {
        if (filter === "Income") return t.type === "income";
        if (filter === "Expenses") return t.type === "expense";
        if (filter === "Pending") return t.type === "expense" && !t.approved;
        return true;
      })
      .filter(
        (t) =>
          !q ||
          t.description.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q)
      )
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [data.transactions, filter, query]);

  if (!perms.viewMoney) {
    return (
      <EmptyState
        icon={<ShieldCheck size={18} />}
        title="Finances are restricted"
        description="The ledger is visible to the executive and the patron. The Treasurer presents financial reports at every General Assembly."
      />
    );
  }

  const budgetRows = data.budgets.map((line) => {
    const spent = data.transactions
      .filter((t) => t.type === "expense" && t.approved && t.category === line.category)
      .reduce((sum, t) => sum + t.amount, 0);
    return { ...line, spent, ratio: Math.round((spent / Math.max(1, line.budget)) * 100) };
  });

  const exportCsv = () => {
    const rows = [
      ["Date", "Description", "Category", "Type", "Amount (GHS)", "Approved"],
      ...data.transactions.map((t) => [
        t.date,
        `"${t.description.replace(/"/g, '""')}"`,
        t.category,
        t.type,
        t.amount.toFixed(2),
        t.approved ? "Yes" : "No",
      ]),
    ];
    const blob = new Blob([rows.map((row) => row.join(",")).join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "tuseme-finances.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Treasurer's desk"
        title="Club finances"
        description="Transparent books, well-paced spending and a clear record for every General Assembly report."
        actions={
          <>
            <Button variant="outline" onClick={exportCsv}>
              <Download size={14} /> Export
            </Button>
            <Button variant="accent" onClick={() => setModalOpen(true)}>
              <Plus size={15} /> Record transaction
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="relative col-span-2 overflow-hidden rounded-2xl bg-plum-900 p-4 text-white shadow-plum lg:col-span-1">
          <div className="pointer-events-none absolute -right-5 -top-8 h-24 w-24 rounded-full bg-orange-500/70" />
          <div className="relative">
            <div className="flex items-center justify-between">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/10 text-sun-400">
                <Wallet size={15} />
              </span>
              <Badge tone="outline" className="border-white/20 bg-white/10 text-white/70">
                Available
              </Badge>
            </div>
            <p className="mt-2.5 font-display text-[23px] font-extrabold leading-none tracking-[-0.02em]">
              {formatGHS(balance, 2)}
            </p>
            <p className="mt-1 text-[10.5px] font-semibold text-white/55">Club balance</p>
            <p className="mt-2 text-[9px] text-white/35">After approved expenses</p>
          </div>
        </div>
        <div className="card p-3.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-green-100 text-green-600">
            <ArrowDownLeft size={15} />
          </span>
          <p className="mt-2.5 font-display text-[20px] font-extrabold leading-none text-ink">
            {formatGHS(income)}
          </p>
          <p className="mt-0.5 text-[10.5px] font-semibold text-muted">Total income</p>
          <p className="mt-2 flex items-center gap-1 text-[9px] text-green-600">
            <TrendingUp size={9} /> Dues, support & fundraising
          </p>
        </div>
        <div className="card p-3.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-orange-100 text-orange-600">
            <ArrowUpRight size={15} />
          </span>
          <p className="mt-2.5 font-display text-[20px] font-extrabold leading-none text-ink">
            {formatGHS(expenses)}
          </p>
          <p className="mt-0.5 text-[10.5px] font-semibold text-muted">Approved spending</p>
          <p className="mt-2 flex items-center gap-1 text-[9px] text-muted">
            <TrendingDown size={9} /> {budgetRows.filter((b) => b.ratio > 80).length} budget lines near limit
          </p>
        </div>
        <div className="card p-3.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-sun-100 text-sun-600">
            <Clock size={15} />
          </span>
          <p className="mt-2.5 font-display text-[20px] font-extrabold leading-none text-ink">
            {formatGHS(pendingValue)}
          </p>
          <p className="mt-0.5 text-[10.5px] font-semibold text-muted">Awaiting approval</p>
          <p className="mt-2 flex items-center gap-1 text-[9px] text-sun-600">
            <AlertCircle size={9} /> {pending.length} {pending.length === 1 ? "item" : "items"} to review
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="card overflow-hidden xl:col-span-8">
          <div className="flex flex-col gap-2.5 border-b border-line px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="no-scrollbar flex gap-1 overflow-x-auto rounded-lg bg-canvas p-1">
              {(["All", "Income", "Expenses", "Pending"] as Filter[]).map((item) => (
                <button
                  key={item}
                  onClick={() => setFilter(item)}
                  className={cn(
                    "focus-ring shrink-0 rounded-md px-2.5 py-1.5 text-[10.5px] font-semibold transition",
                    filter === item ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"
                  )}
                >
                  {item}
                </button>
              ))}
            </div>
            <div className="relative sm:w-[200px]">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <TextInput
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search transactions…"
                className="h-8.5 py-0 pl-8 text-[11.5px]"
              />
            </div>
          </div>

          <div className="hidden grid-cols-[0.8fr_1.8fr_0.9fr_0.8fr_0.9fr_32px] gap-2 border-b border-line bg-canvas/50 px-4 py-2 text-[8.5px] font-bold uppercase tracking-[0.1em] text-muted sm:grid">
            <span>Date</span>
            <span>Description</span>
            <span>Category</span>
            <span>Amount</span>
            <span>Approval</span>
            <span />
          </div>
          <div className="divide-y divide-line/70">
            {transactions.map((transaction) => (
              <div
                key={transaction.id}
                className="group grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 px-4 py-3 transition hover:bg-canvas/40 sm:grid-cols-[0.8fr_1.8fr_0.9fr_0.8fr_0.9fr_32px] sm:items-center sm:gap-2"
              >
                <span className="text-[9.5px] text-muted">{fmt(transaction.date)}</span>
                <div className="col-span-1 min-w-0 sm:order-none">
                  <p className="truncate text-[11px] font-semibold text-ink">{transaction.description}</p>
                  <p className="text-[9px] text-muted sm:hidden">{transaction.category}</p>
                </div>
                <span className="hidden truncate text-[9.5px] text-muted sm:block">{transaction.category}</span>
                <span
                  className={cn(
                    "text-right font-display text-[11.5px] font-extrabold sm:text-left",
                    transaction.type === "income" ? "text-green-600" : "text-ink"
                  )}
                >
                  {transaction.type === "income" ? "+" : "−"}
                  {formatGHS(transaction.amount)}
                </span>
                <div className="justify-self-end sm:justify-self-start">
                  {transaction.approved ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-[8.5px] font-bold text-green-600">
                      <CheckCircle2 size={8.5} /> Approved
                    </span>
                  ) : (
                    <button
                      onClick={() => toggleApproval(transaction.id)}
                      className="inline-flex items-center gap-1 rounded-full bg-sun-100 px-2 py-0.5 text-[8.5px] font-bold text-sun-600 transition hover:bg-sun-400 hover:text-plum-950"
                    >
                      <Clock size={8.5} /> Approve
                    </button>
                  )}
                </div>
                <button
                  onClick={() => setDeleting(transaction)}
                  className="hidden justify-self-end text-muted/40 transition hover:text-rose-600 sm:block"
                  aria-label="Delete transaction"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
          {transactions.length === 0 && (
            <div className="p-5">
              <EmptyState
                icon={<Receipt size={18} />}
                title="No transactions here"
                description="Try another filter or record the club's next income or expense."
                action={
                  <Button size="sm" variant="accent" onClick={() => setModalOpen(true)}>
                    <Plus size={12} /> Record transaction
                  </Button>
                }
              />
            </div>
          )}
          <div className="flex items-center justify-between gap-2 border-t border-line bg-canvas/40 px-4 py-2.5">
            <p className="text-[9px] text-muted">
              Books maintained by {treasurer?.name ?? "the Treasurer"}
            </p>
            <p className="flex items-center gap-1 text-[9px] text-muted">
              <ShieldCheck size={10} className="text-teal-600" /> Joint signatories: Treasurer, Chair, Patron
            </p>
          </div>
        </div>

        <div className="space-y-4 xl:col-span-4">
          <div className="card p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-[12.5px] font-bold text-ink">Budget vs actual</h3>
                <p className="text-[9.5px] text-muted">Approved spending by line</p>
              </div>
              <Badge tone="plum">{formatGHS(data.budgets.reduce((s, b) => s + b.budget, 0))}</Badge>
            </div>
            <div className="mt-3 space-y-2.5">
              {budgetRows.map((row) => (
                <div key={row.category}>
                  <div className="mb-1 flex items-center justify-between text-[9.5px]">
                    <span className="font-medium text-ink-soft">{row.category}</span>
                    <span className={cn("font-semibold", row.ratio >= 100 ? "text-rose-600" : "text-muted")}>
                      {formatGHS(row.spent)} / {formatGHS(row.budget)}
                    </span>
                  </div>
                  <ProgressBar
                    value={row.ratio}
                    tone={row.ratio >= 100 ? "rose" : row.ratio > 80 ? "orange" : "plum"}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <h3 className="text-[12px] font-bold text-ink">Needs your approval</h3>
              <Badge tone={pending.length ? "orange" : "green"}>{pending.length}</Badge>
            </div>
            <div className="divide-y divide-line/70">
              {pending.map((item) => (
                <div key={item.id} className="px-4 py-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-[10.5px] font-semibold text-ink">{item.description}</p>
                      <p className="mt-0.5 text-[9px] text-muted">
                        {item.category} · {fmt(item.date)}
                      </p>
                    </div>
                    <p className="shrink-0 font-display text-[11px] font-bold text-ink">{formatGHS(item.amount)}</p>
                  </div>
                  <button
                    onClick={() => toggleApproval(item.id)}
                    className="mt-1.5 inline-flex items-center gap-1 text-[9px] font-bold text-plum-700 hover:underline"
                  >
                    <CheckCircle2 size={9} /> Approve expense
                  </button>
                </div>
              ))}
              {pending.length === 0 && (
                <p className="px-4 py-5 text-center text-[10px] text-muted">Nothing pending. The books are clear.</p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-sun-200 bg-sun-50 p-4">
            <div className="flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-white text-sun-600">
                <AlertCircle size={13} />
              </span>
              <p className="text-[11px] font-bold text-ink">Constitutional approval limits</p>
            </div>
            <div className="mt-2.5 space-y-2">
              <div className="flex items-start gap-2 text-[9.5px] leading-relaxed text-ink-soft">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-sun-500" />
                <span>Up to <strong>GHS 300</strong> — routine club spending.</span>
              </div>
              <div className="flex items-start gap-2 text-[9.5px] leading-relaxed text-ink-soft">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500" />
                <span>Above <strong>GHS 300</strong> — prior Executive Committee approval.</span>
              </div>
              <div className="flex items-start gap-2 text-[9.5px] leading-relaxed text-ink-soft">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                <span>Above <strong>GHS 1,000</strong> — General Assembly approval.</span>
              </div>
            </div>
            <p className="mt-2.5 border-t border-sun-200 pt-2 text-[8.5px] leading-relaxed text-muted">
              Article 10 · an annual audit may be conducted by a person appointed by the General Assembly.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2 rounded-2xl border border-line bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Avatar name={treasurer?.name ?? "Treasurer"} size="xs" />
          <p className="text-[10px] text-muted">
            Need a reimbursement? Send a receipt to <span className="font-semibold text-ink">{treasurer?.name}</span>{" "}
            before the next General Assembly.
          </p>
        </div>
        <Button size="sm" variant="outline" onClick={() => setModalOpen(true)}>
          <Plus size={12} /> Add transaction
        </Button>
      </div>

      <TransactionModal open={modalOpen} onClose={() => setModalOpen(false)} />
      <ConfirmModal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && deleteTransaction(deleting.id)}
        title="Delete this transaction?"
        description={`“${deleting?.description ?? ""}” will be removed from the club's books. This cannot be undone.`}
      />
    </div>
  );
}
