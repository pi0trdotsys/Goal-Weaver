import { translate, type Language } from "@/lib/i18n/language";
import type { MessageKey } from "@/lib/i18n/messages";
import type { AppData } from "@/types/goals";

/**
 * Dane przykładowe — do wczytania z Ustawień („Wczytaj przykładowe dane”),
 * żeby obejrzeć aplikację bez wpisywania własnych celów.
 */

export function mockData(lang: Language): AppData {
  const t = (key: MessageKey) => translate(lang, key);
  return {
    settings: {
      morningTime: "07:00",
      eveningTime: "21:00",
      notificationsEnabled: true,
      primaryGoalId: "goal_pracownia",
      ai: { enabled: false, baseUrl: "", model: "", apiKey: "" },
    },
    goals: [
      {
        id: "goal_pracownia",
        title: t("demo.workshop.title"),
        why: t("demo.workshop.why"),
        horizon: "1y",
        startDate: "2025-11-11",
        targetDate: "2026-11-11",
        progress: 74,
        isPrimary: true,
        milestones: [
          {
            id: "ms_1",
            goalId: "goal_pracownia",
            title: t("demo.workshop.ms1"),
            done: true,
            dueDate: "2026-07-27",
          },
          {
            id: "ms_2",
            goalId: "goal_pracownia",
            title: t("demo.workshop.ms2"),
            done: true,
            dueDate: "2026-08-26",
          },
          {
            id: "ms_3",
            goalId: "goal_pracownia",
            title: t("demo.workshop.ms3"),
            done: false,
            dueDate: "2026-10-15",
          },
          {
            id: "ms_4",
            goalId: "goal_pracownia",
            title: t("demo.workshop.ms4"),
            done: false,
            dueDate: "2026-11-11",
          },
        ],
      },
      {
        id: "goal_ksiazka",
        title: t("demo.book.title"),
        why: t("demo.book.why"),
        horizon: "3m",
        startDate: "2026-08-16",
        targetDate: "2026-11-16",
        progress: 62,
        isPrimary: false,
        milestones: [
          {
            id: "ms_5",
            goalId: "goal_ksiazka",
            title: t("demo.book.ms1"),
            done: true,
            dueDate: "2026-09-15",
          },
          {
            id: "ms_6",
            goalId: "goal_ksiazka",
            title: t("demo.book.ms2"),
            done: false,
            dueDate: "2026-11-04",
          },
        ],
      },
      {
        id: "goal_kaucja",
        title: t("demo.deposit.title"),
        why: t("demo.deposit.why"),
        horizon: "6m",
        startDate: "2026-07-17",
        targetDate: "2027-01-13",
        progress: 41,
        isPrimary: false,
        milestones: [
          {
            id: "ms_7",
            goalId: "goal_kaucja",
            title: t("demo.deposit.ms1"),
            done: true,
            dueDate: "2026-09-05",
          },
          {
            id: "ms_8",
            goalId: "goal_kaucja",
            title: t("demo.deposit.ms2"),
            done: false,
            dueDate: "2026-12-24",
          },
        ],
      },
      {
        id: "goal_zdrowie",
        title: t("demo.health.title"),
        why: t("demo.health.why"),
        horizon: "2y",
        startDate: "2026-05-28",
        targetDate: "2028-05-27",
        progress: 15,
        isPrimary: false,
        milestones: [
          {
            id: "ms_9",
            goalId: "goal_zdrowie",
            title: t("demo.health.ms1"),
            done: false,
            dueDate: "2027-01-23",
          },
        ],
      },
    ],
    entries: [
      {
        id: "e_1",
        date: "2026-09-24",
        goalId: "goal_pracownia",
        answer: "yes",
        note: t("demo.note.1"),
        obstacle: "",
        reflection: null,
      },
      {
        id: "e_2",
        date: "2026-09-23",
        goalId: "goal_pracownia",
        answer: "partly",
        note: t("demo.note.2"),
        obstacle: "",
        reflection: null,
      },
      {
        id: "e_3",
        date: "2026-09-22",
        goalId: "goal_pracownia",
        answer: "yes",
        note: t("demo.note.3"),
        obstacle: "",
        reflection: null,
      },
      {
        id: "e_4",
        date: "2026-09-21",
        goalId: "goal_ksiazka",
        answer: "yes",
        note: t("demo.note.4"),
        obstacle: "",
        reflection: null,
      },
      {
        id: "e_5",
        date: "2026-09-20",
        goalId: "goal_pracownia",
        answer: "no",
        note: t("demo.note.5"),
        obstacle: "",
        reflection: null,
      },
      {
        id: "e_6",
        date: "2026-09-19",
        goalId: "goal_pracownia",
        answer: "yes",
        note: t("demo.note.6"),
        obstacle: "",
        reflection: null,
      },
      {
        id: "e_7",
        date: "2026-09-18",
        goalId: "goal_kaucja",
        answer: "yes",
        note: t("demo.note.7"),
        obstacle: "",
        reflection: null,
      },
    ],
  };
}
