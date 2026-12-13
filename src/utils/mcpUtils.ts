import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { z, type ZodRawShape } from "zod";

export interface ToolDefinition<S extends ZodRawShape> {
  name: string;
  title: string;
  description: string;
  annotations: { readOnlyHint: boolean };
  inputSchema: S;
  handler: (args: z.output<z.ZodObject<S>>) => Promise<CallToolResult>;
}

export type AnyToolDefinition = ToolDefinition<any>;

export function defineTool<S extends ZodRawShape>(
  tool: ToolDefinition<S>,
): ToolDefinition<S> {
  return tool;
}
