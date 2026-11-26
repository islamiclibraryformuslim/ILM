import { chromium } from "@playwright/test";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sourcePath = resolve(root, "src/lib/brand/noor-mark.ts");
const source = readFileSync(sourcePath, "utf8");
const constantNames = [
  "NOOR_MARK_VIEWBOX",
  "NOOR_MARK_ICON_RADIUS",
  "NOOR_MARK_OUTER",
  "NOOR_MARK_SIDE_LEFT",
  "NOOR_MARK_SIDE_RIGHT",
  "NOOR_MARK_INNER",
  "NOOR_MARK_STAR",
  "NOOR_MARK_BOOK_LEFT",
  "NOOR_MARK_BOOK_RIGHT",
  "NOOR_MARK_BOOK_SPINE",
  "NOOR_MARK_BOOK_STROKE_WIDTH",
  "NOOR_MARK_PALETTE",
];

function constant(name) {
  const match = source.match(new RegExp(`export const ${name} = ([\\s\\S]*?);`));
  if (!match) throw new Error(`Missing canonical constant: ${name}`);
  return JSON.parse(match[1].trim());
}

const mark = Object.fromEntries(constantNames.map((name) => [name, constant(name)]));
const palette = mark.NOOR_MARK_PALETTE;
const fontBase64 = readFileSync(resolve(root, "node_modules/geist/dist/fonts/geist-sans/Geist-Variable.woff2")).toString("base64");
const fontCss = `@font-face{font-family:Geist;src:url(data:font/woff2;base64,${fontBase64}) format("woff2");font-style:normal;font-weight:100 900}`;

const outputs = [];

function writeSvg(relativePath, width, height, label, body, viewBox = `0 0 ${width} ${height}`) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${viewBox}" role="img" aria-label="${label}">\n${body}\n</svg>\n`;
  const absolutePath = resolve(root, relativePath);
  mkdirSync(dirname(absolutePath), { recursive: true });
  writeFileSync(absolutePath, svg);
  outputs.push(relativePath);
  return relativePath;
}

function symbolGroup({ architecture, book, transform = "" }) {
  const transformAttribute = transform ? ` transform="${transform}"` : "";
  return `  <g${transformAttribute}>
    <path d="${mark.NOOR_MARK_OUTER}" fill="${architecture}"/>
    <path d="${mark.NOOR_MARK_SIDE_LEFT}" fill="${architecture}"/>
    <path d="${mark.NOOR_MARK_SIDE_RIGHT}" fill="${architecture}"/>
    <path d="${mark.NOOR_MARK_INNER}" fill="${architecture}"/>
    <path d="${mark.NOOR_MARK_STAR}" fill="${architecture}"/>
    <path d="${mark.NOOR_MARK_BOOK_LEFT}" fill="${book}" stroke="${architecture}" stroke-width="${mark.NOOR_MARK_BOOK_STROKE_WIDTH}" stroke-linejoin="round"/>
    <path d="${mark.NOOR_MARK_BOOK_RIGHT}" fill="${book}" stroke="${architecture}" stroke-width="${mark.NOOR_MARK_BOOK_STROKE_WIDTH}" stroke-linejoin="round"/>
    <path d="${mark.NOOR_MARK_BOOK_SPINE}" fill="none" stroke="${architecture}" stroke-width="${mark.NOOR_MARK_BOOK_STROKE_WIDTH}" stroke-linecap="round"/>
  </g>`;
}

function symbolTile() {
  return `  <rect width="64" height="64" rx="${mark.NOOR_MARK_ICON_RADIUS}" fill="${palette.forest}"/>
${symbolGroup({ architecture: palette.gold, book: palette.ivory })}`;
}

function symbolTransparent() {
  return symbolGroup({ architecture: palette.gold, book: palette.ivory });
}

function symbolMonochrome(transform = "") {
  return symbolGroup({ architecture: palette.charcoal, book: palette.charcoal, transform });
}

function wordmark({ x, y, size, fill, anchor = "start", tagline, taglineSize, taglineFill }) {
  return `  <text x="${x}" y="${y}" text-anchor="${anchor}" fill="${fill}" font-family="Geist, sans-serif" font-size="${size}" font-weight="600">Noor</text>
  <text x="${x}" y="${tagline}" text-anchor="${anchor}" fill="${taglineFill}" font-family="Geist, sans-serif" font-size="${taglineSize}" font-weight="500">Knowledge and light</text>`;
}

