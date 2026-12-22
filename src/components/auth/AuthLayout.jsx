import { Clapperboard, ShieldCheck, Users } from "lucide-react";
import Logo from "@/components/tv/Logo";

const HIGHLIGHTS = [
  { icon: ShieldCheck, title: "כניסה מאובטחת", text: "סיסמה אישית, אימות דו-שלבי וקוד למייל." },
  { icon: Users, title: "פרופיל לכל אחד", text: "התקדמות ושמירות נפרדות לכל בן משפחה." },
  { icon: Clapperboard, title: "ספרייה משותפת", text: "סרטים, סדרות ושידורים חיים במקום אחד." },
];

// Full-screen card shared by the auth pages; it sets its own color tokens so it stays readable under any theme.
export function AuthLayout({ icon: Icon, title, subtitle, footer, children }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <div className="hero-glow pointer-events-none absolute inset-0 opacity-70" />
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-40" />

      <div className="relative mx-auto grid min-h-screen w-full max-w-6xl items-center gap-12 px-5 pt-[max(2.5rem,env(safe-area-inset-top))] pb-[max(2.5rem,env(safe-area-inset-bottom))] lg:grid-cols-[1.05fr_0.95fr] lg:px-10">
        <aside className="hidden lg:block">
          <Logo to="/login" size="lg" className="mb-10" />
          <h2 className="max-w-lg font-display text-4xl font-black leading-[1.15] tracking-tight">
            כל הסרטים והסדרות שלכם, <span className="text-gradient">במקום אחד</span>
          </h2>
          <p className="mt-4 max-w-md leading-relaxed text-muted-foreground">
            CHIP TV היא הספרייה הפרטית של המשפחה והחברים. מתחברים, בוחרים פרופיל וממשיכים מהמקום שבו עצרתם.
          </p>
          <ul className="mt-10 space-y-5">
            {HIGHLIGHTS.map(({ icon: HighlightIcon, title: heading, text }) => (
              <li key={heading} className="flex items-start gap-3">
                <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/[0.06] ring-1 ring-white/10">
                  <HighlightIcon className="h-4 w-4 text-primary" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-semibold">{heading}</p>
                  <p className="text-sm text-muted-foreground">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </aside>

        <div className="w-full max-w-md justify-self-center lg:justify-self-end">
          <div className="mb-8 flex justify-center lg:hidden">
            <Logo to="/login" size="lg" />
          </div>

          <div className="mb-7 flex items-center gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-primary/25 to-brand-violet/25 ring-1 ring-white/15">
              <Icon className="h-6 w-6 text-primary" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-display text-2xl font-black tracking-tight sm:text-3xl">{title}</h1>
              {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-card/85 p-6 text-card-foreground shadow-[0_40px_90px_-50px_rgba(0,0,0,0.95)] backdrop-blur-xl sm:p-8">
            {children}
          </div>

          {footer && <p className="mt-6 text-center text-sm text-muted-foreground">{footer}</p>}
        </div>
      </div>
    </div>
  );
}