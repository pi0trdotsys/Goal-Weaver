import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, RefreshCw, Sparkles } from "lucide-react";
import { useState } from "react";

import { AppShell } from "@/components/AppShell";
import { CardLabel, GlassCard } from "@/components/GlassCard";
import { CheckinButtons } from "@/components/CheckinButtons";
import { Button } from "@/components/ui/button";
import { useAppState } from "@/context/app-state";
import { aiErrorText, generateReflection, isAiConfigured } from "@/lib/ai";
import { entryForDate, formatDate, primaryGoal, reflectionDateISO } from "@/lib/goals";
import { LOCAL_MODEL, localReflection } from "@/lib/reflection-local";
import type { DayAnswer } from "@/types/goals";
import { pageHead } from "@/lib/i18n/page-head";
import { useLanguage } from "@/lib/i18n/useLanguage";

const ANSWERS: readonly DayAnswer[] = ["yes", "partly", "no"];

export const Route = createFileRoute("/refleksja")({
  validateSearch: (search: Record<string, unknown>): { answer?: DayAnswer } => {
    const answer = ANSWERS.find((a) => a === search["answer"]);
    return answer ? { answer } : {};
  },
  head: () => pageHead("reflection"),
  component: ReflectionPage,
});

const textareaClass =
  "mt-2 w-full resize-none rounded-xl bg-glass-soft px-3 py-3 text-sm text-foreground ring-1 ring-hairline outline-none placeholder:text-foreground/35 focus:ring-primary/50";

