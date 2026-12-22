import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Bookmark,
  Bug,
  CalendarClock,
  Info,
  LogOut,
  MessageCircle,
  Search,
  Settings,
  User,
  Users,
} from "lucide-react";
import Logo from "@/components/tv/Logo";
import RequestTitleDialog from "@/components/tv/RequestTitleDialog";
import FeedbackDialog from "@/components/tv/FeedbackDialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/lib/AuthContext";
import { useProfile } from "@/lib/ProfileContext";
import { cn } from "@/lib/utils";

const navBase =
  "rounded-full px-3.5 py-2 text-sm font-medium text-foreground/60 transition hover:bg-white/5 hover:text-foreground";
const navActive = "bg-white/10 text-foreground";

export default function Header() {
  const { user, logout } = useAuth();
  const { activeProfile } = useProfile();
  const [feedback, setFeedback] = useState(null);
  const isAdmin = user?.role === "admin";
  const initial = (user?.full_name || user?.email || "?").trim().charAt(0).toUpperCase();
  const avatar = activeProfile?.avatar || initial;

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-background/70 backdrop-blur-2xl">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-3 px-4 sm:px-8">
        <Logo to="/browse" />

        <nav className="ms-3 hidden items-center gap-0.5 sm:flex">
          <Link to="/browse" className={navBase} activeProps={{ className: cn(navBase, navActive) }}>
            בית
          </Link>
          <Link to="/schedule" className={navBase} activeProps={{ className: cn(navBase, navActive) }}>
            לוח שידורים
          </Link>
          <Link to="/my-list" className={navBase} activeProps={{ className: cn(navBase, navActive) }}>
            צפייה מאוחרת
          </Link>
          <Link to="/search" className={navBase} activeProps={{ className: cn(navBase, navActive) }}>
            חיפוש
          </Link>
          <button type="button" onClick={() => setFeedback("contact")} className={navBase}>
            צור קשר
          </button>
          {isAdmin && (
            <Link to="/admin" className={navBase} activeProps={{ className: cn(navBase, navActive) }}>
              ניהול תכנים
            </Link>
          )}
        </nav>

        <div className="ms-auto flex items-center gap-1.5">
          <RequestTitleDialog className="h-9 px-3 text-[11px] sm:px-4 sm:text-xs" />

          <Button asChild variant="ghost" size="icon" className="rounded-full text-foreground/60 hover:bg-white/10 hover:text-foreground">
            <Link to="/search" aria-label="חיפוש">
              <Search className="h-[18px] w-[18px]" aria-hidden="true" />
            </Link>
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="תפריט משתמש"
                className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-primary/25 to-brand-violet/25 text-sm font-bold text-foreground ring-1 ring-white/15 transition hover:ring-primary/60"
              >
                {avatar}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuLabel className="truncate text-xs font-normal text-muted-foreground">
                {activeProfile ? `${activeProfile.name} · ` : ""}
                {user?.email}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link to="/browse">בית</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/schedule">
                  <CalendarClock className="me-2 h-4 w-4" aria-hidden="true" />
                  לוח שידורים
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/my-list">
                  <Bookmark className="me-2 h-4 w-4" aria-hidden="true" />
                  צפייה מאוחרת
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/profiles">
                  <Users className="me-2 h-4 w-4" aria-hidden="true" />
                  החלפת פרופיל
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/profile">
                  <User className="me-2 h-4 w-4" aria-hidden="true" />
                  פרופיל
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/settings">
                  <Settings className="me-2 h-4 w-4" aria-hidden="true" />
                  הגדרות
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => setFeedback("contact")}>
                <MessageCircle className="me-2 h-4 w-4" aria-hidden="true" />
                צור קשר
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setFeedback("bug")}>
                <Bug className="me-2 h-4 w-4" aria-hidden="true" />
                דיווח על באג
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to="/about">
                  <Info className="me-2 h-4 w-4" aria-hidden="true" />
                  אודות
                </Link>
              </DropdownMenuItem>
              {isAdmin && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link to="/admin">
                      <Settings className="me-2 h-4 w-4" aria-hidden="true" />
                      ניהול תכנים
                    </Link>
                  </DropdownMenuItem>
                </>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => logout()}>
                <LogOut className="me-2 h-4 w-4" aria-hidden="true" />
                התנתקות
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <FeedbackDialog kind={feedback || "contact"} open={Boolean(feedback)} onOpenChange={(open) => !open && setFeedback(null)} />
    </header>
  );
}