import {
  getConfigWithDBEncryptionStatus,
  ObjectifyFlattenedProperties,
} from "@config/config.service";
import { getEvents } from "@repositories/events";
import {
  getFilteredJobs,
  getJobRuns,
  jobActionExecution,
} from "@repositories/jobs";
import { getJobFiles, getLatestJobRunsLogs } from "@repositories/mcp/mcp";
import { jobActions, JobEventTypes } from "@typesDef/models/job";
import dayJs from "@utils/dayJs";
import { defineTool } from "@utils/mcpUtils";
import { stringify } from "@utils/serializationUtils";
import z from "zod";

export const JobListingTool = defineTool({
  name: "jobFilter",
  title: "List jobs with filters",
  description:
    "Send a selection of acceptable filters to get a list of corresponding jobs, jobs will only have the job data along side some metrics",
  annotations: { readOnlyHint: true },
  inputSchema: {
    name: z
      .string()
      .optional()
      .describe("exact job name or proper Regex")
      .transform((v) => (v ? { value: v, type: "regex" } : undefined)),
    consumer: z
      .string()
      .optional()
      .describe("exact job consumer file name or proper Regex")
      .transform((v) => (v ? { value: v, type: "regex" } : undefined)),
    cronSetting: z
      .string()
      .optional()
      .describe("exact job cron setting or proper Regex")
      .transform((v) => (v ? { value: v, type: "regex" } : undefined)),
    averageTime: z
      .object({
        value: z
          .union([z.coerce.number(), z.string()])
          .optional()
          .describe("The unique value for types other than between"),
        type: z.enum(["exact", "regex", "between"]),
        value1: z.coerce
          .number()
          .optional()
          .describe("lesser value for between type"),
        value2: z.coerce
          .number()
          .optional()
          .describe("higher value for between type"),
      })
      .optional()
      .describe("averageTime typeValue object"),
    latestRun: z
      .object({
        type: z.string("between"),
        value1: z
          .string()
          .optional()
          .describe("lesser date value for between type"),
        value2: z
          .string()
          .optional()
          .describe("higher date value for between type"),
      })
      .optional()
      .describe("latestRun date compare object"),
    status: z
      .enum(["STOPPED", "STARTED"])
      .array()
      .optional()
      .describe("An array of statuses "),
    isRunning: z
      .boolean()
      .optional()
      .describe("jobs with running instances, minimum 1 instance"),
    sorting: z
      .array(
        z.object({
          id: z.string().describe("column to sort over"),
          desc: z.boolean().describe("true if sorting desc false if asc"),
        }),
      )
      .optional(),
    jobIds: z
      .array(z.coerce.number())
      .optional()
      .describe("A list of job ids to hard filter on"),
  },
  handler: async (inputObject) => {
    return {
      content: [
        {
          type: "text",
          text: stringify(await getFilteredJobs(inputObject)) ?? "",
        },
      ],
    };
  },
});

export const JobPreviousRuns = defineTool({
  name: "JobPreviousRuns",
  title: "List jobs Previous runs",
  description:
    "Send a selection of acceptable filters to get a list of previous job runs based on the passed jobId",
  annotations: { readOnlyHint: true },
  inputSchema: {
    jobId: z.string().describe("exact jobId to get the previous runs info for"),
    limit: z.coerce
      .number()
      .optional()
      .describe("Pagination attribute : limit. per page number of items"),
    offset: z.coerce
      .number()
      .optional()
      .describe("Pagination attribute : offset. number of items to skip "),
  },
  handler: async (inputObject) => {
    return {
      content: [
        {
          type: "text",
          text: stringify(await getJobRuns(inputObject)) ?? "",
        },
      ],
    };
  },
});

export const JobLatestRunLogs = defineTool({
  name: "JobLatestRunLogs",
  title: "List logs of previous runs of a specific job",
  description: "returns a list of logs for the latest Number of job runs",
  annotations: { readOnlyHint: true },
  inputSchema: {
    jobId: z.coerce
      .number()
      .describe("exact jobId to get the previous runs info for"),
    latestCount: z.coerce
      .number()
      .optional()
      .default(5)
      .describe("number of previous jobs toi get starting with latest"),
  },
  handler: async (inputObject) => {
    return {
      content: [
        {
          type: "text",
          text: stringify(await getLatestJobRunsLogs(inputObject)) ?? "",
        },
      ],
    };
  },
});

