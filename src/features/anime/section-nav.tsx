import { Await } from "@tanstack/react-router";
import { useEffect, useRef, useState, type RefObject } from "react";
import type { AnimeDetail, AnimeRelatedResponse } from "@/domain";
import { cn } from "@/lib/ui";

/** Just below the site header and this bar, where a section counts as the one being read. */
const READING_LINE = 150;

/** The section under the reading line, taken from the links that are visible in `nav`. */
function useCurrentSection(nav: RefObject<HTMLElement | null>): string | null {
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;

      const sections = [...(nav.current?.querySelectorAll("a") ?? [])]
        .filter((link) => link.offsetParent)
        .flatMap((link) => document.getElementById(link.hash.slice(1)) ?? []);

      const atEnd =
        window.scrollY > 0 &&
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;

      const reached = atEnd
        ? sections
        : sections.filter((section) => section.getBoundingClientRect().top <= READING_LINE);

      setCurrent(reached.at(-1)?.id ?? null);
    };

    const schedule = () => {
      frame ||= window.requestAnimationFrame(update);
    };

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [nav]);

  return current;
}

function SectionLink({
  id,
  current,
  className,
  children,
}: {
  id: string;
  current: string | null;
  className?: string;
  children: string;
}) {
  const active = id === current;

  return (
    <a
      href={`#${id}`}
      aria-current={active ? "location" : undefined}
      onClick={(event) => {
        event.preventDefault();
        document.getElementById(id)?.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth",
        });
      }}
      className={cn(
        "grid h-12 shrink-0 place-items-center border-b-2 text-sm transition-colors",
        active
          ? "border-accent font-semibold text-accent"
          : "border-transparent text-muted hover:text-ink",
        className,
      )}
    >
      {children}
    </a>
  );
}

export function SectionNav({
  anime,
  related,
}: {
  anime: AnimeDetail;
  related: Promise<AnimeRelatedResponse | null>;
}) {
  const nav = useRef<HTMLElement>(null);
  const current = useCurrentSection(nav);

  // On narrow screens the bar scrolls sideways, so keep the current link in view.
  // Moving it any earlier would cancel the page's own smooth scrolling.
  useEffect(() => {
    const revealCurrent = () => {
      const link = nav.current?.querySelector<HTMLElement>("[aria-current]");
      if (link) nav.current?.scrollTo({ left: link.offsetLeft - 48, behavior: "smooth" });
    };

    document.addEventListener("scrollend", revealCurrent);

    return () => document.removeEventListener("scrollend", revealCurrent);
  }, []);

  return (
    <nav
      ref={nav}
      aria-label="页内导航"
      className="scrollbar-hidden sticky top-15 z-20 mt-4 flex gap-6 overflow-x-auto border-b border-line bg-white/95 backdrop-blur-md md:top-16 md:mt-6 md:gap-8"
    >
      <SectionLink id="updates" current={current}>
        动态
      </SectionLink>
      {anime.cast.length > 0 && (
        <SectionLink id="cast" current={current}>
          角色
        </SectionLink>
      )}
      {anime.staff.length > 0 && (
        <SectionLink id="staff" current={current}>
          制作
        </SectionLink>
      )}
      {anime.themeSongs.length > 0 && (
        <SectionLink id="music" current={current}>
          音乐
        </SectionLink>
      )}
      <Await promise={related} fallback={null}>
        {(content) =>
          content && (
            <>
              {content.discussions.length > 0 && (
                <SectionLink id="discussions" current={current}>
                  站外讨论
                </SectionLink>
              )}
              {content.media.length > 0 && (
                <SectionLink id="media" current={current}>
                  创作
                </SectionLink>
              )}
            </>
          )
        }
      </Await>
      {/* On wide screens the schedule is already beside the page. */}
      <SectionLink id="schedule" current={current} className="lg:hidden">
        放送与事件
      </SectionLink>
    </nav>
  );
}
