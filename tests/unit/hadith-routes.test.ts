import { describe, expect, it } from "vitest";
import {
  hadithBookPath,
  hadithCollectionPath,
  hadithHubPath,
  hadithReaderPath,
  hadithSearchPath,
  withHadithLanguage,
} from "@/modules/hadith/routes";

describe("Hadith route helpers", () => {
  it("builds stable public paths", () => {
    expect(hadithHubPath()).toBe("/hadith");
    expect(hadithSearchPath()).toBe("/hadith/search");
    expect(hadithCollectionPath("abu-dawud")).toBe("/hadith/collection/abu-dawud");
    expect(hadithBookPath("abu-dawud", 1)).toBe("/hadith/collection/abu-dawud/book/1");
    expect(hadithReaderPath("hadith-fe5cab0b08bb")).toBe("/hadith/hadith/hadith-fe5cab0b08bb");
  });

  it("preserves language selection in public routes", () => {
    expect(withHadithLanguage("/hadith", "en")).toBe("/hadith");
    expect(withHadithLanguage("/hadith", "ur")).toBe("/hadith?lang=ur");
    expect(withHadithLanguage("/hadith/search?q=test", "ur")).toBe("/hadith/search?q=test&lang=ur");
    expect(() => withHadithLanguage("/hadith", "ar" as "en")).toThrow();
  });

  it("refuses invalid identifiers", () => {
    expect(() => hadithCollectionPath("Abu Dawud")).toThrow();
    expect(() => hadithBookPath("abu-dawud", 0)).toThrow();
    expect(() => hadithReaderPath("nope")).toThrow();
  });
});
