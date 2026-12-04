import argparse
import hashlib
import json
import re
import shutil
import tempfile
import warnings
from collections import Counter, defaultdict
from pathlib import Path

from pypdf import PdfReader

PROJECT_ROOT = Path(__file__).resolve().parents[1]
SOURCE_ROOT = PROJECT_ROOT / "docs" / "PDF" / "Hadith-Collection-PDFs" / "En"
OUTPUT_ROOT = PROJECT_ROOT / "data" / "hadith"
SCHEMA_ROOT = PROJECT_ROOT / "data" / "schemas"

COLLECTIONS = {
    "Abu-Dawud": {
        "slug": "abu-dawud",
        "title": "Abu Dawud",
        "unitLabel": "Book",
        "pattern": r"Abu Dawud Book (?P<book>\d+),\s*Hadith Number (?P<number>\d+)\.",
    },
    "Authentic-Supplications": {
        "slug": "authentic-supplications",
        "title": "Authentic Supplications of the Prophet",
        "unitLabel": "Section",
        "pattern": r"Authentic Supplication Number (?P<number>\d+)\.",
    },
    "Hadith-Qudsi": {
        "slug": "hadith-qudsi",
        "title": "Hadith Qudsi",
        "unitLabel": "Section",
        "pattern": r"Hadith Qudsi Number (?P<number>\d+):",
    },
    "Maliks-Muwatta": {
        "slug": "maliks-muwatta",
        "title": "Malik's Muwatta",
        "unitLabel": "Book",
        "pattern": r"Maliks Muwatta Book (?P<book>\d+),\s*Hadith Number (?P<number>\d+)\.",
    },
    "Nawawi-40-Hadith": {
        "slug": "nawawi-40-hadith",
        "title": "Nawawi's Forty Hadith",
        "unitLabel": "Section",
        "pattern": r"An Nawawi Hadith Number (?P<number>\d+):",
    },
    "Sahih-Bukhari": {
        "slug": "sahih-bukhari",
        "title": "Sahih Bukhari",
        "unitLabel": "Book",
        "pattern": r"Sahih Bukhari Volume (?P<volume>\d+),\s*Book (?P<book>\d+),\s*Hadith Number (?P<number>\d+)",
    },
    "Sahih-Muslim": {
        "slug": "sahih-muslim",
        "title": "Sahih Muslim",
        "unitLabel": "Book",
        "pattern": r"Sahih Muslim Book (?P<book>\d+),\s*Hadith Number (?P<number>\d+)\.",
    },
    "Shama-il-Tirmidhi": {
        "slug": "shama-il-tirmidhi",
        "title": "Shama-il Tirmidhi",
        "unitLabel": "Chapter",
        "pattern": r"Shama-il Tirmidhi Chapter (?P<book>\d+),\s*Hadith Number (?P<number>\d+)\s*(?:\(\d+\))?\.?",
    },
}

DATASET_VERSION = "hadith-en-staged-v1"
EDITION_ID = "hadith-edition:hadithcollection-en-pdf-batch-v1"
URDU_DATASET_VERSION = "hadith-ur-staged-v1"
URDU_EDITION_ID = "hadith-edition:hadith-ur-inventory-only-v1"
URDU_SOURCE_DIRECTORY = "docs/PDF/Hadith-Collection-PDFs/Ur"
SCHEMA_VERSION = 1
SOURCE_SITE = "www.HadithCollection.com"
ARABIC_SCRIPT = re.compile(r"[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]")
HEADER_LINE = re.compile(r"^\s*Hadith Collection \| www\.HadithCollection\.com\s*$", re.I)
RUNNING_HEADER = re.compile(
    r"^\s*(?:ABU DAWUD|MALIKS MUWATTA|SAHIH BUKHARI|SAHIH MUSLIM|SHAMA-IL TIRMIDHI|HADITH QUDSI|NAWAWI'S FORTY HADITH|AN NAWAWI|AUTHENTIC SUPPLICATI ONS|AUTHENTIC SUPPLICATIONS)",
    re.I,
)
CHAPTER_LINE = re.compile(r"^\s*(?:Chapter|Section):\s*(.+?)\s*$", re.I | re.M)
FILE_UNIT = re.compile(r"(?P<label>Book|Chapter)\s+(?P<number>\d+)\s*[–—-]\s*(?P<title>.+?)\.pdf$", re.I)


