import { useMemo, useState } from "react";
import {
  BookOpen,
  CalendarDays,
  ChevronDown,
  Download,
  FileText,
  Gavel,
  Printer,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { articles, coreValues, preamble, quickFacts, signatories, type Article } from "../data/constitution";
import { Badge, Button, PageHeader, TextInput } from "../components/ui";
import { cn } from "../utils/cn";

const allIds = ["preamble", ...articles.map((article) => article.id)];

export function Constitution() {
  const [query, setQuery] = useState("");
  const [openIds, setOpenIds] = useState<string[]>(["preamble", "article-1"]);

  const q = query.trim().toLowerCase();
  const filtered = useMemo(() => {
    if (!q) return articles;
    return articles.filter((article) => articleMatches(article, q));
  }, [q]);

  const isOpen = (id: string) => (q ? true : openIds.includes(id));
  const toggle = (id: string) =>
    setOpenIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  const expandAll = () => setOpenIds(allIds);
  const collapseAll = () => setOpenIds([]);

  const jumpTo = (id: string) => {
    if (!openIds.includes(id)) setOpenIds((prev) => [...prev, id]);
    window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 40);
  };

  const download = () => {
    const text = [
      "TUSEME CLUB — CAPE COAST TECHNICAL UNIVERSITY",
      '“Let Us Speak Out”',
      "",
      "PREAMBLE",
      ...preamble,
      "",
      ...articles.flatMap((article) => [
        `ARTICLE ${article.no.replace(/^0/, "")}: ${article.title.toUpperCase()}`,
        ...article.blocks.map((block) =>
          block.kind === "list"
            ? block.items?.map((item) => `• ${item}`).join("\n") ?? ""
            : block.kind === "sub"
              ? `\n${block.text}`
              : block.text ?? ""
        ),
        "",
      ]),
      "ADOPTION AND ENDORSEMENT",
      "This Constitution was duly discussed, adopted and ratified by the General Assembly of the TUSEME Club of Cape Coast Technical University.",
      "",
      ...signatories.map((signatory) => `Signature: ______________________   Date: ______________\n${signatory.name}`),
    ].join("\n");
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "TUSEME-Club-Constitution.txt";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="The founding document"
        title="Our constitution"
        description="The rules we hold ourselves to, the rights we protect and the promise we made to every member of the TUSEME Club."
        actions={
          <>
            <Button
              variant="outline"
              onClick={() => {
                setOpenIds(allIds);
                window.setTimeout(() => window.print(), 150);
              }}
            >
              <Printer size={14} /> Print
            </Button>
            <Button variant="primary" onClick={download}>
              <Download size={14} /> Download
            </Button>
          </>
        }
      />

      <section className="relative overflow-hidden rounded-[24px] bg-plum-950 text-white">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-orange-500" />
        <div className="pointer-events-none absolute bottom-0 right-1/3 h-24 w-24 rounded-full bg-sun-400/30 blur-2xl" />
        <div className="hero-texture pointer-events-none absolute inset-0 opacity-50" />
        <div className="relative grid gap-7 p-6 sm:p-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-sun-400">
                <Scale size={10} /> Ratified by the General Assembly
              </span>
              <span className="text-[9.5px] text-white/40">Cape Coast Technical University</span>
            </div>
            <h2 className="mt-3.5 max-w-lg font-display text-[31px] font-extrabold leading-[1.0] tracking-[-0.04em] sm:text-[40px]">
              Every voice is protected.
              <span className="block font-serif font-normal italic tracking-normal text-sun-400">
                Every rule, ours.
              </span>
            </h2>
            <p className="mt-3 max-w-lg text-[11.5px] leading-relaxed text-white/55">
              This Constitution governs the operations, leadership and conduct of the TUSEME Club — anchored
              in confidentiality, honesty, gender equity and the welfare of students.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {[
                { icon: <Users size={11} />, label: "GA quorum", value: "½ of members" },
                { icon: <CalendarDays size={11} />, label: "Executive term", value: "1 academic year" },
                { icon: <ShieldCheck size={11} />, label: "Elections", value: "by December" },
              ].map((fact) => (
                <span
                  key={fact.label}
                  className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2"
                >
                  <span className="text-sun-400">{fact.icon}</span>
                  <span className="text-[8.5px] uppercase tracking-[0.08em] text-white/40">
                    {fact.label}
                    <span className="block text-[10px] font-semibold normal-case tracking-normal text-white/85">
                      {fact.value}
                    </span>
                  </span>
                </span>
              ))}
            </div>
          </div>
          <div className="relative hidden justify-center lg:flex">
            <div className="absolute h-[220px] w-[160px] rotate-6 rounded-xl border border-white/10 bg-white/[0.07]" />
            <div className="relative w-[185px] rounded-xl bg-paper p-4 text-ink shadow-lift">
              <div className="flex items-center justify-between">
                <div className="grid h-6 w-6 place-items-center rounded-md bg-plum-900 text-sun-400">
                  <BookOpen size={12} />
                </div>
                <span className="text-[7px] font-bold uppercase tracking-[0.1em] text-muted">CCTU · 2026</span>
              </div>
              <p className="mt-4 font-display text-[13px] font-extrabold leading-tight tracking-[-0.01em]">
                The TUSEME Club Constitution
              </p>
              <p className="mt-1 font-serif text-[10px] italic text-plum-600">Let us speak out.</p>
              <div className="mt-3 space-y-1">
                {[100, 86, 94, 72, 88, 60, 92].map((width, index) => (
                  <span key={index} className="block h-[2px] rounded-full bg-ink/10" style={{ width: `${width}%` }} />
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-line pt-2">
                <span className="text-[7px] uppercase tracking-[0.08em] text-muted">15 articles</span>
                <span className="grid h-7 w-7 place-items-center rounded-full border border-sun-400 bg-sun-100 text-sun-600">
                  <Gavel size={11} />
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="card flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-0 flex-1 sm:w-[250px]">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <TextInput
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search the constitution…"
              className="h-9 py-0 pl-8 text-[12px]"
            />
          </div>
          {q && (
            <Badge tone="plum">
              {filtered.length} {filtered.length === 1 ? "article" : "articles"} found
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={expandAll}>
            Expand all
          </Button>
          <Button variant="ghost" size="sm" onClick={collapseAll}>
            Collapse all
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <aside className="space-y-4 xl:col-span-3">
          <div className="card overflow-hidden xl:sticky xl:top-[88px]">
            <div className="border-b border-line px-4 py-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted">Contents</p>
            </div>
            <nav className="max-h-[330px] overflow-y-auto p-2">
              <button
                onClick={() => jumpTo("preamble")}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[11px] font-semibold text-orange-600 transition hover:bg-orange-50"
              >
                <Sparkles size={11} /> Preamble
              </button>
              {articles.map((article) => (
                <button
                  key={article.id}
                  onClick={() => jumpTo(article.id)}
                  className={cn(
                    "flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left text-[10.5px] transition",
                    isOpen(article.id)
                      ? "bg-plum-50 font-semibold text-plum-800"
                      : "text-ink-soft hover:bg-canvas"
                  )}
                >
                  <span className="mt-0.5 font-display text-[9px] font-bold text-plum-400">{article.no}</span>
                  <span className="leading-snug">{article.title}</span>
                </button>
              ))}
            </nav>
            <div className="border-t border-line bg-canvas/50 p-3">
              <div className="flex items-center gap-2">
                <FileText size={12} className="text-muted" />
                <p className="text-[9.5px] font-semibold text-ink-soft">Document details</p>
              </div>
              <div className="mt-1.5 space-y-1 text-[9px] text-muted">
                <p>15 articles · full text</p>
                <p>Ratified by the General Assembly</p>
                <p>Endorsed by the Patron/Matron</p>
              </div>
            </div>
          </div>

          <div className="card p-4">
            <p className="flex items-center gap-1.5 text-[11px] font-bold text-ink">
              <Scale size={12} className="text-plum-600" /> At a glance
            </p>
            <div className="mt-2.5 space-y-2">
              {quickFacts.slice(0, 4).map((fact) => (
                <div key={fact.label} className="flex items-start justify-between gap-2 border-b border-line/60 pb-1.5 last:border-0 last:pb-0">
                  <span className="text-[9px] leading-tight text-muted">{fact.label}</span>
                  <span className="text-right font-display text-[10px] font-extrabold text-ink">{fact.value}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>

        <div className="space-y-3 xl:col-span-9">
          <div id="preamble" className="scroll-mt-24 overflow-hidden rounded-2xl border border-sun-200 bg-sun-50">
            <button
              onClick={() => !q && toggle("preamble")}
              className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left sm:px-5"
            >
              <div className="flex items-center gap-2.5">
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-white text-sun-600">
                  <Sparkles size={13} />
                </span>
                <div>
                  <p className="text-[12.5px] font-display font-extrabold text-ink">Preamble</p>
                  <p className="text-[9.5px] text-muted">Why this club exists</p>
                </div>
              </div>
              <ChevronDown
                size={16}
                className={cn("text-muted transition-transform", isOpen("preamble") && "rotate-180")}
              />
            </button>
            {isOpen("preamble") && (
              <div className="space-y-2.5 border-t border-sun-200 from-sun-50 bg-gradient-to-br to-white px-4 py-4 sm:px-5">
                {preamble.map((paragraph, index) => (
                  <p key={index} className="text-[12.5px] leading-[1.75] text-ink-soft">
                    {paragraph}
                  </p>
                ))}
                <div className="mt-3 rounded-xl border border-sun-200 bg-white p-3">
                  <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-sun-600">Core values</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {coreValues.slice(0, 12).map((value) => (
                      <span
                        key={value}
                        className="rounded-full border border-line bg-canvas/50 px-2 py-0.5 text-[9px] font-medium text-ink-soft"
                      >
                        {value}
                      </span>
                    ))}
                    {coreValues.length > 12 && (
                      <span className="rounded-full bg-plum-100 px-2 py-0.5 text-[9px] font-semibold text-plum-700">
                        +{coreValues.length - 12} more
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {filtered.map((article) => {
            const open = isOpen(article.id);
            return (
              <section
                key={article.id}
                id={article.id}
                className="scroll-mt-24 overflow-hidden rounded-2xl border border-line bg-white shadow-soft"
              >
                <button
                  onClick={() => !q && toggle(article.id)}
                  className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition hover:bg-canvas/30 sm:px-5"
                >
                  <span
                    className={cn(
                      "grid h-7 w-7 shrink-0 place-items-center rounded-lg font-display text-[10px] font-extrabold",
                      open ? "bg-plum-900 text-sun-400" : "bg-plum-50 text-plum-600"
                    )}
                  >
                    {article.no}
                  </span>
                  <h2 className="min-w-0 flex-1 font-display text-[13px] font-extrabold leading-snug tracking-[-0.01em] text-ink sm:text-[14px]">
                    {article.title}
                  </h2>
                  <ChevronDown
                    size={16}
                    className={cn("shrink-0 text-muted transition-transform", open && "rotate-180")}
                  />
                </button>
                {open && (
                  <div className="border-t border-line px-4 py-4 sm:px-5">
                    <ArticleBody article={article} />
                  </div>
                )}
              </section>
            );
          })}

          {filtered.length === 0 && (
            <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-12 text-center">
              <BookOpen size={22} className="mx-auto text-plum-300" />
              <p className="mt-2 text-[13px] font-semibold text-ink">No articles match “{query}”</p>
              <p className="mt-1 text-[11px] text-muted">
                Try “quorum”, “elections”, “finance”, “discipline” or a member's right.
              </p>
              <Button variant="outline" size="sm" className="mt-3" onClick={() => setQuery("")}>
                Clear search
              </Button>
            </div>
          )}

          <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-plum-50 text-plum-700">
                <Gavel size={14} />
              </span>
              <div>
                <h3 className="font-display text-[14px] font-extrabold tracking-[-0.01em] text-ink">
                  Adoption & endorsement
                </h3>
                <p className="text-[9.5px] text-muted">Signed at the General Assembly of the TUSEME Club</p>
              </div>
            </div>
            <p className="mt-3 text-[12.5px] leading-[1.75] text-ink-soft">
              This Constitution was duly discussed, adopted and ratified by the General Assembly of the
              TUSEME Club of Cape Coast Technical University on this _______ day of
              ______________________, 20______.
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {signatories.map((signatory) => (
                <div key={signatory.name}>
                  <div className="h-7 border-b border-dashed border-ink/25" />
                  <p className="mt-1.5 text-[9.5px] font-semibold leading-snug text-ink">{signatory.name}</p>
                  <p className="text-[8.5px] text-muted">Signature & date</p>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-start gap-2 rounded-xl bg-canvas/60 px-3 py-2.5">
              <ShieldCheck size={12} className="mt-0.5 shrink-0 text-teal-600" />
              <p className="text-[9px] leading-relaxed text-muted">
                Where this Constitution conflicts with the policies of Cape Coast Technical University, the
                policies of the institution shall prevail. Endorsement by the Patron/Matron and the
                institution's administration is required before amendments take effect.
              </p>
            </div>

            <div className="mt-4 flex flex-col gap-3 rounded-xl border border-line p-3.5 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2.5">
                <img
                  src="./logos/cctu-crest.svg"
                  alt="Cape Coast Technical University crest"
                  className="h-10 w-10 object-contain"
                />
                <div>
                  <p className="text-[9.5px] font-bold leading-tight text-ink">Cape Coast Technical University</p>
                  <p className="text-[8.5px] leading-tight text-muted">Office of the Dean of Students' Affairs</p>
                </div>
              </div>
              <span className="hidden h-8 w-px bg-line sm:block" />
              <div className="flex items-center gap-2.5">
                <img
                  src="./logos/fawe-ghana.svg"
                  alt="FAWE Ghana Chapter logo"
                  className="h-10 w-10 object-contain"
                />
                <div>
                  <p className="text-[9.5px] font-bold leading-tight text-ink">FAWE Ghana Chapter</p>
                  <p className="text-[8.5px] leading-tight text-muted">Affiliated partner & network</p>
                </div>
              </div>
              <a
                href="#/setup"
                className="ml-auto inline-flex items-center gap-1 rounded-lg border border-line px-2.5 py-1.5 text-[9px] font-bold text-plum-700 transition hover:bg-plum-50"
              >
                Configure logos <ChevronDown size={11} className="-rotate-90" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ArticleBody({ article }: { article: Article }) {
  return (
    <div className="space-y-3">
      {article.blocks.map((block, index) => {
        if (block.kind === "sub") {
          return (
            <p
              key={index}
              className="flex items-center gap-2 pt-1 text-[10px] font-bold uppercase tracking-[0.1em] text-plum-700"
            >
              <span className="h-2.5 w-0.5 rounded-full bg-orange-400" />
              {block.text}
            </p>
          );
        }
        if (block.kind === "list") {
          return (
            <ul key={index} className="space-y-1.5">
              {block.items?.map((item, itemIndex) => (
                <li key={itemIndex} className="flex gap-2.5 text-[12.5px] leading-[1.7] text-ink-soft">
                  <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-orange-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={index} className="text-[12.5px] leading-[1.75] text-ink-soft">
            {block.text}
          </p>
        );
      })}
    </div>
  );
}

function articleMatches(article: Article, q: string) {
  const haystack = [
    article.title,
    ...article.blocks.flatMap((block) => [block.text ?? "", ...(block.items ?? [])]),
  ]
    .join(" ")
    .toLowerCase();
  return haystack.includes(q);
}
