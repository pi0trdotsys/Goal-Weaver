<div align="center">

<img src="docs/assets/banner.svg" width="100%" alt="Kierunek, a tracker of long-term goals">

# Kierunek

**Long-term goals in two short moments a day: where you are heading in the morning, what brought you closer in the evening.**

🇬🇧 English · [🇵🇱 Polski](README.pl.md)

[![CI](https://github.com/pi0trdotsys/Goal-Weaver/actions/workflows/ci.yml/badge.svg)](https://github.com/pi0trdotsys/Goal-Weaver/actions/workflows/ci.yml)
![Android 7+](https://img.shields.io/badge/Android-7%2B-3DDC84?logo=android&logoColor=white)
[![License](https://img.shields.io/github/license/pi0trdotsys/Goal-Weaver)](LICENSE)

[Documentation](docs/README.md) · [Changelog](CHANGELOG.md) · [Report a problem](https://github.com/pi0trdotsys/Goal-Weaver/issues)

</div>

Kierunek ("direction" in Polish) keeps one main goal in front of you for 3 months, 6 months, a year or two years. In the morning a notification reminds you where you are heading. In the evening you answer whether the day brought you closer, and get a short summary with one concrete step for tomorrow. There is no account and no cloud: your data stays on the phone, and the optional AI runs on your own server.

## Screenshots

| Today | Reflection | Horizons | Goal |
| --- | --- | --- | --- |
| <img src="docs/screenshots/en/today.png" width="180" alt="Today: the main goal, 47 days left and 74% progress"> | <img src="docs/screenshots/en/reflection.png" width="180" alt="Evening reflection: a summary of the day and the next step"> | <img src="docs/screenshots/en/goals.png" width="180" alt="Goals grouped by horizon"> | <img src="docs/screenshots/en/goal.png" width="180" alt="One goal with its progress and milestones"> |

<p align="center">
  <img src="docs/screenshots/en/widget.png" width="560" alt="4×1 home-screen widget: days left, a motivating sentence and progress"><br>
  <sub>The 4×1 widget. Its text changes every day.</sub>
</p>

<details>
<summary><b>More screens</b></summary>
<br>

| After reflection | History | Settings |
| --- | --- | --- |
| <img src="docs/screenshots/en/today-evening.png" width="180" alt="Today after the evening reflection"> | <img src="docs/screenshots/en/history.png" width="180" alt="History of daily answers"> | <img src="docs/screenshots/en/settings.png" width="180" alt="Settings: reminders and the widget preview"> |

</details>

The pictures show sample data.

## Features

- **Four horizons**: goals for 3 months, 6 months, 1 year and 2 years, each with a target date, a "why", milestones with deadlines and progress.
- **Today at a glance**: the main goal, days left, a progress ring, the goal for today and your streak of the week.
- **Evening reflection**: answer Yes, Partly or No, add what you did and what got in the way, and get a summary of the day with the next step.
- **Your own AI, if you want it**: any OpenAI-compatible server (Ollama, LiteLLM, vLLM, llama.cpp), with a list of models and a connection test.
- **Works without AI too**: the phone writes the summary itself, from your pace, your streak and the nearest milestone.
- **Reminders at exact times**: planned 14 days ahead and restored after the phone restarts.
- **4×1 home-screen widget**: counts the days and changes its text without opening the app.
- **Polish and English**: the app, its notifications and the widget follow the language of the phone, or the one you pick in Settings.
- **Updates from inside the app**: it finds a new version, lists everything that changed and installs it once you confirm.

## Getting started

### Install

When a ready `.apk` file appears on the [release page](https://github.com/pi0trdotsys/Goal-Weaver/releases), download it on a phone with Android 7.0 or newer, open it and allow installation from this source. Until then, build the app from source as described below.

### Update

The app takes new versions from this repository's [releases](https://github.com/pi0trdotsys/Goal-Weaver/releases). It looks for them when you open it, at most every 6 hours, and offers a new one on the Today screen. About once a day it also checks in the background, even if you never open it, and sends one notification per version, with the list of changes and an **Update** button. A switch in the **Updates** section turns the notifications off. Before installing, it checks that the file is exactly the one published here, is newer and is signed with the same key. Your goals and entries stay. You can also check by hand and read the history of changes under **Updates** at the end of Settings.

### Build from source

```bash
bun install                # or: npm install
npm run dev                # in a browser; the address appears in the terminal
npm run android:install    # on a phone connected over USB
npm run mock:gateway       # a stand-in for the AI server, for testing
```

Android needs Node 20 or newer, JDK 21 and Android SDK 36. Xiaomi and POCO phones with HyperOS block installation over USB at first; [docs/android.md](docs/android.md) shows how to allow it.

## Rhythm of the day

```text
 07:00  ○  GOAL FOR TODAY ───────── the step planned yesterday evening
          ·
          ·   4×1 widget ──────── days left · motivation · progress
          ·
 21:00  ●  EVENING REFLECTION ──── Yes / Partly / No + two lines
          │
          ├─▶ AI Gateway  (model on your own server, over Tailscale)
          └─▶ local summary when there is no model or it does not answer
                 ├─ summary    ──▶ History
                 ├─ nextStep   ──▶ tomorrow 07:00
                 └─ motivation ──▶ widget
```

The step for tomorrow comes back in the morning notification, and the motivation goes to the widget on the home screen. You can change both hours in Settings.

## AI Gateway

```text
Settings → AI Gateway
  address  http://<server-on-tailscale>:11434/v1
  model    any from GET /v1/models
  key      optional · Authorization: Bearer …
```

The model returns `{ summary, nextStep, motivation }`. The app copes with `<think>` blocks and markdown around the JSON. The contract, the prompt and suggested models are in [docs/ai-gateway.md](docs/ai-gateway.md).

## Design

<img src="docs/assets/icon.svg" width="56" align="right" alt="App icon: a ring with a progress arc and a dot">

Ink `#23231E`, amber `#B07A41` and paper `#ECEAE1`, frosted glass cards, **Fraunces** in headings and **Figtree** in body text. The icon is a ring with a 75% progress arc and a dot for the goal, the same motif as on the Today screen. It has a monochrome variant for themed icons on Android 13 and newer.

## Privacy

Goals and entries are kept in the app's storage on the phone (localStorage) and in Android's own backup. The app goes online only for:

- **your AI server**, if you turn it on: it gets the context of the goal and nothing else,
- **Google Fonts**, for its typefaces,
- **GitHub**, for the public list of releases and a new version.

## Tech stack

- React 19, TanStack Start and Router, Tailwind CSS 4, TypeScript, Vite, Zod
- Capacitor 8 with a native Android part in Java (notifications, widget, updates)
- Optionally any server with an OpenAI-compatible API

## Development

```text
 src/
 ├─ routes/            Today · Reflection · Goals · Goal · History · Settings
 ├─ lib/
 │  ├─ goals.ts        dates, days, streak, milestones
 │  ├─ motivation.ts   widget and notification texts
 │  ├─ ai.ts           AI Gateway client, prompt, parser
 │  ├─ reflection-local.ts   summary without a model
 │  ├─ i18n/           Polish and English texts, choice of language
 │  ├─ native.ts       notifications and the bridge to the widget
 │  ├─ app-update.ts   state of updates
 │  └─ storage.ts      saving and migrating data
 └─ context/app-state.tsx
 android/app/src/main/java/com/devqube/kierunek/
 ├─ GoalWidgetProvider · GoalWidgetPlugin · MainActivity
 └─ update/            finding, checking and installing new versions
```

A full map of files and the flow of data are in [docs/README.md](docs/README.md), notifications, the widget and releases in [docs/android.md](docs/android.md) (both in Polish). Reminders use `USE_EXACT_ALARM`, the widget is a native `AppWidgetProvider`.

The project was started in [Lovable](https://lovable.dev/projects/857fc7ac-6761-4621-a374-16050711f34d) and is developed locally. Changes pushed to `main` are synchronised with the Lovable editor.

## Project status

Active.

## License

MIT, see [LICENSE](LICENSE).
