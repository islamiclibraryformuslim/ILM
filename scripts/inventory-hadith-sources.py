import argparse
import hashlib
import json
import re
import warnings
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any

from pypdf import PdfReader

PROJECT_ROOT = Path(__file__).resolve().parents[1]
SOURCE_ROOT = PROJECT_ROOT / "docs" / "PDF" / "Hadith-Collection-PDFs"
OUTPUT_ROOT = PROJECT_ROOT / "data" / "hadith" / "manifests"
SCHEMA_VERSION = 1
PROBE_PAGES = 2
URDU_SCRIPT = re.compile(r"[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]")
LATIN_SCRIPT = re.compile(r"[A-Za-z]")

EN_COLLECTIONS = {
    "Abu-Dawud": ("abu-dawud", "Abu Dawud", "Book"),
    "Authentic-Supplications": ("authentic-supplications", "Authentic Supplications of the Prophet", "Section"),
    "Hadith-Qudsi": ("hadith-qudsi", "Hadith Qudsi", "Section"),
    "Maliks-Muwatta": ("maliks-muwatta", "Malik's Muwatta", "Book"),
    "Nawawi-40-Hadith": ("nawawi-40-hadith", "Nawawi's Forty Hadith", "Section"),
    "Sahih-Bukhari": ("sahih-bukhari", "Sahih Bukhari", "Book"),
    "Sahih-Muslim": ("sahih-muslim", "Sahih Muslim", "Book"),
    "Shama-il-Tirmidhi": ("shama-il-tirmidhi", "Shama-il Tirmidhi", "Chapter"),
}

UR_COLLECTIONS = [
    (re.compile(r"musnad\s+ahmad\s+ibn\s+hanbal", re.I), "musnad-ahmad-ibn-hanbal-urdu", "Musnad Ahmad ibn Hanbal (Urdu)", "Volume"),
    (re.compile(r"(?:sahi|sahih)\s+bukhari", re.I), "sahih-bukhari-urdu", "Sahih Bukhari (Urdu)", "Volume"),
    (re.compile(r"(?:sahi|sahih)\s+muslim", re.I), "sahih-muslim-urdu", "Sahih Muslim (Urdu)", "Volume"),
    (re.compile(r"sunan\s+abu\s+dawood", re.I), "sunan-abu-dawood-urdu", "Sunan Abu Dawud (Urdu)", "Volume"),
    (re.compile(r"sunan\s+ibne\s+maja", re.I), "sunan-ibne-maja-urdu", "Sunan Ibn Majah (Urdu)", "Volume"),
    (re.compile(r"sunan\s+nisai", re.I), "sunan-nisai-urdu", "Sunan Nisai (Urdu)", "Volume"),
    (re.compile(r"musannaf\s+ibn\s+abi\s+shaibah", re.I), "musannaf-ibn-abi-shaibah-urdu", "Musannaf Ibn Abi Shaibah (Urdu)", "Volume"),
    (re.compile(r"mishkaat", re.I), "mishkat-urdu", "Mishkat al-Masabih (Urdu)", "Volume"),
    (re.compile(r"jamia\s+tirmazi", re.I), "jami-tirmidhi-urdu", "Jami Tirmidhi (Urdu)", "Volume"),
    (re.compile(r"al\s+mustadrak", re.I), "al-mustadrak-urdu", "Al Mustadrak Lil Hakim (Urdu)", "Volume"),
]

EDITION_HINT_PATTERNS = [
    (re.compile(r"darussalam", re.I), "Darussalam"),
    (re.compile(r"tahqeeq\s+o\s+takhreej\s+by\s+zubair\s+ali\s+zai", re.I), "Tahqeeq o Takhreej by Zubair Ali Zai"),
    (re.compile(r"tehqiq-w-takhreej\s+albani", re.I), "Tehqiq-w-Takhreej Albani"),
    (re.compile(r"tahkeem-o-takhreej\s+of\s+sheikh\s+hafiz\s+zubair\s+ali\s+zai", re.I), "Tahkeem-o-Takhreej of Sheikh Hafiz Zubair Ali Zai"),
]


