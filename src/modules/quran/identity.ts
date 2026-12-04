import { AYAH_KEY_SEPARATOR } from "./types";
import type { AyahReference } from "./validators";

export function formatAyahKey(reference: AyahReference): string {
  return `${reference.surahNumber}${AYAH_KEY_SEPARATOR}${reference.ayahNumber}`;
}
