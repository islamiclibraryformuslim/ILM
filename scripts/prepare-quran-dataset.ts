import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export type SourceKey = "txt" | "xml";

export interface SourceDescriptor {
  file: string;
  sha256: string;
  bytes: number;
  format: string;
  role: "cross-check" | "primary";
}

export interface LoadedSource {
  key: SourceKey;
  descriptor: SourceDescriptor;
  bytes: Buffer;
  text: string;
  sha256: string;
}

export interface TxtRecord {
  lineNumber: number;
  surahNumber: number;
  ayahNumber: number;
  text: string;
}

export interface TxtParseResult {
  records: TxtRecord[];
  blankLines: number;
  commentLines: number;
}

export interface XmlAyah {
  index: number;
  text: string;
  bismillah: string | null;
}

export interface XmlSurah {
  index: number;
  name: string;
  ayahs: XmlAyah[];
}

export interface XmlParseResult {
  surahs: XmlSurah[];
  declaration: string;
  root: string;
  commentBlocks: number;
}

export interface ValidationCheck {
  name: string;
  status: "PASS" | "FAIL";
  detail: string;
}

export interface BismillahValueCount {
  value: string;
  count: number;
}

export interface BismillahReport {
  xmlAttributeCount: number;
  xmlEmbeddedInTextSurahs: number[];
  xmlAbsentSurahs: number[];
  txtAyaOneRecordsWithBismillah: number;
  distinctXmlAttributeValues: BismillahValueCount[];
  distinctTxtPrefixValues: BismillahValueCount[];
  displayStrategy: string;
}

export interface ValidationResult {
  checks: ValidationCheck[];
  bismillah: BismillahReport;
  txt: TxtParseResult;
  xml: XmlParseResult;
}

export interface DatasetSourceReference {
  xml: string;
  txt: string;
}

export interface DatasetAyah {
  surahNumber: number;
  surahNameArabic: string;
  surahName: null;
  ayahNumber: number;
  globalAyahNumber: number;
  arabicText: string;
  bismillahText: string | null;
  sourceReference: DatasetSourceReference;
}

export interface QuranDataset {
  schemaVersion: 1;
  title: string;
  provider: string;
  license: string;
  sourceUrl: string;
  numberingConvention: string;
  bismillahConvention: string;
  surahCount: number;
  ayahCount: number;
  sources: SourceDescriptor[];
  ayahs: DatasetAyah[];
}

export const SOURCE_DESCRIPTORS: Record<SourceKey, SourceDescriptor> = {
  txt: {
    file: "quran-uthmani.txt",
    sha256: "AA0BF9278A177A12E6D9BEF621CE37A1D24FA35168B5AE9C13EBCBE01E3686CF",
    bytes: 1409970,
    format: "Tanzil Uthmani line format with surah|ayah|text records",
    role: "cross-check",
  },
  xml: {
    file: "quran-uthmani.xml",
    sha256: "AF9311C521B5DADAB01EA1EF259C281FFA83CF224BAD24EE89469CE1C3C72916",
    bytes: 1555270,
    format: "Tanzil Uthmani XML v1.1 with sura and aya attributes",
    role: "primary",
  },
};

export const EXPECTED_SURAH_AYAH_COUNTS: readonly number[] = [
  7, 286, 200, 176, 120, 165, 206, 75, 129, 109, 123, 111, 43, 52, 99, 128, 111, 110, 98, 135, 112, 78, 118, 64,
  77, 227, 93, 88, 69, 60, 34, 30, 73, 54, 45, 83, 182, 88, 75, 85, 54, 53, 89, 59, 37, 35, 38, 29, 18, 45, 60, 49,
  62, 55, 78, 96, 29, 22, 24, 13, 14, 11, 11, 18, 12, 12, 30, 52, 52, 44, 28, 28, 20, 56, 40, 31, 50, 40, 46, 42, 29,
  19, 36, 25, 22, 17, 19, 26, 30, 20, 15, 21, 11, 8, 8, 19, 5, 8, 8, 11, 11, 8, 3, 9, 5, 4, 7, 3, 6, 3, 5, 4, 5, 6,
];

