// The api.i18n a host in English hands over: every key is its own text, its
// placeholders filled.

import type { SafelightAPI } from "../../src/safelight";

type Values = Readonly<Record<string, string | number>>;

function english(key: string, values?: Values): string {
  return key.replace(/\{(\w+)\}/g, (whole, name: string) => (values && name in values ? String(values[name]) : whole));
}

export const englishI18n: SafelightAPI["i18n"] = {
  t: english,
  useT: () => english,
  language: () => "en",
  useLanguage: () => "en",
  onChange: () => () => {},
};
