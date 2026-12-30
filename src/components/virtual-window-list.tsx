import { useWindowVirtualizer } from "@tanstack/react-virtual";
import type { ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

const SERVER_ITEM_COUNT = 6;

/** A long page-level list. Only the items near the viewport are rendered. */
export function VirtualWindowList<T>({
  items,
  getKey,
  renderItem,
  estimateSize,
  overscan = 4,
  hasMore = false,
  loadingMore = false,
  onLoadMore,
}: {
  items: T[];
  getKey: (item: T) => string;
  /** Spacing between items belongs inside each item, so that it is measured with it. */
  renderItem: (item: T) => ReactNode;
  estimateSize: (item: T) => number;
  overscan?: number;
  hasMore?: boolean;
  loadingMore?: boolean;
  onLoadMore?: () => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  // Unknown until the browser has measured the page. The static list below has the same layout.
  const [scrollMargin, setScrollMargin] = useState<number | null>(null);

  const virtualizer = useWindowVirtualizer({
    count: items.length + (hasMore ? 1 : 0),
    estimateSize: (index) => (index < items.length ? estimateSize(items[index]) : 80),
    getItemKey: (index) => (index < items.length ? getKey(items[index]) : "loader"),
    overscan,
    scrollMargin: scrollMargin ?? 0,
  });

  const virtualItems = virtualizer.getVirtualItems();
  const loaderVisible = hasMore && virtualItems.some((item) => item.index === items.length);

  useLayoutEffect(() => {
    const updateMargin = () => {
      const top = containerRef.current?.getBoundingClientRect().top ?? 0;

      setScrollMargin(top + window.scrollY);
    };

    updateMargin();
    window.addEventListener("resize", updateMargin);

    return () => window.removeEventListener("resize", updateMargin);
  }, []);

  useEffect(() => {
    if (scrollMargin !== null && loaderVisible && !loadingMore) onLoadMore?.();
  }, [scrollMargin, loaderVisible, loadingMore, onLoadMore]);

  if (scrollMargin === null) {
    return (
      <div ref={containerRef}>
        {items.slice(0, SERVER_ITEM_COUNT).map((item) => (
          <div key={getKey(item)}>{renderItem(item)}</div>
        ))}
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative" style={{ height: virtualizer.getTotalSize() }}>
      {virtualItems.map((virtualItem) => (
        <div
          key={virtualItem.key}
          ref={virtualizer.measureElement}
          data-index={virtualItem.index}
          className="absolute left-0 w-full"
          style={{ top: virtualItem.start - scrollMargin }}
        >
          {virtualItem.index < items.length ? (
            renderItem(items[virtualItem.index])
          ) : (
            <div className="grid min-h-20 place-items-center text-xs text-muted" role="status">
              正在加载…
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
