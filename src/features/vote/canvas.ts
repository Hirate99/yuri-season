/** Small drawing helpers for the share card. Nothing here knows about votes. */

/** Resolves to null when the picture cannot be read, so one bad cover never blocks the card. */
export async function loadImage(src: string): Promise<HTMLImageElement | null> {
  const image = new Image();
  // Without cross-origin access the canvas could be drawn but not exported.
  image.crossOrigin = "anonymous";
  image.referrerPolicy = "no-referrer";
  image.src = src;

  try {
    await image.decode();

    return image;
  } catch {
    return null;
  }
}

export function createCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is unavailable.");
  context.imageSmoothingQuality = "high";

  return { canvas, context };
}

export function exportPng(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Canvas export failed."))),
      "image/png",
    ),
  );
}

/** Runs the drawing and restores every canvas setting it changed. */
export function isolated(context: CanvasRenderingContext2D, draw: () => void) {
  context.save();
  draw();
  context.restore();
}

/** Draws the whole picture around the origin, rounded and with a shadow. A missing one stays blank. */
export function drawCentred(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement | null,
  { width: widest, radius, shadow }: { width: number; radius: number; shadow: string },
) {
  const { naturalWidth, naturalHeight } = image ?? { naturalWidth: 5, naturalHeight: 7 };
  const scale = Math.min(widest / naturalWidth, (widest * 1.5) / naturalHeight);
  const [width, height] = [naturalWidth * scale, naturalHeight * scale];

  isolated(context, () => {
    context.beginPath();
    context.roundRect(-width / 2, -height / 2, width, height, radius);
    context.shadowColor = shadow;
    context.shadowBlur = 60;
    context.shadowOffsetY = 24;
    context.fillStyle = "#ffffff";
    context.fill();
    context.shadowColor = "transparent";
    context.clip();
    if (image) context.drawImage(image, -width / 2, -height / 2, width, height);
  });
}

/** Shrinks the text down to `smallest`, then cuts it with an ellipsis if it still does not fit. */
export function fillFittedText(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  {
    font,
    size,
    smallest,
    maxWidth,
  }: { font: (size: number) => string; size: number; smallest: number; maxWidth: number },
) {
  let fitted = size;
  context.font = font(fitted);

  while (fitted > smallest && context.measureText(text).width > maxWidth) {
    fitted -= 1;
    context.font = font(fitted);
  }

  const characters = [...text];
  let line = text;

  while (characters.length && context.measureText(line).width > maxWidth) {
    characters.pop();
    line = `${characters.join("").trimEnd()}…`;
  }

  context.fillText(line, x, y);
}

/** The hue, in degrees, that carries the most colour across all pictures. */
export function dominantHue(images: HTMLImageElement[], fallback: number): number {
  if (!images.length) return fallback;

  const size = 24;
  const { context } = createCanvas(size * images.length, size);
  images.forEach((image, index) => context.drawImage(image, index * size, 0, size, size));

  const { data } = context.getImageData(0, 0, size * images.length, size);
  const weights = new Array<number>(24).fill(0);

  for (let offset = 0; offset < data.length; offset += 4) {
    const [red, green, blue] = data.subarray(offset, offset + 3);
    const most = Math.max(red, green, blue);
    const chroma = most - Math.min(red, green, blue);
    if (!chroma) continue;

    const sector =
      most === red
        ? (green - blue) / chroma + 6
        : most === green
          ? (blue - red) / chroma + 2
          : (red - green) / chroma + 4;
    // Squared, so skin and paper tones do not outvote the actual colours.
    weights[Math.floor((sector % 6) * 4) % 24] += chroma ** 2;
  }

  return (weights.indexOf(Math.max(...weights)) + 0.5) * 15;
}
