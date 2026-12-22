import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import Logo from "@/components/tv/Logo";
import { useAuth } from "@/lib/AuthContext";
import { cn } from "@/lib/utils";

export default function SiteHeader() {
  const { isAuthenticated } = useAuth();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition duration-300",
        scrolled ? "border-b border-white/10 bg-background/85 backdrop-blur-xl" : "border-b border-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:h-[72px] sm:px-8">
        <Logo size="lg" />

        <nav className="hidden items-center gap-1 md:flex">
          <a
            href="#how"
            className="rounded-full px-3.5 py-2 text-sm font-medium text-foreground/70 transition hover:bg-white/5 hover:text-foreground"
          >
            איך זה עובד
          </a>
          <a
            href="#why"
            className="rounded-full px-3.5 py-2 text-sm font-medium text-foreground/70 transition hover:bg-white/5 hover:text-foreground"
          >
            מה מקבלים
          </a>
        </nav>

        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <Button asChild className="h-9 rounded-full px-5 font-bold">
              <Link to="/browse">לספרייה</Link>
            </Button>
          ) : (
            <>
              <Button
                asChild
                variant="ghost"
                className="h-9 rounded-full px-4 text-foreground/80 hover:bg-white/10 hover:text-foreground"
              >
                <Link to="/login">התחברות</Link>
              </Button>
              <Button asChild className="h-9 rounded-full px-5 font-bold">
                <Link to="/register">הצטרפות</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}