const workspaceRoot = fileURLToPath(new URL("../", import.meta.url));
const sourceDirectory = resolve(workspaceRoot, "docs/PDF/Quran/Source");
const datasetDirectory = resolve(workspaceRoot, "data/quran");
const validationDirectory = resolve(datasetDirectory, "validation");
const datasetPath = resolve(datasetDirectory, "quran-uthmani-v1.1.json");
const reportPath = resolve(validationDirectory, "validation-report.md");
const readmePath = resolve(datasetDirectory, "README.md");

const arabicBlockPattern = /^[\u0600-\u06FF ]+$/u;
const arabicPresencePattern = /[\u0600-\u06FF]/u;

function sha256(bytes: Buffer): string {
  return createHash("sha256").update(bytes).digest("hex").toUpperCase();
}

function decodeXmlAttribute(value: string): string {
  const decoded = value.replace(/&(amp|lt|gt|quot|apos|#\d+|#x[0-9A-Fa-f]+);/g, (entity, token: string) => {
    if (token === "amp") return "&";
    if (token === "lt") return "<";
    if (token === "gt") return ">";
    if (token === "quot") return '"';
    if (token === "apos") return "'";
    if (token.startsWith("#x")) return String.fromCodePoint(Number.parseInt(token.slice(2), 16));
    return String.fromCodePoint(Number.parseInt(token.slice(1), 10));
  });

  if (decoded.includes("&")) {
    throw new Error(`Unsupported XML entity in attribute value: ${value}`);
  }

  return decoded;
}

function parseAttributes(raw: string, required: readonly string[], optional: readonly string[] = []): Record<string, string> {
  const attributes: Record<string, string> = {};
  const attributePattern = /([A-Za-z][A-Za-z0-9_-]*)="([^"]*)"/g;
  let remainder = raw;

  for (const match of raw.matchAll(attributePattern)) {
    const name = match[1];
    if (Object.hasOwn(attributes, name)) {
      throw new Error(`Duplicate XML attribute: ${name}`);
    }
    attributes[name] = decodeXmlAttribute(match[2]);
    remainder = remainder.replace(match[0], "");
  }

  if (remainder.trim() !== "") {
    throw new Error(`Malformed XML attributes: ${raw}`);
  }

  for (const name of required) {
    if (attributes[name] === undefined) {
      throw new Error(`Missing XML attribute: ${name}`);
    }
  }

  for (const name of Object.keys(attributes)) {
    if (!required.includes(name) && !optional.includes(name)) {
      throw new Error(`Unexpected XML attribute: ${name}`);
    }
  }

  return attributes;
}

function parsePositiveInteger(value: string, label: string): number {
  if (!/^\d+$/.test(value)) {
    throw new Error(`${label} is not a positive integer: ${value}`);
  }
  return Number.parseInt(value, 10);
}

export function loadSource(key: SourceKey): LoadedSource {
  const descriptor = SOURCE_DESCRIPTORS[key];
  const path = resolve(sourceDirectory, descriptor.file);
  const bytes = readFileSync(path);
  const actualHash = sha256(bytes);

  if (actualHash !== descriptor.sha256) {
    throw new Error(`${descriptor.file} SHA-256 mismatch: expected ${descriptor.sha256}, got ${actualHash}`);
  }

  if (bytes.length !== descriptor.bytes) {
    throw new Error(`${descriptor.file} byte length mismatch: expected ${descriptor.bytes}, got ${bytes.length}`);
  }

  return { key, descriptor, bytes, text: bytes.toString("utf8"), sha256: actualHash };
}

