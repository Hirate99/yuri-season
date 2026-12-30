import { afterEach, beforeEach, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import type { AnimeDetail } from "@/domain";
import { AnimeEvents } from "@/features/anime/anime-events";
import { AnimeHeader } from "@/features/anime/anime-header";
import { CastSection, StaffSection } from "@/features/anime/credits";
import { readAnimeDetail } from "~/repositories/detail";
import { TestD1 } from "./support/d1-adapter";

let database: TestD1;
let anime: AnimeDetail;

beforeEach(async () => {
  database = new TestD1();
  for (const path of [...new Bun.Glob("migrations/*.sql").scanSync()].sort()) {
    database.exec(await Bun.file(path).text());
  }
  anime = (await readAnimeDetail(database.binding(), "kimishinu"))!;
});
afterEach(() => database.close());

async function render(component: () => React.ReactNode) {
  const router = createRouter({
    history: createMemoryHistory({ initialEntries: ["/"] }),
    routeTree: createRootRoute({ component }),
  });
  await router.load();

  return renderToStaticMarkup(<RouterProvider router={router} />);
}

test("work header links to its season and omits repeated titles", async () => {
  const html = await render(() => (
    <AnimeHeader anime={{ ...anime, titleJa: anime.titleZh, titleEn: "Another Title" }} />
  ));

  expect(html).toContain('href="/season/2026-summer"');
  expect(html).toContain('data-season-art="summer"');
  expect(html).toContain(`href="/anime/${anime.slug}/discussions"`);
  expect(html).toContain("Another Title");
  expect(html.split(`>${anime.titleZh}<`)).toHaveLength(2);
});

test("characters without a portrait show the first character of their name", async () => {
  const html = await render(() => (
    <CastSection cast={anime.cast.map((credit) => ({ ...credit, portraitUrl: null }))} />
  ));

  for (const { characterName } of anime.cast) {
    expect(html).toContain(`aria-label="${characterName}头像"`);
    expect(html).toContain(`>${Array.from(characterName)[0]}</span>`);
  }
});

test("staff who share a role are listed under it once", async () => {
  const [credit] = anime.staff;
  const html = await render(() => (
    <StaffSection
      staff={[
        { ...credit!, id: "one", role: "角色设计", name: "甲" },
        { ...credit!, id: "two", role: "监督", name: "乙" },
        { ...credit!, id: "three", role: "角色设计", name: "丙" },
      ]}
    />
  ));

  expect(html.match(/角色设计/g)).toHaveLength(1);
  expect(html.indexOf("丙")).toBeLessThan(html.indexOf("监督"));
});

test("work events drop the work title and fold everything but the next five", async () => {
  const template = {
    ...anime.events[0]!,
    eventType: "event" as const,
    endsAt: null,
    recurrenceRule: null,
    characterName: null,
  };
  const events = Array.from({ length: 7 }, (_, index) => ({
    ...template,
    id: `event-${index}`,
    title: `《${anime.titleZh}》活动${"甲乙丙丁戊己庚"[index]}`,
    startsAt: `2999-01-0${index + 1}`,
  }));
  const html = await render(() => <AnimeEvents events={events} workTitle={anime.titleZh} />);

  expect(html).toContain("活动甲");
  expect(html).toContain("活动戊");
  expect(html).not.toContain("活动己");
  expect(html).not.toContain(`《${anime.titleZh}》`);
  expect(html).toContain("更晚的事件 · 2");
});
