import type { EditorLabels } from "./EditorLabels.js";
import { englishLabels } from "./englishLabels.js";
import { japaneseLabels } from "./japaneseLabels.js";

/** Language the editor is shown in. */
export type Language = "en" | "ja";

/** Language to use for the browser's language, such as `ja-JP`. */
export function detectLanguage(browserLanguage: string): Language {
  return /^ja\b/i.test(browserLanguage) ? "ja" : "en";
}

/** Text of the editor in a language. */
export function getLabels(language: Language): EditorLabels {
  switch (language) {
    case "en":
      return englishLabels;
    case "ja":
      return japaneseLabels;
  }
}
