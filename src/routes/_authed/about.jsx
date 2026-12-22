import { createFileRoute } from "@tanstack/react-router";
import { Clapperboard, Code2, Heart, Palette } from "lucide-react";
import Logo from "@/components/tv/Logo";

export const Route = createFileRoute("/_authed/about")({
  component: AboutPage,
  head: () => ({ meta: [{ title: "CHIP TV — אודות" }] }),
});

function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 pb-24 pt-10 sm:px-8">
      <p className="eyebrow">אודות</p>
      <h1 className="mt-2 font-display text-3xl font-black tracking-tight text-foreground">אודות CHIP TV</h1>

      <div className="mt-7 rounded-3xl border border-white/10 bg-gradient-to-l from-white/[0.07] to-transparent p-6">
        <div className="flex items-center gap-3">
          <Logo to="/browse" />
        </div>
        <p className="mt-5 text-sm leading-relaxed text-foreground/75">
          CHIP TV הוא אתר סטרימינג פרטי למשפחה ולחברים. מעלים לכאן סרטים וסדרות, קובעים שידורים משותפים
          שכולם צופים בהם באותו זמן, וכותבים ביקורות בכוכבים. אין פרסומות, אין מנוי, ואין מה לחפש כאן
          למי שלא הוזמן.
        </p>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/15 text-primary">
            <Clapperboard className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="mt-3 text-sm font-bold text-foreground">ספרייה פרטית</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            התכנים נשמרים באופן פרטי, וכל נגן מקבל קישור זמני בלבד.
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-violet/20 text-brand-violet">
            <Heart className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="mt-3 text-sm font-bold text-foreground">צופים ביחד</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            שידור משותף מתחיל בשעה שנקבעה, ואין אפשרות לדלג קדימה.
          </p>
        </div>
      </div>

      <div className="mt-6 rounded-3xl border border-primary/30 bg-primary/[0.06] p-6 text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-primary/15 text-primary ring-1 ring-primary/30">
          <Palette className="h-6 w-6" aria-hidden="true" />
        </span>
        <p className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-primary">קרדיטים</p>
        <p className="mt-2 font-display text-2xl font-black tracking-tight text-foreground">Capcake</p>
        <p className="mt-1 text-sm text-muted-foreground">יוצר האתר ומעצב האתר</p>
        <p className="mt-4 inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
          נבנה ונעצב מאפס עבור CHIP TV
        </p>
      </div>
    </div>
  );
}