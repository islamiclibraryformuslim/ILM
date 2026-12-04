import { chromium } from "@playwright/test";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const sourcePath = resolve(root, "src/lib/brand/ilm-mark.ts");
const source = readFileSync(sourcePath, "utf8");
const constantNames = [
  "ILM_MARK_VIEWBOX",
  "ILM_MARK_ICON_RADIUS",
  "ILM_MARK_OUTER",
  "ILM_MARK_SIDE_LEFT",
  "ILM_MARK_SIDE_RIGHT",
  "ILM_MARK_INNER",
  "ILM_MARK_STAR",
  "ILM_MARK_BOOK_LEFT",
  "ILM_MARK_BOOK_RIGHT",
  "ILM_MARK_BOOK_SPINE",
  "ILM_MARK_BOOK_STROKE_WIDTH",
  "ILM_MARK_PALETTE",
];

function constant(name) {
  const match = source.match(new RegExp(`export const ${name} = ([\\s\\S]*?);`));
  if (!match) throw new Error(`Missing canonical constant: ${name}`);
  return JSON.parse(match[1].trim());
}

const mark = Object.fromEntries(constantNames.map((name) => [name, constant(name)]));
const palette = mark.ILM_MARK_PALETTE;
const fontBase64 = readFileSync(resolve(root, "node_modules/geist/dist/fonts/geist-sans/Geist-Variable.woff2")).toString("base64");
const fontCss = `@font-face{font-family:Geist;src:url(data:font/woff2;base64,${fontBase64}) format("woff2");font-style:normal;font-weight:100 900}`;
const arabicFont = "Noto Naskh Arabic, Amiri, Segoe UI, Geeza Pro, Traditional Arabic, serif";
const brand = {
  arabic: "عِلْم",
  english: "Islamic Library for Muslim",
};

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
    <path d="${mark.ILM_MARK_OUTER}" fill="${architecture}"/>
    <path d="${mark.ILM_MARK_SIDE_LEFT}" fill="${architecture}"/>
    <path d="${mark.ILM_MARK_SIDE_RIGHT}" fill="${architecture}"/>
    <path d="${mark.ILM_MARK_INNER}" fill="${architecture}"/>
    <path d="${mark.ILM_MARK_STAR}" fill="${architecture}"/>
    <path d="${mark.ILM_MARK_BOOK_LEFT}" fill="${book}" stroke="${architecture}" stroke-width="${mark.ILM_MARK_BOOK_STROKE_WIDTH}" stroke-linejoin="round"/>
    <path d="${mark.ILM_MARK_BOOK_RIGHT}" fill="${book}" stroke="${architecture}" stroke-width="${mark.ILM_MARK_BOOK_STROKE_WIDTH}" stroke-linejoin="round"/>
    <path d="${mark.ILM_MARK_BOOK_SPINE}" fill="none" stroke="${architecture}" stroke-width="${mark.ILM_MARK_BOOK_STROKE_WIDTH}" stroke-linecap="round"/>
  </g>`;
}

function symbolTile() {
  return `  <rect width="64" height="64" rx="${mark.ILM_MARK_ICON_RADIUS}" fill="${palette.forest}"/>