function generateSvgSources() {
  writeSvg("src/app/icon.svg", 64, 64, "App symbol", symbolTile(), mark.NOOR_MARK_VIEWBOX);
  writeSvg("public/brand/logo/noor-mark-light.svg", 64, 64, "Noor symbol", symbolTile(), mark.NOOR_MARK_VIEWBOX);
  writeSvg("public/brand/logo/noor-mark-dark.svg", 64, 64, "Noor symbol", symbolTransparent(), mark.NOOR_MARK_VIEWBOX);
  writeSvg("public/brand/logo/noor-mark-monochrome.svg", 64, 64, "Noor symbol", symbolMonochrome(), mark.NOOR_MARK_VIEWBOX);

  writeSvg(
    "public/brand/logo/noor-logo-primary.svg",
    720,
    400,
    "Noor primary logo",
    `  <rect width="720" height="400" rx="32" fill="${palette.forest}"/>
${symbolGroup({ architecture: palette.gold, book: palette.ivory, transform: "translate(264 48) scale(3)" })}
${wordmark({ x: 360, y: 318, size: 96, fill: palette.ivory, anchor: "middle", tagline: 360, taglineSize: 24, taglineFill: palette.gold })}`,
  );

  writeSvg(
    "public/brand/logo/noor-wordmark-light.svg",
    240,
    80,
    "Noor wordmark",
    wordmark({ x: 120, y: 42, size: 42, fill: palette.charcoal, anchor: "middle", tagline: 68, taglineSize: 11, taglineFill: "#7a5b1f" }),
  );
  writeSvg(
    "public/brand/logo/noor-wordmark-dark.svg",
    240,
    80,
    "Noor wordmark",
    wordmark({ x: 120, y: 42, size: 42, fill: palette.ivory, anchor: "middle", tagline: 68, taglineSize: 11, taglineFill: palette.gold }),
  );

  writeSvg(
    "public/brand/logo/noor-lockup-horizontal-light.svg",
    360,
    64,
    "Noor horizontal logo",
    `${symbolTile()}
${wordmark({ x: 80, y: 31, size: 30, fill: palette.charcoal, tagline: 50, taglineSize: 10, taglineFill: "#7a5b1f" })}`,
  );
  writeSvg(
    "public/brand/logo/noor-lockup-horizontal-dark.svg",
    360,
    64,
    "Noor horizontal logo",
    `${symbolTransparent()}
${wordmark({ x: 80, y: 31, size: 30, fill: palette.ivory, tagline: 50, taglineSize: 10, taglineFill: palette.gold })}`,
  );
  writeSvg(
    "public/brand/logo/noor-lockup-horizontal-monochrome.svg",
    360,
    64,
    "Noor horizontal logo",
    `${symbolMonochrome()}
${wordmark({ x: 80, y: 31, size: 30, fill: palette.charcoal, tagline: 50, taglineSize: 10, taglineFill: palette.charcoal })}`,
  );

  writeSvg(
    "public/brand/logo/noor-lockup-stacked-light.svg",
    240,
    132,
    "Noor stacked logo",
    `  <rect x="88" y="0" width="64" height="64" rx="${mark.NOOR_MARK_ICON_RADIUS}" fill="${palette.forest}"/>
${symbolGroup({ architecture: palette.gold, book: palette.ivory, transform: "translate(88 0)" })}
${wordmark({ x: 120, y: 94, size: 34, fill: palette.charcoal, anchor: "middle", tagline: 118, taglineSize: 11, taglineFill: "#7a5b1f" })}`,
  );
  writeSvg(
    "public/brand/logo/noor-lockup-stacked-dark.svg",
    240,
    132,
    "Noor stacked logo",
    `${symbolGroup({ architecture: palette.gold, book: palette.ivory, transform: "translate(88 0)" })}
${wordmark({ x: 120, y: 94, size: 34, fill: palette.ivory, anchor: "middle", tagline: 118, taglineSize: 11, taglineFill: palette.gold })}`,
  );

  writeSvg(
    "public/og-image.svg",
    1200,
    630,
    "Noor-e-Islam",
    `  <rect width="1200" height="630" fill="${palette.ivory}"/>
  <rect x="64" y="64" width="1072" height="502" rx="32" fill="${palette.forest}"/>
${symbolGroup({ architecture: palette.gold, book: palette.ivory, transform: "translate(150 187) scale(4)" })}
  <text x="450" y="330" fill="${palette.ivory}" font-family="Geist, sans-serif" font-size="120" font-weight="600">Noor</text>
  <text x="452" y="392" fill="${palette.gold}" font-family="Geist, sans-serif" font-size="34" font-weight="500">Islamic knowledge with clear sources</text>`,
  );
}

