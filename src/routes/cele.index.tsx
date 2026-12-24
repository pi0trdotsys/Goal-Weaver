import { Link, createFileRoute } from "@tanstack/react-router";

import { AppShell } from "@/components/AppShell";
import { HorizonRow } from "@/components/HorizonRow";
import { useAppState } from "@/context/app-state";
import { goalsByHorizon } from "@/lib/goals";
import { pageHead } from "@/lib/i18n/page-head";
import { useLanguage } from "@/lib/i18n/useLanguage";

export const Route = createFileRoute("/cele/")({
  head: () => pageHead("goals"),
  component: GoalsPage,
});

function GoalsPage() {
  const { t } = useLanguage();
  const { data } = useAppState();
  const groups = goalsByHorizon(data.goals);

  return (
    <AppShell title={t("goals.title")} meta={t("goals.active", { count: data.goals.length })}>
      <Link
        to="/cele/nowy"
        className="press glass-card rise flex items-center justify-between rounded-2xl px-4 py-3.5 text-sm font-medium"
      >
        {t("goals.add")}
        <span className="text-primary">+</span>
      </Link>

      {groups.length === 0 ? (
        <p className="rise mt-6 px-1 text-sm text-foreground/55">{t("goals.empty")}</p>
      ) : (
        groups.map((group) => (
          <section key={group.horizon} className="rise mt-3">
            <h2 className="mb-3 px-1 text-[11px] font-semibold uppercase tracking-[0.25em] text-foreground/40">
              {t(`horizon.${group.horizon}`)}
            </h2>
            <div className="space-y-2">
              {group.goals.map((goal) => (
                <HorizonRow key={goal.id} goal={goal} />
              ))}
            </div>
          </section>
        ))
      )}
    </AppShell>
  );
}
