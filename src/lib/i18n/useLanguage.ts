import { useMemo, useSyncExternalStore } from "react";

import {
  count,
  currentLanguage,
  readChoice,
  subscribe,
  translate,
  type LanguageChoice,
} from "./language";

type Rest<F> = F extends (lang: never, ...args: infer A) => string ? A : never;

/** Język i teksty w komponentach; zmiana języka od razu rysuje ekran na nowo. */
export function useLanguage() {
  const lang = useSyncExternalStore(subscribe, currentLanguage, currentLanguage);
  const choice = useSyncExternalStore(subscribe, readChoice, (): LanguageChoice => "system");
  return useMemo(
    () => ({
      lang,
      choice,
      t: (...args: Rest<typeof translate>) => translate(lang, ...args),
      n: (...args: Rest<typeof count>) => count(lang, ...args),
    }),
    [lang, choice],
  );
}
