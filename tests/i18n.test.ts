import { describe, expect, test } from "bun:test";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { parseSync } from "vite";

import { count, languageOf, languageOfHeader, translate } from "@/lib/i18n/language";
import { en, pl } from "@/lib/i18n/messages";

const ROOT = join(import.meta.dirname, "..");
const POLISH = /[ąćęłńóśźż]/i;
const polish: Record<string, string> = pl;
const english: Record<string, string> = en;
const params = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe("słownik", () => {
  test("ma te same klucze w obu językach", () => {
    expect(Object.keys(english).sort()).toEqual(Object.keys(polish).sort());
  });

  test("nie ma pustych tekstów, a parametry są te same", () => {
    for (const key of Object.keys(polish)) {
      expect(polish[key]?.trim(), key).toBeTruthy();
      expect(english[key]?.trim(), key).toBeTruthy();
      expect(params(english[key] ?? ""), key).toEqual(params(polish[key] ?? ""));
    }
  });

  test("nie ma polskich liter w angielskich tekstach", () => {
    expect(Object.values(english).filter((text) => POLISH.test(text))).toEqual([]);
  });

  test("każda odmiana ma obie formy", () => {
    const forms = Object.keys(polish).filter((key) => /\.(one|other)$/.test(key));
    for (const key of forms) {
      expect(polish).toHaveProperty([key.replace(/\.(one|other)$/, ".one")]);
      expect(polish).toHaveProperty([key.replace(/\.(one|other)$/, ".other")]);
    }
  });
});

describe("wybór języka", () => {
  test("polski dla polskiego systemu, angielski dla każdego innego", () => {
    expect(["pl", "pl-PL", "PL-pl", "en-US", "de-DE", "plt", ""].map(languageOf)).toEqual(
      ["pl", "pl", "pl", "en", "en", "en", "en"], // prettier-ignore
    );
  });

  test("nagłówek żądania", () => {
    expect(languageOfHeader("pl-PL,pl;q=0.9,en;q=0.8")).toBe("pl");
    expect(languageOfHeader("en-US,en;q=0.9,pl;q=0.8")).toBe("en");
    expect(languageOfHeader(null)).toBe("pl");
  });

  test("parametry i liczby", () => {
    expect(translate("en", "local.done", { note: "a {goal} $& b" })).toBe("Done: a {goal} $& b.");
    expect([0, 1, 2].map((n) => count("en", "common.days", n))).toEqual([
      "0 days",
      "1 day",
      "2 days",
    ]);
    expect([1, 2, 47].map((n) => count("pl", "common.days", n))).toEqual([
      "1 dzień",
      "2 dni",
      "47 dni",
    ]);
  });
});

// --- teksty Androida -----------------------------------------------------------

describe("teksty Androida", () => {
  const read = (dir: string) => {
    const xml = readFileSync(join(ROOT, `android/app/src/main/res/${dir}/strings.xml`), "utf8");
    const names = [...xml.matchAll(/<(?:string|plurals) name="(\w+)"( translatable="false")?/g)];
    const text = (name: string) => xml.split(`name="${name}">`)[1]?.split("</string>")[0];
    return { xml, text, translated: names.filter((m) => !m[2]).map((m) => m[1]) };
  };
  const base = read("values");
  const pol = read("values-pl");

  test("są w obu językach", () => {
    expect(pol.translated).toEqual(base.translated);
    expect(base.translated.length).toBeGreaterThan(3);
    expect(POLISH.test(base.xml)).toBe(false);
  });

  test("zgadzają się ze słownikiem strony", () => {
    expect(base.text("widget_empty")).toBe(en["widget.empty"]);
    expect(pol.text("widget_empty")).toBe(pl["widget.empty"]);
    expect(base.text("widget_progress_caption")).toBe(en["common.progress"].toUpperCase());
    expect(pol.text("widget_progress_caption")).toBe(pl["common.progress"].toUpperCase());
  });
});

// --- teksty wpisane poza słownikiem ----------------------------------------------

const TEXT_ATTRIBUTES = new Set(["aria-label", "title", "alt", "placeholder", "label"]);
/** Nazwy własne i przykłady adresów, takie same w obu językach. */
const NAMES = new Set(["Kierunek", "AI Gateway", "http://thinkcentre:4000/v1", "sk-…", "English"]);

type Node = { type: string; [key: string]: unknown };

/** Teksty widoczne dla użytkownika, które omijają słownik. `console.*` i komentarze się nie liczą. */
function hardCodedTexts(file: string, code: string): string[] {
  const found: string[] = [];
  const add = (value: unknown) => {
    const text = String(value).replace(/\s+/g, " ").trim();
    if (/\p{L}{2}/u.test(text) && !NAMES.has(text)) found.push(text);
  };
  const visit = (value: unknown): void => {
    if (Array.isArray(value)) return value.forEach(visit);
    if (!value || typeof value !== "object" || !("type" in value)) return;
    const node = value as Node;
    if (node.type === "CallExpression") {
      const callee = node["callee"] as Node;
      if ((callee["object"] as Node | undefined)?.["name"] === "console") return;
    }
    if (node.type === "JSXText") add(node["value"]);
    if (node.type === "JSXAttribute") {
      const name = String((node["name"] as Node)["name"]);
      const literal = node["value"] as Node | null;
      if (TEXT_ATTRIBUTES.has(name) && literal?.type === "Literal") add(literal["value"]);
    }
    if (node.type === "Literal" && POLISH.test(String(node["value"]))) add(node["value"]);
    if (node.type === "TemplateElement") {
      const { raw } = node["value"] as unknown as { raw: string };
      if (POLISH.test(raw)) add(raw);
    }
    Object.values(node).forEach(visit);
  };
  const { program, errors } = parseSync(file, code);
  expect(errors, file).toEqual([]);
  visit(program);
  return found;
}

describe("teksty poza słownikiem", () => {
  test("wykrywa tekst w JSX, atrybucie i zwykłym napisie", () => {
    const code = `
      console.error("Błąd zapisu");
      const a = "Usuń";
      const b = \`Został \${a}\`;
      const c = <p title="Close me" className="flex">Hello there {a}</p>;
    `;
    expect(new Set(hardCodedTexts("x.tsx", code))).toEqual(
      new Set(["Usuń", "Został", "Close me", "Hello there"]),
    );
  });

  // app-update.tsx ma własne teksty w obu językach, wspólne dla wszystkich aplikacji.
  const files = readdirSync(join(ROOT, "src"), { recursive: true, encoding: "utf8" }).filter(
    (f) =>
      /\.tsx?$/.test(f) &&
      !/messages\.ts$|routeTree|components\/ui\/|app-update\.tsx$|StudioBadge/.test(f),
  );
  test.each(files)("%s", (file) => {
    expect(hardCodedTexts(file, readFileSync(join(ROOT, "src", file), "utf8"))).toEqual([]);
  });
});
