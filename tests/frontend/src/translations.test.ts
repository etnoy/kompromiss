import assert from "node:assert/strict";
import test from "node:test";
import { languages, translator } from "@kompromiss/lib/i18n/translations.js";
import { formatNumber, formatSigned } from "@kompromiss/lib/format.js";

const placeholders = (text: string) =>
  [...text.matchAll(/\{\w+\}/g)].map(([placeholder]) => placeholder).sort();

void test("every language has the English keys and placeholders", () => {
  const english = new Map<string, string>(Object.entries(languages.en));

  for (const [language, messages] of Object.entries(languages)) {
    assert.deepEqual(
      Object.keys(messages).sort(),
      [...english.keys()].sort(),
      language,
    );

    for (const [key, text] of Object.entries(messages)) {
      assert.deepEqual(
        placeholders(text),
        placeholders(english.get(key) ?? ""),
        `${language}.${key}`,
      );
    }
  }
});

void test("regional variants and unknown languages resolve", () => {
  assert.equal(translator("sv-SE")("view_settings"), "Inställningar");
  assert.equal(translator("de")("view_settings"), "Settings");
  assert.equal(translator("en")("unsaved", { count: 3 }), "3 unsaved changes");
});

void test("numbers use a real minus sign and never show negative zero", () => {
  assert.equal(formatNumber(-3.2, "en"), "−3.2");
  assert.equal(formatNumber(-0.01, "en"), "0.0");
  assert.equal(formatSigned(0.8, "en"), "+0.8");
  assert.equal(formatSigned(0, "en"), "0.0");
  assert.equal(formatNumber(-3.2, "sv"), "−3,2");
});
