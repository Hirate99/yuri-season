import { ArrowUpRight } from "lucide-react";
import type { AnimeDetail } from "@/domain";
import { weekdayLabel } from "@/lib/format";
import { BroadcastTime } from "@/components/broadcast-time";
import { AnimeEvents } from "./anime-events";
import { DataSources } from "./data-sources";

export function AnimeSidebar({ anime }: { anime: AnimeDetail }) {
  const verifiedEvents = anime.events.filter((event) => event.verified);

  return (
    <aside
      id="schedule"
      className="space-y-7 rounded-[20px] border border-line p-5 text-xs lg:self-start"
    >
      <section>
        <h2 className="text-base font-bold">放送</h2>
        <div className="mt-2 space-y-1">
          {anime.broadcasts.map((slot) => (
            <a
              className="flex items-start justify-between gap-3 py-2 hover:text-accent"
              key={slot.id}
              href={slot.platformUrl ?? anime.officialUrl ?? "#"}
              target="_blank"
              rel="noreferrer"
            >
              <span className="min-w-0">
                <strong className="block text-sm leading-5">{weekdayLabel(slot.weekday)}</strong>
                <span className="mt-0.5 block leading-4 text-muted">{slot.label}</span>
              </span>
              <BroadcastTime slot={slot} align="end" />
            </a>
          ))}
        </div>
      </section>

      {verifiedEvents.length > 0 && (
        <AnimeEvents events={verifiedEvents} workTitle={anime.titleZh} />
      )}

      {anime.accounts.length > 0 && (
        <section>
          <h2 className="text-base font-bold">公式账号</h2>
          <div className="mt-2 space-y-1">
            {anime.accounts.map((account) => (
              <a
                className="flex items-center justify-between py-2 hover:text-accent"
                key={account.id}
                href={account.url}
                target="_blank"
                rel="noreferrer"
              >
                <span>{account.handle ?? account.platform}</span>
                <ArrowUpRight size={12} />
              </a>
            ))}
          </div>
        </section>
      )}

      <DataSources anime={anime} />
    </aside>
  );
}
