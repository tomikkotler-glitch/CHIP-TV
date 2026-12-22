import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

// ניהול הקטגוריות שהאדמין יוצר לספרייה.
export default function CategoryManagerDialog({ open, onOpenChange, onChanged }) {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = () => base44.entities.Category.list("sort_order", 100).then(setCategories);

  useEffect(() => {
    if (open) {
      setName("");
      setError("");
      load();
    }
  }, [open]);

  async function add() {
    const value = name.trim();
    if (!value) return;
    setBusy(true);
    setError("");
    try {
      await base44.entities.Category.create({ name: value, sort_order: categories.length });
      setName("");
      await load();
      onChanged?.();
    } catch {
      setError("יצירת הקטגוריה נכשלה. נסו שוב.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(category) {
    if (!window.confirm(`למחוק את הקטגוריה "${category.name}"?`)) return;
    await base44.entities.Category.delete(category.id);
    await load();
    onChanged?.();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-black">קטגוריות</DialogTitle>
        </DialogHeader>
        <p className="-mt-2 text-sm text-muted-foreground">
          כל קטגוריה מופיעה כשורה משלה בספרייה. אחר כך משייכים תכניות אליה.
        </p>

        <div className="mt-2 flex items-center gap-2">
          <Input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="למשל: סרטי ילדים"
            onKeyDown={(event) => {
              if (event.key === "Enter") add();
            }}
          />
          <Button onClick={add} disabled={busy || !name.trim()} className="shrink-0 gap-1.5 font-bold">
            <Plus className="h-4 w-4" aria-hidden="true" />
            הוספה
          </Button>
        </div>

        {error ? <p className="text-sm text-destructive">{error}</p> : null}

        {categories.length === 0 ? (
          <p className="rounded-xl border border-dashed border-white/15 px-4 py-6 text-center text-sm text-muted-foreground">
            עוד אין קטגוריות.
          </p>
        ) : (
          <ul className="space-y-1.5">
            {categories.map((category) => (
              <li
                key={category.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-secondary/30 px-3 py-2"
              >
                <span className="truncate text-sm font-semibold text-foreground">{category.name}</span>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label={`מחיקת ${category.name}`}
                  className="h-8 w-8 text-muted-foreground hover:text-destructive"
                  onClick={() => remove(category)}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
        )}

        <DialogFooter>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            סגירה
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}