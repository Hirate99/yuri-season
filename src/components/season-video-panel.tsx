import { ArrowUpRight, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { type SeasonVideo, videoLength, videoPageUrl, videoPlayerUrl } from "@/lib/season-videos";
import { cn, textButton } from "@/lib/ui";
import { CoverImage } from "./cover-image";

function Player({ video }: { video: SeasonVideo }) {
  const frame = useRef<HTMLIFrameElement>(null);

  // The button that had the focus is gone, so hand it to the player.
  useEffect(() => frame.current?.focus(), []);

  return (
    <iframe
      ref={frame}
      className="absolute inset-0 size-full"
      src={videoPlayerUrl(video)}
      title={video.title}
      allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
      allowFullScreen
      // Keeps the player from sending this page elsewhere. Its links open in a new tab.
      sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-presentation"
    />
  );
}

/** The player is only requested once someone presses play. */
export function SeasonVideoPanel({ video, className }: { video: SeasonVideo; className?: string }) {
  const [playing, setPlaying] = useState(false);

  return (
    <section
      className={cn(
        "relative isolate grid items-center gap-4 overflow-hidden rounded-[24px] bg-raised p-3 md:gap-8 md:rounded-[28px] md:p-5",
        playing
          ? "lg:grid-cols-[minmax(0,1fr)_260px]"
          : "md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:grid-cols-[540px_minmax(0,1fr)]",
        className,
      )}
      aria-label={video.title}
    >
      {/* The cover, out of focus and mirrored so its warm side shows beside the video. */}
      <img
        className="pointer-events-none absolute inset-0 -z-10 size-full -scale-x-125 scale-y-125 object-cover opacity-25 blur-3xl saturate-200"
        src={video.coverUrl}
        alt=""
        aria-hidden="true"
        loading="lazy"
        referrerPolicy="no-referrer"
      />
      <div className="relative aspect-video overflow-hidden rounded-[16px] bg-charcoal md:rounded-[18px]">
        {playing ? (
          <Player video={video} />
        ) : (
          <button
            type="button"
            className="group absolute inset-0 focus-visible:outline-none"
            onClick={() => setPlaying(true)}
            aria-label={`播放：${video.title}`}
          >
            <CoverImage
              className="size-full bg-charcoal"
              src={video.coverUrl}
              alt=""
              fallback={<span />}
            />
            <span className="absolute inset-0 grid place-items-center bg-black/10 transition group-hover:bg-black/20">
              <span className="grid size-14 place-items-center rounded-full bg-white/95 text-ink shadow-[0_12px_30px_-10px_rgba(0,0,0,0.5)] transition group-hover:scale-105 group-focus-visible:ring-4 group-focus-visible:ring-accent/60">
                <Play className="translate-x-0.5" size={24} fill="currentColor" strokeWidth={0} />
              </span>
            </span>
            <span className="absolute right-3 bottom-3 rounded-md bg-black/65 px-1.5 py-0.5 text-xs font-medium text-white tabular-nums">
              {videoLength(video)}
            </span>
          </button>
        )}
      </div>

      <div className="relative flex min-w-0 items-center justify-between gap-4 px-1 pb-1 md:block md:px-0 md:pb-0">
        <h3 className="text-lg font-bold tracking-tight md:text-2xl lg:text-[28px]">
          {video.title}
        </h3>
        <a
          className={cn(textButton, "shrink-0 bg-white/80 hover:bg-white md:mt-4")}
          href={videoPageUrl(video)}
          target="_blank"
          rel="noreferrer"
        >
          去 B 站看
          <ArrowUpRight size={14} />
        </a>
      </div>
    </section>
  );
}
