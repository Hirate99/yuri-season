import { encode } from "uqr";
import { brandMark } from "@/components/brand-mark";
import { voteYear, type Nominee } from "@/domain/annual-vote";
import { pageUrl, SITE_ORIGIN } from "@/lib/seo";
import {
  createCanvas,
  dominantHue,
  drawCentred,
  exportPng,
  fillFittedText,
  isolated,
  loadImage,
} from "./canvas";
import { coverUrl } from "./nominee";

/*
 * The first pick stands in the middle, in front and largest. The lily of the site logo ripples out
 * from behind it, in the palette closest to the covers.
 */

type Context = CanvasRenderingContext2D;
type Font = (weight: number) => (size: number) => string;
type Palette = (typeof palettes)[number];

const WIDTH = 1080;
const HEIGHT = 1620;
const MARGIN = 64;
const CENTRE = WIDTH / 2;
const QR_SIZE = 190;

/** The logo's three petals, enlarged. They meet at the origin; the bloom's middle is above it. */
const petals = [
  "M0 0C-430-70-745-345-890-825C-400-835-85-560 0 0Z",
  "M0 0C430-70 745-345 890-825C400-835 85-560 0 0Z",
  "M0 0C-330-330-310-770 0-1210C310-770 330-330 0 0Z",
];
const bloomMiddle = -500;
const rippleScales = [2.4, 1.94, 1.55, 1.22, 0.94, 0.69];

/** The site's violet and its neighbours. `hue` is the cover colour each one suits. */
const palettes = [
  {
    hue: 245,
    ground: "#35189a",
    ripples: ["#4120b0", "#4f2bc8", "#623bde", "#7d57f0", "#a583ff", "#ffb8e6"],
    text: "#fff8ea",
  },
  {
    hue: 330,
    ground: "#a3195f",
    ripples: ["#b8246c", "#cd327a", "#e14689", "#f1659d", "#ff92b8", "#ffd3bd"],
    text: "#fff8f0",
  },
  {
    hue: 30,
    ground: "#5e1a86",
    ripples: ["#702598", "#8432ab", "#9b44bd", "#b65fce", "#db87dc", "#ffc6b8"],
    text: "#fff7ee",
  },
  {
    hue: 190,
    ground: "#232c9c",
    ripples: ["#2c37b0", "#3946c6", "#4b5adb", "#6678ee", "#8fa4fd", "#e3c9ff"],
    text: "#f8f8ff",
  },
];

/** Where each pick stands, first pick first. `x` and `y` are the poster's middle. */
const posterLayouts = [
  [{ x: CENTRE, y: 822, width: 570, tilt: -2.5 }],
  [
    { x: CENTRE - 186, y: 820, width: 530, tilt: -3 },
    { x: CENTRE + 294, y: 916, width: 404, tilt: 4 },
  ],
  [
    { x: CENTRE, y: 812, width: 484, tilt: 0 },
    { x: CENTRE - 342, y: 900, width: 322, tilt: -5 },
    { x: CENTRE + 342, y: 900, width: 322, tilt: 5 },
  ],
];

function closestPalette(hue: number): Palette {
  const distance = (palette: Palette) => {
    const gap = Math.abs(palette.hue - hue);

    return Math.min(gap, 360 - gap);
  };

  return palettes.reduce((best, palette) => (distance(palette) < distance(best) ? palette : best));
}

function drawRipples(context: Context, palette: Palette) {
  const paths = petals.map((petal) => new Path2D(petal));

  context.fillStyle = palette.ground;
  context.fillRect(0, 0, WIDTH, HEIGHT);

  rippleScales.forEach((scale, index) =>
    isolated(context, () => {
      context.translate(CENTRE, 800);
      context.scale(scale, scale);
      context.translate(0, -bloomMiddle);
      context.fillStyle = palette.ripples[index];
      paths.forEach((path) => context.fill(path));
    }),
  );
}

