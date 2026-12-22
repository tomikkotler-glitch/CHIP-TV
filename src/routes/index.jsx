import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, MailCheck, MonitorPlay, ShieldCheck, Sparkles, UploadCloud, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import SiteHeader from "@/components/marketing/SiteHeader";
import LandingHero from "@/components/marketing/LandingHero";
import SiteFooter from "@/components/marketing/SiteFooter";
import { useAuth } from "@/lib/AuthContext";

const STEPS = [
{
  icon: MailCheck,
  title: "נרשמים במייל",
  text: "מזינים כתובת מייל וסיסמה, ומקבלים קוד אימות בן שש ספרות לתיבת הדואר. אין קוד, אין כניסה."
},
{
  icon: UploadCloud,
  title: "\u05D1\u05D5\u05D7\u05E8\u05D9\u05DD \u05E1\u05E8\u05D8 \u05D0\u05D5 \u05E1\u05D3\u05E8\u05D4",
  text: "\u05D5\u05D1\u05D7\u05E8\u05D5 \u05E1\u05E8\u05D8 \u05D1\u05DE\u05D0\u05D2\u05E8 \u05D4\u05E1\u05D3\u05E8\u05D5\u05EA \u05D5\u05D4\u05E1\u05E8\u05D8\u05D9\u05DD \u05E9\u05DC\u05E0\u05D5"
},
{
  icon: MonitorPlay,
  title: "צופים מכל מקום",
  text: "בטלוויזיה, במחשב או בטלפון. אותה ספרייה פרטית, בלי פרסומות ובלי המלצות של אחרים."
}];


const FEATURES = [
{ icon: ShieldCheck, title: "פרטי לגמרי", text: "התכנים והקבצים סגורים למי שיש לו חשבון מאושר בלבד." },
{ icon: Users, title: "למשפחה ולחברים", text: "כל אחד נרשם בעצמו ורואה את אותה ספרייה, מסודרת." },
{ icon: Sparkles, title: "בלי פרסומות", text: "אף מודעה, אף טריילר אוטומטי. רק מה שבחרתם לראות." }];


export const Route = createFileRoute("/")({
  component: LandingPage,
  head: () => ({
    meta: [
    { title: "CHIP TV — הספרייה של המשפחה" },
    {
      name: "description",
      content:
      "CHIP TV היא ספריית הסטרימינג הפרטית של המשפחה והחברים: סרטים, סדרות, עונות ופרקים במקום אחד."
    }]

  })
});

function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <LandingHero isAuthenticated={isAuthenticated} />

      <section id="how" className="relative border-t border-white/5 py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <p className="eyebrow">איך זה עובד</p>
          <h2 className="mt-3 max-w-2xl font-display text-3xl font-black leading-tight tracking-tight text-foreground sm:text-4xl">
            שלושה צעדים וזה שלכם
          </h2>

          <div className="mt-12 grid gap-4 sm:grid-cols-3">
            {STEPS.map((step, index) =>
            <div
              key={step.title}
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-surface p-7 transition duration-300 hover:-translate-y-1 hover:border-primary/40 hover:bg-surface-high">
              
                <span className="pointer-events-none absolute -left-6 -top-8 font-display text-[6rem] font-black leading-none text-white/[0.04] transition group-hover:text-primary/10">
                  0{index + 1}
                </span>
                <span className="relative grid h-11 w-11 place-items-center rounded-xl bg-primary/12 ring-1 ring-primary/25">
                  <step.icon className="h-5 w-5 text-primary" aria-hidden="true" />
                </span>
                <h3 className="relative mt-5 font-display text-lg font-bold text-foreground">{step.title}</h3>
                <p className="relative mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section id="why" className="border-t border-white/5 py-20 sm:py-28">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="eyebrow">מה מקבלים</p>
            <h2 className="mt-3 font-display text-3xl font-black leading-tight tracking-tight text-foreground sm:text-4xl">
              נטפליקס, אבל שלכם
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
              בלי חשבון מנוי, בלי קטלוג שמשתנה כל חודש ובלי תכנים שנעלמים. מה שהעליתם נשאר אצלכם,
              מסודר לפי סרטים, סדרות וז׳אנרים.
            </p>
          </div>

          <div className="grid gap-3">
            {FEATURES.map((feature) =>
            <div
              key={feature.title}
              className="flex items-start gap-4 rounded-2xl border border-white/10 bg-surface p-5 transition hover:border-white/20">
              
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white/5 ring-1 ring-white/10">
                  <feature.icon className="h-[18px] w-[18px] text-foreground/80" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-base font-bold text-foreground">{feature.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{feature.text}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden border-t border-white/5 py-20 sm:py-24">
        <div className="radial-bottom pointer-events-none absolute inset-0" />
        <div className="relative mx-auto max-w-3xl px-5 text-center sm:px-8">
          <h2 className="font-display text-3xl font-black leading-tight tracking-tight text-foreground sm:text-4xl">מוכנים לצפות בסרט הראשון?

          </h2>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-muted-foreground">
            פותחים חשבון במייל, מאשרים את הקוד שמגיע לדואר, ומתחילים לבנות את הספרייה.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" className="h-12 gap-2 rounded-full px-8 text-base font-bold ring-glow">
              <Link to={isAuthenticated ? "/browse" : "/register"}>
                {isAuthenticated ? "כניסה לספרייה" : "הצטרפו בחינם"}
                <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              </Link>
            </Button>
            {!isAuthenticated &&
            <Button
              asChild
              size="lg"
              variant="ghost"
              className="h-12 rounded-full border border-white/15 px-8 text-base font-semibold hover:bg-white/10">
              
                <Link to="/login">יש לי כבר חשבון</Link>
              </Button>
            }
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>);

}