export function parseTxtSource(source: string): TxtParseResult {
  if (source.includes("\r")) {
    throw new Error("TXT source contains CR characters; expected LF line endings");
  }

  const lines = source.split("\n");
  if (lines.at(-1) === "") {
    lines.pop();
  }

  const records: TxtRecord[] = [];
  let blankLines = 0;
  let commentLines = 0;
  let trailerStarted = false;

  for (const [index, line] of lines.entries()) {
    const lineNumber = index + 1;

    if (line === "") {
      blankLines += 1;
      if (records.length > 0) {
        trailerStarted = true;
      }
      continue;
    }

    if (line.startsWith("#")) {
      commentLines += 1;
      trailerStarted = true;
      continue;
    }

    if (trailerStarted) {
      throw new Error(`Unexpected TXT data line after trailer at line ${lineNumber}`);
    }

    const match = line.match(/^(\d+)\|(\d+)\|(.*)$/);
    if (!match) {
      throw new Error(`Malformed TXT record at line ${lineNumber}`);
    }

    const text = match[3];
    if (text.includes("|")) {
      throw new Error(`Unexpected delimiter in TXT text at line ${lineNumber}`);
    }
    if (text.trim() !== text || text.length === 0) {
      throw new Error(`Unexpected whitespace in TXT text at line ${lineNumber}`);
    }

    records.push({
      lineNumber,
      surahNumber: parsePositiveInteger(match[1], `TXT surah at line ${lineNumber}`),
      ayahNumber: parsePositiveInteger(match[2], `TXT ayah at line ${lineNumber}`),
      text,
    });
  }

  return { records, blankLines, commentLines };
}

export function parseXmlSource(source: string): XmlParseResult {
  const declarationMatch = source.match(/^<\?xml version="1\.0" encoding="utf-8" \?>\s*/);
  if (!declarationMatch) {
    throw new Error("XML declaration does not match the expected declaration");
  }

  const commentBlocks = source.match(/<!--[\s\S]*?-->/g)?.length ?? 0;
  if (commentBlocks < 1) {
    throw new Error("XML source is missing its copyright comment block");
  }

  const withoutComments = source.replace(/<!--[\s\S]*?-->/g, "");
  const withoutDeclaration = withoutComments.replace(/^<\?xml[^?]*\?>\s*/, "");
  const rootMatch = withoutDeclaration.match(/^<quran>([\s\S]*)<\/quran>\s*$/);
  if (!rootMatch) {
    throw new Error("XML source does not contain exactly one quran root element");
  }

  const body = rootMatch[1];
  const allowedTagPattern = /<\/?([A-Za-z][A-Za-z0-9_-]*)\b[^>]*>/g;
  for (const match of body.matchAll(allowedTagPattern)) {
    const tagName = match[1];
    if (tagName !== "sura" && tagName !== "aya") {
      throw new Error(`Unexpected XML element: ${tagName}`);
    }
    if (tagName === "aya" && !match[0].endsWith("/>")) {
      throw new Error("XML aya element is not self-closing");
    }
  }

  const suraMatches = [...body.matchAll(/<sura\b([^>]*)>([\s\S]*?)<\/sura>/g)];
  if (suraMatches.length !== (body.match(/<sura\b/g)?.length ?? 0)) {
    throw new Error("XML sura elements are not balanced");
  }
  if (suraMatches.length !== (body.match(/<\/sura>/g)?.length ?? 0)) {
    throw new Error("XML sura closing tags are not balanced");
  }

  let suraRemainder = body;
  for (const match of suraMatches) {
    suraRemainder = suraRemainder.replace(match[0], "");
  }
  if (suraRemainder.trim() !== "") {
    throw new Error("XML root contains unexpected content outside sura elements");
  }

  const surahs: XmlSurah[] = [];
  for (const suraMatch of suraMatches) {
    const suraAttributes = parseAttributes(suraMatch[1], ["index", "name"]);
    const index = parsePositiveInteger(suraAttributes.index, "XML sura index");
    const name = suraAttributes.name;
    const suraBody = suraMatch[2];

    const ayaMatches = [...suraBody.matchAll(/<aya\b([^>]*?)\/>/g)];
    if (ayaMatches.length !== (suraBody.match(/<aya\b/g)?.length ?? 0)) {
      throw new Error(`XML sura ${index} contains a malformed aya element`);
    }

    let ayaRemainder = suraBody;
    for (const match of ayaMatches) {
      ayaRemainder = ayaRemainder.replace(match[0], "");
    }
    if (ayaRemainder.trim() !== "") {
      throw new Error(`XML sura ${index} contains unexpected content outside aya elements`);
    }

    const ayahs: XmlAyah[] = ayaMatches.map((ayaMatch) => {
      const attributes = parseAttributes(ayaMatch[1], ["index", "text"], ["bismillah"]);
      const text = attributes.text;
      if (text === undefined) {
        throw new Error(`XML sura ${index} aya is missing text`);
      }
      if (text.trim() !== text || text.length === 0) {
        throw new Error(`XML sura ${index} aya contains unexpected whitespace`);
      }
      return {
        index: parsePositiveInteger(attributes.index, `XML aya index in sura ${index}`),
        text,
        bismillah: attributes.bismillah ?? null,
      };
    });

    surahs.push({ index, name, ayahs });
  }

  return {
    surahs,
    declaration: declarationMatch[0].trim(),
    root: "quran",
    commentBlocks,
  };
}

