import { z } from "zod";

import {
  daysLeft,
  formatDate,
  nextMilestone,
  sortedEntries,
  timeElapsedPercent,
} from "@/lib/goals";
import { count, translate, type Language, type Params } from "@/lib/i18n/language";
import type { MessageKey } from "@/lib/i18n/messages";
import type { AiReflection, AiSettings, DayAnswer, DayEntry, Goal } from "@/types/goals";

/**
 * Klient AI Gateway (API zgodne z OpenAI: LiteLLM, Ollama /v1, vLLM, LocalAI…).
 * Na Androidzie `fetch` jest przechwytywany przez CapacitorHttp (natywny HTTP),
 * więc nie obowiązuje CORS, a adres może być zwykłym http:// w sieci Tailscale.
 * Szczegóły: docs/ai-gateway.md
 */

const REQUEST_TIMEOUT_MS = 120_000;

/** Niesie klucz tekstu, a nie sam tekst, żeby błąd pokazać w bieżącym języku. */
export class AiError extends Error {
  constructor(
    readonly key: MessageKey,
    readonly params: Params = {},
  ) {
    super(key);
  }
}

export function aiErrorText(error: unknown, lang: Language, otherwise: MessageKey): string {
  return error instanceof AiError
    ? translate(lang, error.key, error.params)
    : translate(lang, otherwise);
}

export function isAiConfigured(ai: AiSettings): boolean {
  return ai.enabled && ai.baseUrl.trim().length > 0 && ai.model.trim().length > 0;
}

/**
 * Normalizuje adres bazowy: bez końcowego "/", a gdy podano sam host
 * (np. http://thinkcentre:4000) — dokleja "/v1".
 */
export function normalizeBaseUrl(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, "");
  if (!trimmed) return "";
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `http://${trimmed}`;
  try {
    const url = new URL(withScheme);
    if (url.pathname === "/" || url.pathname === "") return `${url.origin}/v1`;
  } catch {
    throw new AiError("ai.badAddress");
  }
  return withScheme;
}

function headers(ai: AiSettings): Record<string, string> {
  const h: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  if (ai.apiKey.trim()) h["Authorization"] = `Bearer ${ai.apiKey.trim()}`;
  return h;
}

async function request(url: string, init: RequestInit): Promise<unknown> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new AiError("ai.timeout")), REQUEST_TIMEOUT_MS);
  });

  try {
    const response = await Promise.race([fetch(url, init), timeout]);
    const text = await response.text();
    if (!response.ok) {
      throw new AiError("ai.status", {
        status: response.status,
        text: text.slice(0, 200) || response.statusText,
      });
    }
    try {
      return JSON.parse(text) as unknown;
    } catch {
      throw new AiError("ai.notJson");
    }
  } catch (error) {
    if (error instanceof AiError) throw error;
    throw new AiError("ai.offline", {
      reason: error instanceof Error ? error.message : String(error),
    });
  } finally {
    clearTimeout(timer);
  }
}

const modelsSchema = z.object({ data: z.array(z.object({ id: z.string() })) });

/** GET /models — służy też jako test połączenia. */
export async function listModels(ai: AiSettings): Promise<string[]> {
  const base = normalizeBaseUrl(ai.baseUrl);
  if (!base) throw new AiError("ai.noAddress");
  const json = await request(`${base}/models`, { method: "GET", headers: headers(ai) });
  const parsed = modelsSchema.safeParse(json);
  if (!parsed.success) throw new AiError("ai.noModels");
  return parsed.data.data.map((m) => m.id).sort();
}

export interface ReflectionContext {
  goal: Goal;
  date: string;
  answer: DayAnswer;
  note: string;
  obstacle: string;
  /** Wszystkie wpisy — funkcja sama wybierze ostatnie dni tego celu. */
  entries: DayEntry[];
  /** Język polecenia dla modelu i podsumowania. */
  language: Language;
}