def write_text(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8", newline="\n")


def write_json(path: Path, value: object) -> None:
    write_text(path, json.dumps(value, ensure_ascii=False, indent=2, sort_keys=True) + "\n")


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def metadata_value(metadata: Any, key: str) -> str | None:
    if not metadata:
        return None
    for raw_key, raw_value in metadata.items():
        if str(raw_key).lstrip("/") == key:
            value = str(raw_value).strip()
            return value or None
    return None


def count_image_xobjects(page: Any) -> int:
    resources = page.get("/Resources")
    if not resources:
        return 0
    resources = resources.get_object()
    xobjects = resources.get("/XObject")
    if not xobjects:
        return 0
    xobjects = xobjects.get_object()
    count = 0
    for name in xobjects.keys():
        obj = xobjects.get(name)
        if not obj:
            continue
        try:
            resolved = obj.get_object()
        except AttributeError:
            resolved = obj
        if str(resolved.get("/Subtype")) == "/Image":
            count += 1
    return count


def identify_en_collection(relative: Path) -> dict[str, str] | None:
    directory = relative.parts[0]
    if directory not in EN_COLLECTIONS:
        return None
    slug, title, unit_label = EN_COLLECTIONS[directory]
    return {"slug": slug, "title": title, "unitLabel": unit_label, "sourceHint": directory}


def identify_ur_collection(file_name: str) -> dict[str, str] | None:
    for pattern, slug, title, unit_label in UR_COLLECTIONS:
        if pattern.search(file_name):
            return {"slug": slug, "title": title, "unitLabel": unit_label, "sourceHint": slug}
    return None


def edition_hints(file_name: str) -> list[str]:
    hints = []
    for pattern, hint in EDITION_HINT_PATTERNS:
        if pattern.search(file_name) and hint not in hints:
            hints.append(hint)
    return hints


def volume_hint(file_name: str) -> str | None:
    match = re.search(r"(?:vol(?:ume)?|jild)[\s-]*(\d+)", file_name, re.I)
    if match:
        return match.group(1)
    match = re.search(r"(?:^|\s)(\d+)\s+urdu\.pdf$", file_name, re.I)
    if match:
        return match.group(1)
    match = re.search(r"(?:^|\s)(\d+)(?:\.pdf)?$", file_name, re.I)
    if match:
        return match.group(1)
    match = re.search(r"\b(\d+)\s*-\s*\d+\.pdf$", file_name, re.I)
    if match:
        return match.group(1)
    return None


def language_confidence(language: str, text: str, file_name: str, collection: dict[str, str] | None) -> str:
    urdu_chars = len(URDU_SCRIPT.findall(text))
    latin_chars = len(LATIN_SCRIPT.findall(text))
    if language == "en":
        if "Hadith Collection" in text or latin_chars > 80:
            return "HIGH"
        if collection:
            return "MEDIUM"
        return "LOW"
    if urdu_chars > 20:
        return "HIGH"
    if re.search(r"urdu|\bur\b|jild|vol", file_name, re.I) or collection:
        return "MEDIUM"
    return "LOW" if latin_chars == 0 else "LOW"


def extraction_feasibility(
    language: str,
    error: str | None,
    extracted_characters: int,
    image_objects: int,
) -> str:
    if error:
        return "EXTRACTION_ERROR"
    if language == "ur":
        if extracted_characters > 0:
            return "TEXT_LAYER_PRESENT_UNVERIFIED"
        if image_objects > 0:
            return "IMAGE_ONLY_OCR_REQUIRED"
        return "NO_TEXT_LAYER_OCR_REQUIRED"
    if extracted_characters >= 200:
        return "TEXT_LAYER_USABLE"
    if extracted_characters > 0:
        return "TEXT_LAYER_UNRELIABLE"
    if image_objects > 0:
        return "IMAGE_ONLY_OCR_REQUIRED"
    return "NO_TEXT_LAYER_OCR_REQUIRED"


def probe_pdf(path: Path) -> dict[str, Any]:
    probe: dict[str, Any] = {
        "encrypted": None,
        "decryptedWithEmptyPassword": None,
        "pageCount": None,
        "probedPageCount": PROBE_PAGES,
        "extractedCharacters": 0,
        "urduScriptCharacters": 0,
        "latinCharacters": 0,
        "imageXObjects": 0,
        "metadata": {},
        "error": None,
        "textSample": None,
    }
    try:
        reader = PdfReader(str(path))
        probe["pageCount"] = len(reader.pages)
        probe["encrypted"] = reader.is_encrypted
        if reader.is_encrypted:
            probe["decryptedWithEmptyPassword"] = bool(reader.decrypt(""))
        metadata = reader.metadata
        probe["metadata"] = {
            "author": metadata_value(metadata, "Author"),
            "creator": metadata_value(metadata, "Creator"),
            "producer": metadata_value(metadata, "Producer"),
            "creationDate": metadata_value(metadata, "CreationDate"),
            "title": metadata_value(metadata, "Title"),
            "subject": metadata_value(metadata, "Subject"),
        }
        if not reader.is_encrypted or probe["decryptedWithEmptyPassword"]:
            text_parts: list[str] = []
            for page in reader.pages[:PROBE_PAGES]:
                probe["imageXObjects"] += count_image_xobjects(page)
                text_parts.append(page.extract_text() or "")
            text = "\n".join(text_parts)
            probe["extractedCharacters"] = len(text)
            probe["urduScriptCharacters"] = len(URDU_SCRIPT.findall(text))
            probe["latinCharacters"] = len(LATIN_SCRIPT.findall(text))
            probe["textSample"] = text[:160].replace("\n", " ").strip() or None
    except Exception as exc:
        probe["error"] = f"{type(exc).__name__}: {exc}"
    return probe


def inventory(language: str, source_root: Path) -> dict[str, Any]:
    paths = sorted(source_root.rglob("*.pdf")) if language == "en" else sorted(source_root.glob("*.pdf"))
    entries: list[dict[str, Any]] = []
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        for path in paths:
            relative = path.relative_to(source_root)
            data = path.read_bytes()
            collection = identify_en_collection(relative) if language == "en" else identify_ur_collection(path.name)
            probe = probe_pdf(path)
            valid_header = data[:5] == b"%PDF-"
            feasibility = extraction_feasibility(
                language,
                probe["error"],
                probe["extractedCharacters"],
                probe["imageXObjects"],
            )
            entries.append(
                {
                    "fileName": path.name,
                    "relativePath": relative.as_posix(),
                    "bytes": len(data),
                    "sha256": sha256_bytes(data),
                    "validPdfHeader": valid_header,
                    "corrupt": not valid_header or probe["error"] is not None,
                    "collectionSlug": collection["slug"] if collection else None,
                    "collectionTitle": collection["title"] if collection else None,
                    "unitLabel": collection["unitLabel"] if collection else None,
                    "volumeHint": volume_hint(path.name),
                    "editionHints": edition_hints(path.name),
                    "sourceLanguage": language,
                    "sourceLanguageConfidence": language_confidence(
                        language,
                        probe["textSample"] or "",
                        path.name,
                        collection,
                    ),
                    "extractionFeasibility": feasibility,
                    "ocrRequired": feasibility
                    in {
                        "TEXT_LAYER_UNRELIABLE",
                        "TEXT_LAYER_PRESENT_UNVERIFIED",
                        "IMAGE_ONLY_OCR_REQUIRED",
                        "NO_TEXT_LAYER_OCR_REQUIRED",
                    },
                    "probe": probe,
                }
            )

    hash_counts = Counter(entry["sha256"] for entry in entries)
    for entry in entries:
        entry["duplicateSha256GroupSize"] = hash_counts[entry["sha256"]]

    duplicate_hashes = sorted(hash for hash, count in hash_counts.items() if count > 1)
    feasibility_counts = Counter(entry["extractionFeasibility"] for entry in entries)
    collection_counts = Counter(entry["collectionSlug"] for entry in entries if entry["collectionSlug"])
    return {
        "schemaVersion": SCHEMA_VERSION,
        "language": language,
        "sourceDirectory": source_root.relative_to(PROJECT_ROOT).as_posix(),
        "probePagesPerPdf": PROBE_PAGES,
        "summary": {
            "pdfCount": len(entries),
            "totalBytes": sum(entry["bytes"] for entry in entries),
            "pageCount": sum(entry["probe"]["pageCount"] or 0 for entry in entries),
            "corruptPdfCount": sum(1 for entry in entries if entry["corrupt"]),
            "encryptedPdfCount": sum(1 for entry in entries if entry["probe"]["encrypted"]),
            "ocrRequiredPdfCount": sum(1 for entry in entries if entry["ocrRequired"]),
            "duplicateHashCount": len(duplicate_hashes),
            "collectionCount": len(collection_counts),
            "feasibilityCounts": dict(sorted(feasibility_counts.items())),
            "probedExtractedCharacters": sum(entry["probe"]["extractedCharacters"] for entry in entries),
        },
        "collections": [
            {"slug": slug, "pdfCount": count}
            for slug, count in sorted(collection_counts.items())
        ],
        "duplicateHashes": duplicate_hashes,
        "files": entries,
    }


def render_markdown(report: dict[str, Any]) -> str:
    summary = report["summary"]
    lines = [
        f"# Hadith source inventory: {report['language'].upper()}",
        "",
        f"- Source directory: `{report['sourceDirectory']}`",
        f"- PDFs: {summary['pdfCount']}",
        f"- Total bytes: {summary['totalBytes']}",
        f"- Pages: {summary['pageCount']}",
        f"- Collections identified: {summary['collectionCount']}",
        f"- Corrupt PDFs: {summary['corruptPdfCount']}",
        f"- Encrypted PDFs: {summary['encryptedPdfCount']}",
        f"- OCR-required PDFs: {summary['ocrRequiredPdfCount']}",
        f"- Duplicate hashes: {summary['duplicateHashCount']}",
        f"- Probed extracted characters: {summary['probedExtractedCharacters']}",
        "",
        "## Feasibility",
        "",
    ]
    for key, value in summary["feasibilityCounts"].items():
        lines.append(f"- `{key}`: {value}")
    lines.extend(["", "## Collections", "", "| Collection | PDFs |", "| --- | ---: |"])
    for collection in report["collections"]:
        lines.append(f"| {collection['slug']} | {collection['pdfCount']} |")
    lines.extend(
        [
            "",
            "## Files",
            "",
            "| File | Bytes | SHA-256 | Collection | Feasibility | Language confidence |",
            "| --- | ---: | --- | --- | --- | --- |",
        ]
    )
    for entry in report["files"]:
        collection = entry["collectionSlug"] or "UNIDENTIFIED"
        lines.append(
            f"| {entry['relativePath']} | {entry['bytes']} | `{entry['sha256']}` | {collection} | "
            f"{entry['extractionFeasibility']} | {entry['sourceLanguageConfidence']} |"
        )
    return "\n".join(lines) + "\n"


def build_outputs() -> dict[str, str]:
    outputs: dict[str, str] = {}
    for language in ("en", "ur"):
        report = inventory(language, SOURCE_ROOT / language.upper())
        prefix = f"source-inventory-{language}.v1"
        outputs[f"{prefix}.json"] = json.dumps(report, ensure_ascii=False, indent=2, sort_keys=True) + "\n"
        outputs[f"{prefix}.md"] = render_markdown(report)
    return outputs


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    outputs = build_outputs()
    if args.check:
        mismatches = []
        for name, content in outputs.items():
            path = OUTPUT_ROOT / name
            if not path.exists() or path.read_text(encoding="utf-8") != content:
                mismatches.append(name)
        print(json.dumps({"deterministic": not mismatches, "mismatches": mismatches}, indent=2))
        if mismatches:
            raise SystemExit(1)
        return
    for name, content in outputs.items():
        write_text(OUTPUT_ROOT / name, content)
    print(
        json.dumps(
            {
                "reports": sorted(outputs),
                "pdfs": sum(1 for name in outputs if name.endswith(".json")),
            },
            indent=2,
        )
    )


if __name__ == "__main__":
    main()