function identifier(surahNumber: number, ayahNumber: number): string {
  return `${surahNumber}:${ayahNumber}`;
}

function expectedIdentifiers(): string[] {
  const identifiers: string[] = [];
  for (const [index, count] of EXPECTED_SURAH_AYAH_COUNTS.entries()) {
    for (let ayahNumber = 1; ayahNumber <= count; ayahNumber += 1) {
      identifiers.push(identifier(index + 1, ayahNumber));
    }
  }
  return identifiers;
}

function duplicates(values: readonly string[]): string[] {
  const seen = new Set<string>();
  const repeated = new Set<string>();
  for (const value of values) {
    if (seen.has(value)) {
      repeated.add(value);
    }
    seen.add(value);
  }
  return [...repeated].sort();
}

function countValues(values: readonly string[]): BismillahValueCount[] {
  const counts = new Map<string, number>();
  for (const value of values) {
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value, "ar"));
}

function buildBismillahReport(txt: TxtParseResult, xml: XmlParseResult): BismillahReport {
  const xmlAttributeValues: string[] = [];
  const xmlEmbeddedInTextSurahs: number[] = [];
  const xmlAbsentSurahs: number[] = [];
  const knownPhrases = new Set<string>();

  for (const surah of xml.surahs) {
    const firstAyah = surah.ayahs[0];
    if (firstAyah?.bismillah !== null && firstAyah?.bismillah !== undefined) {
      xmlAttributeValues.push(firstAyah.bismillah);
      knownPhrases.add(firstAyah.bismillah);
    } else if (firstAyah && arabicBlockPattern.test(firstAyah.text) && surah.index === 1) {
      xmlEmbeddedInTextSurahs.push(surah.index);
      knownPhrases.add(firstAyah.text);
    } else {
      xmlAbsentSurahs.push(surah.index);
    }
  }

  const txtPrefixValues: string[] = [];
  for (const record of txt.records) {
    if (record.ayahNumber !== 1) {
      continue;
    }
    for (const phrase of knownPhrases) {
      if (record.text === phrase || record.text.startsWith(`${phrase} `)) {
        txtPrefixValues.push(phrase);
        break;
      }
    }
  }

  return {
    xmlAttributeCount: xmlAttributeValues.length,
    xmlEmbeddedInTextSurahs,
    xmlAbsentSurahs,
    txtAyaOneRecordsWithBismillah: txtPrefixValues.length,
    distinctXmlAttributeValues: countValues(xmlAttributeValues),
    distinctTxtPrefixValues: countValues(txtPrefixValues),
    displayStrategy:
      "Preserve source records unchanged. For future display only, render a separate unnumbered Bismillah line where the XML aya has a bismillah attribute; render Surah 1 and Surah 9 exactly as sourced. Reviewer approval is required before any display use.",
  };
}