function ReflectionPage() {
  const { lang, t } = useLanguage();
  const search = Route.useSearch();
  const { data, saveDayEntry, saveReflection } = useAppState();
  const goal = primaryGoal(data);
  const date = reflectionDateISO();
  const entry = entryForDate(data.entries, date);
  const aiReady = isAiConfigured(data.settings.ai);

  const [answer, setAnswer] = useState<DayAnswer | null>(entry?.answer ?? search.answer ?? null);
  const [note, setNote] = useState(entry?.note ?? "");
  const [obstacle, setObstacle] = useState(entry?.obstacle ?? "");
  const [generating, setGenerating] = useState(false);
  const [notice, setNotice] = useState<unknown>(null);

  if (!goal) {
    return (
      <AppShell title={t("reflection.title")}>
        <GlassCard>
          <p className="font-display text-2xl">{t("reflection.noGoal")}</p>
          <Button asChild className="mt-5 rounded-xl">
            <Link to="/cele/nowy">{t("reflection.addGoal")}</Link>
          </Button>
        </GlassCard>
      </AppShell>
    );
  }

  const dirty =
    !entry || entry.answer !== answer || entry.note !== note || entry.obstacle !== obstacle;
  const reflection = entry?.reflection ?? null;

  const save = (): boolean => {
    if (!answer) return false;
    saveDayEntry({ date, goalId: goal.id, answer, note: note.trim(), obstacle: obstacle.trim() });
    return true;
  };

  // Z modelem, gdy jest skonfigurowany; bez niego (albo gdy zawiedzie) — lokalnie,
  // więc poranny krok i widżet dostają treść zawsze.
  const summarize = async () => {
    if (!answer) return;
    save();
    setNotice(null);
    const ctx = { goal, date, answer, note, obstacle, entries: data.entries, language: lang };
    if (!aiReady) {
      saveReflection(date, localReflection(ctx));
      return;
    }
    setGenerating(true);
    try {
      saveReflection(date, await generateReflection(data.settings.ai, ctx));
    } catch (e) {
      saveReflection(date, localReflection(ctx));
      setNotice(e);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <AppShell title={t("reflection.title")} meta={formatDate(date, lang)}>
      <div className="flex items-center px-1">
        <Button asChild variant="ghost" size="icon" aria-label={t("reflection.back")}>
          <Link to="/">
            <ArrowLeft />
          </Link>
        </Button>
      </div>

      <GlassCard className="rounded-[28px] p-6">
        <CardLabel>{t("reflection.evening")}</CardLabel>
        <h1 className="font-display mt-3 text-3xl leading-tight">{t("reflection.question")}</h1>
        <p className="mt-2 truncate text-sm text-foreground/50">{goal.title}</p>
        <CheckinButtons value={answer} onChange={setAnswer} />
      </GlassCard>

      <GlassCard>
        <label htmlFor="note" className="text-xs font-medium text-foreground/65">
          {t("reflection.done")}
        </label>
        <textarea
          id="note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={3}
          placeholder={t("reflection.doneExample")}
          className={textareaClass}
        />
        <label htmlFor="obstacle" className="mt-4 block text-xs font-medium text-foreground/65">
          {t("reflection.obstacle")}{" "}
          <span className="text-foreground/35">{t("common.optional")}</span>
        </label>
        <textarea
          id="obstacle"
          value={obstacle}
          onChange={(e) => setObstacle(e.target.value)}
          rows={2}
          placeholder={t("reflection.obstacleExample")}
          className={textareaClass}
        />

        <Button
          type="button"
          disabled={!answer || generating || (!dirty && Boolean(reflection))}
          onClick={() => void summarize()}
          className="press mt-4 h-11 w-full rounded-xl"
        >
          <Sparkles />
          {generating ? t("reflection.thinking") : t("reflection.saveAndSummarize")}
        </Button>
        <Button
          type="button"
          variant="ghost"
          disabled={!answer || !dirty || generating}
          onClick={save}
          className="mt-1 w-full rounded-xl text-foreground/55"
        >
          {dirty ? t("reflection.saveOnly") : t("reflection.saved")}
        </Button>
      </GlassCard>

      {generating ? (
        <GlassCard>
          <CardLabel>{t("reflection.summary")}</CardLabel>
          <div className="mt-4 space-y-2">
            <div className="h-3 w-full animate-pulse rounded-full bg-glass-strong" />
            <div className="h-3 w-4/5 animate-pulse rounded-full bg-glass-strong" />
            <div className="h-3 w-3/5 animate-pulse rounded-full bg-glass-strong" />
          </div>
          <p className="mt-4 text-xs text-foreground/40">{t("reflection.wait")}</p>
        </GlassCard>
      ) : null}

      {notice ? (
        <GlassCard>
          <CardLabel>{t("reflection.unavailable")}</CardLabel>
          <p className="mt-3 text-sm leading-relaxed text-foreground/75">
            {t("reflection.madeLocally", { reason: aiErrorText(notice, lang, "ai.noAnswer") })}
          </p>
        </GlassCard>
      ) : null}

      {reflection && !generating ? (
        <GlassCard className="rounded-[28px] p-6">
          <div className="flex items-center justify-between">
            <CardLabel>{t("reflection.summary")}</CardLabel>
            <Sparkles className="size-4 text-primary" />
          </div>
          <p className="mt-3 text-[15px] leading-relaxed text-foreground/85">
            {reflection.summary}
          </p>

          <div className="mt-5 rounded-2xl bg-primary/12 p-4 ring-1 ring-primary/30">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">
              {t("reflection.nextStep")}
            </p>
            <p className="font-display mt-2 text-xl leading-snug">{reflection.nextStep}</p>
          </div>

          <p className="mt-5 border-t border-hairline pt-4 text-[13px] italic leading-relaxed text-foreground/60">
            {t("common.quote", { text: reflection.motivation })}
          </p>
          <p className="mt-1 text-[10px] uppercase tracking-[0.15em] text-foreground/30">
            {t("reflection.onWidget")} ·{" "}
            {reflection.model === LOCAL_MODEL ? t("reflection.local") : reflection.model}
          </p>

          {aiReady ? (
            <Button
              type="button"
              variant="ghost"
              onClick={() => void summarize()}
              className="mt-4 w-full rounded-xl bg-glass-soft"
            >
              <RefreshCw />
              {t("reflection.again")}
            </Button>
          ) : null}
        </GlassCard>
      ) : null}

      {!aiReady ? (
        <GlassCard>
          <CardLabel>{t("reflection.withAi")}</CardLabel>
          <p className="mt-3 text-sm leading-relaxed text-foreground/60">
            {t("reflection.withAiText")}
          </p>
          <Button asChild variant="ghost" className="mt-3 w-full rounded-xl bg-glass-soft">
            <Link to="/ustawienia" hash="ai">
              {t("reflection.setUpAi")}
            </Link>
          </Button>
        </GlassCard>
      ) : null}
    </AppShell>
  );
}
