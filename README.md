<p align="center">
  <img src="docs/assets/banner.svg" alt="Kierunek - long-term goal tracker" width="100%">
</p>

# Kierunek (Goal-Weaver)

**Kierunek - minimalist long-term goal tracker for Android · Kierunek - minimalistyczny tracker celów długofalowych na Androida**

🇬🇧 English · [🇵🇱 Polski](README.pl.md)

[![License](https://img.shields.io/github/license/pi0trdotsys/Goal-Weaver)](LICENSE) [![CI](https://github.com/pi0trdotsys/Goal-Weaver/actions/workflows/ci.yml/badge.svg)](https://github.com/pi0trdotsys/Goal-Weaver/actions/workflows/ci.yml) <img src="https://img.shields.io/badge/android-7.0%2B-B07A41?style=flat-square&labelColor=23231E" alt="Android 7.0+"> <img src="https://img.shields.io/badge/capacitor-8-B07A41?style=flat-square&labelColor=23231E" alt="Capacitor 8"> <img src="https://img.shields.io/badge/tanstack-start-B07A41?style=flat-square&labelColor=23231E" alt="TanStack Start"> <img src="https://img.shields.io/badge/react-19-B07A41?style=flat-square&labelColor=23231E" alt="React 19"> <img src="https://img.shields.io/badge/ai-openai--compatible-B07A41?style=flat-square&labelColor=23231E" alt="OpenAI-compatible API"> <img src="https://img.shields.io/badge/data-phone%20only-ECEAE1?style=flat-square&labelColor=23231E" alt="Data stays on the phone">

<p align="center">
  <sub>MORNING - WHERE YOU ARE HEADING &nbsp;·&nbsp; EVENING - DID THE DAY BRING YOU CLOSER</sub>
</p>

## Screenshots

<table align="center">
  <tr>
    <td align="center"><img src="docs/assets/screens/01-dzis.png" width="200" alt="Today screen"><br><sub>TODAY</sub></td>
    <td align="center"><img src="docs/assets/screens/03-refleksja.png" width="200" alt="Evening reflection with an AI summary"><br><sub>REFLECTION</sub></td>
    <td align="center"><img src="docs/assets/screens/04-cele.png" width="200" alt="Goals grouped by horizon"><br><sub>HORIZONS</sub></td>
    <td align="center"><img src="docs/assets/screens/05-cel.png" width="200" alt="Goal details"><br><sub>GOAL</sub></td>
  </tr>
</table>

<p align="center">
  <img src="docs/assets/widget.png" width="560" alt="4×1 home-screen widget"><br>
  <sub>4×1 WIDGET · THE TEXT CHANGES DAILY</sub>
</p>

<table align="center">
  <tr>
    <td align="center"><img src="docs/assets/screens/02-dzis-wieczor.png" width="200" alt="Today screen after reflection"><br><sub>AFTER REFLECTION</sub></td>
    <td align="center"><img src="docs/assets/screens/06-historia.png" width="200" alt="History"><br><sub>HISTORY</sub></td>
    <td align="center"><img src="docs/assets/screens/07-ustawienia.png" width="200" alt="Settings: widget and AI Gateway"><br><sub>SETTINGS</sub></td>
  </tr>
</table>

<p align="center"><sub>The screenshots show the sample data available in the app.</sub></p>

## Features

- **Horizons**: goals for 3 months, 6 months, 1 year and 2 years, with a target date, a "why", milestones with deadlines, and progress.
- **Today**: main goal, remaining days, progress ring, "Goal for today", weekly streak.
- **Reflection**: answer (Yes / Partly / No), what you did, what got in the way → a day summary and the next step.
- **AI Gateway**: any OpenAI-compatible server (Ollama, LiteLLM, vLLM, llama.cpp), with a model list and a connection test.
- **Without AI**: a local rule-based summary (pace vs. time, streak, nearest milestone).
- **Notifications**: exact times (`USE_EXACT_ALARM`), 14 days ahead, restored after a reboot.
- **4×1 widget**: native `AppWidgetProvider` that counts days and rotates texts without opening the app.
- **Updates**: the app finds a new version in this repository's releases on GitHub, lists everything that changed and installs it once you confirm.
- **Privacy**: localStorage in the WebView plus Android backup; only the goal context is sent to the model. Besides that the app downloads its fonts from Google Fonts and new versions from GitHub.

## Tech stack

- React 19, TanStack Start / Router, Tailwind CSS 4, TypeScript, Vite, Zod
- Capacitor 8 with a native Android shell (Android 7.0+)
- Optional OpenAI-compatible AI Gateway
- Design: ink `#23231E`, amber `#B07A41`, paper `#ECEAE1`; Fraunces for headings, Figtree for body text

## Getting started

```sh
bun install                # or npm i
npm run dev                # web  → http://localhost:5173
npm run android:install    # APK  → phone connected over USB
npm run mock:gateway       # mock AI Gateway for testing
```

Android: Node 20+, JDK 21, Android SDK 36. Details, including installation on Xiaomi/POCO (HyperOS), are in [docs/android.md](docs/android.md).

## Project status

Active

## License

MIT - see [LICENSE](LICENSE)

---

## Idea

One main goal for 3 months, 6 months, a year or two years - and two short moments of focus a day. In the **morning** a notification reminds you where you are heading. In the **evening** you answer whether the day brought you closer, and a model on your own server writes a short summary and **one concrete step for tomorrow**. That step returns in the morning notification, and the motivation lands on the home-screen widget.

No accounts, no cloud. Data stays on the phone, and the AI runs on your own hardware.

## Rhythm of the day

```text
 07:00  ○  GOAL FOR TODAY ───────── the step planned yesterday evening
          ·
          ·   4×1 widget ──────── remaining days · motivation · progress
          ·
 21:00  ●  EVENING REFLECTION ──── Yes / Partly / No + two lines
          │
          ├─▶ AI Gateway  (model on your own server, over Tailscale)
          └─▶ local summary when there is no model or it does not respond
                 ├─ summary    ──▶ History
                 ├─ nextStep   ──▶ tomorrow 07:00
                 └─ motivation ──▶ widget
```

## AI Gateway

```text
Settings → AI Gateway
  address  http://<server-on-tailscale>:11434/v1
  model    any from GET /v1/models
  key      optional · Authorization: Bearer …
```

The model returns `{ summary, nextStep, motivation }`. The parser tolerates `<think>` blocks and markdown around the JSON. Contract, prompt and model suggestions: [docs/ai-gateway.md](docs/ai-gateway.md).

## System

```text
 src/
 ├─ routes/            Today · Reflection · Goals · Goal · History · Settings
 ├─ lib/
 │  ├─ goals.ts        dates, days, streak, milestones
 │  ├─ motivation.ts   widget and notification texts
 │  ├─ ai.ts           AI Gateway client + prompt + parser
 │  ├─ reflection-local.ts   summary without a model
 │  ├─ native.ts       notifications + widget bridge
 │  └─ storage.ts      data saving and migration
 └─ context/app-state.tsx
 android/app/src/main/java/com/devqube/kierunek/
 └─ GoalWidgetProvider · GoalWidgetPlugin · MainActivity
```

Full map and data flow: [docs/README.md](docs/README.md).

## Design

`#23231E` ink &nbsp;·&nbsp; `#B07A41` amber &nbsp;·&nbsp; `#ECEAE1` paper &nbsp;·&nbsp; **Fraunces** in headings &nbsp;·&nbsp; **Figtree** in body text &nbsp;·&nbsp; frosted glass cards

<img src="docs/assets/icon.svg" width="56" align="right" alt="App icon">

The icon is a ring with a 75% progress arc and a goal dot - the same motif as on the "Today" screen. It has a monochrome variant for Android 13+ themed icons.

---

<sub>Built in [Lovable](https://lovable.dev/projects/857fc7ac-6761-4621-a374-16050711f34d) and developed locally. Changes pushed to `main` sync with the Lovable editor.</sub>
