import { useEffect, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { BellRing, Info, KeyRound, LogOut, Settings as SettingsIcon, ShieldCheck, User } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/settings")({
  component: SettingsPage,
  head: () => ({ meta: [{ title: "CHIP TV — הגדרות" }] }),
});

function SettingsPage() {
  const { user, logout, refresh } = useAuth();
  const [notify, setNotify] = useState(true);

  useEffect(() => {
    setNotify(user?.notify_new_titles !== false);
  }, [user?.id, user?.notify_new_titles]);

  const toggleNotify = async (checked) => {
    setNotify(checked);
    try {
      await base44.auth.updateMe({ notify_new_titles: checked });
      await refresh?.();
      toast(checked ? "תקבלו עדכון על תכנים חדשים" : "כיבינו את עדכוני המייל");
    } catch {
      setNotify(!checked);
      toast.error("העדכון נכשל");
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 pb-24 pt-10 sm:px-8">
      <p className="eyebrow">החשבון</p>
      <h1 className="mt-2 font-display text-3xl font-black tracking-tight text-foreground">הגדרות</h1>
      <p className="mt-2 text-sm text-muted-foreground">הפרטים והאבטחה של החשבון שלכם.</p>

      <div className="mt-7 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03]">
        <div className="flex items-center justify-between gap-3 border-b border-white/5 px-5 py-4">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">אימייל</p>
            <p className="mt-1 truncate text-sm font-semibold text-foreground">{user?.email}</p>
          </div>
        </div>
        <div className="flex items-center justify-between gap-3 border-b border-white/5 px-5 py-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">סוג חשבון</p>
            <p className="mt-1 text-sm font-semibold text-foreground">
              {user?.role === "admin" ? "אדמין — יכול להעלות תכנים" : "צופה"}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-b border-white/5 px-5 py-4">
          <div className="flex items-center gap-3">
            <BellRing className="h-5 w-5 text-primary" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-foreground">עדכון במייל על תכנים חדשים</p>
              <p className="text-xs text-muted-foreground">מייל קצר בכל פעם שנוסף סרט או סדרה</p>
            </div>
          </div>
          <Switch checked={notify} onCheckedChange={toggleNotify} />
        </div>

        <Link
          to="/profile"
          className="flex items-center gap-3 border-b border-white/5 px-5 py-4 transition hover:bg-white/[0.05]"
        >
          <User className="h-5 w-5 text-primary" aria-hidden="true" />
          <div className="flex-1">
            <p className="text-sm font-bold text-foreground">פרופיל</p>
            <p className="text-xs text-muted-foreground">שם לתצוגה, רשימת הצפייה והביקורות</p>
          </div>
        </Link>

        <Link
          to="/forgot-password"
          className="flex items-center gap-3 border-b border-white/5 px-5 py-4 transition hover:bg-white/[0.05]"
        >
          <KeyRound className="h-5 w-5 text-primary" aria-hidden="true" />
          <div className="flex-1">
            <p className="text-sm font-bold text-foreground">שינוי סיסמה</p>
            <p className="text-xs text-muted-foreground">נשלח לכם קישור לאיפוס לכתובת האימייל</p>
          </div>
        </Link>

        <Link to="/mfa" className="flex items-center gap-3 border-b border-white/5 px-5 py-4 transition hover:bg-white/[0.05]">
          <ShieldCheck className="h-5 w-5 text-primary" aria-hidden="true" />
          <div className="flex-1">
            <p className="text-sm font-bold text-foreground">אימות דו-שלבי</p>
            <p className="text-xs text-muted-foreground">שכבת אבטחה נוספת לכניסה לחשבון</p>
          </div>
        </Link>

        {user?.role === "admin" ? (
          <Link to="/admin" className="flex items-center gap-3 border-b border-white/5 px-5 py-4 transition hover:bg-white/[0.05]">
            <SettingsIcon className="h-5 w-5 text-primary" aria-hidden="true" />
            <div className="flex-1">
              <p className="text-sm font-bold text-foreground">ניהול תכנים</p>
              <p className="text-xs text-muted-foreground">העלאת סרטים, סדרות, שידורים וקטגוריות</p>
            </div>
          </Link>
        ) : null}

        <Link to="/about" className="flex items-center gap-3 px-5 py-4 transition hover:bg-white/[0.05]">
          <Info className="h-5 w-5 text-primary" aria-hidden="true" />
          <div className="flex-1">
            <p className="text-sm font-bold text-foreground">אודות האתר</p>
            <p className="text-xs text-muted-foreground">מי בנה את CHIP TV</p>
          </div>
        </Link>
      </div>

      <Button
        variant="ghost"
        onClick={() => logout()}
        className="mt-6 h-11 w-full gap-2 rounded-full border border-white/10 text-sm font-bold text-foreground/80 hover:bg-white/10 hover:text-foreground"
      >
        <LogOut className="h-4 w-4" aria-hidden="true" />
        התנתקות
      </Button>
    </div>
  );
}