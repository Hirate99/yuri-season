import { cn } from "@/lib/ui";

export function EpisodeProgressBadge({
  episode,
  finished = false,
}: {
  episode: number | null | undefined;
  finished?: boolean;
}) {
  if (!episode) return null;

  return (
    <span
      className={cn(
        "inline-flex shrink-0 text-xs font-medium tabular-nums",
        finished ? "text-muted" : "text-accent",
      )}
    >
      {finished ? `全 ${episode} 话` : `更新至 ${episode} 话`}
    </span>
  );
}