/** Buduje wiadomość użytkownika z kontekstem celu i ostatnich dni. */
export function buildReflectionPrompt(ctx: ReflectionContext): string {
  const { goal, language: lang } = ctx;
  const milestone = nextMilestone(goal);
  const open = goal.milestones.filter((m) => !m.done);
  const done = goal.milestones.length - open.length;
  const recent = sortedEntries(ctx.entries)
    .filter((e) => e.goalId === goal.id && e.date < ctx.date)
    .slice(0, 7);
  const previousStep = recent.find((e) => e.reflection)?.reflection?.nextStep;

  const lines = [
    translate(lang, "prompt.goal", { goal: goal.title }),
    translate(lang, "prompt.why", { why: goal.why }),
    count(lang, "prompt.horizon", daysLeft(goal.targetDate, ctx.date), {
      horizon: translate(lang, `horizon.${goal.horizon}`),
      date: formatDate(goal.targetDate, lang),
    }),
    translate(lang, "prompt.progress", {
      progress: goal.progress,
      elapsed: timeElapsedPercent(goal, ctx.date),
    }),
    translate(lang, "prompt.milestones", { done, all: goal.milestones.length }) +
      (open.length
        ? translate(lang, "prompt.open", {
            list: open
              .slice(0, 4)
              .map((m) =>
                m.dueDate
                  ? translate(lang, "prompt.due", {
                      milestone: m.title,
                      date: formatDate(m.dueDate, lang),
                    })
                  : m.title,
              )
              .join("; "),
          })
        : ""),
    milestone ? translate(lang, "prompt.nextMilestone", { milestone: milestone.title }) : null,
    "",
    translate(lang, "prompt.recent"),
    ...(recent.length
      ? recent.map(
          (e) =>
            `- ${e.date}: ${translate(lang, `answer.${e.answer}`)}${e.note ? ` — ${e.note}` : ""}`,
        )
      : [translate(lang, "prompt.noRecent")]),
    previousStep ? translate(lang, "prompt.yesterdayStep", { step: previousStep }) : null,
    "",
    translate(lang, "prompt.today", { date: ctx.date }),
    translate(lang, "prompt.closer", { answer: translate(lang, `answer.${ctx.answer}`) }),
    translate(lang, "prompt.did", { note: ctx.note.trim() || translate(lang, "prompt.noNote") }),
    translate(lang, "prompt.obstacle", {
      obstacle: ctx.obstacle.trim() || translate(lang, "prompt.noObstacle"),
    }),
    "",
    translate(lang, "prompt.onlyJson"),
  ];
  return lines.filter((l): l is string => l !== null).join("\n");
}

const reflectionSchema = z.object({
  summary: z.string().min(1),
  nextStep: z.string().min(1),
  motivation: z.string().min(1),
});

const completionSchema = z.object({
  choices: z
    .array(z.object({ message: z.object({ content: z.string().nullable().optional() }) }))
    .min(1),
  model: z.string().optional(),
});

function clip(text: string, max: number): string {
  const t = text.trim().replace(/\s+/g, " ");
  return t.length <= max ? t : `${t.slice(0, max - 1).trimEnd()}…`;
}

/**
 * Wyciąga JSON z odpowiedzi modelu: usuwa bloki <think>…</think> (modele
 * rozumujące), ogrodzenia ```json i tekst przed/po obiekcie.
 */
export function parseReflection(
  content: string,
): Pick<AiReflection, "summary" | "nextStep" | "motivation"> {
  const cleaned = content
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/```(?:json)?/gi, "")
    .trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end <= start) throw new AiError("ai.noSummary");

  let raw: unknown;
  try {
    raw = JSON.parse(cleaned.slice(start, end + 1));
  } catch {
    throw new AiError("ai.brokenJson");
  }
  const parsed = reflectionSchema.safeParse(raw);
  if (!parsed.success) throw new AiError("ai.missingFields");

  return {
    summary: clip(parsed.data.summary, 600),
    nextStep: clip(parsed.data.nextStep, 160),
    motivation: clip(parsed.data.motivation, 110),
  };
}

/** POST /chat/completions — podsumowanie dnia i następny krok. */
export async function generateReflection(
  ai: AiSettings,
  ctx: ReflectionContext,
): Promise<AiReflection> {
  if (!isAiConfigured(ai)) throw new AiError("ai.notConfigured");
  const base = normalizeBaseUrl(ai.baseUrl);

  const json = await request(`${base}/chat/completions`, {
    method: "POST",
    headers: headers(ai),
    body: JSON.stringify({
      model: ai.model.trim(),
      temperature: 0.5,
      max_tokens: 1024,
      stream: false,
      messages: [
        { role: "system", content: translate(ctx.language, "prompt.system") },
        { role: "user", content: buildReflectionPrompt(ctx) },
      ],
    }),
  });

  const completion = completionSchema.safeParse(json);
  if (!completion.success) throw new AiError("ai.badFormat");
  const content = completion.data.choices[0]?.message.content ?? "";

  return {
    ...parseReflection(content),
    model: completion.data.model ?? ai.model.trim(),
    generatedAt: new Date().toISOString(),
  };
}