export const getJobFileOutputs = defineTool({
  name: "JobFileOutputs",
  title: "List output and cache files of a job",
  description:
    "returns the cache and output files of a job, or of a specific run, with pagination",
  annotations: { readOnlyHint: true },
  inputSchema: {
    jobId: z.coerce
      .number()
      .optional()
      .describe("The jobId too get all existing output files"),
    jobLogId: z
      .string()
      .optional()
      .describe("exact jobLogId to get the files outputted in a specific run"),
    limit: z.coerce
      .number()
      .optional()
      .describe("Pagination attribute : limit. per page number of items"),
    offset: z.coerce
      .number()
      .optional()
      .describe("Pagination attribute : offset. number of items to skip "),
  },
  handler: async (inputObject) => {
    return {
      content: [
        {
          type: "text",
          text: stringify(await getJobFiles(inputObject)) ?? "",
        },
      ],
    };
  },
});

export const executeJobAction = defineTool({
  name: "executeJobAction",
  title: "Execute a set of actions on Jobs",
  description:
    "Takes the action and the targetJobId or a config file and return the action result status or error. " +
    "actions can be execute w/wo extra params, start/stop, update, delete, refresh job file.",
  annotations: { readOnlyHint: false },
  inputSchema: {
    jobId: z.coerce
      .number()
      .describe("The jobId too get all existing output files"),
    action: z
      .enum(jobActions)
      .describe("exact jobLogId to get the files outputted in a specific run"),
    config: z
      .object({
        name: z.string(),
        param: z
          .string()
          .optional()
          .describe(
            "job param as a no-space stringified json. the param CAN BE SENT ALONE WHEN EXECUTING WITH PARAM",
          ),
        consumer: z.string(),
        cronSetting: z.string(),
      })
      .optional()
      .describe(
        "An object to use for creating a new or update a job and when executing with params only",
      ),
  },
  handler: async (inputObject) => {
    return {
      content: [
        {
          type: "text",
          text:
            stringify(
              await jobActionExecution(inputObject.action, inputObject.jobId, {
                config: inputObject.config,
              }),
            ) ?? "",
        },
      ],
    };
  },
});

export const readSafeServerConfiguration = defineTool({
  name: "readSafeServerConfiguration",
  title: "Read a safe version of the server configuration",
  description:
    "Returns a JSON formatted server configuration. Server configuration doesn't include any clear text tokens or any field marked as sensitive",
  annotations: { readOnlyHint: true },
  inputSchema: {},
  handler: async () => {
    const jsonConfig = ObjectifyFlattenedProperties(
      await getConfigWithDBEncryptionStatus({
        encryptedValues: false,
        withJobHiddenProperties: false,
        onlyMirroredValues: false,
        returnNotificationServiceConfig: true,
      }),
      (v) => v?.value ?? v,
    );
    return {
      content: [
        {
          type: "text",
          text: stringify(jsonConfig) ?? "",
        },
      ],
    };
  },
});

export const getJobEvents = defineTool({
  name: "getJobEvents",
  title: "Get a list of events per job, with pagination and list of filters",
  description:
    "Returns a list of events for a job or for individual job run, pass the ids, filter by type and pagination with limit and offset",
  annotations: { readOnlyHint: true },
  inputSchema: {
    type: z
      .array(z.enum(JobEventTypes))
      .optional()
      .describe("An array of event types to filter on"),
    job_log_id: z
      .string()
      .optional()
      .describe("exact jobLogId to get the events of a specific run"),
    job_id: z
      .array(z.coerce.number())
      .optional()
      .describe("A list of job ids to get the events for")
      .transform((v) => v?.map(String)),
    unhandled: z
      .boolean()
      .optional()
      .describe("return only events that have not been handled yet"),
    dateFrom: z
      .string()
      .refine((v) => dayJs(v).isValid(), "Invalid date")
      .transform((v) => dayJs(v).toISOString())
      .optional()
      .describe(
        "lesser date value for the event creation date filter, utc format",
      ),
    dateTo: z
      .string()
      .optional()
      .refine((input) => dayJs(input).isValid())
      .describe(
        "higher date value for the event creation date filter, utc format",
      ),
    limit: z.coerce
      .number()
      .int()
      .default(10)
      .optional()
      .describe(
        "Pagination attribute : limit. per page number of items, negative values return from last. default 10",
      ),
    offset: z.coerce
      .number()
      .int()
      .min(0)
      .optional()
      .describe("Pagination attribute : offset. number of items to skip "),
  },
  handler: async (inputObject) => {
    return {
      content: [
        {
          type: "text",
          text: stringify(await getEvents(inputObject)) ?? "",
        },
      ],
    };
  },
});
