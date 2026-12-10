import { mcpHandler } from "@repositories/mcp/mcp";
import { createElysia } from "@utils/createElysia";
import qs from "qs";

export const mcpController = createElysia({ prefix: "/mcp" })
  .onBeforeHandle(({ set }) => {
    set.headers["content-type"] = "application/json; charset=utf-8";
  })
  .onTransform((ctx) => {
    // @ts-ignore
    ctx.query = qs.parse(new URL(ctx.request.url).search.slice(1));
  })
  .all("/", ({ request }) => mcpHandler.fetch(request));
