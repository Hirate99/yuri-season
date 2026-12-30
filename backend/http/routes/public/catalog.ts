import { Hono } from "hono";
import { z } from "zod";

import type { ApiEnvironment } from "~/http/shared";
import { publicJson, validate } from "~/http/shared";
import { ianaTimezone } from "~/http/input/schema";

const homeQuery = z.object({
  timeZone: ianaTimezone("时区").default("Asia/Tokyo"),
  season: z.string().max(100).optional(),
});

export const catalogRoutes = new Hono<ApiEnvironment>()
  .get("/health", (context) => context.json({ ok: true, now: new Date().toISOString() }))
  .get("/home", validate("query", homeQuery), async (context) => {
    const { timeZone, season } = context.req.valid("query");

    return publicJson(context, await context.var.services.public.home(timeZone, season));
  })
  .get("/catalog", async (context) =>
    publicJson(context, await context.var.services.public.catalog.current()),
  )
  .get("/catalog/options", async (context) =>
    publicJson(context, await context.var.services.public.catalog.options()),
  )
  .get("/catalog/works", async (context) =>
    publicJson(context, await context.var.services.public.catalog.works()),
  )
  .get("/calendar", async (context) =>
    publicJson(context, await context.var.services.public.calendar.current()),
  )
  .get("/seasons", async (context) =>
    publicJson(context, await context.var.services.public.seasons()),
  )
  .get("/seasons/:slug", async (context) => {
    const slug = context.req.param("slug");

    return publicJson(context, await context.var.services.public.catalog.season(slug));
  })
  .get("/seasons/:slug/calendar", async (context) => {
    const slug = context.req.param("slug");

    return publicJson(context, await context.var.services.public.calendar.season(slug));
  });
