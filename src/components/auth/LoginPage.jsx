import { Lock, LogIn, Mail } from "lucide-react";
import { useState } from "react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthError, AuthLink, OrDivider, SubmitButton } from "@/components/auth/parts";
import { GoogleIcon } from "@/components/auth/GoogleIcon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/lib/supabaseClient";
import { safeReturnTo } from "@/lib/authReturnTo";

export function LoginPage() {
  const returnTo = safeReturnTo();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) throw signInError;
      window.location.href = returnTo || "/";
    } catch (err) {
      setError(err.message === "Invalid login credentials" ? "אימייל או סיסמה שגויים" : err.message || "שגיאה בהתחברות");
      setBusy(false);
    }
  }

  return (
    <AuthLayout icon={LogIn} title="ברוכים השבים" subtitle="מתחברים לחשבון שלכם">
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
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="login-email">אימייל</Label>
          <div className="relative">
            <Mail className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="login-email" type="email" autoComplete="email" autoFocus placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 ps-10" required />
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="login-password">סיסמה</Label>
            <AuthLink to="/forgot-password" returnTo={returnTo} className="text-xs text-primary hover:underline">
              שכחתם סיסמה?
            </AuthLink>
          </div>
          <div className="relative">
            <Lock className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="login-password" type="password" autoComplete="current-password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="h-12 ps-10" required />
          </div>
        </div>
        <SubmitButton busy={busy} busyLabel="מתחבר…">
          התחברות
        </SubmitButton>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        אין לכם חשבון?{" "}
        <AuthLink to="/register" returnTo={returnTo}>
          פתיחת חשבון
        </AuthLink>
      </p>
    </AuthLayout>
  );
}
