import { Hono } from "hono";

import type { ApiEnvironment } from "~/http/shared";
import { animeRoutes } from "./anime";
import { annualVoteRoutes } from "./annual-vote";
import { catalogRoutes } from "./catalog";
import { feedRoutes } from "./feed";
import { publicationRoutes } from "./publications";

export const publicRoutes = new Hono<ApiEnvironment>()
  .basePath("/api")
  .route("/", annualVoteRoutes)
  .route("/", catalogRoutes)
  .route("/", feedRoutes)
  .route("/", publicationRoutes)
  .route("/", animeRoutes);