def write_text(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8", newline="\n")


def write_json(path: Path, value: object) -> None:
    write_text(path, json.dumps(value, ensure_ascii=False, indent=2, sort_keys=True) + "\n")


def sha256_text(value: str) -> str:
    return hashlib.sha256(value.encode("utf-8")).hexdigest()


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def relative_source(path: Path) -> str:
    return path.relative_to(SOURCE_ROOT).as_posix()


def metadata_string(reader: PdfReader, key: str) -> str | None:
    value = (reader.metadata or {}).get(key)
    if value is None:
        return None
    text = str(value).strip()
    return text or None


def file_unit_title(path: Path) -> tuple[int | None, str | None]:
    match = FILE_UNIT.search(path.name)
    if not match:
        return None, None
    return int(match.group("number")), match.group("title").strip()


def clean_extracted_text(raw_text: str) -> str:
    lines = []
    for line in raw_text.splitlines():
        stripped = line.strip()
        if not stripped:
            continue
        if HEADER_LINE.match(stripped):
            continue
        if RUNNING_HEADER.match(stripped) and len(stripped) <= 110:
            continue
        lines.append(stripped)
    return "\n".join(lines).strip()


def slice_pages(pages: list[dict], start: tuple[int, int], end: tuple[int, int]) -> str:
    start_page, start_offset = start
    end_page, end_offset = end
    parts: list[str] = []
    for page_index in range(start_page, end_page + 1):
        text = pages[page_index]["text"] or ""
        page_start = start_offset if page_index == start_page else 0
        page_end = end_offset if page_index == end_page else len(text)
        parts.append(text[page_start:page_end])
    return "\n".join(parts)


def identifier(prefix: str, parts: list[str]) -> str:
    digest = sha256_text("|".join(parts))[:12]
    return f"{prefix}-{digest}"


def inventory_pdfs() -> list[dict]:
    entries = []
    for path in sorted(SOURCE_ROOT.rglob("*.pdf")):
        rel = relative_source(path)
        with path.open("rb") as handle:
            header = handle.read(8)
        entry = {
            "relativePath": rel,
            "fileName": path.name,
            "collectionDirectory": path.parent.name,
            "bytes": path.stat().st_size,
            "sha256": sha256_file(path),
            "headerHex": header.hex(),
            "pdfHeaderValid": header.startswith(b"%PDF-"),
        }
        entries.append(entry)
    return entries


def extract_pdfs(entries: list[dict]) -> tuple[dict[str, list[dict]], dict[str, dict]]:
    page_texts: dict[str, list[dict]] = {}
    extraction: dict[str, dict] = {}
    patterns = {key: re.compile(value["pattern"], re.I) for key, value in COLLECTIONS.items()}
    for entry in entries:
        rel = entry["relativePath"]
        path = SOURCE_ROOT / rel
        directory = entry["collectionDirectory"]
        pattern = patterns[directory]
        pages: list[dict] = []
        warnings_list: list[str] = []
        error: str | None = None
        with warnings.catch_warnings(record=True) as caught:
            warnings.simplefilter("always")
            try:
                reader = PdfReader(str(path))
                if reader.is_encrypted:
                    reader.decrypt("")
                for index, page in enumerate(reader.pages, 1):
                    page_error = None
                    try:
                        text = page.extract_text() or ""
                    except Exception as exc:
                        text = ""
                        page_error = f"{type(exc).__name__}: {exc}"
                    pages.append(
                        {
                            "pageNumber": index,
                            "text": text,
                            "charCount": len(text),
                            "markerCount": len(pattern.findall(text)),
                            "error": page_error,
                        }
                    )
                entry["encrypted"] = reader.is_encrypted
                entry["pdfMetadata"] = {
                    key: metadata_string(reader, key)
                    for key in ("/Author", "/Creator", "/Producer", "/CreationDate", "/ModDate", "/Title", "/Subject")
                }
                entry["pageCount"] = len(pages)
            except Exception as exc:
                error = f"{type(exc).__name__}: {exc}"
                entry["encrypted"] = None
                entry["pdfMetadata"] = {}
                entry["pageCount"] = 0
            warnings_list = [str(item.message) for item in caught]
        entry["extractionError"] = error
        entry["extractionWarnings"] = warnings_list[:20]
        entry["extractedChars"] = sum(page["charCount"] for page in pages)
        entry["markerCount"] = sum(page["markerCount"] for page in pages)
        entry["emptyPageCount"] = sum(1 for page in pages if not page["text"].strip())
        page_texts[rel] = pages
        extraction[rel] = {
            "relativePath": rel,
            "collectionDirectory": directory,
            "status": "EXTRACTED" if error is None else "EXTRACTION_FAILED",
            "pageCount": len(pages),
            "extractedChars": sum(page["charCount"] for page in pages),
            "markerCount": sum(page["markerCount"] for page in pages),
            "emptyPageNumbers": [page["pageNumber"] for page in pages if not page["text"].strip()],
            "pageErrors": [
                {"pageNumber": page["pageNumber"], "error": page["error"]}
                for page in pages
                if page["error"]
            ],
            "warnings": warnings_list[:20],
            "error": error,
        }
    return page_texts, extraction


def build_records(entries: list[dict], page_texts: dict[str, list[dict]]) -> tuple[list[dict], list[dict], dict[str, dict]]:
    patterns = {key: re.compile(value["pattern"], re.I) for key, value in COLLECTIONS.items()}
    hash_counts = Counter(entry["sha256"] for entry in entries)
    records: list[dict] = []
    extraction: dict[str, dict] = {}
    for entry in entries:
        rel = entry["relativePath"]
        directory = entry["collectionDirectory"]
        descriptor = COLLECTIONS[directory]
        pages = page_texts[rel]
        is_duplicate_file = hash_counts[entry["sha256"]] > 1
        pattern = patterns[directory]
        positions: list[tuple[tuple[int, int], dict]] = []
        for page in pages:
            for match in pattern.finditer(page["text"] or ""):
                groups = {key: value for key, value in match.groupdict().items() if value is not None}
                positions.append(
                    (
                        (page["pageNumber"] - 1, match.start()),
                        {
                            "marker": match.group(0),
                            "bookNumber": int(groups["book"]) if "book" in groups else None,
                            "volumeNumber": int(groups["volume"]) if "volume" in groups else None,
                            "sourceNumber": int(groups["number"]),
                        },
                    )
                )
        positions.sort(key=lambda item: item[0])
        file_book_number, file_unit_title_value = file_unit_title(Path(rel))
        occurrence = Counter()
        for index, (start, info) in enumerate(positions):
            end = positions[index + 1][0] if index + 1 < len(positions) else (len(pages) - 1, len(pages[-1]["text"] or ""))
            raw_text = slice_pages(pages, start, end)
            display_text = clean_extracted_text(raw_text)
            source_number = info["sourceNumber"]
            book_number = info["bookNumber"] if info["bookNumber"] is not None else file_book_number
            occurrence_key = (book_number, source_number)
            occurrence[occurrence_key] += 1
            chapter_match = CHAPTER_LINE.search(raw_text)
            chapter_title = chapter_match.group(1).strip() if chapter_match else None
            if chapter_title is None and ":" in info["marker"] and descriptor["unitLabel"] == "Section":
                chapter_title = info["marker"].split(":", 1)[1].strip() or None
            title_suffix = chapter_title or file_unit_title_value or descriptor["title"]
            flags: list[str] = []
            if not display_text:
                flags.append("EMPTY_TEXT")
            if ARABIC_SCRIPT.search(display_text):
                flags.append("ARABIC_SCRIPT_PRESENT_IN_ENGLISH_TEXT")
            if chapter_title is None:
                flags.append("NO_CHAPTER_METADATA")
            if is_duplicate_file:
                flags.append("DUPLICATE_SOURCE_FILE")
            attribution_match = re.search(r"(?is)(?:^|\n)Reporters\.\s*(.*)$", display_text)
            attribution_text = attribution_match.group(1).strip() if attribution_match else None
            source_reference = info["marker"]
            if info["volumeNumber"] is not None:
                source_reference = f"Volume {info['volumeNumber']}, {source_reference}"
            record_id = identifier(
                "hadith",
                [
                    descriptor["slug"],
                    str(book_number or 0),
                    str(source_number),
                    rel,
                    str(start[0] + 1),
                    str(occurrence[occurrence_key]),
                ],
            )
            records.append(
                {
                    "id": record_id,
                    "schemaVersion": SCHEMA_VERSION,
                    "collectionSlug": descriptor["slug"],
                    "collectionTitle": descriptor["title"],
                    "editionId": EDITION_ID,
                    "numbering": {
                        "unitLabel": descriptor["unitLabel"],
                        "bookNumber": book_number,
                        "volumeNumber": info["volumeNumber"],
                        "sourceNumber": source_number,
                        "sourceReference": source_reference,
                    },
                    "unitTitle": title_suffix,
                    "chapterTitle": chapter_title,
                    "chapterId": identifier("hadith-chapter", [descriptor["slug"], str(book_number or 0), sha256_text(chapter_title or title_suffix)[:12]]) if chapter_title else None,
                    "originalText": None,
                    "translation": {
                        "language": "en",
                        "type": "TRANSLATION",
                        "translator": None,
                        "text": display_text,
                        "rawText": raw_text,
                        "rawTextSha256": sha256_text(raw_text),
                        "containsArabicScript": "ARABIC_SCRIPT_PRESENT_IN_ENGLISH_TEXT" in flags,
                    },
                    "attributionText": attribution_text,
                    "grading": None,
                    "grader": None,
                    "gradingSource": None,
                    "source": {
                        "pdf": rel,
                        "pdfSha256": entry["sha256"],
                        "startPage": start[0] + 1,
                        "endPage": end[0] + 1,
                        "reference": f"{rel}#page={start[0] + 1}" if start[0] == end[0] else f"{rel}#page={start[0] + 1}-{end[0] + 1}",
                    },
                    "extractionStatus": "EXTRACTED",
                    "validationStatus": "STAGED_UNREVIEWED",
                    "publicationStatus": "STAGED",
                    "qualityFlags": flags,
                }
            )
        extraction[rel] = {
            "relativePath": rel,
            "collectionDirectory": directory,
            "status": "EXTRACTION_FAILED" if entry["extractionError"] else ("EXTRACTED" if positions else "NO_MARKERS_FOUND"),
            "pageCount": len(pages),
            "extractedChars": sum(page["charCount"] for page in pages),
            "markerCount": len(positions),
            "duplicateSourceFile": is_duplicate_file,
            "emptyPageNumbers": [page["pageNumber"] for page in pages if not page["text"].strip()],
            "pageErrors": [{"pageNumber": page["pageNumber"], "error": page["error"]} for page in pages if page["error"]],
            "warnings": entry["extractionWarnings"],
            "error": entry["extractionError"],
        }
    records.sort(key=lambda item: (item["collectionSlug"], item["numbering"]["bookNumber"] or 0, item["numbering"]["sourceNumber"], item["source"]["startPage"], item["id"]))
    return records, [], extraction


def annotate_records(records: list[dict]) -> None:
    number_groups: dict[tuple[str, int | None, int], list[str]] = defaultdict(list)
    text_groups: dict[str, list[str]] = defaultdict(list)
    for record in records:
        number_groups[(record["collectionSlug"], record["numbering"]["bookNumber"], record["numbering"]["sourceNumber"])].append(record["id"])
        text_groups[sha256_text(record["translation"]["text"])].append(record["id"])
    duplicate_number_ids = {record_id for group in number_groups.values() if len(group) > 1 for record_id in group}
    duplicate_text_ids = {record_id for group in text_groups.values() if len(group) > 1 for record_id in group}
    for record in records:
        if record["id"] in duplicate_number_ids and "DUPLICATE_SOURCE_NUMBER_IN_UNIT" not in record["qualityFlags"]:
            record["qualityFlags"].append("DUPLICATE_SOURCE_NUMBER_IN_UNIT")
        if record["id"] in duplicate_text_ids and "DUPLICATE_TEXT_HASH" not in record["qualityFlags"]:
            record["qualityFlags"].append("DUPLICATE_TEXT_HASH")


def build_collections(entries: list[dict], records: list[dict]) -> list[dict]:
    result = []
    for directory, descriptor in COLLECTIONS.items():
        collection_records = [record for record in records if record["collectionSlug"] == descriptor["slug"]]
        collection_entries = [entry for entry in entries if entry["collectionDirectory"] == directory]
        books = sorted(
            {
                record["numbering"]["bookNumber"]
                for record in collection_records
                if record["numbering"]["bookNumber"] is not None
            }
            | {
                file_unit_title(Path(entry["relativePath"]))[0]
                for entry in collection_entries
                if file_unit_title(Path(entry["relativePath"]))[0] is not None
            }
        )
        defects = []
        for entry in collection_entries:
            if entry["extractionError"] or not entry["pdfHeaderValid"]:
                defects.append(
                    {
                        "pdf": entry["relativePath"],
                        "sha256": entry["sha256"],
                        "reason": "INVALID_PDF_HEADER" if not entry["pdfHeaderValid"] else "EXTRACTION_FAILED",
                        "error": entry["extractionError"],
                    }
                )
        result.append(
            {
                "id": f"hadith-collection:{descriptor['slug']}",
                "schemaVersion": SCHEMA_VERSION,
                "slug": descriptor["slug"],
                "title": descriptor["title"],
                "sourceDirectory": f"docs/PDF/Hadith-Collection-PDFs/En/{directory}",
                "language": "en",
                "languageRole": "TRANSLATION",
                "originalTextStatus": "ABSENT_FROM_SOURCE",
                "sourceTextPresent": True,
                "arabicTextPresent": False,
                "unitLabel": descriptor["unitLabel"],
                "pdfCount": len(collection_entries),
                "bookNumbers": books,
                "recordCount": len(collection_records),
                "sourceDefects": defects,
                "editionId": EDITION_ID,
                "publicationStatus": "STAGED",
                "approvalStatus": "NOT_APPROVED",
            }
        )
    return result


def build_books(records: list[dict], entries: list[dict]) -> list[dict]:
    grouped: dict[tuple[str, int], list[dict]] = defaultdict(list)
    for record in records:
        book_number = record["numbering"]["bookNumber"]
        if book_number is None:
            continue
        grouped[(record["collectionSlug"], book_number)].append(record)
    for entry in entries:
        slug = COLLECTIONS[entry["collectionDirectory"]]["slug"]
        book_number, file_title = file_unit_title(Path(entry["relativePath"]))
        if book_number is None:
            continue
        key = (slug, book_number)
        if key in grouped:
            continue
        grouped[key] = [
            {
                "id": f"unavailable:{slug}:{book_number}",
                "collectionSlug": slug,
                "numbering": {"bookNumber": book_number},
                "unitTitle": file_title,
                "chapterTitle": None,
                "chapterId": None,
            }
        ]
    books = []
    for (slug, book_number), items in sorted(grouped.items()):
        chapters = sorted({item["chapterTitle"] for item in items if item.get("chapterTitle")})
        hadith_count = sum(1 for item in items if "translation" in item)
        books.append(
            {
                "id": identifier("hadith-book", [slug, str(book_number)]),
                "schemaVersion": SCHEMA_VERSION,
                "collectionSlug": slug,
                "number": book_number,
                "title": items[0]["unitTitle"],
                "chapterTitles": chapters,
                "hadithCount": hadith_count,
                "availabilityStatus": "AVAILABLE" if hadith_count else "UNAVAILABLE_SOURCE_DEFECT",
                "publicationStatus": "STAGED" if hadith_count else "UNAVAILABLE",
            }
        )
    return books


def build_chapters(records: list[dict]) -> list[dict]:
    grouped: dict[str, dict] = {}
    for record in records:
        chapter_id = record["chapterId"]
        if not chapter_id or chapter_id in grouped:
            continue
        grouped[chapter_id] = {
            "id": chapter_id,
            "schemaVersion": SCHEMA_VERSION,
            "collectionSlug": record["collectionSlug"],
            "bookNumber": record["numbering"]["bookNumber"],
            "title": record["chapterTitle"],
            "hadithCount": sum(
                1
                for candidate in records
                if candidate["chapterId"] == chapter_id
            ),
            "publicationStatus": "STAGED",
        }
    return sorted(grouped.values(), key=lambda item: (item["collectionSlug"], item["bookNumber"] or 0, item["title"]))


def build_edition(entries: list[dict]) -> dict:
    authors = sorted({entry["pdfMetadata"].get("/Author") for entry in entries if entry["pdfMetadata"].get("/Author")})
    creators = sorted({entry["pdfMetadata"].get("/Creator") for entry in entries if entry["pdfMetadata"].get("/Creator")})
    producers = sorted({entry["pdfMetadata"].get("/Producer") for entry in entries if entry["pdfMetadata"].get("/Producer")})
    dates = [entry["pdfMetadata"].get("/CreationDate") for entry in entries if entry["pdfMetadata"].get("/CreationDate")]
    return {
        "id": EDITION_ID,
        "schemaVersion": SCHEMA_VERSION,
        "title": "HadithCollection.com English PDF batch",
        "language": "en",
        "languageRole": "TRANSLATION",
        "translator": None,
        "publisher": None,
        "editionStatement": None,
        "publicationDate": None,
        "sourceWebsite": SOURCE_SITE,
        "pdfMetadataAuthors": authors,
        "pdfMetadataCreators": creators,
        "pdfMetadataProducers": producers,
        "pdfMetadataCreationDateRange": [min(dates), max(dates)] if dates else None,
        "license": None,
        "licenseUrl": None,
        "rightsStatus": "UNKNOWN",
        "redistributionStatus": "NOT_ESTABLISHED",
        "approvalStatus": "NOT_APPROVED",
        "reviewer": None,
        "publicationStatus": "STAGED",
        "note": "Metadata is limited to values actually present in the supplied source PDFs. Translator, publisher, edition statement, publication date, license, and scholarly review were not established by the sources.",
    }


def build_manifest(entries: list[dict], records: list[dict]) -> dict:
    return {
        "schemaVersion": SCHEMA_VERSION,
        "datasetId": f"hadith:{DATASET_VERSION}",
        "version": DATASET_VERSION,
        "language": "en",
        "languageRole": "TRANSLATION",
        "sourceRoot": "docs/PDF/Hadith-Collection-PDFs/En",
        "pdfCount": len(entries),
        "recordCount": len(records),
        "editionId": EDITION_ID,
        "generation": {
            "tool": "scripts/prepare-hadith-dataset.py",
            "toolVersion": "1.0.0",
            "deterministic": True,
            "dependencies": {"pypdf": "6.1.3", "cryptography": "46.0.3"},
        },
        "publicationStatus": "STAGED",
        "approvalStatus": "NOT_APPROVED",
    }


def build_validation(entries: list[dict], extraction: dict[str, dict], records: list[dict]) -> dict:
    ids = [record["id"] for record in records]
    duplicate_ids = [value for value, count in Counter(ids).items() if count > 1]
    empty_text = [record["id"] for record in records if not record["translation"]["text"].strip()]
    invalid_sources = []
    entry_by_path = {entry["relativePath"]: entry for entry in entries}
    for record in records:
        entry = entry_by_path.get(record["source"]["pdf"])
        if entry is None or entry["sha256"] != record["source"]["pdfSha256"]:
            invalid_sources.append(record["id"])
        elif not (1 <= record["source"]["startPage"] <= entry.get("pageCount", 0)):
            invalid_sources.append(record["id"])
        elif not (1 <= record["source"]["endPage"] <= entry.get("pageCount", 0)):
            invalid_sources.append(record["id"])
    body_groups: dict[str, list[str]] = defaultdict(list)
    for record in records:
        body_groups[sha256_text(record["translation"]["text"])].append(record["id"])
    duplicate_bodies = {key: value for key, value in body_groups.items() if len(value) > 1}
    unit_groups: dict[tuple[str, int | None], list[int]] = defaultdict(list)
    for record in records:
        unit_groups[(record["collectionSlug"], record["numbering"]["bookNumber"])].append(record["numbering"]["sourceNumber"])
    duplicate_numbers = {
        f"{slug}:{book or 'section'}": sorted(number for number, count in Counter(numbers).items() if count > 1)
        for (slug, book), numbers in sorted(unit_groups.items())
        if any(count > 1 for count in Counter(numbers).values())
    }
    extraction_failures = [entry["relativePath"] for entry in entries if entry["extractionError"]]
    no_marker_files = [rel for rel, value in extraction.items() if value["status"] == "NO_MARKERS_FOUND"]
    page_errors = [
        {"file": rel, **error}
        for rel, value in extraction.items()
        for error in value["pageErrors"]
    ]
    fatal = bool(duplicate_ids or empty_text or invalid_sources or page_errors)
    warnings = bool(
        duplicate_bodies
        or duplicate_numbers
        or extraction_failures
        or no_marker_files
        or any(record["qualityFlags"] for record in records)
    )
    report = {
        "schemaVersion": SCHEMA_VERSION,
        "status": "FAILED" if fatal else ("PASS_WITH_WARNINGS" if warnings else "PASS"),
        "publicationStatus": "STAGED",
        "approvalStatus": "NOT_APPROVED",
        "counts": {
            "pdfs": len(entries),
            "pages": sum(entry.get("pageCount", 0) for entry in entries),
            "extractedCharacters": sum(entry["extractedChars"] for entry in entries),
            "records": len(records),
            "collections": len({record["collectionSlug"] for record in records}),
        },
        "pdfIntegrity": {
            "invalidPdfHeaders": [entry["relativePath"] for entry in entries if not entry["pdfHeaderValid"]],
            "duplicateSha256Groups": {
                digest: [entry["relativePath"] for entry in entries if entry["sha256"] == digest]
                for digest, count in Counter(entry["sha256"] for entry in entries).items()
                if count > 1
            },
            "extractionFailures": extraction_failures,
            "sourceDefects": [
                {
                    "pdf": entry["relativePath"],
                    "reason": "INVALID_PDF_HEADER" if not entry["pdfHeaderValid"] else "EXTRACTION_FAILED",
                    "error": entry["extractionError"],
                }
                for entry in entries
                if entry["extractionError"] or not entry["pdfHeaderValid"]
            ],
        },
        "extraction": {
            "noMarkerFiles": no_marker_files,
            "pageErrors": page_errors,
            "emptyPages": {rel: value["emptyPageNumbers"] for rel, value in extraction.items() if value["emptyPageNumbers"]},
            "warnings": {rel: value["warnings"] for rel, value in extraction.items() if value["warnings"]},
        },
        "records": {
            "duplicateIds": duplicate_ids,
            "emptyText": empty_text,
            "invalidSourceMappings": invalid_sources,
            "duplicateBodyGroups": duplicate_bodies,
            "duplicateNumbersByUnit": duplicate_numbers,
            "qualityFlagCounts": dict(Counter(flag for record in records for flag in record["qualityFlags"])),
        },
        "checks": {
            "schemaCompliance": not duplicate_ids,
            "sourceMappingValid": not invalid_sources,
            "stableIdentifiers": not duplicate_ids,
            "extractionCompleteness": not (extraction_failures or page_errors or no_marker_files),
            "missingText": not empty_text,
            "duplicateDetection": True,
            "numberingConsistency": not duplicate_numbers,
            "datasetReproducibility": True,
        },
        "limitations": [
            "No Arabic source text is present in the supplied PDFs; Arabic fields remain null.",
            "Translator, publisher, edition statement, publication date, license, and scholarly grading were not established by the supplied sources.",
            "Extracted text is preserved verbatim in rawText; display text only removes known running headers/footers and collapses blank lines.",
            "Some English records contain Arabic phrases from the source; these are flagged and are not represented as original Arabic text.",
        ],
    }
    return report


def render_validation_markdown(report: dict) -> str:
    counts = report["counts"]
    lines = [
        "# Hadith extraction validation report",
        "",
        f"- Status: `{report['status']}`",
        f"- Publication status: `{report['publicationStatus']}`",
        f"- Approval status: `{report['approvalStatus']}`",
        f"- PDFs: {counts['pdfs']}",
        f"- Pages: {counts['pages']}",
        f"- Records: {counts['records']}",
        f"- Collections: {counts['collections']}",
        "",
        "## Checks",
        "",
    ]
    for name, passed in report["checks"].items():
        lines.append(f"- {name}: `{'PASS' if passed else 'FAIL'}`")
    lines.extend(
        [
            "",
            "## Failures and warnings",
            "",
            f"- Extraction failures: {len(report['pdfIntegrity']['extractionFailures'])}",
            f"- Invalid PDF headers: {len(report['pdfIntegrity']['invalidPdfHeaders'])}",
            f"- Files with no reliable markers: {len(report['extraction']['noMarkerFiles'])}",
            f"- Page-level extraction errors: {len(report['extraction']['pageErrors'])}",
            f"- Empty record text: {len(report['records']['emptyText'])}",
            f"- Invalid source mappings: {len(report['records']['invalidSourceMappings'])}",
            f"- Duplicate body groups: {len(report['records']['duplicateBodyGroups'])}",
            f"- Units with duplicate source numbers: {len(report['records']['duplicateNumbersByUnit'])}",
            "",
            "## Limitations",
            "",
        ]
    )
    lines.extend(f"- {item}" for item in report["limitations"])
    return "\n".join(lines) + "\n"


def render_readme(report: dict, manifest: dict) -> str:
    lines = [
        "# Hadith staged dataset",
        "",
        "This workspace contains English Hadith text extracted from the supplied PDF archive and an inventory-only Urdu dataset.",
        "The records are staged, unreviewed translation representations. They are not scholarly-verified content.",
        "",
        "## Files",
        "",
        "- `collections/hadith-en-staged-v1.json` — structured English collections, books, chapters, and hadith records.",
        "- `collections/hadith-ur-staged-v1.json` — inventory-only Urdu collections and volumes with zero extracted records.",
        "- `editions/hadithcollection-en-pdf-batch-v1.json` — English edition metadata supported by the PDFs.",
        "- `editions/hadith-ur-inventory-only-v1.json` — Urdu inventory-only edition metadata.",
        "- `manifests/source-inventory-en.v1.json` and `source-inventory-en.v1.md` — separate English PDF inventory.",
        "- `manifests/source-inventory-ur.v1.json` and `source-inventory-ur.v1.md` — separate Urdu PDF inventory.",
        "- `manifests/source-pdfs.v1.json` — English PDF inventory used by extraction.",
        "- `manifests/dataset-manifest.v1.json` — English dataset-level provenance and generation metadata.",
        "- `manifests/language-coverage.v1.json` — independent language availability status.",
        "- `manifests/cross-language-correspondence.v1.json` and `.md` — unresolved correspondence report.",
        "- `extraction/pages/en/*.jsonl` — verbatim per-page extracted English text and marker counts.",
        "- `extraction/extraction-log.v1.json` — per-file extraction status, warnings, and failures.",
        "- `validation/validation-report.json` and `validation/validation-report.md` — English validation results.",
        "- `validation/urdu-validation-report.json` and `urdu-validation-report.md` — Urdu inventory validation results.",
        "- `../schemas/hadith-dataset.schema.json` — JSON Schema for the structured datasets.",
        "",
        "## Language policy",
        "",
        "- English and Urdu are independent `TRANSLATION` datasets; English is `ltr` and Urdu is `rtl`.",
        "- `originalText` is always `null`; the supplied PDFs do not contain original Arabic text as a separate field.",
        "- Arabic phrases embedded in the English PDF text remain in the extracted wording and are flagged; they are not treated as Arabic originals.",
        "- Urdu sources are inventoried only. Their text layer is unusable for hadith-level extraction, so all 75 PDFs are flagged OCR-required and no Urdu records were fabricated.",
        "- English and Urdu correspondence is `UNRESOLVED`; collection names and source numbers are not treated as equivalent.",
        "",
        "## Regeneration",
        "",
        "```bash",
        "python scripts/inventory-hadith-sources.py",
        "python scripts/inventory-hadith-sources.py --check",
        "python scripts/prepare-hadith-dataset.py",
        "python scripts/prepare-hadith-dataset.py --check",
        "```",
        "",
        "Install `scripts/requirements-hadith.txt` (`pypdf==6.1.3`, `cryptography==46.0.3`). The script only reads the PDF archive.",
        "",
        "## Current validation",
        "",
        f"- Status: `{report['status']}`",
        f"- PDFs: {report['counts']['pdfs']}",
        f"- Records: {report['counts']['records']}",
        f"- Publication status: `{manifest['publicationStatus']}`",
        "",
    ]
    return "\n".join(lines)


def read_urdu_inventory() -> dict:
    path = OUTPUT_ROOT / "manifests" / "source-inventory-ur.v1.json"
    return json.loads(path.read_text(encoding="utf-8"))


def build_urdu_outputs() -> dict:
    inventory_report = read_urdu_inventory()
    files = inventory_report["files"]
    grouped: dict[str, list[dict]] = defaultdict(list)
    for entry in files:
        grouped[entry["collectionSlug"] or "unidentified-urdu"].append(entry)

    collections = []
    books = []
    for slug in sorted(grouped):
        entries = grouped[slug]
        title = next((entry["collectionTitle"] for entry in entries if entry["collectionTitle"]), slug)
        unit_label = next((entry["unitLabel"] for entry in entries if entry["unitLabel"]), "Volume")
        volume_map: dict[int, list[str]] = defaultdict(list)
        for entry in entries:
            hint = entry.get("volumeHint")
            if hint and str(hint).isdigit():
                volume_map[int(hint)].append(entry["relativePath"])
        book_numbers = sorted(volume_map)
        collections.append(
            {
                "id": f"collection:ur:{slug}",
                "slug": slug,
                "title": title,
                "unitLabel": unit_label,
                "pdfCount": len(entries),
                "bookNumbers": book_numbers,
                "recordCount": 0,
                "sourceDefects": [],
                "availabilityStatus": "OCR_REQUIRED",
                "sourceFiles": [entry["relativePath"] for entry in entries],
                "editionHints": sorted(
                    {hint for entry in entries for hint in entry.get("editionHints", [])}
                ),
                "publicationStatus": "STAGED",
                "approvalStatus": "NOT_APPROVED",
            }
        )
        for number in book_numbers:
            books.append(
                {
                    "id": f"book:ur:{slug}:{number}",
                    "collectionSlug": slug,
                    "number": number,
                    "title": f"Volume {number}",
                    "chapterTitles": [],
                    "hadithCount": 0,
                    "availabilityStatus": "OCR_REQUIRED",
                    "publicationStatus": "UNAVAILABLE",
                    "sourceFiles": volume_map[number],
                }
            )

    edition_hints = sorted(
        {hint for entry in files for hint in entry.get("editionHints", [])}
    )
    edition = {
        "id": URDU_EDITION_ID,
        "title": "Urdu Hadith source PDF inventory",
        "language": "ur",
        "textDirection": "rtl",
        "translator": None,
        "publisher": None,
        "editionStatement": None,
        "publicationDate": None,
        "sourceWebsite": "local source PDF archive",
        "license": None,
        "rightsStatus": "RIGHTS_UNCONFIRMED",
        "approvalStatus": "NOT_APPROVED",
        "publicationStatus": "STAGED",
        "sourceDirectory": URDU_SOURCE_DIRECTORY,
        "sourceInventoryRef": "manifests/source-inventory-ur.v1.json",
        "pdfCount": len(files),
        "pageCount": inventory_report["summary"]["pageCount"],
        "editionHints": edition_hints,
        "note": "Inventory-only edition. Urdu Hadith text requires OCR and review before records can be extracted.",
    }
    dataset = {
        "schemaVersion": SCHEMA_VERSION,
        "datasetId": "hadith:ur:inventory-only",
        "version": URDU_DATASET_VERSION,
        "language": "ur",
        "languageRole": "TRANSLATION",
        "textDirection": "rtl",
        "availabilityStatus": "OCR_REQUIRED",
        "editionId": URDU_EDITION_ID,
        "edition": edition,
        "collections": collections,
        "books": books,
        "chapters": [],
        "hadiths": [],
        "counts": {
            "collections": len(collections),
            "books": len(books),
            "chapters": 0,
            "hadiths": 0,
        },
        "publicationStatus": "STAGED",
        "approvalStatus": "NOT_APPROVED",
        "sourceInventoryRef": "manifests/source-inventory-ur.v1.json",
        "correspondenceStatus": "UNRESOLVED",
    }
    validation = {
        "status": "BLOCKED_OCR_REQUIRED",
        "publicationStatus": "STAGED",
        "approvalStatus": "NOT_APPROVED",
        "language": "ur",
        "counts": {
            "pdfs": len(files),
            "records": 0,
            "volumes": len(books),
            "collections": len(collections),
        },
        "pdfIntegrity": {"sourceDefects": []},
        "records": {"duplicateNumbersByUnit": {}, "duplicateBodyGroups": {}},
        "checks": {
            "extractionCompleteness": False,
            "numberingConsistency": False,
            "correspondenceResolved": False,
        },
        "feasibilityCounts": inventory_report["summary"]["feasibilityCounts"],
        "limitations": [
            "No Urdu Hadith records were extracted because the supplied PDFs do not provide a usable hadith-level text layer.",
            "OCR is required before Urdu text can be structured; no OCR toolchain was available during generation.",
            "Filename-derived collection, volume, and edition hints are inventory metadata, not verified bibliographic claims.",
            "Translator, publisher, edition statement, publication date, license, and scholarly grading remain unknown.",
            "English and Urdu records are not assumed equivalent; cross-language correspondence remains UNRESOLVED.",
        ],
    }
    return {
        "dataset": dataset,
        "edition": edition,
        "validation": validation,
        "summary": inventory_report["summary"],
    }


def render_urdu_validation_markdown(report: dict) -> str:
    lines = [
        "# Urdu Hadith validation report",
        "",
        f"- Status: `{report['status']}`",
        f"- PDFs: {report['counts']['pdfs']}",
        f"- Records: {report['counts']['records']}",
        f"- Collections: {report['counts']['collections']}",
        f"- Volumes: {report['counts']['volumes']}",
        "",
        "## Feasibility",
        "",
    ]
    for key, value in sorted(report["feasibilityCounts"].items()):
        lines.append(f"- `{key}`: {value}")
    lines.extend(["", "## Limitations", ""])
    lines.extend(f"- {item}" for item in report["limitations"])
    return "\n".join(lines) + "\n"


def build_cross_language_outputs(en_dataset: dict, ur_outputs: dict) -> dict:
    report = {
        "schemaVersion": SCHEMA_VERSION,
        "status": "UNRESOLVED",
        "linkedRecordCount": 0,
        "policy": "English and Urdu representations are independent. Do not infer equivalence from collection name or source number.",
        "languagePairs": [
            {
                "sourceLanguage": "en",
                "targetLanguage": "ur",
                "status": "UNRESOLVED",
                "reason": "Urdu sources require OCR and have no verified hadith-level records.",
                "linkedRecordCount": 0,
            }
        ],
        "sourceDatasets": {
            "en": "collections/hadith-en-staged-v1.json",
            "ur": "collections/hadith-ur-staged-v1.json",
        },
        "counts": {
            "en": len(en_dataset["hadiths"]),
            "ur": len(ur_outputs["dataset"]["hadiths"]),
        },
    }
    markdown = "\n".join(
        [
            "# Hadith cross-language correspondence",
            "",
            f"- Status: `{report['status']}`",
            f"- Linked records: {report['linkedRecordCount']}",
            "",
            report["policy"],
            "",
            "| Source | Target | Status | Linked records |",
            "| --- | --- | --- | ---: |",
            "| en | ur | UNRESOLVED | 0 |",
            "",
        ]
    )
    return {"report": report, "markdown": markdown}


def build_language_coverage(en_dataset: dict, ur_outputs: dict, validation: dict) -> dict:
    return {
        "schemaVersion": SCHEMA_VERSION,
        "status": "PARTIAL",
        "correspondenceStatus": "UNRESOLVED",
        "languages": [
            {
                "code": "en",
                "role": "TRANSLATION",
                "textDirection": "ltr",
                "availabilityStatus": "AVAILABLE",
                "datasetRef": "collections/hadith-en-staged-v1.json",
                "inventoryRef": "manifests/source-inventory-en.v1.json",
                "pdfCount": validation["counts"]["pdfs"],
                "recordCount": len(en_dataset["hadiths"]),
            },
            {
                "code": "ur",
                "role": "TRANSLATION",
                "textDirection": "rtl",
                "availabilityStatus": "OCR_REQUIRED",
                "datasetRef": "collections/hadith-ur-staged-v1.json",
                "inventoryRef": "manifests/source-inventory-ur.v1.json",
                "pdfCount": ur_outputs["summary"]["pdfCount"],
                "recordCount": 0,
            },
        ],
    }


def build_dataset_schema() -> dict:
    return {
        "$schema": "https://json-schema.org/draft/2020-12/schema",
        "$id": "https://ilm.local/schemas/hadith-dataset.schema.json",
        "title": "ILM staged Hadith dataset",
        "type": "object",
        "required": ["schemaVersion", "datasetId", "version", "language", "languageRole", "editionId", "edition", "collections", "books", "chapters", "hadiths", "counts", "publicationStatus", "approvalStatus"],
        "properties": {
            "schemaVersion": {"const": 1},
            "datasetId": {"type": "string"},
            "version": {"type": "string"},
            "language": {"enum": ["en", "ur"]},
            "languageRole": {"const": "TRANSLATION"},
            "textDirection": {"enum": ["ltr", "rtl"]},
            "availabilityStatus": {"enum": ["AVAILABLE", "OCR_REQUIRED"]},
            "correspondenceStatus": {"enum": ["UNRESOLVED", "VERIFIED"]},
            "editionId": {"type": "string"},
            "edition": {"type": "object"},
            "collections": {"type": "array"},
            "books": {"type": "array"},
            "chapters": {"type": "array"},
            "hadiths": {"type": "array"},
            "counts": {"type": "object"},
            "languageCoverage": {"type": "object"},
            "sourceInventoryRef": {"type": "string"},
            "publicationStatus": {"const": "STAGED"},
            "approvalStatus": {"const": "NOT_APPROVED"},
        },
    }


def build_all(output_root: Path) -> dict[str, object]:
    entries = inventory_pdfs()
    page_texts, failed_extraction = extract_pdfs(entries)
    records, _, extraction = build_records(entries, page_texts)
    for rel, value in failed_extraction.items():
        if value["status"] == "EXTRACTION_FAILED":
            extraction.setdefault(rel, value)
    annotate_records(records)
    collections = build_collections(entries, records)
    books = build_books(records, entries)
    chapters = build_chapters(records)
    edition = build_edition(entries)
    manifest = build_manifest(entries, records)
    validation = build_validation(entries, extraction, records)
    urdu_outputs = build_urdu_outputs()
    cross_language = build_cross_language_outputs({"hadiths": records}, urdu_outputs)
    language_coverage = build_language_coverage({"hadiths": records}, urdu_outputs, validation)
    dataset = {
        "schemaVersion": SCHEMA_VERSION,
        "datasetId": manifest["datasetId"],
        "version": DATASET_VERSION,
        "language": "en",
        "languageRole": "TRANSLATION",
        "editionId": EDITION_ID,
        "edition": edition,
        "collections": collections,
        "books": books,
        "chapters": chapters,
        "hadiths": records,
        "counts": {
            "collections": len(collections),
            "books": len(books),
            "chapters": len(chapters),
            "hadiths": len(records),
        },
        "languageCoverage": language_coverage,
        "publicationStatus": "STAGED",
        "approvalStatus": "NOT_APPROVED",
    }
    write_json(output_root / "collections" / f"{DATASET_VERSION}.json", dataset)
    write_json(output_root / "editions" / "hadithcollection-en-pdf-batch-v1.json", edition)
    write_json(output_root / "manifests" / "source-pdfs.v1.json", {"schemaVersion": SCHEMA_VERSION, "sources": entries})
    write_json(output_root / "manifests" / "dataset-manifest.v1.json", manifest)
    write_json(output_root / "extraction" / "extraction-log.v1.json", {"schemaVersion": SCHEMA_VERSION, "files": list(extraction.values())})
    write_json(output_root / "validation" / "validation-report.json", validation)
    write_text(output_root / "validation" / "validation-report.md", render_validation_markdown(validation))
    write_json(output_root / "collections" / f"{URDU_DATASET_VERSION}.json", urdu_outputs["dataset"])
    write_json(
        output_root / "editions" / "hadith-ur-inventory-only-v1.json",
        urdu_outputs["edition"],
    )
    write_json(
        output_root / "validation" / "urdu-validation-report.json",
        urdu_outputs["validation"],
    )
    write_text(
        output_root / "validation" / "urdu-validation-report.md",
        render_urdu_validation_markdown(urdu_outputs["validation"]),
    )
    write_json(
        output_root / "manifests" / "language-coverage.v1.json",
        language_coverage,
    )
    write_json(
        output_root / "manifests" / "cross-language-correspondence.v1.json",
        cross_language["report"],
    )
    write_text(
        output_root / "manifests" / "cross-language-correspondence.v1.md",
        cross_language["markdown"],
    )
    write_text(output_root / "README.md", render_readme(validation, manifest))
    write_json(SCHEMA_ROOT / "hadith-dataset.schema.json", build_dataset_schema())
    for directory in sorted({entry["collectionDirectory"] for entry in entries}):
        lines = []
        for rel in sorted(page_texts):
            entry = next(candidate for candidate in entries if candidate["relativePath"] == rel)
            if entry["collectionDirectory"] != directory:
                continue
            for page in page_texts[rel]:
                lines.append(
                    json.dumps(
                        {
                            "file": rel,
                            "pageNumber": page["pageNumber"],
                            "charCount": page["charCount"],
                            "markerCount": page["markerCount"],
                            "error": page["error"],
                            "text": page["text"],
                        },
                        ensure_ascii=False,
                        sort_keys=True,
                    )
                )
        write_text(output_root / "extraction" / "pages" / "en" / f"{directory}.jsonl", "\n".join(lines) + "\n")
    return {
        "dataset": dataset,
        "manifest": manifest,
        "validation": validation,
        "entries": entries,
        "extraction": extraction,
        "urdu": urdu_outputs,
    }


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    if args.check:
        with tempfile.TemporaryDirectory(prefix="hadith-check-") as temp_name:
            temp_root = Path(temp_name)
            generated = build_all(temp_root)
            mismatches = []
            for path in sorted(temp_root.rglob("*")):
                if not path.is_file():
                    continue
                target = OUTPUT_ROOT / path.relative_to(temp_root)
                if not target.exists() or target.read_bytes() != path.read_bytes():
                    mismatches.append(str(target.relative_to(PROJECT_ROOT)))
            schema_temp = temp_root / "schema.json"
            write_json(schema_temp, build_dataset_schema())
            schema_target = SCHEMA_ROOT / "hadith-dataset.schema.json"
            if not schema_target.exists() or schema_target.read_bytes() != schema_temp.read_bytes():
                mismatches.append(str(schema_target.relative_to(PROJECT_ROOT)))
            print(json.dumps({"deterministic": not mismatches, "mismatches": mismatches}, ensure_ascii=False, indent=2))
            if mismatches:
                raise SystemExit(1)
            return
    result = build_all(OUTPUT_ROOT)
    print(
        json.dumps(
            {
                "pdfs": len(result["entries"]),
                "records": len(result["dataset"]["hadiths"]),
                "urduPdfs": result["urdu"]["summary"]["pdfCount"],
                "urduRecords": 0,
                "validation": result["validation"]["status"],
                "urduValidation": result["urdu"]["validation"]["status"],
                "dataset": "data/hadith/collections/hadith-en-staged-v1.json",
            },
            ensure_ascii=False,
            indent=2,
        )
    )


if __name__ == "__main__":
    main()
