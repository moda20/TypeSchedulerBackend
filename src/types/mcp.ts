export enum acceptedHarnesses {
  CURSOR = "CURSOR",
  CLAUDE_CODE = "CLAUDE_CODE",
  OPENCODE = "OPENCODE",
  GEMINI = "GEMINI",
  ANTIGRAVITY = "ANTIGRAVITY",
  GENERIC = "GENERIC",
}

export const harnessLabels = {
  CURSOR: "Cursor",
  CLAUDE_CODE: "Claude code",
  OPENCODE: "opencode",
  GEMINI: "Gemini CLI",
  ANTIGRAVITY: "Antigravity",
  GENERIC: "Generic",
};
export interface harnessConf {
  name: acceptedHarnesses;
}