export function validateSources(txtText: string, xmlText: string): ValidationResult {
  const txt = parseTxtSource(txtText);
  const xml = parseXmlSource(xmlText);
  const checks: ValidationCheck[] = [];
  const addCheck = (name: string, passed: boolean, detail: string): void => {
    checks.push({ name, status: passed ? "PASS" : "FAIL", detail });
  };

  const expected = expectedIdentifiers();
  const txtIds = txt.records.map((record) => identifier(record.surahNumber, record.ayahNumber));
  const xmlIds = xml.surahs.flatMap((surah) => surah.ayahs.map((ayah) => identifier(surah.index, ayah.index)));

  addCheck("TXT data record count", txt.records.length === 6236, `${txt.records.length} data records; ${txt.blankLines} blank trailer lines; ${txt.commentLines} copyright lines`);
  addCheck("TXT surah count", new Set(txt.records.map((record) => record.surahNumber)).size === 114, `${new Set(txt.records.map((record) => record.surahNumber)).size} distinct surahs`);
  addCheck("XML surah count", xml.surahs.length === 114, `${xml.surahs.length} sura elements`);
  addCheck("XML ayah count", xmlIds.length === 6236, `${xmlIds.length} aya elements`);

  const countIssues = EXPECTED_SURAH_AYAH_COUNTS.flatMap((count, index) => {
    const surahNumber = index + 1;
    const txtCount = txt.records.filter((record) => record.surahNumber === surahNumber).length;
    const xmlCount = xml.surahs.find((surah) => surah.index === surahNumber)?.ayahs.length ?? 0;
    return txtCount === count && xmlCount === count ? [] : [`surah ${surahNumber}: expected ${count}, txt ${txtCount}, xml ${xmlCount}`];
  });
  addCheck("Expected surah verse counts", countIssues.length === 0, countIssues.length === 0 ? "all 114 counts match in both sources" : countIssues.join("; "));

  const txtIdSet = new Set(txtIds);
  const xmlIdSet = new Set(xmlIds);
  const missing = expected.filter((id) => !txtIdSet.has(id) || !xmlIdSet.has(id));
  addCheck("Missing ayah identifiers", missing.length === 0, missing.length === 0 ? "no expected identifier is absent from either source" : missing.slice(0, 20).join(", "));

  const duplicateIssues = [...new Set([...duplicates(txtIds).map((id) => `txt:${id}`), ...duplicates(xmlIds).map((id) => `xml:${id}`)])];
  addCheck("Duplicate ayah identifiers", duplicateIssues.length === 0, duplicateIssues.length === 0 ? "no duplicates in either source" : duplicateIssues.slice(0, 20).join(", "));

  const txtOrdered = txtIds.join(",") === expected.join(",");
  const xmlOrdered = xmlIds.join(",") === expected.join(",");
  addCheck("Ordering", txtOrdered && xmlOrdered, `txt ordered=${txtOrdered}; xml ordered=${xmlOrdered}`);

  addCheck("XML integrity", true, `${xml.declaration}; one ${xml.root} root; ${xml.commentBlocks} copyright comment block; balanced sura/aya elements; required attributes only`);

  const arabicIssues: string[] = [];
  for (const surah of xml.surahs) {
    if (!arabicPresencePattern.test(surah.name) || !arabicBlockPattern.test(surah.name)) {
      arabicIssues.push(`xml surah ${surah.index} name`);
    }
    for (const ayah of surah.ayahs) {
      if (!arabicPresencePattern.test(ayah.text) || !arabicBlockPattern.test(ayah.text)) {
        arabicIssues.push(`xml ${identifier(surah.index, ayah.index)} text`);
      }
      if (ayah.bismillah !== null && (!arabicPresencePattern.test(ayah.bismillah) || !arabicBlockPattern.test(ayah.bismillah))) {
        arabicIssues.push(`xml ${identifier(surah.index, ayah.index)} bismillah`);
      }
    }
  }
  for (const record of txt.records) {
    if (!arabicPresencePattern.test(record.text) || !arabicBlockPattern.test(record.text)) {
      arabicIssues.push(`txt ${identifier(record.surahNumber, record.ayahNumber)} text`);
    }
  }
  addCheck("Arabic text and allowed characters", arabicIssues.length === 0, arabicIssues.length === 0 ? "all text fields contain Arabic block characters and spaces only" : arabicIssues.slice(0, 20).join(", "));

  const txtById = new Map(txt.records.map((record) => [identifier(record.surahNumber, record.ayahNumber), record]));
  const xmlById = new Map(xml.surahs.flatMap((surah) => surah.ayahs.map((ayah) => [identifier(surah.index, ayah.index), { surah, ayah }] as const)));
  const correspondenceIssues: string[] = [];
  for (const id of expected) {
    const txtRecord = txtById.get(id);
    const xmlEntry = xmlById.get(id);
    if (!txtRecord || !xmlEntry) {
      continue;
    }
    const expectedTxtText = xmlEntry.ayah.bismillah === null ? xmlEntry.ayah.text : `${xmlEntry.ayah.bismillah} ${xmlEntry.ayah.text}`;
    if (txtRecord.text !== expectedTxtText) {
      correspondenceIssues.push(id);
    }
  }
  addCheck("TXT/XML text correspondence", correspondenceIssues.length === 0, correspondenceIssues.length === 0 ? "TXT equals XML text plus XML bismillah prefix where present" : correspondenceIssues.slice(0, 20).join(", "));

  const bismillah = buildBismillahReport(txt, xml);
  const bismillahConsistent =
    bismillah.xmlAttributeCount === 112 &&
    bismillah.xmlEmbeddedInTextSurahs.join(",") === "1" &&
    bismillah.xmlAbsentSurahs.join(",") === "9" &&
    bismillah.txtAyaOneRecordsWithBismillah === 113;
  addCheck(
    "Bismillah representation",
    bismillahConsistent,
    `xml attribute=${bismillah.xmlAttributeCount}; embedded in text surahs=${bismillah.xmlEmbeddedInTextSurahs.join(",") || "none"}; absent surahs=${bismillah.xmlAbsentSurahs.join(",") || "none"}; txt aya-one records=${bismillah.txtAyaOneRecordsWithBismillah}`,
  );

  addCheck("Global ayah sequence", expected.length === 6236, `${expected.length} cumulative identifiers`);

  return { checks, bismillah, txt, xml };
}

