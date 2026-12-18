import config from "@config/config";
import { acceptedHarnesses, harnessConf, harnessLabels } from "@typesDef/mcp";
import { stringify } from "@utils/serializationUtils";

export const harnessConfigPath = {
  [acceptedHarnesses.CLAUDE_CODE]: "~/.claude.json",
  [acceptedHarnesses.GEMINI]: "~/.gemini/settings.json",
  [acceptedHarnesses.OPENCODE]: "~/.config/opencode/opencode.json",
  [acceptedHarnesses.GENERIC]: "<Depends on your harness>",
  [acceptedHarnesses.CURSOR]: "~/.cursor/mcp.json",
};
export function getInstallObjectsForHarnesses(harnessConfig: harnessConf) {
  const mcpUrl = `${config.get("appServerDomain")}/mcp`;
  const jsonConfig: any = {
    mcpServers: {
      typeScheduler: {
        type: "http",
        url: mcpUrl,
        headers: {
          Authorization: "{YOUR_API_TOKEN}",
        },
      },
    },
  };

  switch (harnessConfig.name) {
    case acceptedHarnesses.CLAUDE_CODE: {
      return jsonConfig;
    }
    case acceptedHarnesses.CURSOR: {
      delete jsonConfig.mcpServers.typeScheduler.type;
      break;
    }
    case acceptedHarnesses.GEMINI: {
      delete jsonConfig.mcpServers.typeScheduler.type;
      jsonConfig.mcpServers.typeScheduler.httpUrl =
        jsonConfig.mcpServers.typeScheduler.url;
      delete jsonConfig.mcpServers.typeScheduler.url;
      break;
    }
    case acceptedHarnesses.OPENCODE:
    case acceptedHarnesses.GENERIC: {
      return {
        mcp: {
          servers: {
            typeScheduler: {
              ...jsonConfig.mcpServers.typeScheduler,
              type: "remote",
              oauth: false,
            },
          },
        },
      };
    }
  }
  return jsonConfig;
}

export function getHarnessLabelList() {
  return Object.values(acceptedHarnesses).map((e) => {
    return {
      label: harnessLabels[e],
      value: e,
    };
  });
}

export function getHarnessMCPInstall(harnessConfig: harnessConf) {
  return {
    configPath: harnessConfigPath[harnessConfig.name],
    jsonMCP: stringify(getInstallObjectsForHarnesses(harnessConfig), null, 4),
  };
}
