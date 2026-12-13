import { useEffect, useState } from "react";
import type { PageKey } from "./types";
import { AuthProvider, useAuth } from "./lib/auth";
import { ClubProvider } from "./lib/store";
import { SettingsProvider } from "./lib/settings";
import { Layout } from "./components/Layout";
import { ToastHost } from "./components/ui";
import { AuthScreen, PendingApproval, Splash } from "./components/AuthScreen";
import { Dashboard } from "./pages/Dashboard";
import { CalendarPage } from "./pages/CalendarPage";
import { Activities } from "./pages/Activities";
import { Tasks } from "./pages/Tasks";
import { Members } from "./pages/Members";
import { Announcements } from "./pages/Announcements";
import { SpeakOut } from "./pages/SpeakOut";
import { Finances } from "./pages/Finances";
import { Constitution } from "./pages/Constitution";
import { Setup } from "./pages/Setup";
import { GoLive } from "./pages/GoLive";
import { InstallProvider } from "./components/InstallApp";

const validPages: PageKey[] = [
  "overview",
  "calendar",
  "activities",
  "tasks",
  "members",
  "announcements",
  "speak-out",
  "finances",
  "constitution",
  "setup",
  "golive",
];

function readPage(): PageKey {
  const hash = window.location.hash.replace(/^#\/?/, "").split("?")[0];
  return (validPages as string[]).includes(hash) ? (hash as PageKey) : "overview";
}

function Workspace() {
  const auth = useAuth();
  const [page, setPage] = useState<PageKey>(readPage);

  useEffect(() => {
    const onHashChange = () => setPage(readPage());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const navigate = (next: PageKey) => {
    if (next === page) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    window.location.hash = `/${next}`;
    setPage(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (auth.status === "signed-out" || auth.recovery) return <AuthScreen />;
  if (auth.status === "signed-in" && !auth.profile) return <Splash label="Loading your account…" />;
  if (auth.status === "signed-in" && auth.profile?.role === "pending") return <PendingApproval />;

  // Pages that need more than basic membership fall back to the overview.
  const locked =
    ((page === "setup" || page === "golive") && !auth.perms.admin) ||
    (page === "finances" && !auth.perms.viewMoney);
  const current: PageKey = locked ? "overview" : page;

  return (
    <Layout page={current} onNavigate={navigate}>
      {current === "overview" && <Dashboard onNavigate={navigate} />}
      {current === "calendar" && <CalendarPage />}
      {current === "activities" && <Activities onNavigate={navigate} />}
      {current === "tasks" && <Tasks />}
      {current === "members" && <Members />}
      {current === "announcements" && <Announcements onNavigate={navigate} />}
      {current === "speak-out" && <SpeakOut onNavigate={navigate} />}
      {current === "finances" && <Finances />}
      {current === "constitution" && <Constitution />}
      {current === "setup" && <Setup onNavigate={navigate} />}
      {current === "golive" && <GoLive />}
    </Layout>
  );
}

function Shell() {
  const auth = useAuth();
  if (auth.status === "booting") return <Splash />;
  return (
    <ClubProvider>
      <Workspace />
      <ToastHost />
    </ClubProvider>
  );
}

export default function App() {
  return (
    <InstallProvider>
      <AuthProvider>
        <SettingsProvider>
          <Shell />
        </SettingsProvider>
      </AuthProvider>
    </InstallProvider>
  );
}
