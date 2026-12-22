import { Link } from "@tanstack/react-router";
import Logo from "@/components/tv/Logo";

const COLUMNS = [
  {
    title: "ניווט",
    links: [
      { label: "דף הבית", to: "/" },
      { label: "הספרייה", to: "/browse" },
      { label: "חיפוש", to: "/search" },
    ],
  },
  {
    title: "חשבון",
    links: [
      { label: "הצטרפות", to: "/register" },
      { label: "התחברות", to: "/login" },
      { label: "שחזור סיסמה", to: "/forgot-password" },
    ],
  },
];

export default function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-black/40">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo size="lg" />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
            ספריית הסטרימינג הפרטית של המשפחה והחברים. אתם מביאים את התכנים, אנחנו שומרים עליהם מסודרים.
          </p>
        </div>

        {COLUMNS.map((column) => (
          <div key={column.title}>
            <p className="eyebrow text-muted-foreground">{column.title}</p>
            <ul className="mt-4 space-y-2.5">
              {column.links.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm text-foreground/70 transition hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-white/5">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-5 py-5 text-[11px] text-muted-foreground sm:flex-row sm:px-8">
          <p className="font-mono tracking-tight">CHIP TV · LIBRARY STATUS · ONLINE</p>
          <p>לחברים ולמשפחה בלבד</p>
        </div>
      </div>
    </footer>
  );
}