${symbolGroup({ architecture: palette.gold, book: palette.ivory })}`;
}

function symbolTransparent() {
  return symbolGroup({ architecture: palette.gold, book: palette.ivory });
}

function symbolMonochrome(transform = "") {
  return symbolGroup({ architecture: palette.charcoal, book: palette.charcoal, transform });
}

function wordmark({ x, y, size, fill, anchor = "start", englishY, englishSize, englishFill, englishAnchor = anchor }) {
  return `  <text x="${x}" y="${y}" text-anchor="${anchor}" fill="${fill}" font-family="${arabicFont}" font-size="${size}" font-weight="600" direction="rtl" unicode-bidi="isolate" lang="ar">${brand.arabic}</text>
  <text x="${x}" y="${englishY}" text-anchor="${englishAnchor}" fill="${englishFill}" font-family="Geist, sans-serif" font-size="${englishSize}" font-weight="600" letter-spacing="1.1">${brand.english}</text>`;
}

function compactWordmark({ x, y, size, fill, anchor = "start" }) {
  return `  <text x="${x}" y="${y}" text-anchor="${anchor}" fill="${fill}" font-family="${arabicFont}" font-size="${size}" font-weight="600" direction="rtl" unicode-bidi="isolate" lang="ar">${brand.arabic}</text>`;
}

function generateSvgSources() {
  writeSvg("src/app/icon.svg", 64, 64, "ILM app symbol", symbolTile(), mark.ILM_MARK_VIEWBOX);
  writeSvg("public/brand/logo/ilm-mark-light.svg", 64, 64, "ILM symbol", symbolTile(), mark.ILM_MARK_VIEWBOX);
  writeSvg("public/brand/logo/ilm-mark-dark.svg", 64, 64, "ILM symbol", symbolTransparent(), mark.ILM_MARK_VIEWBOX);
  writeSvg("public/brand/logo/ilm-mark-monochrome.svg", 64, 64, "ILM symbol", symbolMonochrome(), mark.ILM_MARK_VIEWBOX);

  writeSvg(
    "public/brand/logo/ilm-logo-primary.svg",
    720,
    480,
    "ILM primary logo",
    `  <rect width="720" height="480" rx="32" fill="${palette.forest}"/>
${symbolGroup({ architecture: palette.gold, book: palette.ivory, transform: "translate(280 48) scale(2.5)" })}
${wordmark({ x: 360, y: 318, size: 84, fill: palette.ivory, anchor: "middle", englishY: 362, englishSize: 22, englishFill: palette.gold })}`,
  );

  writeSvg(
    "public/brand/logo/ilm-wordmark-light.svg",
    320,
    120,
    "ILM wordmark",
    wordmark({ x: 160, y: 60, size: 52, fill: palette.charcoal, anchor: "middle", englishY: 99, englishSize: 14, englishFill: "#7a5b1f" }),
  );
  writeSvg(
    "public/brand/logo/ilm-wordmark-dark.svg",
    320,
    120,
    "ILM wordmark",
    wordmark({ x: 160, y: 60, size: 52, fill: palette.ivory, anchor: "middle", englishY: 99, englishSize: 14, englishFill: palette.gold }),
  );

  writeSvg(
    "public/brand/logo/ilm-lockup-horizontal-light.svg",
    420,
    96,
    "ILM horizontal logo",
    `${symbolTile()}
${wordmark({ x: 84, y: 39, size: 30, fill: palette.charcoal, englishY: 69, englishSize: 11, englishFill: "#7a5b1f" })}`,
  );
  writeSvg(
    "public/brand/logo/ilm-lockup-horizontal-dark.svg",
    420,
    96,
    "ILM horizontal logo",
    `${symbolTransparent()}
${wordmark({ x: 84, y: 39, size: 30, fill: palette.ivory, englishY: 69, englishSize: 11, englishFill: palette.gold })}`,
  );
  writeSvg(
    "public/brand/logo/ilm-lockup-horizontal-monochrome.svg",
    420,
    96,
    "ILM horizontal logo",
    `${symbolMonochrome()}
${wordmark({ x: 84, y: 39, size: 30, fill: palette.charcoal, englishY: 69, englishSize: 11, englishFill: palette.charcoal })}`,
  );

  writeSvg(
    "public/brand/logo/ilm-lockup-stacked-light.svg",
    300,
    200,
    "ILM stacked logo",
    `  <rect x="118" y="0" width="64" height="64" rx="${mark.ILM_MARK_ICON_RADIUS}" fill="${palette.forest}"/>
