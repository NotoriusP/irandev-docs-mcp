import { describe, expect, it } from "vitest";
import { normalizePersian, tokenize } from "../src/search.js";

describe("normalizePersian", () => {
  it("maps Arabic yeh and kaf to their Persian forms", () => {
    expect(normalizePersian("علي كتاب")).toBe("علی کتاب");
  });

  it("converts Persian and Arabic-Indic digits to ASCII digits", () => {
    expect(normalizePersian("۱۲۳ ٤٥٦")).toBe("123 456");
  });

  it("turns ZWNJ into a space and collapses whitespace runs", () => {
    expect(normalizePersian("می‌خواهم")).toBe("می خواهم");
    expect(normalizePersian("  a \n\t b  ")).toBe("a b");
    expect(normalizePersian("دریافت\u200fکد")).toBe("دریافت کد");
  });

  it("removes diacritics and tatweel", () => {
    expect(normalizePersian("کِتابـــ")).toBe("کتاب");
  });

  it("normalizes alef variants and ta marbuta", () => {
    expect(normalizePersian("آمار")).toBe("امار");
    expect(normalizePersian("إيران")).toBe("ایران");
    expect(normalizePersian("مدرسة")).toBe("مدرسه");
  });

  it("normalizes hamza on yeh so تائید, تأیید and تایید are identical", () => {
    const expected = normalizePersian("تایید");
    expect(normalizePersian("تائید")).toBe(expected);
    expect(normalizePersian("تأیید")).toBe(expected);
    expect(normalizePersian("تایید")).toBe(expected);
  });

  it("normalizes the Arabic letter AE (ە) to ه", () => {
    expect(normalizePersian("کرمانشاە")).toBe("کرمانشاه");
  });

  it("returns an empty string for empty input", () => {
    expect(normalizePersian("")).toBe("");
  });
});

describe("tokenize", () => {
  it("splits on punctuation and lowercases Latin text", () => {
    expect(tokenize("API-Key برای «درگاه» ۱۲۳")).toEqual([
      "api",
      "key",
      "برای",
      "درگاه",
      "123",
    ]);
  });

  it("returns an empty array when there is nothing to index", () => {
    expect(tokenize(" ... ")).toEqual([]);
  });

  it("indexes both ZWNJ-joined and spaced forms", () => {
    expect(tokenize("آروان‌کلود")).toEqual(
      expect.arrayContaining(["اروان", "کلود", "اروانکلود"]),
    );
  });

  it("keeps the minus sign on numeric error codes", () => {
    expect(tokenize("خطای -50 و -14")).toEqual(["خطای", "-50", "و", "-14"]);
    expect(normalizePersian("-۵۰")).toBe("-50");
  });
});
