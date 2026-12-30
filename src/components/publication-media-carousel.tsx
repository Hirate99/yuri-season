import useEmblaCarousel from "embla-carousel-react";
import AutoHeight from "embla-carousel-auto-height";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import type { MediaItem, PublicationAsset } from "@/domain";
import { cn } from "@/lib/ui";

type CarouselImage = {
  id: string;
  url: string;
  sourceUrl: string;
  altText: string;
  rightsStatus: PublicationAsset["rightsStatus"] | null;
  width: number | null;
  height: number | null;
};

// Tall pictures stay within one screen, with the panel filling the space beside them.
const pictureHeight = "max-h-[min(70svh,620px)]";
const figureClass = "mt-7 md:mt-8";
const panelClass =
  "overflow-hidden rounded-[16px] bg-raised ring-1 ring-black/[0.05] md:rounded-[20px]";

function MediaCaption({ image, title }: { image: CarouselImage; title: string }) {
  return (
    <figcaption className="mt-2.5 flex items-start justify-between gap-4 text-xs leading-5 text-muted">
      <span className="min-w-0">
        {image.altText !== title && <span className="mr-2 text-ink">{image.altText}</span>}
        {image.rightsStatus === "press_kit" ? "官方图片" : "图片来自原帖"}
      </span>
      <a
        className="inline-flex shrink-0 items-center gap-0.5 hover:text-accent"
        href={image.sourceUrl}
        target="_blank"
        rel="noreferrer"
      >
        图片来源
        <ArrowUpRight size={12} />
      </a>
    </figcaption>
  );
}

function SinglePublicationImage({ image, title }: { image: CarouselImage; title: string }) {
  return (
    <figure className={figureClass}>
      <img
        className={cn("block h-auto w-full object-contain select-none", panelClass, pictureHeight)}
        src={image.url}
        width={image.width ?? undefined}
        height={image.height ?? undefined}
        alt={image.altText}
        draggable={false}
        decoding="async"
        referrerPolicy="no-referrer"
      />
      <MediaCaption image={image} title={title} />
    </figure>
  );
}

export function publicationCarouselImages(
  assets: PublicationAsset[],
  media: MediaItem | null,
  fallbackAlt: string,
): CarouselImage[] {
  // The public read model supplies one preferred variant per source, in order.
  const images: CarouselImage[] = assets.map((asset) => ({
    id: asset.id,
    url: asset.url,
    sourceUrl: asset.sourceUrl,
    altText: asset.altText ?? media?.title ?? fallbackAlt,
    rightsStatus: asset.rightsStatus,
    width: asset.width,
    height: asset.height,
  }));

  if (images.length === 0 && media?.previewUrl && media.presentationMode !== "link_only") {
    images.push({
      id: media.id,
      url: media.previewUrl,
      sourceUrl: media.originalUrl,
      altText: media.title || fallbackAlt,
      rightsStatus: null,
      width: null,
      height: null,
    });
  }

  return images;
}

