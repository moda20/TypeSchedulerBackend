import config from "@config/config";
import { prisma } from "@initialization/index";
import { ErrorCode, McpError } from "@modelcontextprotocol/sdk/types.js";
import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
import {
  getJobCacheFiles,
  getJobLogCacheFiles,
} from "@repositories/cacheFiles";
import { getLokiLogs } from "@repositories/jobs";
import * as tools from "@repositories/mcp/tools";
import {
  getJobLogOutputFiles,
  getJobOutputFiles,
} from "@repositories/outputFiles";
import { PromisePool } from "@supercharge/promise-pool";
import dayJs from "@utils/dayJs";

export function buildServer(): McpServer {
  const server = new McpServer({
    name: config.get("mcp.name"),
    version: config.get("mcp.version"),
  });
  const toolList = [
    tools.executeJobAction,
    tools.JobListingTool,
    tools.getJobEvents,
    tools.getJobFileOutputs,
    tools.JobLatestRunLogs,
    tools.JobPreviousRuns,
    tools.readSafeServerConfiguration,
  ];
  for (const tool of toolList) {
    const { name, handler, ...registration } = tool;
    server.registerTool(name, registration, handler);
  }
  return server;
}

export const getLatestJobRunsLogs = async ({
  jobId,
  latestCount = 5,
}: {
  jobId: number;
  latestCount?: number;
}) => {
  const jobLogs = await prisma.schedule_job_log.findMany({
    where: {
      job_id: jobId,
    },
    select: {
      job_log_id: true,
      start_time: true,
      end_time: true,
    },
    take: latestCount,
    orderBy: [
      {
        start_time: "desc",
      },
    ],
  });

  const { results, errors } = await PromisePool.for(jobLogs)
    .withConcurrency(2)
    .process(async (jobLog) => {
      const startEpoch = dayJs(jobLog.start_time).unix();
      const endEpoch = jobLog.end_time
        ? dayJs(jobLog.end_time).unix()
        : dayJs().unix();
      const logs = await getLokiLogs(
        `{logId="${jobLog.job_log_id}"}`,
        startEpoch,
        endEpoch,
      );

      let logText = (logs?.data?.data?.result ?? []).map((res: any) => {
        return res.values.reduce((p: any, log: any) => {
          p += `${log[1]} \n`;
          return p;
        }, "");
      });
      if (logText.length === 1) {
        logText = logText[0];
      }

      return {
        ...jobLog,
        logText,
      };
    });

  const agentResponse: any = {
    jobLogs: results,
  };

  if (errors?.length) {
    agentResponse.errors = errors.map((e) => ({
      error: e.message,
      item: e.item?.job_log_id,
    }));
    agentResponse.numberOfInitialItems = jobLogs.length;
  }
  return agentResponse;
};

export const getJobFiles = async ({
  jobId,
  jobLogId,
  limit = 10,
  offset = 0,
}: {
  jobId?: number;
  jobLogId?: string;
  limit?: number;
  offset?: number;
}) => {
  if (jobId) {
    const [cacheFiles, outputFiles] = await Promise.all([
      getJobCacheFiles({ jobId: String(jobId)!, limit, offset }),
      getJobOutputFiles({ jobId: String(jobId)!, limit, offset }),
    ]);
    return {
      cacheFiles,
      outputFiles,
    };
  } else {
    if (!jobLogId) {
      throw new McpError(
        ErrorCode.InvalidParams,
        "No jobLogId or JobId passed",
      );
    }
    const [cacheFiles, outputFiles] = await Promise.all([
      getJobLogCacheFiles({ jobLogId: jobLogId!, limit, offset }),
      getJobLogOutputFiles({ jobLogId: jobLogId!, limit, offset }),
    ]);
    return {
      cacheFiles,
      outputFiles,
    };
  }
};

export const mcpHandler = createMcpHandler(buildServer);
