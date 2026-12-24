import {
  addDaysISO,
  daysLabel,
  daysLeft,
  latestReflectionEntry,
  nextMilestone,
  todayISO,
} from "@/lib/goals";
import { translate, type Language } from "@/lib/i18n/language";
import type { AppData, Goal } from "@/types/goals";

/**
 * Teksty motywujące dla widżetu 4x1 i powiadomień. Czyste funkcje — natywna
 * warstwa (src/lib/native.ts) tylko przekazuje wynik do Androida.
 */

/**
 * Znacznik liczby pozostałych dni w `lines` — podstawiany w dniu wyświetlenia
 * (tu i w GoalWidgetProvider.java), żeby widżet nie pokazywał starej liczby.
 */
const DAYS_TOKEN = "{days}";

/** Stałe zdania, rotowane razem z tymi opartymi o cel. Własne, bez cytatów. */
const GENERIC_LINES = [
  "widget.line.1",
  "widget.line.2",
  "widget.line.3",
  "widget.line.4",
  "widget.line.5",
  "widget.line.6",
  "widget.line.7",
] as const;

/** Zdania o konkretnym celu — rotowane codziennie na widżecie. */
export function goalLines(goal: Goal, lang: Language, from: string = todayISO()): string[] {
  const left = daysLeft(goal.targetDate, from);
  const milestone = nextMilestone(goal);
  const lines = [
    goal.why,
    // {days} zostaje w tekście do dnia wyświetlenia.
    translate(lang, left > 0 ? "widget.left" : "widget.now"),
    milestone ? translate(lang, "widget.milestone", { milestone: milestone.title }) : null,
    goal.progress > 0
      ? translate(lang, "widget.progress", { progress: goal.progress })
      : translate(lang, "widget.firstStep"),
    ...GENERIC_LINES.map((key) => translate(lang, key)),
  ];
  return lines.filter((line): line is string => Boolean(line && line.trim()));
}

export interface WidgetPayload {
  /** Język zdań w `lines`; w nim widżet dopisuje dni i podpis postępu. */
  language: Language;
  hasGoal: boolean;
  goalTitle: string;
  /** YYYY-MM-DD — widżet sam liczy pozostałe dni, więc działa bez otwierania aplikacji. */
  targetDate: string;
  progress: number;
  /** Motywacja z ostatniej refleksji AI; wyświetlana zamiast rotacji do `pinnedUntil`. */
  pinned: string;
  /** YYYY-MM-DD, ostatni dzień wyświetlania `pinned`. */
  pinnedUntil: string;
  /** Następny krok z refleksji (dla tego samego okna czasu co `pinned`). */
  nextStep: string;
  /** Zdania rotowane codziennie (dayOfYear % length). */
  lines: string[];
}

export function widgetPayload(
  data: AppData,
  lang: Language,
  from: string = todayISO(),
): WidgetPayload {
  const goal = data.goals.find((g) => g.id === data.settings.primaryGoalId) ?? data.goals[0];
  if (!goal) {
    return {
      language: lang,
      hasGoal: false,
      goalTitle: "",
      targetDate: "",
      progress: 0,
      pinned: "",
      pinnedUntil: "",
      nextStep: "",
      lines: [translate(lang, "widget.empty")],
    };
  }

  // Motywacja z wieczora obowiązuje do końca następnego dnia.
  const latest = latestReflectionEntry(data.entries, goal.id, from, 1);
  const pinnedUntil = latest ? addDaysISO(latest.date, 1) : "";

  return {
    language: lang,
    hasGoal: true,
    goalTitle: goal.title,
    targetDate: goal.targetDate,
    progress: goal.progress,
    pinned: latest?.reflection.motivation ?? "",
    pinnedUntil,
    nextStep: latest?.reflection.nextStep ?? "",
    lines: goalLines(goal, lang, from),
  };
}

/** Linia na dany dzień — ta sama reguła co w natywnym widżecie (GoalWidgetProvider). */
export function lineForDay(payload: WidgetPayload, date: string = todayISO()): string {
  if (payload.pinned && date <= payload.pinnedUntil) return payload.pinned;
  if (payload.lines.length === 0) return "";
  const line = payload.lines[dayOfYear(date) % payload.lines.length] ?? "";
  return payload.targetDate
    ? line.replace(DAYS_TOKEN, daysLabel(daysLeft(payload.targetDate, date), payload.language))
    : line;
}

export function dayOfYear(iso: string): number {
  const d = new Date(`${iso}T12:00:00`);
  const start = new Date(d.getFullYear(), 0, 0, 12);
  return Math.round((d.getTime() - start.getTime()) / 86_400_000);
}

/** Treść porannego powiadomienia „Cel na dziś” dla wskazanego dnia. */
export function morningMessage(
  data: AppData,
  date: string,
  lang: Language,
): { title: string; body: string } | null {
  const goal = data.goals.find((g) => g.id === data.settings.primaryGoalId) ?? data.goals[0];
  if (!goal) return null;

  // Krok zaplanowany wczoraj wieczorem przez AI ma pierwszeństwo.
  const latest = latestReflectionEntry(data.entries, goal.id, addDaysISO(date, -1), 0);
  if (latest?.reflection.nextStep) {
    return {
      title: translate(lang, "notice.morning"),
      body: `${goal.title}\n${translate(lang, "notice.morningStep", { step: latest.reflection.nextStep })}`,
    };
  }

  const milestone = nextMilestone(goal);
  const left = daysLeft(goal.targetDate, date);
  const tail = milestone
    ? translate(lang, "notice.morningMilestone", { milestone: milestone.title })
    : goal.why;
  return {
    title: translate(lang, "notice.morning"),
    body: `${goal.title} · ${daysLabel(left, lang)}\n${tail}`,
  };
}

/** Treść wieczornego powiadomienia „Wieczorna refleksja”. */
export function eveningMessage(
  data: AppData,
  lang: Language,
): { title: string; body: string } | null {
  const goal = data.goals.find((g) => g.id === data.settings.primaryGoalId) ?? data.goals[0];
  if (!goal) return null;
  return {
    title: translate(lang, "notice.evening"),
    body: translate(lang, "notice.eveningText", { goal: goal.title }),
  };
}
