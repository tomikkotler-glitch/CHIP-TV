import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Smartphone, MessageSquare } from "lucide-react";
import { MfaMethodSetup } from "@/components/auth/MfaMethodSetup";
import { CodeField, MfaHeader, MfaNotice, ResendLine, useCooldown } from "@/components/auth/MfaParts";

const METHODS = [
  { id: "totp", name: "אפליקציית אימות", icon: Smartphone,
    description: "אפליקציה כמו Google Authenticator או Microsoft Authenticator שמייצרת קודים לכניסה." },
  { id: "sms", name: "הודעות טקסט", icon: MessageSquare, description: "קודי כניסה יישלחו לטלפון שלכם בהודעת טקסט." },
];
const SMS_RESEND_SECONDS = 30;

// Two-factor authentication settings: enable, replace or disable a method. Card content, shown
// with <MfaScreen>. session is the mfaSession that just verified a management sign-in; its grant
// lasts a few minutes, so an expired one sends the user back through /mfa.
// The helper also offers session.forgetDevices(code, method) for a "forget remembered devices" control.
export function MfaManage({ session, returnTo }) {
  const [status, setStatus] = useState(null);
  const [view, setView] = useState({ name: "list" });
  const [error, setError] = useState(null);

  const load = async () => {
    setError(null);
    try {
      setStatus(await session.status());
    } catch (err) {
      setError(err);
    }
  };
  useEffect(() => { load(); }, [session]);

  const back = () => { setView({ name: "list" }); load(); };

  return (
    <div className="session-record-block">
      <MfaHeader title="אימות דו-שלבי"
        description="שכבת הגנה נוספת בכניסה לחשבון. בכל התחברות תתבקשו להזין קוד." />
      {view.name === "setup" && <MfaMethodSetup session={session} method={view.method} signInPath="/mfa" onDone={back} onBack={() => setView({ name: "list" })} />}
      {view.name === "disable" && <Disable session={session} method={view.method} onDone={back} onBack={() => setView({ name: "list" })} />}
      {view.name === "list" && (
        <div className="space-y-4">
          <MfaNotice error={error} signInPath="/mfa" />
          {!status && !error && <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />}
          {status && METHODS.map(({ id, name, icon: Icon, description }) => {
            const enrolled = status.methods.includes(id);
            return (
              <div key={id} className="flex flex-wrap items-center gap-3 rounded-lg border border-border p-4">
                <Icon className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                <div className="min-w-[10rem] flex-1">
                  <p className="font-medium">{name}</p>
                  <p className="text-sm text-muted-foreground">
                    {enrolled ? (id === "sms" && status.phone_hint ? `פעיל · ${status.phone_hint}` : "פעיל") : description}
                  </p>
                </div>
                {/* On a narrow screen the actions drop below the method instead of squeezing it. */}
                <div className="ms-auto flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => setView({ name: "setup", method: id })}>
                    {enrolled ? "החלפה" : "הפעלה"}
                  </Button>
                  {enrolled && (
                    <Button size="sm" variant="ghost" onClick={() => setView({ name: "disable", method: id })}>
                      ביטול
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
          <Button className="h-12 w-full font-medium" onClick={() => { window.location.href = returnTo; }}>
            סיום
          </Button>
        </div>
      )}
    </div>
  );
}

// Disables a method after a fresh code from that same method.
function Disable({ session, method, onDone, onBack }) {
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(method === "totp");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useCooldown();

  const run = async (task) => {
    setError(null);
    setBusy(true);
    try {
      return await task();
    } catch (err) {
      setError(err);
      return null;
    } finally {
      setBusy(false);
    }
  };

  const sendCode = async () => {
    if (await run(() => session.sendProofCode())) {
      setCodeSent(true);
      setCooldown(SMS_RESEND_SECONDS);
    }
  };

  const confirm = async (value = code) => {
    if (busy || value.length < 6) return;
    if (await run(() => session.removeMethod(method, value, method))) onDone();
    else setCode("");
  };

  return (
    <div className="space-y-4">
      <h2 className="text-center text-lg font-semibold">
        {method === "totp" ? "הזינו קוד מאפליקציית האימות" : "אימות בקוד שנשלח לטלפון"}
      </h2>
      <MfaNotice error={error} signInPath="/mfa" />
      {codeSent ? (
        <>
          <CodeField id="mfa-disable-code" value={code} onChange={setCode} onComplete={confirm} />
          {method === "sms" && <ResendLine cooldown={cooldown} disabled={busy} onResend={sendCode} />}
        </>
      ) : (
        <Button className="h-11 w-full" disabled={busy} onClick={sendCode}>
          {busy && <Loader2 className="me-2 h-4 w-4 animate-spin" />}
          שליחת קוד
        </Button>
      )}
      <div className="grid grid-cols-2 gap-3 pt-2">
        <Button variant="outline" className="h-11" disabled={busy} onClick={onBack}>ביטול</Button>
        <Button className="h-11" disabled={busy || !codeSent || code.length < 6} onClick={() => confirm()}>
          {busy && <Loader2 className="me-2 h-4 w-4 animate-spin" />}
          אימות וכיבוי
        </Button>
      </div>
    </div>
  );
}