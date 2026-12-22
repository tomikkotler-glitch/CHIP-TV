import { Outlet, createFileRoute, useRouterState } from "@tanstack/react-router";
import { AuthGateError, requireSignedIn } from "@/components/auth/AuthGate";
import AnnouncementBanner from "@/components/tv/AnnouncementBanner";
import Header from "@/components/tv/Header";
import NotifyPrompt from "@/components/tv/NotifyPrompt";
import ProfileGate from "@/components/tv/ProfileGate";
import SiteRulesDialog from "@/components/tv/SiteRulesDialog";
import { ProfileProvider } from "@/lib/ProfileContext";
import { WatchlistProvider } from "@/lib/WatchlistContext";

export const Route = createFileRoute("/_authed")({
  ssr: false,
  beforeLoad: requireSignedIn,
  errorComponent: AuthGateError,
  component: AuthedLayout,
});

function AuthedLayout() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <ProfileProvider>
      <WatchlistProvider>
        <div className="min-h-screen bg-background">
          <Header />
          <AnnouncementBanner />
          {/* מעבר חלק בין עמודים: כל עמוד נכנס באנימציית fade-up */}
          <main key={pathname} className="animate-fade-up">
            <Outlet />
          </main>
        </div>
        <ProfileGate pathname={pathname} />
        <SiteRulesDialog />
        <NotifyPrompt />
      </WatchlistProvider>
    </ProfileProvider>
  );
}