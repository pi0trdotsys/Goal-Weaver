import type { ReflectionContext } from "@/lib/ai";
import { currentStreak, daysLeft, nextMilestone, timeElapsedPercent } from "@/lib/goals";
import { count, translate } from "@/lib/i18n/language";
import type { AiReflection, DayEntry } from "@/types/goals";

/**
 * Podsumowanie dnia bez modelu AI — z reguł opartych o cel, kamienie milowe,
 * serię i tempo. Używane, gdy AI Gateway nie jest skonfigurowany albo nie
 * odpowiada, więc pętla „refleksja → poranny krok → widżet” działa zawsze.
 */

/** Zapisywane w danych jako nazwa modelu, więc takie samo w obu językach. */
export const LOCAL_MODEL = "lokalnie";

function sentence(text: string): string {
  return text.trim().replace(/[.!…\s]+$/, "");
}

function clip(text: string, max: number): string {
  const t = text.trim().replace(/\s+/g, " ");
  return t.length <= max ? t : `${t.slice(0, max - 1).trimEnd()}…`;
}

export function localReflection(ctx: ReflectionContext): AiReflection {
  const { goal, answer, language: lang } = ctx;
  const note = sentence(ctx.note);
  const obstacle = sentence(ctx.obstacle);
  const milestone = nextMilestone(goal);

  // Seria liczona z dzisiejszym wpisem (ctx.entries może go jeszcze nie mieć).
  const entries: DayEntry[] = [
    ...ctx.entries.filter((e) => e.date !== ctx.date),
    {
      id: "today",
      date: ctx.date,
      goalId: goal.id,
      answer,
      note: ctx.note,
      obstacle: ctx.obstacle,
      reflection: null,
    },
  ];
  const streak = currentStreak(entries, ctx.date);

  const elapsed = timeElapsedPercent(goal, ctx.date);
  const left = daysLeft(goal.targetDate, ctx.date);

  const parts: string[] = [];
  if (answer === "yes") {
    parts.push(translate(lang, "local.yes", { goal: goal.title }));
    if (note) parts.push(translate(lang, "local.done", { note }));
  } else if (answer === "partly") {
    parts.push(translate(lang, "local.partly", { goal: goal.title }));
    if (note) parts.push(translate(lang, "local.done", { note }));
    if (obstacle) parts.push(translate(lang, "local.slowed", { obstacle }));
  } else {
    parts.push(
      obstacle
        ? translate(lang, "local.noBecause", { goal: goal.title, obstacle })
        : translate(lang, "local.no", { goal: goal.title }),
    );
    parts.push(translate(lang, "local.weakDay"));
  }

  if (answer !== "no" && streak > 1) {
    parts.push(translate(lang, "local.streak", { count: streak }));
  }
  if (goal.progress + 10 < elapsed) {
    parts.push(count(lang, "local.behind", left, { progress: goal.progress, elapsed }));
  } else if (goal.progress >= elapsed && elapsed > 0) {
    parts.push(translate(lang, "local.onTrack", { progress: goal.progress, elapsed }));
  }

  const target = milestone
    ? translate(lang, "common.quote", { text: milestone.title })
    : translate(lang, "local.targetGoal", { goal: goal.title });
  const nextStep =
    answer === "no"
      ? translate(lang, "local.stepNo", { target })
      : obstacle
        ? translate(lang, "local.stepObstacle", { target, obstacle: clip(obstacle, 40) })
        : translate(lang, "local.step", { target });

  const motivation =
    answer === "no"
      ? translate(lang, "local.motivationNo")
      : clip(translate(lang, "local.motivation", { why: sentence(goal.why) }), 110);

  return {
    summary: clip(parts.join(" "), 600),
    nextStep: clip(nextStep, 160),
    motivation,
    model: LOCAL_MODEL,
    generatedAt: new Date().toISOString(),
  };
}
