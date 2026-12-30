import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { AnimeOption } from "@/domain";
import { EmptyState } from "@/components/empty-state";
import { RssSubscribe } from "@/components/rss-subscribe";
import { AnimeCombobox } from "@/components/anime-combobox";
import { FilterList } from "@/components/filter-list";
import { VirtualWindowList } from "@/components/virtual-window-list";
import { FeedDay } from "@/features/feed/feed-day";
import { useViewerTimeZone } from "@/hooks/use-viewer-timezone";
import { groupFeedByDay } from "@/lib/feed-days";
import { useInfiniteQuery } from "@tanstack/react-query";
import { feedOptions } from "@/lib/queries";
import { feedFilters, feedQuery, type FeedSearch } from "@/lib/feed-search";
import { page, textButton } from "@/lib/ui";

export function FeedPage({
  animeOptions,
  search,
  refreshing,
  onSearch,
}: {
  animeOptions: AnimeOption[];
  search: FeedSearch;
  refreshing: boolean;
  onSearch: (search: FeedSearch) => void;
}) {
  const [query, setQuery] = useState(search.q ?? "");

  useEffect(() => setQuery(search.q ?? ""), [search.q]);

  const request = feedQuery(search);

  return (
    <div className={page}>
      <header className="mb-3 grid md:mb-6 gap-3 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center sm:gap-6">
        <h1 className="page-title !mt-0">情报</h1>
        <form
          className="flex h-10 w-full items-center gap-2 justify-self-end rounded-xl bg-raised pl-4 focus-within:bg-white focus-within:ring-2 focus-within:ring-accent-soft sm:max-w-64 lg:max-w-[264px]"
          onSubmit={(event) => {
            event.preventDefault();
            onSearch({ ...search, q: query.trim() || undefined });
          }}
        >
          <input
            className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted md:text-sm"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              if (!event.target.value) onSearch({ ...search, q: undefined });
            }}
            placeholder="搜索情报"
            aria-label="搜索情报"
            type="search"
            maxLength={120}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="search"
          />
          <button
            className="grid size-10 shrink-0 place-items-center text-accent"
            type="submit"
            aria-label="搜索"
          >
            <Search size={18} />
          </button>
        </form>
      </header>

      <section
        className="min-w-0 lg:grid lg:grid-cols-[minmax(0,1fr)_264px] lg:gap-x-12"
        aria-label="情报列表"
        aria-busy={refreshing}
      >
        <div className="sticky top-15 z-20 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-1 bg-white py-2 md:top-16 md:gap-4 md:py-2 lg:top-24 lg:col-start-2 lg:row-start-1 lg:block lg:self-start lg:rounded-[24px] lg:bg-raised lg:p-4">
          <FilterList
            label="筛选动态"
            options={feedFilters}
            value={search.category ?? "all"}
            onChange={(category) =>
              onSearch({ ...search, category: category === "all" ? undefined : category })
            }
          />
          <div className="flex items-center justify-end md:gap-2 lg:mt-4 lg:flex-wrap lg:justify-between lg:border-t lg:border-line lg:pt-4">
            <div className="w-10 min-w-0 md:w-44 lg:w-full">
              <AnimeCombobox
                compact
                anime={animeOptions}
                value={search.anime ?? ""}
                onChange={(anime) => onSearch({ ...search, anime: anime || undefined })}
              />
            </div>
            {(search.anime || search.q || search.category) && (
              <button
                className="h-10 shrink-0 text-xs font-semibold text-accent lg:order-1 lg:px-3"
                onClick={() => onSearch({})}
              >
                重置
              </button>
            )}
            <span
              aria-hidden="true"
              className="hidden h-4 w-px shrink-0 bg-line md:block lg:hidden"
            />
            <RssSubscribe
              key={JSON.stringify(search)}
              search={search}
              animeTitle={animeOptions.find((anime) => anime.slug === search.anime)?.titleZh}
            />
          </div>
        </div>
        <div className="min-w-0 pt-3 lg:col-start-1 lg:row-start-1 lg:pt-1">
          {search.anime && (
            <p className="mb-4 text-xs text-accent lg:hidden">
              作品：
              {animeOptions.find((anime) => anime.slug === search.anime)?.titleZh ?? search.anime}
            </p>
          )}
          <FeedResults key={JSON.stringify(request)} search={search} refreshing={refreshing} />
        </div>
      </section>
    </div>
  );
}

function FeedResults({ search, refreshing }: { search: FeedSearch; refreshing: boolean }) {
  const feed = useInfiniteQuery(feedOptions(search));
  const timeZone = useViewerTimeZone() ?? "Asia/Tokyo";
  const [now] = useState(() => new Date());

  const items = useMemo(() => {
    const seen = new Set<string>();

    return (feed.data?.pages.flatMap((page) => page.items) ?? []).filter((item) => {
      if (seen.has(item.id)) return false;

      seen.add(item.id);

      return true;
    });
  }, [feed.data]);

  const days = useMemo(() => groupFeedByDay(items, timeZone), [items, timeZone]);

  const loadMore = () => {
    if (feed.hasNextPage && !feed.isFetching) void feed.fetchNextPage();
  };

  return (
    <>
      <p className="sr-only" role="status">
        {refreshing ? "加载中" : ""}
      </p>
      <VirtualWindowList
        items={days}
        getKey={(day) => day.key}
        renderItem={(day) => <FeedDay day={day} timeZone={timeZone} now={now} />}
        estimateSize={(day) => 40 + day.items.length * 205}
        overscan={1}
        hasMore={!refreshing && !feed.error && feed.hasNextPage}
        loadingMore={feed.isFetchingNextPage}
        onLoadMore={loadMore}
      />
      {items.length === 0 && <EmptyState title="暂无匹配的情报" />}
      {feed.error && (
        <div className="mt-4 space-y-3">
          <EmptyState title="加载失败" detail={feed.error.message} />
          <button
            className={textButton}
            type="button"
            onClick={() => {
              if (feed.isFetchNextPageError) loadMore();
              else void feed.refetch();
            }}
          >
            重试
          </button>
        </div>
      )}
    </>
  );
}