function drawHeading(context: Context, font: Font) {
  context.textAlign = "left";
  context.font = font(800)(50);
  context.fillText("我的年度动画", MARGIN, 116);

  // Sized to span the card whatever font the visitor has.
  const year = String(voteYear);
  context.textAlign = "center";
  context.font = font(900)(100);
  const size = (100 * (WIDTH - 2 * MARGIN + 24)) / context.measureText(year).width;
  context.font = font(900)(size);
  context.fillText(year, CENTRE, 478);
}

function drawPosters(context: Context, covers: (HTMLImageElement | null)[]) {
  const places = posterLayouts[covers.length - 1];

  // Last pick first, so the first pick ends up in front.
  [...covers.keys()].reverse().forEach((index) => {
    const { x, y, width, tilt } = places[index];

    isolated(context, () => {
      context.translate(x, y);
      context.rotate((tilt * Math.PI) / 180);
      drawCentred(context, covers[index], { width, radius: 16, shadow: "#14053f80" });
    });
  });
}

function drawTitles(context: Context, font: Font, [first, ...others]: Nominee[]) {
  const top = 1338 - others.length * 16;

  context.textAlign = "left";
  fillFittedText(context, first.title, MARGIN, top, {
    font: font(900),
    size: 62,
    smallest: 34,
    maxWidth: WIDTH - 2 * MARGIN,
  });

  others.forEach((item, index) =>
    fillFittedText(context, item.title, MARGIN, top + 78 + index * 54, {
      font: font(700),
      size: 36,
      smallest: 25,
      maxWidth: WIDTH - 2 * MARGIN - QR_SIZE - 40,
    }),
  );
}

/** The site's mark in outline, in the colour of the address beside it. */
function drawSignature(context: Context, font: Font, palette: Palette) {
  const baseline = HEIGHT - MARGIN - 8;

  isolated(context, () => {
    // The mark fills 14 to 50 across and ends at 52 in its 64-unit box.
    context.translate(MARGIN, baseline + 4);
    context.scale(1.4, 1.4);
    context.translate(-13, -52);
    context.strokeStyle = palette.text;
    context.lineWidth = 3.4;
    context.lineCap = "round";
    context.lineJoin = "round";
    Object.values(brandMark).forEach((path) => context.stroke(new Path2D(path)));
  });

  context.textAlign = "left";
  context.font = font(700)(38);
  context.fillText(new URL(SITE_ORIGIN).host, MARGIN + 68, baseline - 6);
}

function drawQrCode(context: Context, palette: Palette) {
  const { data, size } = encode(pageUrl(`/vote/${voteYear}`), { ecc: "M", border: 2 });
  const left = WIDTH - MARGIN - QR_SIZE;
  const top = HEIGHT - MARGIN - QR_SIZE;

  // Whole pixels per module keep the edges sharp for scanners.
  const { canvas, context: code } = createCanvas(size * 8, size * 8);
  code.fillStyle = palette.text;
  code.fillRect(0, 0, canvas.width, canvas.height);
  code.fillStyle = palette.ground;
  data.forEach((row, y) =>
    row.forEach((dark, x) => {
      if (dark) code.fillRect(x * 8, y * 8, 8, 8);
    }),
  );

  isolated(context, () => {
    context.beginPath();
    context.roundRect(left, top, QR_SIZE, QR_SIZE, 14);
    context.clip();
    context.drawImage(canvas, left, top, QR_SIZE, QR_SIZE);
  });
}

/** Draws the visitor's picks as a PNG, entirely in the browser. */
export async function drawShareCard(picks: Nominee[]): Promise<Blob> {
  const covers = await Promise.all(picks.map((item) => loadImage(coverUrl(item))));
  const hue = dominantHue(
    covers.filter((cover) => cover !== null),
    palettes[0].hue,
  );
  const palette = closestPalette(hue);
  const { canvas, context } = createCanvas(WIDTH, HEIGHT);
  const { fontFamily } = getComputedStyle(document.body);
  const font: Font = (weight) => (size) => `${weight} ${size}px ${fontFamily}`;

  drawRipples(context, palette);
  context.fillStyle = palette.text;
  drawHeading(context, font);
  drawPosters(context, covers);
  drawTitles(context, font, picks);
  drawSignature(context, font, palette);
  drawQrCode(context, palette);

  return exportPng(canvas);
}
