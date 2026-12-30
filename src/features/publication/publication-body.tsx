import { ArrowUpRight, Languages } from "lucide-react";
import { useState } from "react";
import type { PublicationDocument } from "@/domain";
import { languageName, linkParts, publicationText } from "@/lib/publication-text";
import { cn, textButton } from "@/lib/ui";

const headingClass = "text-sm font-semibold";
const translationClass = "text-base leading-8 text-ink";
const originalClass = "text-[15px] leading-[30px] text-muted xl:leading-8";
/** One column of long text, narrow enough to follow from line to line. */
const longTextClass = "max-w-[720px] md:text-[17px] md:leading-[34px]";

function Paragraph({
  children,
  className,
  lang,
  row,
}: {
  children: string;
  className: string;
  lang?: string;
  /** Only takes effect side by side, where it keeps a paragraph next to its translation. */
  row?: number;
}) {
  return (
    <p
      className={cn("wrap-anywhere whitespace-pre-wrap", className)}
      lang={lang}
      style={row ? { gridRow: row } : undefined}
    >
      {linkParts(children).map(({ text, href }, part) =>
        href ? (
          <a
            key={part}
            className="text-accent underline decoration-accent/30 underline-offset-4 hover:decoration-accent"
            href={href}
            target="_blank"
            rel="noreferrer"
          >
            {text}
          </a>
        ) : (
          text
        ),
      )}
    </p>
  );
}

function SourceNote({ children }: { children: string }) {
  return children && <span className="ml-2 text-xs font-normal text-muted">{children}</span>;
}

type BodyProps = { original: string[]; translation: string[]; lang?: string; note: string };

/** Short text: both at once, side by side where there is room. */
function ParallelText({
  original,
  translation,
  lang,
  note,
  aligned,
}: BodyProps & { aligned: boolean }) {
  const part = aligned ? "xl:contents" : "";

  return (
    <div className={cn("space-y-10", aligned && "xl:grid xl:grid-cols-2 xl:space-y-0 xl:gap-x-10")}>
      <section className={part} aria-labelledby="source-translation-heading">
        <h2
          id="source-translation-heading"
          className={cn(headingClass, "xl:col-start-1 xl:row-start-1")}
        >
          中文翻译
        </h2>
        {translation.map((paragraph, index) => (
          <Paragraph
            key={index}
            className={cn("mt-4 xl:col-start-1", translationClass)}
            row={index + 2}
          >
            {paragraph}
          </Paragraph>
        ))}
      </section>
      <section className={part} aria-labelledby="source-text-heading">
        <h2 id="source-text-heading" className={cn(headingClass, "xl:col-start-2 xl:row-start-1")}>
          来源原文
          <SourceNote>{note}</SourceNote>
        </h2>
        {original.map((paragraph, index) => (
          <Paragraph
            key={index}
            className={cn("mt-4 xl:col-start-2", originalClass)}
            lang={lang}
            row={index + 2}
          >
            {paragraph}
          </Paragraph>
        ))}
      </section>
    </div>
  );
}

/** Long text: the translation in one column, with the original under each paragraph on request. */
function LongText({
  original,
  translation,
  lang,
  note,
  aligned,
}: BodyProps & { aligned: boolean }) {
  const [comparing, setComparing] = useState(false);
  const quoteClass = cn("border-l-2 border-accent-soft pl-4", originalClass);

  return (
    <section className="max-w-[720px]" aria-labelledby="source-translation-heading">
      <header className="flex items-center justify-between gap-4">
        <h2 id="source-translation-heading" className={headingClass}>
          中文翻译
        </h2>
        <button
          type="button"
          className={textButton}
          aria-pressed={comparing}
          onClick={() => setComparing((value) => !value)}
        >
          <Languages size={14} />
          {comparing ? "收起原文" : `对照原文${note && ` · ${note}`}`}
        </button>
      </header>
      {translation.map((paragraph, index) => (
        <div key={index} className="mt-5">
          <Paragraph className={cn(translationClass, longTextClass)}>{paragraph}</Paragraph>
          {aligned && (
            <div className="mt-2" hidden={!comparing}>
              <Paragraph className={quoteClass} lang={lang}>
                {original[index]!}
              </Paragraph>
            </div>
          )}
        </div>
      ))}
      {!aligned && (
        <div className="mt-10" hidden={!comparing}>
          <h2 className={headingClass}>来源原文</h2>
          {original.map((paragraph, index) => (
            <Paragraph key={index} className={cn("mt-4", quoteClass)} lang={lang}>
              {paragraph}
            </Paragraph>
          ))}
        </div>
      )}
    </section>
  );
}

function SingleText({
  heading,
  paragraphs,
  lang,
  note,
}: {
  heading: string;
  paragraphs: string[];
  lang?: string;
  note: string;
}) {
  return (
    <section aria-labelledby="source-text-heading">
      <h2 id="source-text-heading" className={headingClass}>
        {heading}
        <SourceNote>{note}</SourceNote>
      </h2>
      {paragraphs.map((paragraph, index) => (
        <Paragraph key={index} className={cn("mt-4", translationClass, longTextClass)} lang={lang}>
          {paragraph}
        </Paragraph>
      ))}
    </section>
  );
}

export function PublicationBody({
  document,
  sourceUrl,
}: {
  document: PublicationDocument | null;
  sourceUrl: string;
}) {
  const { original, translation, aligned, long } = publicationText(document);
  const lang = document?.sourceLanguage ?? undefined;
  const note = [
    languageName(document?.sourceLanguage ?? null),
    document?.textMode === "excerpt" && "节选",
  ]
    .filter(Boolean)
    .join(" · ");

  if (!original.length && !translation.length) {
    return (
      <p className="mt-10 border-t border-line pt-5 text-sm leading-6 text-muted">
        本站只整理了中文摘要，完整内容请看
        <a
          className="ml-1 inline-flex items-center gap-0.5 font-medium text-accent"
          href={sourceUrl}
          target="_blank"
          rel="noreferrer"
        >
          来源页面
          <ArrowUpRight size={14} />
        </a>
      </p>
    );
  }

  const Bilingual = long ? LongText : ParallelText;

  return (
    <div className="mt-10 border-t border-line pt-6">
      {original.length > 0 && translation.length > 0 ? (
        <Bilingual
          original={original}
          translation={translation}
          aligned={aligned}
          lang={lang}
          note={note}
        />
      ) : original.length > 0 ? (
        <SingleText heading="来源原文" paragraphs={original} lang={lang} note={note} />
      ) : (
        <SingleText heading="中文翻译" paragraphs={translation} note="" />
      )}
    </div>
  );
}
