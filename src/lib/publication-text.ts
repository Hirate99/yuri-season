import type { PublicationDocument } from "@/domain";

const languageNames: Record<string, string> = {
  ja: "日语",
  en: "英语",
  ko: "韩语",
  zh: "中文",
};

export function languageName(code: string | null): string | null {
  if (!code) return null;

  return languageNames[code.split("-")[0]!.toLowerCase()] ?? code;
}

export function paragraphs(value: string | null | undefined): string[] {
  return (value ?? "")
    .split(/\n{2,}/u)
    .map((part) => part.trim())
    .filter(Boolean);
}

export type PublicationText = {
  original: string[];
  translation: string[];
  /** Whether each paragraph has its counterpart, so that the two can stand side by side. */
  aligned: boolean;
  /** Too long to read in two narrow columns. */
  long: boolean;
};

/** About twelve lines in each column. */
const PARALLEL_CHARACTERS = 300;

function characters(parts: string[]): number {
  return parts.reduce((total, part) => total + part.length, 0);
}

export function publicationText(document: PublicationDocument | null): PublicationText {
  const original = paragraphs(document?.publicText);
  const translation = paragraphs(document?.publicTranslation);

  return {
    original,
    translation,
    aligned: original.length > 0 && original.length === translation.length,
    long: Math.max(characters(original), characters(translation)) > PARALLEL_CHARACTERS,
  };
}

export type TextPart = { text: string; href?: string };

/** Finds the web addresses in plain text. */
export function linkParts(text: string): TextPart[] {
  const parts: TextPart[] = [];
  let end = 0;

  for (const match of text.matchAll(/https?:\/\/[\w\-.~:/?#[\]@!$&'()*+,;=%]+/gu)) {
    // Closing punctuation belongs to the sentence.
    const href = match[0].replace(/[).,;:!?'\]]+$/u, "");
    if (match.index > end) parts.push({ text: text.slice(end, match.index) });

    parts.push({ text: href.replace(/^https?:\/\/(?:www\.)?/u, "").replace(/\/$/u, ""), href });
    end = match.index + href.length;
  }

  if (end < text.length) parts.push({ text: text.slice(end) });

  return parts;
}
