import { characterPortraitObjectPosition } from "@/lib/character-portraits";
import { cn } from "@/lib/ui";
import { CoverImage } from "./cover-image";

/** A character portrait that falls back to the first character of the name. */
export function CharacterAvatar({
  src,
  name,
  className,
  topAlignTall,
}: {
  src: string | null;
  name: string;
  className?: string;
  topAlignTall?: boolean;
}) {
  return (
    <CoverImage
      className={cn("shrink-0", className)}
      src={src}
      alt={`${name}头像`}
      objectPosition={src ? characterPortraitObjectPosition(src) : undefined}
      topAlignTall={topAlignTall}
      fallback={
        <span
          role="img"
          aria-label={`${name}头像`}
          className="grid h-full place-items-center bg-accent-soft text-base font-semibold text-accent"
        >
          {Array.from(name)[0]}
        </span>
      }
    />
  );
}
