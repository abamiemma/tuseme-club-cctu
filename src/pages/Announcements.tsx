import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Heart,
  Megaphone,
  Pin,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import type { Announcement, PageKey } from "../types";
import { useClub } from "../lib/store";
import { fmt, relativeShort } from "../lib/date";
import { announceTagTone } from "../lib/meta";
import { Avatar, Badge, Button, EmptyState, PageHeader, TextInput } from "../components/ui";
import { AnnouncementModal, ConfirmModal } from "../components/modals";
import { cn } from "../utils/cn";

const tags = ["All", "Club-wide", "Creative", "Meeting", "Welfare", "Administration", "Opportunity"];

export function Announcements({ onNavigate }: { onNavigate: (page: PageKey) => void }) {
  const { data, currentUser, togglePin, deleteAnnouncement, reactToAnnouncement } = useClub();
  const [tag, setTag] = useState("All");
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [deleting, setDeleting] = useState<Announcement | null>(null);

  const sorted = useMemo(
    () =>
      [...data.announcements].sort(
        (a, b) => Number(b.pinned) - Number(a.pinned) || b.date.localeCompare(a.date)
      ),
    [data.announcements]
  );
  const pinned = sorted.find((a) => a.pinned) ?? sorted[0];
  const others = sorted.filter((a) => a.id !== pinned?.id).filter((a) => {
    const q = query.trim().toLowerCase();
    return (
      (tag === "All" || a.tag === tag) &&
      (!q || a.title.toLowerCase().includes(q) || a.body.toLowerCase().includes(q))
    );
  });
  const author = (id: string) => data.members.find((m) => m.id === id);
  const execVoices = data.members
    .filter((m) => m.exec)
    .map((member) => ({
      member,
      posts: data.announcements.filter((a) => a.authorId === member.id).length,
    }))
    .sort((a, b) => b.posts - a.posts)
    .slice(0, 4);

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Stay in the loop"
        title="Announcements"
        description="Official updates, creative calls and welfare notices from the executive committee — all in one place."
        actions={
          <Button variant="accent" onClick={() => setModalOpen(true)}>
            <Plus size={15} /> New announcement
          </Button>
        }
      />

      {pinned && (
        <section className="relative overflow-hidden rounded-2xl bg-plum-900 text-white shadow-plum">
          <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full bg-orange-500" />
          <div className="pointer-events-none absolute -bottom-16 right-1/4 h-32 w-32 rounded-full bg-sun-400/80" />
          <div className="hero-texture pointer-events-none absolute inset-0 opacity-50" />
          <div className="relative p-5 sm:p-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sun-400 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.1em] text-plum-950">
                <Pin size={10} /> Pinned
              </span>
              <Badge tone="outline" className="border-white/20 bg-white/10 text-white">
                {pinned.tag}
              </Badge>
              <span className="text-[9.5px] text-white/50">
                {fmt(pinned.date)} · {relativeShort(pinned.date)}
              </span>
            </div>
            <h2 className="mt-3 max-w-2xl font-display text-[24px] font-extrabold leading-[1.1] tracking-[-0.03em] sm:text-[30px]">
              {pinned.title}
            </h2>
            <div className="mt-2.5 max-w-2xl space-y-2">
              {pinned.body.split("\n\n").map((paragraph, index) => (
                <p key={index} className="text-[11.5px] leading-relaxed text-white/60">
                  {paragraph}
                </p>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-2">
                <Avatar name={author(pinned.authorId)?.name ?? "Executive"} size="xs" />
                <div className="text-[10px] leading-tight">
                  <span className="block font-semibold text-white">{author(pinned.authorId)?.name}</span>
                  <span className="block text-[8.5px] uppercase tracking-[0.06em] text-white/40">
                    {author(pinned.authorId)?.role}
                  </span>
                </div>
              </div>
              <span className="h-5 w-px bg-white/15" />
              <button
                onClick={() => reactToAnnouncement(pinned.id)}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-white/80 transition hover:bg-white/15"
              >
                <Heart size={11} className="text-orange-300" /> {pinned.reactions}
              </button>
              <div className="ml-auto flex items-center gap-1">
                <button
                  onClick={() => togglePin(pinned.id)}
                  className="rounded-lg p-1.5 text-white/50 transition hover:bg-white/10 hover:text-white"
                  aria-label="Unpin announcement"
                >
                  <Pin size={13} />
                </button>
                <button
                  onClick={() => setDeleting(pinned)}
                  className="rounded-lg p-1.5 text-white/50 transition hover:bg-white/10 hover:text-white"
                  aria-label="Delete announcement"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="space-y-3 xl:col-span-8">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="no-scrollbar flex gap-1 overflow-x-auto">
              {tags.map((item) => (
                <button
                  key={item}
                  onClick={() => setTag(item)}
                  className={cn(
                    "focus-ring shrink-0 rounded-full border px-2.5 py-1 text-[10.5px] font-semibold transition",
                    tag === item
                      ? "border-plum-900 bg-plum-900 text-white"
                      : "border-line bg-white text-ink-soft hover:border-plum-200"
                  )}
                >
                  {item}
                </button>
              ))}
            </div>
            <div className="relative sm:w-[190px]">
              <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <TextInput
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search notices…"
                className="h-8.5 py-0 pl-8 text-[11.5px]"
              />
            </div>
          </div>

          {others.length === 0 && (
            <EmptyState
              icon={<Megaphone size={18} />}
              title="Nothing posted under this tag"
              description="Adjust the filter or share a new update with the club."
              action={
                <Button variant="accent" size="sm" onClick={() => setModalOpen(true)}>
                  <Plus size={13} /> New announcement
                </Button>
              }
            />
          )}

          <div className="space-y-3">
            {others.map((announcement) => {
              const postedBy = author(announcement.authorId);
              return (
                <article
                  key={announcement.id}
                  className={cn(
                    "card p-4 transition hover:border-plum-200 sm:p-5",
                    announcement.pinned && "border-l-2 border-l-orange-500"
                  )}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={announceTagTone[announcement.tag] ?? "neutral"}>{announcement.tag}</Badge>
                    {announcement.pinned && <Pin size={11} className="text-orange-600" />}
                    <span className="ml-auto text-[9.5px] text-muted">{relativeShort(announcement.date)}</span>
                    <button
                      onClick={() => togglePin(announcement.id)}
                      className={cn(
                        "rounded-md p-1 transition hover:bg-canvas",
                        announcement.pinned ? "text-orange-600" : "text-muted/50 hover:text-plum-700"
                      )}
                      aria-label={announcement.pinned ? "Unpin" : "Pin"}
                    >
                      <Pin size={12} />
                    </button>
                    <button
                      onClick={() => setDeleting(announcement)}
                      className="rounded-md p-1 text-muted/50 transition hover:bg-rose-100/50 hover:text-rose-600"
                      aria-label="Delete announcement"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                  <h3 className="mt-2 font-display text-[16px] font-extrabold leading-snug tracking-[-0.015em] text-ink">
                    {announcement.title}
                  </h3>
                  <div className="mt-1.5 space-y-1.5">
                    {announcement.body.split("\n\n").map((paragraph, index) => (
                      <p
                        key={index}
                        className={cn(
                          "text-[11.5px] leading-relaxed text-ink-soft",
                          index > 0 && "line-clamp-2 text-muted"
                        )}
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                  <div className="mt-3 flex items-center gap-2 border-t border-line/70 pt-3">
                    <Avatar name={postedBy?.name ?? "Executive"} size="xs" />
                    <div className="min-w-0">
                      <p className="truncate text-[10px] font-semibold text-ink">{postedBy?.name}</p>
                      <p className="truncate text-[8.5px] text-muted">{postedBy?.role}</p>
                    </div>
                    <button
                      onClick={() => reactToAnnouncement(announcement.id)}
                      className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-canvas px-2.5 py-1 text-[9.5px] font-semibold text-ink-soft transition hover:bg-orange-50 hover:text-orange-700"
                    >
                      <Heart size={10} /> {announcement.reactions}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <div className="space-y-3 xl:col-span-4">
          <div className="card overflow-hidden">
            <div className="border-b border-line px-4 py-3.5">
              <p className="text-[12.5px] font-bold text-ink">Posting guidelines</p>
              <p className="text-[10px] text-muted">Clear, kind and accurate</p>
            </div>
            <div className="space-y-3 p-4">
              {[
                { title: "Be clear", text: "Say what happened, when, and what members need to do next." },
                { title: "Be kind", text: "Use appropriate language and respect every member's dignity." },
                { title: "Protect privacy", text: "Never post names or details from confidential concerns." },
              ].map((item, index) => (
                <div key={item.title} className="flex gap-2.5">
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-plum-100 text-[9px] font-bold text-plum-700">
                    {index + 1}
                  </span>
                  <div>
                    <p className="text-[10.5px] font-semibold text-ink">{item.title}</p>
                    <p className="mt-0.5 text-[10px] leading-relaxed text-muted">{item.text}</p>
                  </div>
                </div>
              ))}
              <button
                onClick={() => onNavigate("constitution")}
                className="inline-flex items-center gap-1 text-[10px] font-bold text-plum-700 hover:underline"
              >
                Read the code of conduct <ArrowUpRight size={11} />
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-plum-900 p-4 text-white">
            <div className="flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-white/10 text-sun-400">
                <Sparkles size={13} />
              </span>
              <p className="text-[11.5px] font-bold">Something worth sharing?</p>
            </div>
            <p className="mt-2 text-[10.5px] leading-relaxed text-white/50">
              Post a rehearsal update, a call for writers or a welfare reminder. Signed in as{" "}
              <span className="font-semibold text-white/80">{currentUser.name}</span>.
            </p>
            <Button variant="yellow" size="sm" className="mt-3 w-full" onClick={() => setModalOpen(true)}>
              <Plus size={12} /> Share an update
            </Button>
          </div>

          <div className="card p-4">
            <div className="flex items-center justify-between">
              <p className="text-[12px] font-bold text-ink">Recent voices</p>
              <ShieldCheck size={13} className="text-teal-600" />
            </div>
            <div className="mt-3 space-y-2.5">
              {execVoices.map(({ member, posts }) => (
                <div key={member.id} className="flex items-center gap-2">
                  <Avatar name={member.name} size="xs" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[10.5px] font-semibold text-ink">{member.name}</p>
                    <p className="truncate text-[8.5px] text-muted">{member.role}</p>
                  </div>
                  <span className="text-[9px] font-semibold text-muted">{posts} posts</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <AnnouncementModal open={modalOpen} onClose={() => setModalOpen(false)} />
      <ConfirmModal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && deleteAnnouncement(deleting.id)}
        title="Delete this announcement?"
        description={`“${deleting?.title ?? ""}” will be removed from the club feed for everyone.`}
      />
    </div>
  );
}
