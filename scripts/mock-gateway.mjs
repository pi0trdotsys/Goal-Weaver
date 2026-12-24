// Atrapa AI Gateway (API zgodne z OpenAI) do testów, zanim prawdziwy model na
// ThinkCentre będzie wystawiony.
//
//   node scripts/mock-gateway.mjs            # http://localhost:4000/v1
//   adb reverse tcp:4000 tcp:4000            # telefon po USB widzi ją jako localhost:4000
//
// W aplikacji: Ustawienia → AI Gateway → adres http://localhost:4000/v1, model mock-coach.
import { createServer } from "node:http";

const PORT = Number(process.env.PORT ?? 4000);

function send(res, status, body) {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "*",
  });
  res.end(JSON.stringify(body));
}

/** Etykiety z buildReflectionPrompt() w src/lib/ai.ts i odpowiedzi w tym samym języku. */
const LANGUAGES = [
  {
    goal: "CEL",
    milestone: "NAJBLIŻSZY KAMIEŃ MILOWY",
    did: "- Co zrobiłem",
    answer: "- Czy dzień przybliżył do celu",
    someMilestone: "najbliższy kamień milowy",
    reply: (goal, milestone, did, answer) => ({
      summary: `Dzień oceniony jako „${answer}”. ${did ? `Zrobiłeś: ${did}.` : "Nie zapisałeś, co zrobiłeś."} To atrapa gatewaya — prawdziwy model napisze tu konkretne podsumowanie celu „${goal}”.`,
      nextStep: `Zarezerwuj 45 minut na: ${milestone}.`,
      motivation: "Jeden konkretny krok dziennie i cel sam się przybliża.",
    }),
  },
  {
    goal: "GOAL",
    milestone: "NEXT MILESTONE",
    did: "- What I did",
    answer: "- Did the day bring me closer to the goal",
    someMilestone: "the next milestone",
    reply: (goal, milestone, did, answer) => ({
      summary: `You rated the day “${answer}”. ${did ? `You did: ${did}.` : "You did not write down what you did."} This is a stand-in for the gateway. A real model will write a summary of “${goal}” here.`,
      nextStep: `Set aside 45 minutes for: ${milestone}.`,
      motivation: "One concrete step a day brings the goal closer.",
    }),
  },
];

function reply(prompt) {
  const pick = (label) => prompt.match(new RegExp(`^${label}: (.*)`, "m"))?.[1]?.trim() ?? "";
  const words = LANGUAGES.find((l) => pick(l.goal)) ?? LANGUAGES[0];
  const did = pick(words.did);
  return words.reply(
    pick(words.goal),
    pick(words.milestone) || words.someMilestone,
    did.startsWith("(") ? "" : did,
    pick(words.answer),
  );
}

createServer((req, res) => {
  if (req.method === "OPTIONS") return send(res, 204, {});
  if (req.method === "GET" && req.url === "/v1/models") {
    return send(res, 200, { object: "list", data: [{ id: "mock-coach", object: "model" }] });
  }
  if (req.method === "POST" && req.url === "/v1/chat/completions") {
    let raw = "";
    req.on("data", (chunk) => (raw += chunk));
    req.on("end", () => {
      const body = JSON.parse(raw || "{}");
      const prompt = body.messages?.at(-1)?.content ?? "";
      console.log(`[mock] chat/completions model=${body.model}\n${prompt}\n`);
      // Symulacja modelu rozumującego: <think> + JSON w bloku kodu.
      const content = `<think>Analizuję dzień…</think>\n\`\`\`json\n${JSON.stringify(reply(prompt), null, 2)}\n\`\`\``;
      setTimeout(
        () =>
          send(res, 200, {
            id: "mock",
            object: "chat.completion",
            model: body.model ?? "mock-coach",
            choices: [{ index: 0, message: { role: "assistant", content }, finish_reason: "stop" }],
          }),
        1500,
      );
    });
    return;
  }
  send(res, 404, { error: { message: `Brak ${req.method} ${req.url}` } });
}).listen(PORT, () => console.log(`Atrapa AI Gateway: http://localhost:${PORT}/v1`));
