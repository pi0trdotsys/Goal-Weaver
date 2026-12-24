import { CHOICES, saveChoice, type LanguageChoice } from "@/lib/i18n/language";
import { useLanguage } from "@/lib/i18n/useLanguage";

/** Wybór działa od razu i zostaje na urządzeniu. Nazwy języków nie są tłumaczone. */
export function LanguageSwitch({ labelledBy }: { labelledBy: string }) {
  const { choice, t } = useLanguage();
  const names: Record<LanguageChoice, string> = {
    system: t("settings.languageSystem"),
    pl: "Polski",
    en: "English",
  };

  return (
    <div role="group" aria-labelledby={labelledBy} className="mt-4 grid grid-cols-3 gap-2">
      {CHOICES.map((option) => (
        <button
          key={option}
          type="button"
          lang={option === "system" ? undefined : option}
          onClick={() => saveChoice(option)}
          aria-pressed={choice === option}
          className={`press rounded-xl px-1 py-2.5 text-[13px] ring-1 ring-hairline ${choice === option ? "bg-primary font-semibold text-primary-foreground" : "bg-glass font-medium text-foreground"}`}
        >
          {names[option]}
        </button>
      ))}
    </div>
  );
}
