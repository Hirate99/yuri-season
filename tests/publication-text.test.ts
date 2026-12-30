import { describe, expect, test } from "bun:test";
import type { PublicationDocument } from "@/domain";
import { languageName, linkParts, publicationText } from "@/lib/publication-text";

function document(publicText: string | null, publicTranslation: string | null) {
  return { publicText, publicTranslation } as PublicationDocument;
}

describe("publication text", () => {
  test("pairs paragraphs only when each has a counterpart", () => {
    expect(publicationText(document("一\n\n二", "one\n\n\ntwo"))).toEqual({
      original: ["一", "二"],
      translation: ["one", "two"],
      aligned: true,
      long: false,
    });
    expect(publicationText(document("一\n\n二", "one")).aligned).toBe(false);
    expect(publicationText(document("一", null)).aligned).toBe(false);
    expect(publicationText(null)).toEqual({
      original: [],
      translation: [],
      aligned: false,
      long: false,
    });
  });

  test("treats text as long when either language is", () => {
    expect(publicationText(document("あ".repeat(300), "短")).long).toBe(false);
    expect(publicationText(document("あ".repeat(301), "短")).long).toBe(true);
    expect(publicationText(document("短", `${"长".repeat(200)}\n\n${"长".repeat(101)}`)).long).toBe(
      true,
    );
  });

  test("links addresses without the punctuation around them", () => {
    expect(linkParts("詳細（https://www.example.com/item/1/）は。")).toEqual([
      { text: "詳細（" },
      { text: "example.com/item/1", href: "https://www.example.com/item/1/" },
      { text: "）は。" },
    ]);
    expect(linkParts("See https://example.com/a?b=1#c.")).toEqual([
      { text: "See " },
      { text: "example.com/a?b=1#c", href: "https://example.com/a?b=1#c" },
      { text: "." },
    ]);
    expect(linkParts("没有链接")).toEqual([{ text: "没有链接" }]);
  });

  test("names the language of the source", () => {
    expect(languageName("ja")).toBe("日语");
    expect(languageName("zh-CN")).toBe("中文");
    expect(languageName("fr")).toBe("fr");
    expect(languageName(null)).toBeNull();
  });
});
