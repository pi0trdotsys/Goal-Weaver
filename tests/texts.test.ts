import { describe, expect, test } from "bun:test";

import { mockData } from "@/data/mock";
import { AiError, aiErrorText, buildReflectionPrompt, type ReflectionContext } from "@/lib/ai";
import { formatDate, formatShortDate, weekStrip } from "@/lib/goals";
import { eveningMessage, lineForDay, morningMessage, widgetPayload } from "@/lib/motivation";
import { LOCAL_MODEL, localReflection } from "@/lib/reflection-local";
import { normalize } from "@/lib/storage";
import type { AppData } from "@/types/goals";

const POLISH = /[ąćęłńóśźż]/i;

/** Zapis z telefonu sprzed dodania angielskiego. */
const stored = {
  goals: [
    {
      id: "goal_1",
      title: "Przebiec półmaraton",
      why: "Chcę mieć siłę na góry.",
      horizon: "6m",
      startDate: "2026-07-01",
      targetDate: "2027-01-01",
      progress: 40,
      isPrimary: true,
      milestones: [
        { id: "ms_1", goalId: "goal_1", title: "Bieg 10 km", done: false, dueDate: "2026-10-15" },
      ],
    },
  ],
  entries: [
    {
      id: "e_1",
      date: "2026-09-24",
      goalId: "goal_1",
      answer: "partly",
      note: "Krótki bieg",
      obstacle: "Deszcz",
      reflection: {
        summary: "Mały krok to wciąż krok.",
        nextStep: "Zaplanuj 30 minut na „Bieg 10 km”.",
        motivation: "Pamiętaj, po co: siła na góry.",
        model: "lokalnie",
        generatedAt: "2026-09-24T19:00:00.000Z",
      },
    },
  ],
  settings: {
    morningTime: "06:30",
    eveningTime: "21:15",
    notificationsEnabled: true,
    primaryGoalId: "goal_1",
    ai: { enabled: false, baseUrl: "", model: "", apiKey: "" },
  },
};
const data: AppData = normalize(JSON.parse(JSON.stringify(stored)));
const goal = data.goals[0]!;
const reflect = (language: "pl" | "en", answer: "yes" | "partly" | "no"): ReflectionContext => ({
  goal,
  date: "2026-09-25",
  answer,
  note: "Zakupy.",
  obstacle: answer === "yes" ? "" : "Praca",
  entries: data.entries,
  language,
});

describe("dane sprzed zmiany", () => {
  test("wczytują się bez różnic", () => {
    expect(data).toEqual(stored as AppData);
  });

  test("własne teksty użytkownika są takie same w obu językach", () => {
    const payload = widgetPayload(data, "en", "2026-09-25");
    expect(payload.goalTitle).toBe("Przebiec półmaraton");
    expect(payload.pinned).toBe("Pamiętaj, po co: siła na góry.");
    expect(payload.nextStep).toBe("Zaplanuj 30 minut na „Bieg 10 km”.");
  });

  test("znacznik podsumowania z telefonu się nie zmienia", () => {
    expect(LOCAL_MODEL).toBe("lokalnie");
    expect(localReflection(reflect("en", "yes")).model).toBe("lokalnie");
  });
});

describe("powiadomienia i widżet", () => {
  test("po polsku brzmią jak dotąd", () => {
    expect(morningMessage(data, "2026-09-25", "pl")).toEqual({
      title: "Cel na dziś",
      body: "Przebiec półmaraton\nNastępny krok: Zaplanuj 30 minut na „Bieg 10 km”.",
    });
    expect(morningMessage(data, "2026-12-31", "pl")?.body).toBe(
      "Przebiec półmaraton · 1 dzień\nNajbliżej: Bieg 10 km.",
    );
    expect(eveningMessage(data, "pl")).toEqual({
      title: "Wieczorna refleksja",
      body: "Czy dzisiejszy dzień przybliżył Cię do celu „Przebiec półmaraton”? Zapisz dwie linijki.",
    });
  });

  test("po angielsku odmieniają liczbę dni", () => {
    expect(morningMessage(data, "2026-12-31", "en")).toEqual({
      title: "Goal for today",
      body: "Przebiec półmaraton · 1 day\nUp next: Bieg 10 km.",
    });
    expect(eveningMessage(data, "en")?.body).toBe(
      "Did today bring you closer to “Przebiec półmaraton”? Write two lines.",
    );
  });

  test("widżet dopisuje dni w języku zdań, także gdy zapisano je wcześniej", () => {
    const line = (lang: "pl" | "en", date: string) => {
      const payload = { ...widgetPayload(data, lang, "2026-09-25"), pinned: "" };
      return lineForDay({ ...payload, lines: [payload.lines[1] ?? ""] }, date);
    };
    expect(line("pl", "2026-12-30")).toBe("Zostało 2 dni. Każdy z nich się liczy.");
    expect(line("en", "2026-12-30")).toBe("2 days left. Every one of them counts.");
    expect(line("en", "2026-12-31")).toBe("1 day left. Every one of them counts.");
  });
});