${symbolGroup({ architecture: palette.gold, book: palette.ivory, transform: "translate(118 0)" })}
${wordmark({ x: 150, y: 126, size: 42, fill: palette.charcoal, anchor: "middle", englishY: 166, englishSize: 12, englishFill: "#7a5b1f" })}`,
  );
  writeSvg(
    "public/brand/logo/ilm-lockup-stacked-dark.svg",
    300,
    200,
    "ILM stacked logo",
    `${symbolGroup({ architecture: palette.gold, book: palette.ivory, transform: "translate(118 0)" })}
${wordmark({ x: 150, y: 126, size: 42, fill: palette.ivory, anchor: "middle", englishY: 166, englishSize: 12, englishFill: palette.gold })}`,
  );

  writeSvg(
    "public/brand/logo/ilm-mark-compact.svg",
    64,
    64,
    "ILM compact wordmark",
    `  <rect width="64" height="64" rx="${mark.ILM_MARK_ICON_RADIUS}" fill="${palette.forest}"/>
${compactWordmark({ x: 32, y: 45, size: 38, fill: palette.gold, anchor: "middle" })}`,
    mark.ILM_MARK_VIEWBOX,
  );

  writeSvg(
    "public/og-image.svg",
    1200,
    630,
    "ILM — Islamic Library for Muslim",
    `  <rect width="1200" height="630" fill="${palette.ivory}"/>
  <rect x="64" y="64" width="1072" height="502" rx="32" fill="${palette.forest}"/>
${symbolGroup({ architecture: palette.gold, book: palette.ivory, transform: "translate(150 207) scale(4)" })}
${wordmark({ x: 470, y: 340, size: 120, fill: palette.ivory, englishY: 400, englishSize: 30, englishFill: palette.gold })}`,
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
  for (const size of [16, 32, 48]) {
    await render(icon, `public/brand/icons/favicon-${size}.png`, size, size);
  }
  await render(icon, "public/brand/icons/apple-touch-icon.png", 180, 180);
  await render(icon, "public/brand/icons/pwa-icon-192.png", 192, 192);
  await render(icon, "public/brand/icons/pwa-icon-512.png", 512, 512);

  await render("public/brand/logo/ilm-mark-light.svg", "public/brand/logo/png/ilm-mark-light-512.png", 512, 512);
  await render("public/brand/logo/ilm-mark-dark.svg", "public/brand/logo/png/ilm-mark-dark-512.png", 512, 512);
  await render("public/brand/logo/ilm-mark-monochrome.svg", "public/brand/logo/png/ilm-mark-monochrome-512.png", 512, 512);
  await render("public/brand/logo/ilm-logo-primary.svg", "public/brand/logo/png/ilm-logo-primary-1x.png", 720, 480);
  await render("public/brand/logo/ilm-logo-primary.svg", "public/brand/logo/png/ilm-logo-primary-2x.png", 1440, 960);
  await render("public/brand/logo/ilm-lockup-horizontal-light.svg", "public/brand/logo/png/ilm-lockup-horizontal-light-2x.png", 840, 192);
  await render("public/brand/logo/ilm-lockup-horizontal-light.svg", "public/brand/logo/png/ilm-lockup-horizontal-light-4x.png", 1680, 384);
  await render("public/brand/logo/ilm-lockup-horizontal-dark.svg", "public/brand/logo/png/ilm-lockup-horizontal-dark-2x.png", 840, 192);
  await render("public/brand/logo/ilm-lockup-horizontal-dark.svg", "public/brand/logo/png/ilm-lockup-horizontal-dark-4x.png", 1680, 384);
  await render("public/brand/logo/ilm-lockup-stacked-light.svg", "public/brand/logo/png/ilm-lockup-stacked-light-2x.png", 600, 400);
  await render("public/brand/logo/ilm-lockup-stacked-dark.svg", "public/brand/logo/png/ilm-lockup-stacked-dark-2x.png", 600, 400);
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
