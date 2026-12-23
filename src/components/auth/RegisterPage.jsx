import { Lock, Mail, UserPlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthError, AuthLink, OrDivider, SubmitButton } from "@/components/auth/parts";
import { GoogleIcon } from "@/components/auth/GoogleIcon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/lib/supabaseClient";
import { safeReturnTo } from "@/lib/authReturnTo";

export function RegisterPage() {
  const returnTo = safeReturnTo();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleGoogleLogin() {
    setError("");
    const redirectUrl = new URL(returnTo || "/", window.location.origin).toString();
    const { error: googleError } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: redirectUrl },
    });
    if (googleError) setError(googleError.message || "שגיאה בהתחברות עם Google");
  }

  async function register(e) {
    e.preventDefault();
    setError("");
    if (password.length < 6) {
      setError("הסיסמה חייבת להכיל לפחות 6 תווים");
      return;
    }
    if (password !== confirm) {
      setError("הסיסמאות לא תואמות");
      return;
    }
    setBusy(true);
    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
      });
      if (signUpError) throw signUpError;

      if (data?.session) {
        toast.success("החשבון נוצר בהצלחה!");
        window.location.href = returnTo || "/";
      } else {
        toast.success("נשלח מייל אימות לתיבת הדואר שלך. אשר אותו והתחבר.");
        setBusy(false);
      }
    } catch (err) {
      setError(err.message || "שגיאה ביצירת החשבון");
      setBusy(false);
    }
  }

  return (
    <AuthLayout icon={UserPlus} title="פתיחת חשבון" subtitle="מצטרפים לספרייה הפרטית">
      <Button
        type="button"
        variant="outline"
        className="mb-6 h-12 w-full rounded-xl border-white/15 bg-white/[0.03] text-sm font-semibold hover:bg-white/10"
        onClick={handleGoogleLogin}
      >
        <GoogleIcon className="me-2 h-5 w-5" />
        המשך עם Google
      </Button>
      <OrDivider />
      <AuthError>{error}</AuthError>
      <form onSubmit={register} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="reg-email">אימייל</Label>
          <div className="relative">
            <Mail className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="reg-email" type="email" autoComplete="email" autoFocus placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 ps-10" required />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="reg-password">סיסמה (לפחות 6 תווים)</Label>
          <div className="relative">
            <Lock className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="reg-password" type="password" autoComplete="new-password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="h-12 ps-10" required />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="reg-confirm">אימות סיסמה</Label>
          <div className="relative">
            <Lock className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="reg-confirm" type="password" autoComplete="new-password" placeholder="••••••••" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="h-12 ps-10" required />
          </div>
        </div>
        <SubmitButton busy={busy} busyLabel="יוצר חשבון…">
          פתיחת חשבון
        </SubmitButton>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        כבר יש לכם חשבון?{" "}
        <AuthLink to="/login" returnTo={returnTo}>
          התחברות
        </AuthLink>
      </p>
    </AuthLayout>
  );
}
