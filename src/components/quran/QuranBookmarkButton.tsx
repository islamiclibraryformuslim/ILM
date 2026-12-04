"use client";

import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/Button";
import {
  QURAN_BOOKMARKS_EVENT,
  quranBookmarkKey,
  readQuranBookmarkKeys,
  writeQuranBookmarkKeys,
  type QuranBookmarkTarget,
} from "@/modules/quran/preferences";

type BookmarkVariant = "ghost" | "secondary" | "onDark";

function subscribeToBookmarks(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(QURAN_BOOKMARKS_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(QURAN_BOOKMARKS_EVENT, onStoreChange);
  };
}

export function QuranBookmarkButton({
  target,
  variant = "ghost",
  iconOnly = false,
}: {
  target: QuranBookmarkTarget;
  variant?: BookmarkVariant;
  iconOnly?: boolean;
}) {
  const key = quranBookmarkKey(target);
  const saved = useSyncExternalStore(
    subscribeToBookmarks,
    () => readQuranBookmarkKeys().includes(key),
    () => false,
  );
  const label = target.kind === "SURAH" ? `surah ${target.surahNumber}` : `ayah ${target.surahNumber}:${target.ayahNumber}`;

  return (
    <Button
      type="button"
      variant={variant}
      size="sm"
      aria-pressed={saved}
      aria-label={`${saved ? "Remove bookmark from" : "Bookmark"} ${label}`}
      data-quran-bookmark={key}
      className={iconOnly ? "h-500 w-500 rounded-xl px-0 py-0" : undefined}
      onClick={() => {
        try {
          const keys = readQuranBookmarkKeys();
          const nextKeys = saved ? keys.filter((candidate) => candidate !== key) : [...keys, key];
          writeQuranBookmarkKeys(nextKeys);
          window.dispatchEvent(new Event(QURAN_BOOKMARKS_EVENT));
        } catch {
          return;
        }
      }}
    >
      {iconOnly ? (
        <svg
          viewBox="0 0 24 24"
          className="h-300 w-300"
          fill={saved ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 4h12a1 1 0 0 1 1 1v15l-7-4-7 4V5a1 1 0 0 1 1-1Z" />
        </svg>
      ) : saved ? (
        "Saved"
      ) : (
        "Bookmark"
      )}
    </Button>
  );
}
