import { createFileRoute } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";

import { AppShell } from "@/components/AppShell";
import { CardLabel, GlassCard } from "@/components/GlassCard";
import { useAppState } from "@/context/app-state";
import { formatDate, goalById, sortedEntries } from "@/lib/goals";
import { pageHead } from "@/lib/i18n/page-head";
import { useLanguage } from "@/lib/i18n/useLanguage";

export const Route = createFileRoute("/historia")({
  head: () => pageHead("history"),
  component: HistoryPage,
});

function HistoryPage() {
  const { lang, t, n } = useLanguage();
  const { data } = useAppState();
  const entries = sortedEntries(data.entries);
  const positive = entries.filter((entry) => entry.answer !== "no").length;

  return (
    <AppShell title={t("history.title")} meta={n("history.entries", entries.length)}>
      <GlassCard className="rounded-[28px] p-6">
        <CardLabel>{t("history.recent")}</CardLabel>
        <h1 className="font-display mt-3 text-4xl leading-tight">{t("history.heading")}</h1>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-glass-soft p-3">
            <p className="text-3xl font-semibold tabular-nums">{entries.length}</p>
            <p className="mt-1 text-xs text-foreground/45">
              {n("history.summaries", entries.length)}
            </p>
          </div>
          <div className="rounded-xl bg-glass-soft p-3">
            <p className="text-3xl font-semibold tabular-nums text-primary">{positive}</p>
            <p className="mt-1 text-xs text-foreground/45">{n("history.forward", positive)}</p>
          </div>
        </div>
      </GlassCard>

      <section className="rise mt-2">
        <h2 className="mb-3 px-1 text-[11px] font-semibold uppercase tracking-[0.25em] text-foreground/40">
          {t("history.journal")}
        </h2>
        <div className="space-y-2">
          {entries.length ? (
            entries.map((entry) => {
              const goal = goalById(data, entry.goalId);
              return (
                <article key={entry.id} className="glass-row rounded-2xl p-4">
                  <div className="flex items-center justify-between gap-3">
                    <time className="text-xs text-foreground/45">
                      {formatDate(entry.date, lang)}
                    </time>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${entry.answer === "no" ? "bg-destructive/15 text-destructive-foreground" : "bg-primary/15 text-primary"}`}
                    >
                      {t(`answer.${entry.answer}`)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-foreground/80">
                    {entry.note || t("common.noNote")}
                  </p>
                  {entry.obstacle ? (
                    <p className="mt-1 text-xs text-foreground/45">
                      {t("history.obstacle", { text: entry.obstacle })}
                    </p>
                  ) : null}
                  {entry.reflection ? (
                    <details className="mt-3 rounded-xl bg-glass-soft px-3 py-2 ring-1 ring-hairline">
                      <summary className="flex cursor-pointer list-none items-center gap-1.5 text-xs text-primary">
                        <Sparkles className="size-3" /> {t("history.aiSummary")}
                      </summary>
                      <p className="mt-2 text-xs leading-relaxed text-foreground/70">
                        {entry.reflection.summary}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-foreground/85">
                        <span className="text-foreground/45">{t("history.nextStep")} </span>
                        {entry.reflection.nextStep}
                      </p>
                    </details>
                  ) : null}
                  <p className="mt-2 truncate text-[11px] text-foreground/35">
                    {goal?.title ?? t("history.deletedGoal")}
                  </p>
                </article>
              );
            })
          ) : (
            <GlassCard>
              <p className="text-sm text-foreground/55">{t("history.empty")}</p>
            </GlassCard>
          )}
        </div>
      </section>
    </AppShell>
  );
}
