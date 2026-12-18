export enum acceptedHarnesses {
  CURSOR = "CURSOR",
  CLAUDE_CODE = "CLAUDE_CODE",
  OPENCODE = "OPENCODE",
  GEMINI = "GEMINI",
  GENERIC = "GENERIC",
}

export const harnessLabels = {
  CURSOR: "Cursor",
  CLAUDE_CODE: "Claude code",
  OPENCODE: "opencode",
  GEMINI: "AntiGravity / Gemini CLI",
  GENERIC: "Generic",
};
export interface harnessConf {
  name: acceptedHarnesses;
}