function MultiplePublicationImages({ images, title }: { images: CarouselImage[]; title: string }) {
  const [viewportRef, api] = useEmblaCarousel({ loop: true, align: "start" }, [AutoHeight()]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [measuredAspectRatios, setMeasuredAspectRatios] = useState<Record<string, string>>({});
  const active = images[selectedIndex] ?? images[0];

  const updateSelection = useCallback(() => {
    if (api) setSelectedIndex(api.selectedScrollSnap());
  }, [api]);

  useEffect(() => {
    if (!api) return;

    updateSelection();
    api.on("select", updateSelection).on("reInit", updateSelection);

    return () => {
      api.off("select", updateSelection).off("reInit", updateSelection);
    };
  }, [api, updateSelection]);

  useEffect(() => {
    api?.reInit();
  }, [api, measuredAspectRatios]);

  return (
    <figure className={figureClass}>
      <div className={cn("relative isolate", panelClass)}>
        <div
          className="overflow-hidden"
          ref={viewportRef}
          aria-roledescription="carousel"
          aria-label={`图片轮播，共 ${images.length} 张`}
        >
          <div className="flex touch-pan-y items-start transition-[height] duration-300 ease-out">
            {images.map((image, index) => (
              <div
                className={cn("min-w-0 flex-[0_0_100%] overflow-hidden", pictureHeight)}
                key={image.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`${index + 1} / ${images.length}`}
                style={{
                  aspectRatio:
                    image.width && image.height
                      ? `${image.width} / ${image.height}`
                      : (measuredAspectRatios[image.id] ?? "1 / 1"),
                }}
              >
                <img
                  className="block h-full w-full select-none object-contain"
                  src={image.url}
                  width={image.width ?? undefined}
                  height={image.height ?? undefined}
                  loading={index === selectedIndex ? "eager" : "lazy"}
                  alt={image.altText}
                  draggable={false}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onLoad={(event) => {
                    if (image.width && image.height) return;

                    const { naturalWidth, naturalHeight } = event.currentTarget;
                    if (!naturalWidth || !naturalHeight) return;

                    const ratio = `${naturalWidth} / ${naturalHeight}`;

                    setMeasuredAspectRatios((current) =>
                      current[image.id] === ratio ? current : { ...current, [image.id]: ratio },
                    );
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        <span
          className="absolute top-3 right-3 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm"
          aria-live="polite"
        >
          {selectedIndex + 1}/{images.length}
        </span>
        <button
          className="absolute top-1/2 left-3 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-[#202126] shadow-md transition hover:scale-105 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          type="button"
          aria-label="上一张图片"
          onClick={() => api?.scrollPrev()}
        >
          <ChevronLeft size={19} strokeWidth={2.4} />
        </button>
        <button
          className="absolute top-1/2 right-3 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-[#202126] shadow-md transition hover:scale-105 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          type="button"
          aria-label="下一张图片"
          onClick={() => api?.scrollNext()}
        >
          <ChevronRight size={19} strokeWidth={2.4} />
        </button>
        <div
          className="absolute bottom-3 left-1/2 flex -translate-x-1/2 md:hidden items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-2 backdrop-blur-sm"
          aria-label="选择图片"
        >
          {images.map((image, index) => (
            <button
              className={`size-1.5 rounded-full transition ${index === selectedIndex ? "scale-125 bg-white" : "bg-white/45 hover:bg-white/75"}`}
              key={image.id}
              type="button"
              aria-label={`查看第 ${index + 1} 张图片`}
              aria-current={index === selectedIndex ? "true" : undefined}
              onClick={() => api?.scrollTo(index)}
            />
          ))}
        </div>
      </div>

      <div
        className="scrollbar-hidden mt-2.5 hidden gap-2 overflow-x-auto p-0.5 md:flex"
        aria-label="选择图片"
      >
        {images.map((image, index) => (
          <button
            className={cn(
              "h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-raised transition",
              index === selectedIndex
                ? "ring-2 ring-accent"
                : "opacity-60 ring-1 ring-black/[0.06] hover:opacity-100",
            )}
            key={image.id}
            type="button"
            aria-label={`查看第 ${index + 1} 张图片`}
            aria-current={index === selectedIndex ? "true" : undefined}
            onClick={() => api?.scrollTo(index)}
          >
            <img
              className="h-full w-full object-cover"
              src={image.url}
              alt=""
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
            />
          </button>
        ))}
      </div>
      <MediaCaption image={active} title={title} />
    </figure>
  );
}

export function PublicationMediaCarousel({
  assets,
  media,
  fallbackAlt,
}: {
  assets: PublicationAsset[];
  media: MediaItem | null;
  fallbackAlt: string;
}) {
  const images = useMemo(
    () => publicationCarouselImages(assets, media, fallbackAlt),
    [assets, media, fallbackAlt],
  );
  if (images.length === 0) return null;
  if (images.length === 1) return <SinglePublicationImage image={images[0]} title={fallbackAlt} />;

  return <MultiplePublicationImages images={images} title={fallbackAlt} />;
}
