import { Link } from "@tanstack/react-router";
import { ArrowLeft, Play } from "lucide-react";
import { Image } from "@/components/ui/image";
import { Button } from "@/components/ui/button";

const BACKDROP =
  "https://media.base44.com/images/public/6b214af081b7bf7bccace977/8fdb475f19900e398d415be109438add_generated_image.png";

const HIGHLIGHTS = [
  { value: "∞", label: "מקום לתכנים" },
  { value: "4K", label: "איכות הקובץ שלכם" },
  { value: "0", label: "פרסומות" },
];

export default function LandingHero({ isAuthenticated }) {
  return (
    <section className="relative isolate flex min-h-[92vh] items-center overflow-hidden pt-24">
      <div className="absolute inset-0 -z-10">
        <Image src={BACKDROP} alt="" fittingType="fill" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/75 to-background/25" />
        <div className="absolute inset-0 bg-gradient-to-l from-background via-background/50 to-transparent" />
        <div className="radial-top absolute inset-0" />
        <div className="absolute inset-0 grid-lines opacity-40" />
      </div>

      <div className="mx-auto w-full max-w-6xl px-5 pb-16 sm:px-8">
        <span className="inline-flex animate-fade-up items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1.5 text-xs font-semibold text-primary backdrop-blur">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-70" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
          </span>
          ספרייה פרטית לחברים ולמשפחה
        </span>

        <h1 className="mt-6 max-w-4xl animate-fade-up text-balance font-display text-[clamp(2.6rem,7vw,5.4rem)] font-black leading-[0.98] tracking-[-0.04em] text-foreground [animation-delay:80ms]">
          כל הסרטים והסדרות שלכם.
          <br />
          <span className="text-gradient">במקום אחד.</span>
        </h1>

        <p className="mt-6 max-w-xl animate-fade-up text-base leading-relaxed text-foreground/70 [animation-delay:160ms] sm:text-lg">
          מעלים את הקבצים, מסדרים אותם לסדרות עם עונות ופרקים, וכל מי שקיבל הרשאה צופה מכל מכשיר.
          בלי פרסומות, בלי אלגוריתם שמחליט בשבילכם.
        </p>

        <div className="mt-9 flex animate-fade-up flex-wrap items-center gap-3 [animation-delay:240ms]">
          <Button asChild size="lg" className="h-12 gap-2 rounded-full px-7 text-base font-bold ring-glow">
            <Link to={isAuthenticated ? "/browse" : "/register"}>
              {isAuthenticated ? "כניסה לספרייה" : "הצטרפו בחינם"}
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            </Link>
          </Button>
          {!isAuthenticated && (
            <Button
              asChild
              size="lg"
              variant="ghost"
              className="h-12 gap-2 rounded-full border border-white/15 px-7 text-base font-semibold text-foreground backdrop-blur hover:bg-white/10"
            >
              <Link to="/login">
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                כבר יש לי חשבון
              </Link>
            </Button>
          )}
        </div>

        <p className="mt-5 max-w-md text-xs leading-relaxed text-muted-foreground">
          ההרשמה במייל בלבד. נשלח קוד אימות בן שש ספרות כדי לוודא שזה באמת אתם.
        </p>

        <dl className="mt-14 flex animate-fade-up flex-wrap gap-x-12 gap-y-6 border-t border-white/10 pt-8 [animation-delay:320ms]">
          {HIGHLIGHTS.map((item) => (
            <div key={item.label}>
              <dt className="font-display text-2xl font-black text-foreground sm:text-3xl">{item.value}</dt>
              <dd className="mt-1 text-xs text-muted-foreground">{item.label}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}