// The translation files agree: `nsh check` compares an app's own `locales/`, not the words a package adds.

import { expect, test } from "bun:test";

import en from "../components/core/locales/en.json";
import zhHant from "../components/core/locales/zh-Hant.json";
import zh from "../components/core/locales/zh.json";

const values = (word: string) =>
  [...word.matchAll(/%\{(\w+)\}/g)].map((match) => match[1] ?? "").toSorted((a, b) => a.localeCompare(b));

test.each([
  ["zh", zh],
  ["zh-Hant", zhHant],
] as const)("%s has the words of English, with the same values in them", (_, words) => {
  const shape = (some: Record<string, string>) =>
    Object.fromEntries(Object.entries(some).map(([key, word]) => [key, values(word)]));
  expect(shape(words)).toEqual(shape(en));
});