export function extractProvenance(xmlText: string): Pick<QuranDataset, "title" | "provider" | "license" | "sourceUrl"> {
  const title = xmlText.match(/Tanzil Quran Text \(Uthmani, Version 1\.1\)/)?.[0];
  const provider = xmlText.match(/#\s+Copyright \(C\) \d{4}-\d{4} (.+)/)?.[1]?.trim();
  const license = xmlText.match(/#\s+License:\s+(.+)/)?.[1]?.trim();
  const sourceUrl = xmlText.match(/#\s+Please check updates at:\s+(\S+)/)?.[1]?.trim();

  if (!title || !provider || !license || !sourceUrl) {
    throw new Error("Unable to extract provenance from XML copyright block");
  }

  return { title, provider, license, sourceUrl };
}

export function buildDataset(
  validation: ValidationResult,
  hashes: Record<SourceKey, string>,
  provenance: Pick<QuranDataset, "title" | "provider" | "license" | "sourceUrl">,
): QuranDataset {
  const txtByKey = new Map(validation.txt.records.map((record) => [identifier(record.surahNumber, record.ayahNumber), record]));
  const ayahs: DatasetAyah[] = [];
  let globalAyahNumber = 0;

  for (const surah of validation.xml.surahs) {
    for (const ayah of surah.ayahs) {
      const key = identifier(surah.index, ayah.index);
      const txtRecord = txtByKey.get(key);
      if (!txtRecord) {
        throw new Error(`Missing TXT cross-reference for ${key}`);
      }
      globalAyahNumber += 1;
      ayahs.push({
        surahNumber: surah.index,
        surahNameArabic: surah.name,
        surahName: null,
        ayahNumber: ayah.index,
        globalAyahNumber,
        arabicText: ayah.text,
        bismillahText: ayah.bismillah,
        sourceReference: {
          xml: `${SOURCE_DESCRIPTORS.xml.file}#xpath=/quran/sura[@index='${surah.index}']/aya[@index='${ayah.index}']/@text`,
          txt: `${SOURCE_DESCRIPTORS.txt.file}#line=${txtRecord.lineNumber}`,
        },
      });
    }
  }

  return {
    schemaVersion: 1,
    ...provenance,
    numberingConvention:
      "surahNumber and ayahNumber are source-local indices; globalAyahNumber is the verified cumulative source order and is not an explicit source identifier",
    bismillahConvention:
      "XML text excludes the bismillah attribute; where present, bismillahText is preserved separately and no Bismillah text was added, removed, or merged",
    surahCount: 114,
    ayahCount: 6236,
    sources: [
      { ...SOURCE_DESCRIPTORS.xml, sha256: hashes.xml },
      { ...SOURCE_DESCRIPTORS.txt, sha256: hashes.txt },
    ],
    ayahs,
  };
}

function renderReport(dataset: QuranDataset, validation: ValidationResult): string {
  const checks = validation.checks
    .map((check) => `| ${check.name} | ${check.status} | ${check.detail} |`)
    .join("\n");
  const sources = dataset.sources
    .map((source) => `| \`${source.file}\` | ${source.role} | ${source.bytes} | \`${source.sha256}\` | ${source.format} |`)
    .join("\n");
  const xmlBismillahValues = validation.bismillah.distinctXmlAttributeValues
    .map((entry) => `\`${entry.value}\` × ${entry.count}`)
    .join("; ");
  const txtBismillahValues = validation.bismillah.distinctTxtPrefixValues
    .map((entry) => `\`${entry.value}\` × ${entry.count}`)
    .join("; ");

  return `# Quran dataset validation report

## Status

STRUCTURAL PASS. Preparation only: not approved for publication or UI integration without source, license, reviewer, and Basmala-numbering sign-off.

## Files examined

| File | Role | Bytes | SHA-256 | Format |
| --- | --- | ---: | --- | --- |
${sources}

Original files were read only. They were not overwritten, normalized, reformatted, or edited.

## Provenance from source files

- Title: ${dataset.title}
- Provider: ${dataset.provider}
- License: ${dataset.license}
- Update reference in source: ${dataset.sourceUrl}
- Copyright and terms blocks are preserved in both source files and must accompany any reuse.

## Validation checks

| Check | Result | Detail |
| --- | --- | --- |
${checks}

## TXT and XML differences

- TXT is a line format: \`surahNumber|ayahNumber|arabicText\`. It has ${validation.txt.records.length} data records followed by ${validation.txt.blankLines} blank lines and ${validation.txt.commentLines} copyright lines.
- XML is an element format: \`<sura index name>\` containing self-closing \`<aya index text bismillah?>\`. It has ${validation.xml.surahs.length} surahs and ${validation.xml.surahs.reduce((sum, surah) => sum + surah.ayahs.length, 0)} ayahs.
- TXT embeds Bismillah inline in the \`arabicText\` field where present. XML exposes it as a separate \`bismillah\` attribute on \`aya index="1"\`, except Surah 1 where it is the aya text and Surah 9 where it is absent.
- XML provides Arabic surah names; TXT does not. No English surah names exist in either source, so \`surahName\` is \`null\` in the derived dataset.
- Neither source supplies an explicit global ayah identifier. The derived \`globalAyahNumber\` is cumulative source order only.
- No XML schema or DTD was supplied. XML validation is strict format-specific well-formedness: declaration, one root, balanced elements, allowed attributes, self-closing aya elements, and no unexpected content. It is not external schema validation.

## Bismillah handling

- XML \`bismillah\` attributes: ${validation.bismillah.xmlAttributeCount}; surahs with Bismillah embedded in aya text: ${validation.bismillah.xmlEmbeddedInTextSurahs.join(", ") || "none"}; surahs with no Bismillah: ${validation.bismillah.xmlAbsentSurahs.join(", ") || "none"}.
- Distinct XML attribute values and counts: ${xmlBismillahValues || "none"}.
- TXT aya-one records beginning with a source Bismillah phrase: ${validation.bismillah.txtAyaOneRecordsWithBismillah}.
- Distinct TXT prefix values and counts: ${txtBismillahValues || "none"}.
- Source data is unchanged. Display strategy is separate: ${validation.bismillah.displayStrategy}

## Dataset generation

- Output: \`data/quran/quran-uthmani-v1.1.json\`
- Schema version: ${dataset.schemaVersion}
- Surahs: ${dataset.surahCount}
- Ayah records: ${dataset.ayahCount}
- Primary text field: XML \`aya/@text\`, copied verbatim.
- Bismillah field: XML \`aya/@bismillah\`, copied verbatim or \`null\`.
- Cross-reference: each record includes TXT line number and XML XPath in \`sourceReference\`.
- No seed data, UI changes, API changes, or database changes were made.

## Unresolved issues

- Source and license remain unapproved for production religious content publication.
- Basmala/Ayah numbering decision remains unconfirmed by a reviewer; source-local numbering is preserved without applying a display convention.
- English \`surahName\` is unavailable in the supplied sources.
- \`globalAyahNumber\` is derived from source order, not an identifier present in either source.
- No external XML schema or DTD was provided for formal schema validation.

## Conclusion

The derived dataset is structurally validated and suitable only as a staging integration artifact. It is not ready for publication or UI integration until provenance, redistribution terms, reviewer approval, and Basmala numbering decisions are resolved.
`;
}

function renderReadme(dataset: QuranDataset, validation: ValidationResult): string {
  return `# Quran dataset staging area

This directory contains a validated, derived preparation dataset. It is not integrated into the UI, API, or database and is not approved for publication.

## Files

- \`quran-uthmani-v1.1.json\` — derived integration-ready staging dataset
- \`validation/validation-report.md\` — source hashes, validation checks, format differences, Bismillah investigation, and unresolved issues
- Source files: \`docs/PDF/Quran/Source/quran-uthmani.txt\` and \`docs/PDF/Quran/Source/quran-uthmani.xml\`

## Source integrity

The original TXT and XML files are immutable inputs. Their SHA-256 hashes are recorded in the dataset and validation report and verified before generation and tests. No source file is modified.

## Dataset schema

Each ayah record contains:

- \`surahNumber\`, \`ayahNumber\` — source-local indices
- \`globalAyahNumber\` — verified cumulative source order, not an explicit source identifier
- \`surahNameArabic\` — copied from XML \`sura/@name\`
- \`surahName\` — \`null\` because neither source provides an English name
- \`arabicText\` — copied verbatim from XML \`aya/@text\`
- \`bismillahText\` — copied verbatim from XML \`aya/@bismillah\` or \`null\`
- \`sourceReference\` — XML XPath and TXT line number

## Numbering and Bismillah

Source numbering is preserved exactly. No Bismillah text was added, removed, or merged. XML Bismillah attributes are preserved separately. See \`validation/validation-report.md\` for the display strategy, which is separate from source data and requires reviewer approval.

## Commands

- Regenerate: \`npx tsx scripts/prepare-quran-dataset.ts\`
- Validate tests: \`npm run test -- tests/unit/quran-dataset.test.ts\`

## Status

${validation.checks.every((check) => check.status === "PASS") ? "All structural checks pass for the supplied artifacts." : "Structural checks failed; see validation report."} Dataset contains ${dataset.surahCount} surahs and ${dataset.ayahCount} ayah records. Publication and UI integration remain blocked pending approval.
`;
}

function main(): void {
  const txtSource = loadSource("txt");
  const xmlSource = loadSource("xml");
  const validation = validateSources(txtSource.text, xmlSource.text);
  const failures = validation.checks.filter((check) => check.status === "FAIL");

  if (failures.length > 0) {
    throw new Error(`Validation failed: ${failures.map((check) => `${check.name} (${check.detail})`).join("; ")}`);
  }

  const dataset = buildDataset(
    validation,
    { txt: txtSource.sha256, xml: xmlSource.sha256 },
    extractProvenance(xmlSource.text),
  );

  mkdirSync(validationDirectory, { recursive: true });
  writeFileSync(datasetPath, `${JSON.stringify(dataset, null, 2)}\n`, "utf8");
  writeFileSync(reportPath, renderReport(dataset, validation), "utf8");
  writeFileSync(readmePath, renderReadme(dataset, validation), "utf8");

  console.log(`dataset=${basename(datasetPath)} surahs=${dataset.surahCount} ayahs=${dataset.ayahCount} checks=${validation.checks.length}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