describe("podsumowania", () => {
  test("po polsku brzmią jak dotąd", () => {
    const { summary, nextStep, motivation } = localReflection(reflect("pl", "partly"));
    expect(summary).toBe(
      "Mały krok to wciąż krok w stronę celu „Przebiec półmaraton”. Zrobione: Zakupy. Hamowało: Praca. To już 2 dni z rzędu w dobrą stronę.",
    );
    expect(nextStep).toBe(
      "Zaplanuj 30 minut na „Bieg 10 km” o stałej porze, z zapasem na to, co dziś przeszkodziło („Praca”).",
    );
    expect(motivation).toBe("Pamiętaj, po co: Chcę mieć siłę na góry.");
  });

  test("angielskie polecenie i podsumowanie nie mają polskich słów aplikacji", () => {
    const own = { ...goal, title: "Run a race", why: "Strength.", milestones: [] };
    for (const answer of ["yes", "partly", "no"] as const) {
      const ctx = { ...reflect("en", answer), goal: own, entries: [], note: "Ran", obstacle: "" };
      const made = localReflection(ctx);
      const texts = [buildReflectionPrompt(ctx), made.summary, made.nextStep, made.motivation];
      expect(texts.filter((text) => POLISH.test(text))).toEqual([]);
    }
    expect(buildReflectionPrompt(reflect("en", "yes"))).toContain(
      "HORIZON: 6 months, due 1 January 2027 (98 days left)",
    );
    expect(buildReflectionPrompt(reflect("pl", "yes"))).toContain(
      "HORYZONT: 6 miesięcy, termin 1 stycznia 2027 (zostało 98 dni)",
    );
  });

  test("błąd połączenia pokazuje się w bieżącym języku", () => {
    const error = new AiError("ai.status", { status: 401, text: "no key" });
    expect(aiErrorText(error, "pl", "ai.noAnswer")).toBe("Gateway zwrócił 401: no key");
    expect(aiErrorText(error, "en", "ai.noAnswer")).toBe("The gateway returned 401: no key");
    expect(aiErrorText(new Error("x"), "en", "ai.noAnswer")).toBe("The model did not answer.");
  });
});

describe("daty i dane przykładowe", () => {
  test("polskie daty wyglądają jak dotąd", () => {
    const months =
      "stycznia lutego marca kwietnia maja czerwca lipca sierpnia września października listopada grudnia";
    months.split(" ").forEach((name, i) => {
      const iso = `2026-${String(i + 1).padStart(2, "0")}-04`;
      expect(formatDate(iso, "pl")).toBe(`4 ${name} 2026`);
      expect(formatShortDate(iso, "pl")).toBe(`4 ${name}`);
    });
    expect(formatDate("2026-03-14", "en")).toBe("14 March 2026");
    expect(formatShortDate("2026-03-14", "en")).toBe("14 March");
  });

  test("tydzień zaczyna się w poniedziałek", () => {
    expect(
      weekStrip([], "en", "2026-09-25")
        .map((d) => d.label)
        .join(" "),
    ).toBe("Mon Tue Wed Thu Fri Sat Sun");
    expect(weekStrip([], "pl", "2026-09-25")[4]).toMatchObject({ label: "Pt", isToday: true });
  });

  test("dane przykładowe różnią się tylko tekstami", () => {
    const shape = (demo: AppData) =>
      JSON.stringify(demo, (key, value) =>
        ["title", "why", "note"].includes(key) ? typeof value : value,
      );
    expect(shape(mockData("en"))).toBe(shape(mockData("pl")));
    expect(POLISH.test(JSON.stringify(mockData("en")))).toBe(false);
  });
});
