import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Check, Loader2, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import SignedImage from "@/components/tv/SignedImage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useProfile } from "@/lib/ProfileContext";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/profiles")({
  component: ProfilesPage,
  head: () => ({ meta: [{ title: "CHIP TV — מי צופה?" }] }),
});

function ProfilesPage() {
  const navigate = useNavigate();
  const { profiles, activeProfile, setActiveProfile, reload } = useProfile();
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [posters, setPosters] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    base44.entities.Title
      .filter({}, { sort: "-created_date", limit: 60 })
      .then((page) => setPosters(page.items.filter((item) => item.poster_url)))
      .catch(() => {});
  }, []);

  const choose = (profile) => {
    setActiveProfile(profile.id);
    navigate({ to: "/browse" });
  };

  async function create(event) {
    event.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    try {
      const profile = await base44.entities.Profile.create({ name: name.trim(), avatar_url: avatarUrl });
      await reload();
      setActiveProfile(profile.id);
      setCreating(false);
      setName("");
      setAvatarUrl("");
      toast("הפרופיל נוצר");
      navigate({ to: "/browse" });
    } catch {
      toast.error("יצירת הפרופיל נכשלה");
    } finally {
      setBusy(false);
    }
  }

  async function remove(profile) {
    await base44.entities.Profile.delete(profile.id);
    if (activeProfile?.id === profile.id) setActiveProfile("");
    await reload();
    toast("הפרופיל נמחק");
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-5xl flex-col justify-center px-4 py-14 sm:px-8">
      <div className="text-center">
        <p className="eyebrow">הצפייה שלכם</p>
        <h1 className="mt-2 font-display text-3xl font-black tracking-tight text-foreground sm:text-4xl">
          מי צופה עכשיו?
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          לכל פרופיל רשימת צפייה משלו והמשך צפייה משלו.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {profiles.map((profile) => (
          <div key={profile.id} className="group relative">
            <button
              type="button"
              onClick={() => choose(profile)}
              className={cn(
                "w-full overflow-hidden rounded-2xl border bg-white/[0.03] p-2 text-center transition duration-300 hover:-translate-y-1 hover:border-primary/60 hover:bg-white/[0.06]",
                activeProfile?.id === profile.id ? "border-primary/70 ring-2 ring-primary/50" : "border-white/10"
              )}
            >
              <span className="relative block aspect-[2/3] overflow-hidden rounded-xl bg-gradient-to-br from-primary/20 to-brand-violet/20 ring-1 ring-white/10">
                {profile.avatar_url ? (
                  <SignedImage uri={profile.avatar_url} alt={profile.name} className="h-full w-full" />
                ) : (
                  <span className="grid h-full w-full place-items-center font-display text-4xl font-black text-foreground/80">
                    {profile.name.charAt(0)}
                  </span>
                )}
                <span className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 truncate px-2.5 pb-2 text-sm font-bold text-white">
                  {profile.name}
                </span>
                {activeProfile?.id === profile.id ? (
                  <span className="absolute end-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-primary text-primary-foreground">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                ) : null}
              </span>
            </button>
            <button
              type="button"
              onClick={() => remove(profile)}
              aria-label={`מחיקת הפרופיל ${profile.name}`}
              className="absolute start-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-black/70 text-foreground/60 opacity-0 backdrop-blur transition hover:text-destructive group-hover:opacity-100"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ))}

        {!creating && profiles.length < 8 ? (
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-white/20 p-2 text-muted-foreground transition hover:border-primary/50 hover:text-foreground"
          >
            <span className="grid aspect-[2/3] w-full place-items-center rounded-xl bg-white/[0.04] ring-1 ring-white/10">
              <Plus className="h-9 w-9" aria-hidden="true" />
            </span>
            <span className="pb-1 text-sm font-bold">הוספת פרופיל</span>
          </button>
        ) : null}
      </div>

      {creating ? (
        <form
          onSubmit={create}
          className="mx-auto mt-8 w-full max-w-xl rounded-2xl border border-white/10 bg-white/[0.03] p-5"
        >
          <div className="flex items-center justify-between">
            <p className="text-sm font-bold text-foreground">פרופיל חדש</p>
            <button
              type="button"
              onClick={() => setCreating(false)}
              aria-label="ביטול"
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <Input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="שם הפרופיל"
            className="mt-3 h-11"
            autoFocus
          />

          <p className="mt-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">בחרו תמונה מהסרטים</p>
          {posters.length === 0 ? (
            <p className="mt-2 text-xs text-muted-foreground">עוד אין פוסטרים בספרייה, אפשר לבחור תמונה אחר כך.</p>
          ) : (
            <div className="scrollbar-hide mt-2 flex gap-2 overflow-x-auto pb-1">
              {posters.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setAvatarUrl(item.poster_url)}
                  aria-label={`בחירת התמונה של ${item.title}`}
                  className={cn(
                    "w-16 shrink-0 overflow-hidden rounded-lg border-2 transition",
                    avatarUrl === item.poster_url
                      ? "border-primary ring-2 ring-primary/40"
                      : "border-transparent hover:border-white/40"
                  )}
                >
                  <SignedImage uri={item.poster_url} alt={item.title} className="aspect-[2/3] w-full" />
                </button>
              ))}
            </div>
          )}

          <Button type="submit" disabled={busy} className="mt-5 h-11 w-full gap-2 rounded-full font-bold">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
            יצירת פרופיל
          </Button>
        </form>
      ) : null}
    </div>
  );
}