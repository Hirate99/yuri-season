import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import type { SeasonsResponse } from "@/domain";
import { CoverImage } from "@/components/cover-image";
import { SeasonGlyphArt } from "@/components/season-glyph-art";
import { shortDate } from "@/lib/format";
import { bangumiCoverUrl } from "@/lib/media-url";
import { seasonPalettes, seasonVisualName } from "@/lib/season-presentation";
import { page } from "@/lib/ui";

export function SeasonsPage({ data }: { data: SeasonsResponse }) {
  return (
    <div className={page}>
      <header className="page-header">
        <h1 className="page-title">季度</h1>
      </header>
      <div className="grid gap-4">
        {data.seasons.map((season) => {
          const visualName = seasonVisualName(season);
          const palette = seasonPalettes[visualName];

          return (
            <Link
              key={season.id}
              to="/season/$slug"
              params={{ slug: season.slug }}
              className="group grid grid-cols-[88px_minmax(0,1fr)] items-center gap-x-4 gap-y-4 rounded-[28px] p-5 transition hover:-translate-y-0.5 md:grid-cols-[128px_minmax(0,1fr)_auto] md:gap-x-8 md:px-8 md:py-6"
              style={{
                background: `linear-gradient(120deg, ${palette.light}33 0%, ${palette.base}24 48%, #f8f7fa 100%)`,
              }}
            >
              <SeasonGlyphArt season={visualName} className="size-22 md:size-32" />
              <span>
                <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <strong className="text-xl font-bold md:text-2xl">{season.label}</strong>
                  {season.isCurrent && (
                    <span
                      className="rounded-full px-2.5 py-1 text-xs leading-none font-semibold text-white"
                      style={{ backgroundColor: palette.deep }}
                    >
                      当季
                    </span>
                  )}
                </span>
                <span className="mt-2 block text-sm text-muted tabular-nums">
                  {shortDate(season.startsOn)} — {shortDate(season.endsOn)}
                </span>
                <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold group-hover:text-accent">
                  {season.animeCount} 部作品
                  <ArrowRight
                    size={15}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </span>
              </span>
              <span className="col-span-2 grid grid-cols-5 gap-2 md:col-span-1 md:flex md:gap-3">
                {season.covers.map((cover) => (
                  <CoverImage
                    key={cover}
                    className="aspect-[3/4] rounded-lg ring-1 ring-black/[0.06] md:w-24"
                    src={bangumiCoverUrl(cover, 200)}
                    alt=""
                    fallback={<span />}
                  />
                ))}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
