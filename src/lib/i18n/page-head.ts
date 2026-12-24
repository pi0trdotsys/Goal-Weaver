import { currentLanguage, translate } from "./language";
import type { MessageKey } from "./messages";

type Page = {
  [K in MessageKey]: K extends `page.${infer Name}.title` ? Name : never;
}[MessageKey];

/** Tytuł i opis ekranu dla `head()` trasy. */
export function pageHead(page: Page) {
  const lang = currentLanguage();
  const title = translate(lang, `page.${page}.title`);
  const description = translate(lang, `page.${page}.description`);
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  };
}
