import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { cn } from "@/lib/utils";

const ICON = "https://media.base44.com/images/public/6b214af081b7bf7bccace977/a6c94badacb2adf70657da4895b39558_generated_image.png";

export default function Logo({ to = "/", className, size = "md" }) {
  return (
    <Link to={to} className={cn("group inline-flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "relative grid shrink-0 place-items-center overflow-hidden rounded-xl ring-1 ring-white/15 transition duration-300 group-hover:ring-primary/60",
          size === "lg" ? "h-11 w-11" : "h-9 w-9"
        )}
      >
        <Image src={ICON} alt="CHIP TV" fittingType="fill" className={cn(size === "lg" ? "h-11 w-11" : "h-9 w-9")} />
      </span>
      <span
        className={cn(
          "font-display font-black tracking-tight text-foreground",
          size === "lg" ? "text-2xl" : "text-lg"
        )}
      >
        CHIP<span className="text-primary"> TV</span>
      </span>
    </Link>
  );
}