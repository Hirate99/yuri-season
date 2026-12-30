import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { useCombobox } from "downshift";
import { Search, X } from "lucide-react";
import { useRef, useState } from "react";
import type { WorkOption } from "@/domain";
import { bangumiCoverUrl } from "@/lib/media-url";
import { loadWorkOptions } from "@/lib/public-loaders";
import { cn } from "@/lib/ui";
import { CoverImage } from "./cover-image";

function matches(work: WorkOption, query: string): boolean {
  const normalized = query.trim().toLocaleLowerCase();

  return [work.titleZh, work.titleJa, work.titleEn].some((title) =>
    title?.toLocaleLowerCase().includes(normalized),
  );
}

/** Finds any indexed work, from every season, from any page. */
export function WorkSearch() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-label="搜索作品"
        title="搜索作品"
        onClick={() => {
          setOpen(true);
          dialog.current?.showModal();
        }}
        className="grid size-10 place-items-center rounded-full text-muted transition-colors hover:bg-raised hover:text-accent"
      >
        <Search size={18} />
      </button>
      <dialog
        ref={dialog}
        aria-label="搜索作品"
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="mx-auto mt-[max(4rem,10dvh)] w-[min(92vw,520px)] rounded-2xl bg-white text-ink shadow-xl backdrop:bg-black/35"
      >
        {open && <WorkSearchPanel onClose={() => dialog.current?.close()} />}
      </dialog>
    </>
  );
}

function WorkSearchPanel({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const works = useQuery({
    queryKey: ["works"],
    queryFn: loadWorkOptions,
    staleTime: 10 * 60_000,
  });

  const results = (works.data ?? []).filter((work) => matches(work, query));

  const { getInputProps, getItemProps, getMenuProps, highlightedIndex } = useCombobox({
    isOpen: true,
    items: results,
    inputValue: query,
    selectedItem: null,
    initialHighlightedIndex: 0,
    defaultHighlightedIndex: 0,
    // Leaving the field must not open the highlighted work.
    stateReducer: (state, { type, changes }) =>
      type === useCombobox.stateChangeTypes.InputBlur ? state : changes,
    itemToString: (work) => work?.titleZh ?? "",
    onSelectedItemChange: ({ selectedItem }) => {
      if (!selectedItem) return;

      onClose();
      void navigate({ to: "/anime/$slug", params: { slug: selectedItem.slug } });
    },
  });

  return (
    <div className="flex max-h-[min(70dvh,560px)] flex-col">
      <div className="flex items-center gap-3 border-b border-line px-4">
        <Search size={18} className="shrink-0 text-muted" />
        <input
          {...getInputProps({
            // Downshift reports typing too late to keep the caret in place.
            onChange: (event) => setQuery(event.currentTarget.value),
            onKeyDown: (event) => {
              // Escape belongs to the dialog.
              if (event.key === "Escape")
                Object.assign(event.nativeEvent, { preventDownshiftDefault: true });
            },
          })}
          autoFocus
          aria-label="搜索作品"
          placeholder="中文、日文或英文片名"
          type="text"
          maxLength={120}
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="search"
          className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted"
        />
        <button
          type="button"
          aria-label="关闭搜索"
          onClick={onClose}
          className="grid size-9 shrink-0 place-items-center rounded-full text-muted hover:bg-raised"
        >
          <X size={18} />
        </button>
      </div>
      <ul
        {...getMenuProps({ "aria-label": "作品" })}
        className="min-h-0 flex-1 overflow-y-auto p-2"
      >
        {results.map((work, index) => (
          <li
            key={work.id}
            {...getItemProps({ item: work, index })}
            className={cn(
              "flex cursor-pointer items-center gap-3 rounded-xl p-2",
              index === highlightedIndex && "bg-accent-soft/60",
            )}
          >
            <CoverImage
              className="aspect-[3/4] w-9 shrink-0 rounded"
              src={bangumiCoverUrl(work.coverUrl, 100)}
              alt=""
              fallback={<span />}
            />
            <span className="min-w-0">
              <strong className="block truncate text-sm font-semibold">{work.titleZh}</strong>
              <span className="mt-0.5 block truncate text-xs text-muted">
                {work.seasonLabel} · {work.titleJa}
              </span>
            </span>
          </li>
        ))}
        {!results.length && (
          <li className="px-3 py-8 text-center text-sm text-muted" role="status">
            {works.isPending
              ? "正在加载…"
              : works.isError
                ? "加载失败，请稍后再试。"
                : "没有匹配的作品"}
          </li>
        )}
      </ul>
      {query.trim() && (
        <Link
          to="/feed"
          search={{ q: query.trim() }}
          onClick={onClose}
          className="truncate border-t border-line px-5 py-3 text-sm font-medium text-accent hover:bg-raised"
        >
          在情报中搜索「{query.trim()}」
        </Link>
      )}
    </div>
  );
}
