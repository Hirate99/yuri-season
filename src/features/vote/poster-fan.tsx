import { CoverImage } from "@/components/cover-image";
import type { Nominee } from "@/domain/annual-vote";
import { cn } from "@/lib/ui";
import { coverUrl } from "./nominee";

/** The last poster lies on top. */
const placements = [
  "left-8 top-10 -rotate-[15deg]",
  "right-8 top-10 rotate-[14deg]",
  "left-[122px] top-4 -rotate-3",
];

/** Decoration only. The medal stays clear of the posters: nobody has won yet. */
export function PosterFan({ posters }: { posters: Nominee[] }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute top-1/2 right-[5%] hidden h-[244px] w-[400px] -translate-y-1/2 md:block md:max-lg:origin-right md:max-lg:scale-[.68] lg:scale-90"
    >
      <svg
        viewBox="0 0 560 260"
        className="absolute -top-2 -left-20 h-[260px] w-[560px]"
        fill="none"
      >
        <ellipse
          cx="278"
          cy="135"
          rx="270"
          ry="75"
          transform="rotate(-14 278 135)"
          stroke="white"
          strokeWidth="1.8"
        />
        <circle cx="54" cy="219" r="6" fill="#fa96ac" />
        <circle cx="473" cy="34" r="5" fill="#fff" />
        <path d="M75 43Q78 62 93 63Q77 66 75 85Q72 66 57 63Q73 61 75 43" fill="#8c6bdf" />
        <path
          d="M45 92Q47 100 55 102Q46 104 45 113Q43 104 35 102Q44 100 45 92M504 73Q508 91 523 94Q506 97 504 116Q501 96 485 94Q501 90 504 73"
          fill="#ffb73e"
        />
        <path
          d="M491 165l17 12m-28 3 8 18M105 16l13 15m-1-22 12 8"
          stroke="#fff"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </svg>
      {posters.slice(0, placements.length).map((item, index) => (
        <div
          key={item.id}
          className={cn(
            "absolute w-[156px] rounded-lg bg-white p-[5px] shadow-[0_12px_25px_-5px_#46348352]",
            placements[index],
          )}
        >
          <CoverImage alt="" eager src={coverUrl(item)} className="aspect-[3/4] rounded-[4px]" />
        </div>
      ))}
      <svg
        className="absolute top-[118px] -left-[88px] size-[84px] -rotate-6 drop-shadow-md"
        viewBox="0 0 100 111"
      >
        <path fill="#7556CE" d="M25 64l-6 46 16-10 11 7 6-40M51 68l4 40 13-12 11 6-4-42" />
        <path
          fill="#FFCA58"
          stroke="#fff9ea"
          strokeWidth="3"
          d="M50 3l9 5 11-1 6 9 10 4 1 11 7 8-4 10 2 11-9 7-3 10-11 2-8 8-11-3-11 3-8-8-11-2-3-10-9-7 2-11-4-10 7-8 1-11 10-4 6-9 11 1Z"
        />
        <circle cx="50" cy="45" r="29" fill="#FFDC78" stroke="#e69b35" strokeWidth="2" />
        <path
          d="M50 24L57 37L72 39L61 50L63 65L50 58L37 65L39 50L28 39L43 37Z"
          fill="#fffaf0"
          stroke="#eaa336"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