function icoEntry(size, offset, byteLength) {
  const entry = Buffer.alloc(16);
  entry.writeUInt8(size >= 256 ? 0 : size, 0);
  entry.writeUInt8(size >= 256 ? 0 : size, 1);
  entry.writeUInt8(0, 2);
  entry.writeUInt8(0, 3);
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(byteLength, 8);
  entry.writeUInt32LE(offset, 12);
  return entry;
}

function buildIco(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length + images.length * 16;
  const entries = images.map(({ size, data }) => {
    const entry = icoEntry(size, offset, data.length);
    offset += data.length;
    return entry;
  });
  return Buffer.concat([header, ...entries, ...images.map((image) => image.data)]);
}

async function main() {
  generateSvgSources();

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ deviceScaleFactor: 1 });

  async function render(svgPath, outPath, width, height) {
    const svg = readFileSync(resolve(root, svgPath), "utf8");
    const html = `<!doctype html><html><head><style>${fontCss}html,body{margin:0;padding:0;background:transparent}svg{display:block;width:${width}px;height:${height}px}</style></head><body>${svg}</body></html>`;
    await page.setViewportSize({ width, height });
    await page.setContent(html);
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
    mkdirSync(dirname(resolve(root, outPath)), { recursive: true });
    await page.screenshot({ path: resolve(root, outPath), omitBackground: true });
    outputs.push(outPath);
  }

  const icon = "src/app/icon.svg";
  for (const size of [16, 32, 48, 180, 192, 512]) {
    await render(icon, `public/brand/icons/favicon-${size}.png`, size, size);
  }
  await render(icon, "public/brand/icons/apple-touch-icon.png", 180, 180);
  await render(icon, "public/brand/icons/pwa-icon-192.png", 192, 192);
  await render(icon, "public/brand/icons/pwa-icon-512.png", 512, 512);

  await render("public/brand/logo/noor-mark-light.svg", "public/brand/logo/png/noor-mark-light-512.png", 512, 512);
  await render("public/brand/logo/noor-mark-dark.svg", "public/brand/logo/png/noor-mark-dark-512.png", 512, 512);
  await render("public/brand/logo/noor-mark-monochrome.svg", "public/brand/logo/png/noor-mark-monochrome-512.png", 512, 512);
  await render("public/brand/logo/noor-logo-primary.svg", "public/brand/logo/png/noor-logo-primary-1x.png", 720, 400);
  await render("public/brand/logo/noor-logo-primary.svg", "public/brand/logo/png/noor-logo-primary-2x.png", 1440, 800);
  await render("public/brand/logo/noor-lockup-horizontal-light.svg", "public/brand/logo/png/noor-lockup-horizontal-light-2x.png", 720, 128);
  await render("public/brand/logo/noor-lockup-horizontal-light.svg", "public/brand/logo/png/noor-lockup-horizontal-light-4x.png", 1440, 256);
  await render("public/brand/logo/noor-lockup-horizontal-dark.svg", "public/brand/logo/png/noor-lockup-horizontal-dark-2x.png", 720, 128);
  await render("public/brand/logo/noor-lockup-horizontal-dark.svg", "public/brand/logo/png/noor-lockup-horizontal-dark-4x.png", 1440, 256);
  await render("public/brand/logo/noor-lockup-stacked-light.svg", "public/brand/logo/png/noor-lockup-stacked-light-2x.png", 480, 264);
  await render("public/brand/logo/noor-lockup-stacked-dark.svg", "public/brand/logo/png/noor-lockup-stacked-dark-2x.png", 480, 264);
  await render("public/og-image.svg", "public/brand/social/og-default.png", 1200, 630);

  const icoImages = [16, 32, 48].map((size) => ({
    size,
    data: readFileSync(resolve(root, `public/brand/icons/favicon-${size}.png`)),
  }));
  writeFileSync(resolve(root, "public/brand/icons/favicon.ico"), buildIco(icoImages));
  outputs.push("public/brand/icons/favicon.ico");

  await browser.close();
  console.log(outputs.join("\n"));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
