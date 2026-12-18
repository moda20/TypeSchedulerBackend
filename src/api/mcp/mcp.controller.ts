import {
  getHarnessLabelList,
  getHarnessMCPInstall,
} from "@repositories/mcp/installs";
import { mcpHandler } from "@repositories/mcp/mcp";
import { acceptedHarnesses } from "@typesDef/mcp";
import { createElysia } from "@utils/createElysia";
import qs from "qs";
import { z } from "zod";

export const mcpController = createElysia({ prefix: "/mcp" })
  .onBeforeHandle(({ set }) => {
    set.headers["content-type"] = "application/json; charset=utf-8";
  })
  .onTransform((ctx) => {
    // @ts-ignore
    ctx.query = qs.parse(new URL(ctx.request.url).search.slice(1));
  })
  .get("/harnessList", () => {
    return getHarnessLabelList();
  })
  .get(
    "/getInstall",
    ({ query }) => {
      return getHarnessMCPInstall(query);
    },
    {
      query: z.object({
        name: z.enum(acceptedHarnesses).describe("Name of the mcp"),
      }),
    },
  )
  .all("/", ({ request }) => mcpHandler.fetch(request));
