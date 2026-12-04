import { z } from "zod";
import { surahNumberSchema, type SurahNumber } from "./validators";

/**
 * Curated, display-only surah metadata.
 *
 * The validated Tanzil Uthmani text dataset (data/quran/quran-uthmani-v1.1.json)
 * does not carry English transliterations, meanings, or revelation
 * classifications. Those fields are supplied here from the widely published
 * Tanzil surah index for presentation purposes only. Arabic Quran text, ayah
 * numbering, and ayah counts always come from the validated dataset.
 */
export const surahRevelationSchema = z.enum(["Makki", "Madani"]);
export type SurahRevelation = z.infer<typeof surahRevelationSchema>;

export const surahDisplayMetadataSchema = z.strictObject({
  number: surahNumberSchema,
  englishName: z.string().min(1),
  meaning: z.string().min(1),
  revelation: surahRevelationSchema,
});
export type SurahDisplayMetadata = z.infer<typeof surahDisplayMetadataSchema>;

const rawMetadata: readonly [string, string, SurahRevelation][] = [
  ["Al-Fatihah", "The Opening", "Makki"],
  ["Al-Baqarah", "The Cow", "Madani"],
  ["Al-Imran", "The Family of Imran", "Madani"],
  ["An-Nisa", "The Women", "Madani"],
  ["Al-Ma'idah", "The Table Spread", "Madani"],
  ["Al-An'am", "The Cattle", "Makki"],
  ["Al-A'raf", "The Heights", "Makki"],
  ["Al-Anfal", "The Spoils of War", "Madani"],
  ["At-Tawbah", "The Repentance", "Madani"],
  ["Yunus", "Jonah", "Makki"],
  ["Hud", "Hud", "Makki"],
  ["Yusuf", "Joseph", "Makki"],
  ["Ar-Ra'd", "The Thunder", "Madani"],
  ["Ibrahim", "Abraham", "Makki"],
  ["Al-Hijr", "The Rocky Tract", "Makki"],
  ["An-Nahl", "The Bee", "Makki"],
  ["Al-Isra", "The Night Journey", "Makki"],
  ["Al-Kahf", "The Cave", "Makki"],
  ["Maryam", "Mary", "Makki"],
  ["Ta-Ha", "Ta-Ha", "Makki"],
  ["Al-Anbiya", "The Prophets", "Makki"],
  ["Al-Hajj", "The Pilgrimage", "Madani"],
  ["Al-Mu'minun", "The Believers", "Makki"],
  ["An-Nur", "The Light", "Madani"],
  ["Al-Furqan", "The Criterion", "Makki"],
  ["Ash-Shu'ara", "The Poets", "Makki"],
  ["An-Naml", "The Ant", "Makki"],
  ["Al-Qasas", "The Stories", "Makki"],
  ["Al-Ankabut", "The Spider", "Makki"],
  ["Ar-Rum", "The Romans", "Makki"],
  ["Luqman", "Luqman", "Makki"],
  ["As-Sajdah", "The Prostration", "Makki"],
  ["Al-Ahzab", "The Combined Forces", "Madani"],
  ["Saba", "Sheba", "Makki"],
  ["Fatir", "Originator", "Makki"],
  ["Ya-Sin", "Ya Sin", "Makki"],
  ["As-Saffat", "Those who set the Ranks", "Makki"],
  ["Sad", "The Letter Sad", "Makki"],
  ["Az-Zumar", "The Troops", "Makki"],
  ["Ghafir", "The Forgiver", "Makki"],
  ["Fussilat", "Explained in Detail", "Makki"],
  ["Ash-Shura", "The Consultation", "Makki"],
  ["Az-Zukhruf", "The Ornaments of Gold", "Makki"],
  ["Ad-Dukhan", "The Smoke", "Makki"],
  ["Al-Jathiyah", "The Crouching", "Makki"],
  ["Al-Ahqaf", "The Wind-Curved Sandhills", "Makki"],
  ["Muhammad", "Muhammad", "Madani"],
  ["Al-Fath", "The Victory", "Madani"],
  ["Al-Hujurat", "The Rooms", "Madani"],
  ["Qaf", "The Letter Qaf", "Makki"],
  ["Adh-Dhariyat", "The Winnowing Winds", "Makki"],
  ["At-Tur", "The Mount", "Makki"],
  ["An-Najm", "The Star", "Makki"],
  ["Al-Qamar", "The Moon", "Makki"],
  ["Ar-Rahman", "The Beneficent", "Madani"],
  ["Al-Waqi'ah", "The Inevitable", "Makki"],
  ["Al-Hadid", "The Iron", "Madani"],
  ["Al-Mujadila", "The Pleading Woman", "Madani"],
  ["Al-Hashr", "The Exile", "Madani"],
  ["Al-Mumtahanah", "She that is to be examined", "Madani"],
  ["As-Saff", "The Ranks", "Madani"],
  ["Al-Jumu'ah", "The Congregation", "Madani"],
  ["Al-Munafiqun", "The Hypocrites", "Madani"],
  ["At-Taghabun", "The Mutual Disillusion", "Madani"],
  ["At-Talaq", "The Divorce", "Madani"],
  ["At-Tahrim", "The Prohibition", "Madani"],
  ["Al-Mulk", "The Sovereignty", "Makki"],
  ["Al-Qalam", "The Pen", "Makki"],
  ["Al-Haqqah", "The Reality", "Makki"],
  ["Al-Ma'arij", "The Ascending Stairways", "Makki"],
  ["Nuh", "Noah", "Makki"],
  ["Al-Jinn", "The Jinn", "Makki"],
  ["Al-Muzzammil", "The Enshrouded One", "Makki"],
  ["Al-Muddaththir", "The Cloaked One", "Makki"],
  ["Al-Qiyamah", "The Resurrection", "Makki"],
  ["Al-Insan", "Man", "Madani"],
  ["Al-Mursalat", "The Emissaries", "Makki"],
  ["An-Naba", "The Tidings", "Makki"],
  ["An-Nazi'at", "Those who drag forth", "Makki"],
  ["Abasa", "He Frowned", "Makki"],
  ["At-Takwir", "The Overthrowing", "Makki"],
  ["Al-Infitar", "The Cleaving", "Makki"],
  ["Al-Mutaffifin", "The Defrauding", "Makki"],
  ["Al-Inshiqaq", "The Sundering", "Makki"],
  ["Al-Buruj", "The Mansions of the Stars", "Makki"],
  ["At-Tariq", "The Morning Star", "Makki"],
  ["Al-A'la", "The Most High", "Makki"],
  ["Al-Ghashiyah", "The Overwhelming", "Makki"],
  ["Al-Fajr", "The Dawn", "Makki"],
  ["Al-Balad", "The City", "Makki"],
  ["Ash-Shams", "The Sun", "Makki"],
  ["Al-Layl", "The Night", "Makki"],
  ["Ad-Duha", "The Morning Hours", "Makki"],
  ["Ash-Sharh", "The Relief", "Makki"],
  ["At-Tin", "The Fig", "Makki"],
  ["Al-Alaq", "The Clot", "Makki"],
  ["Al-Qadr", "The Power", "Makki"],
  ["Al-Bayyinah", "The Clear Proof", "Madani"],
  ["Az-Zalzalah", "The Earthquake", "Madani"],
  ["Al-Adiyat", "The Courser", "Makki"],
  ["Al-Qari'ah", "The Calamity", "Makki"],
  ["At-Takathur", "The Rivalry in world increase", "Makki"],
  ["Al-Asr", "The Declining Day", "Makki"],
  ["Al-Humazah", "The Traducer", "Makki"],
  ["Al-Fil", "The Elephant", "Makki"],
  ["Quraysh", "Quraysh", "Makki"],
  ["Al-Ma'un", "The Small Kindnesses", "Makki"],
  ["Al-Kawthar", "The Abundance", "Makki"],
  ["Al-Kafirun", "The Disbelievers", "Makki"],
  ["An-Nasr", "The Divine Support", "Madani"],
  ["Al-Masad", "The Palm Fibre", "Makki"],
  ["Al-Ikhlas", "The Sincerity", "Makki"],
  ["Al-Falaq", "The Daybreak", "Makki"],
  ["An-Nas", "Mankind", "Makki"],
];

export const ilmSurahMetadata: readonly SurahDisplayMetadata[] = rawMetadata.map(([englishName, meaning, revelation], index) =>
  surahDisplayMetadataSchema.parse({ number: index + 1, englishName, meaning, revelation }),
);

const metadataByNumber = new Map<number, SurahDisplayMetadata>(
  ilmSurahMetadata.map((entry) => [entry.number, entry]),
);

export function getSurahDisplayMetadata(number: SurahNumber): SurahDisplayMetadata | null {
  return metadataByNumber.get(surahNumberSchema.parse(number)) ?? null;
}
