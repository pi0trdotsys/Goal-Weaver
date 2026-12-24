<p align="center">
  <img src="docs/assets/banner.svg" alt="Kierunek - tracker celów długofalowych" width="100%">
</p>

# Kierunek (Goal-Weaver)

**Kierunek - minimalist long-term goal tracker for Android · Kierunek - minimalistyczny tracker celów długofalowych na Androida**

[🇬🇧 English](README.md) · 🇵🇱 Polski

[![License](https://img.shields.io/github/license/pi0trdotsys/Goal-Weaver)](LICENSE) [![CI](https://github.com/pi0trdotsys/Goal-Weaver/actions/workflows/ci.yml/badge.svg)](https://github.com/pi0trdotsys/Goal-Weaver/actions/workflows/ci.yml) <img src="https://img.shields.io/badge/android-7.0%2B-B07A41?style=flat-square&labelColor=23231E" alt="Android 7.0+"> <img src="https://img.shields.io/badge/capacitor-8-B07A41?style=flat-square&labelColor=23231E" alt="Capacitor 8"> <img src="https://img.shields.io/badge/tanstack-start-B07A41?style=flat-square&labelColor=23231E" alt="TanStack Start"> <img src="https://img.shields.io/badge/react-19-B07A41?style=flat-square&labelColor=23231E" alt="React 19"> <img src="https://img.shields.io/badge/ai-openai--compatible-B07A41?style=flat-square&labelColor=23231E" alt="API zgodne z OpenAI"> <img src="https://img.shields.io/badge/dane-tylko%20na%20telefonie-ECEAE1?style=flat-square&labelColor=23231E" alt="Dane tylko na telefonie">

<p align="center">
  <sub>RANO - DOKĄD ZMIERZASZ &nbsp;·&nbsp; WIECZOREM - CZY DZIEŃ CIĘ PRZYBLIŻYŁ</sub>
</p>

## Zrzuty ekranu

<table align="center">
  <tr>
    <td align="center"><img src="docs/assets/screens/01-dzis.png" width="200" alt="Ekran Dziś"><br><sub>DZIŚ</sub></td>
    <td align="center"><img src="docs/assets/screens/03-refleksja.png" width="200" alt="Wieczorna refleksja z podsumowaniem AI"><br><sub>REFLEKSJA</sub></td>
    <td align="center"><img src="docs/assets/screens/04-cele.png" width="200" alt="Cele pogrupowane po horyzoncie"><br><sub>HORYZONTY</sub></td>
    <td align="center"><img src="docs/assets/screens/05-cel.png" width="200" alt="Szczegóły celu"><br><sub>CEL</sub></td>
  </tr>
</table>

<p align="center">
  <img src="docs/assets/widget.png" width="560" alt="Widżet 4×1 na ekranie głównym"><br>
  <sub>WIDŻET 4×1 · TEKST ZMIENIA SIĘ CODZIENNIE</sub>
</p>

<table align="center">
  <tr>
    <td align="center"><img src="docs/assets/screens/02-dzis-wieczor.png" width="200" alt="Ekran Dziś po refleksji"><br><sub>PO REFLEKSJI</sub></td>
    <td align="center"><img src="docs/assets/screens/06-historia.png" width="200" alt="Historia"><br><sub>HISTORIA</sub></td>
    <td align="center"><img src="docs/assets/screens/07-ustawienia.png" width="200" alt="Ustawienia: widżet i AI Gateway"><br><sub>USTAWIENIA</sub></td>
  </tr>
</table>

<p align="center"><sub>Zrzuty pokazują dane przykładowe dostępne w aplikacji.</sub></p>

## Funkcje

- **Horyzonty**: cele na 3m · 6m · 1r · 2l, data docelowa, „po co”, kamienie milowe z terminami, postęp.
- **Dziś**: główny cel, pozostałe dni, pierścień postępu, „Cel na dziś”, seria tygodnia.
- **Refleksja**: odpowiedź (Tak / Częściowo / Nie), co zrobiłeś, co przeszkodziło → podsumowanie dnia i następny krok.
- **AI Gateway**: każdy serwer zgodny z OpenAI (Ollama, LiteLLM, vLLM, llama.cpp) - z listą modeli i testem połączenia.
- **Bez AI**: lokalne podsumowanie z reguł (tempo vs czas, seria, najbliższy kamień milowy).
- **Powiadomienia**: dokładne godziny (`USE_EXACT_ALARM`), 14 dni do przodu, przywracane po restarcie.
- **Widżet 4×1**: natywny `AppWidgetProvider`, sam liczy dni i rotuje teksty bez otwierania aplikacji.
- **Aktualizacje**: aplikacja znajduje nową wersję w wydaniach tego repozytorium na GitHubie, wypisuje wszystkie zmiany i instaluje ją po Twoim potwierdzeniu.
- **Prywatność**: localStorage w WebView + kopia zapasowa Androida; do modelu trafia tylko kontekst celu. Poza tym aplikacja pobiera czcionki z Google Fonts i nowe wersje z GitHuba.

## Stos technologiczny

- React 19, TanStack Start / Router, Tailwind CSS 4, TypeScript, Vite, Zod
- Capacitor 8 z natywną powłoką Android (Android 7.0+)
- Opcjonalny AI Gateway zgodny z OpenAI
- Design: atrament `#23231E`, bursztyn `#B07A41`, papier `#ECEAE1`; Fraunces w nagłówkach, Figtree w treści

## Uruchomienie

```sh
bun install                # albo npm i
npm run dev                # web  → http://localhost:5173
npm run android:install    # APK  → telefon podłączony po USB
npm run mock:gateway       # atrapa AI Gateway do testów
```

Android: Node 20+, JDK 21, Android SDK 36. Szczegóły, w tym instalacja na Xiaomi/POCO (HyperOS), są w [docs/android.md](docs/android.md).

## Status projektu

Aktywny

## Licencja

MIT - zob. [LICENSE](LICENSE)

---

## Idea

Jeden główny cel na 3 miesiące, 6 miesięcy, rok albo dwa lata - i dwa krótkie momenty skupienia dziennie. **Rano** powiadomienie przypomina, dokąd zmierzasz. **Wieczorem** odpowiadasz, czy dzień Cię przybliżył, a model na Twoim serwerze pisze krótkie podsumowanie i **jeden konkretny krok na jutro**. Ten krok wraca rano w powiadomieniu, a motywacja ląduje na widżecie ekranu głównego.

Bez kont, bez chmury. Dane zostają na telefonie, a AI działa na Twoim sprzęcie.

## Rytm dnia

```text
 07:00  ○  CEL NA DZIŚ ─────────── krok zaplanowany wczoraj wieczorem
          ·
          ·   widżet 4×1 ─────── pozostałe dni · motywacja · postęp
          ·
 21:00  ●  WIECZORNA REFLEKSJA ── Tak / Częściowo / Nie + dwie linijki
          │
          ├─▶ AI Gateway  (model na własnym serwerze, przez Tailscale)
          └─▶ podsumowanie lokalne, gdy modelu nie ma albo nie odpowiada
                 ├─ summary    ──▶ Historia
                 ├─ nextStep   ──▶ jutro 07:00
                 └─ motivation ──▶ widżet
```

## AI Gateway

```text
Ustawienia → AI Gateway
  adres   http://<serwer-w-tailscale>:11434/v1
  model   dowolny z GET /v1/models
  klucz   opcjonalny · Authorization: Bearer …
```

Model zwraca `{ summary, nextStep, motivation }`. Parser toleruje bloki `<think>` i markdown wokół JSON-a. Kontrakt, prompt i propozycje modeli: [docs/ai-gateway.md](docs/ai-gateway.md).

## System

```text
 src/
 ├─ routes/            Dziś · Refleksja · Cele · Cel · Historia · Ustawienia
 ├─ lib/
 │  ├─ goals.ts        daty, dni, seria, kamienie milowe
 │  ├─ motivation.ts   teksty widżetu i powiadomień
 │  ├─ ai.ts           klient AI Gateway + prompt + parser
 │  ├─ reflection-local.ts   podsumowanie bez modelu
 │  ├─ native.ts       powiadomienia + most do widżetu
 │  └─ storage.ts      zapis i migracja danych
 └─ context/app-state.tsx
 android/app/src/main/java/com/devqube/kierunek/
 └─ GoalWidgetProvider · GoalWidgetPlugin · MainActivity
```

Pełna mapa i przepływ danych: [docs/README.md](docs/README.md).

## Design

`#23231E` atrament &nbsp;·&nbsp; `#B07A41` bursztyn &nbsp;·&nbsp; `#ECEAE1` papier &nbsp;·&nbsp; **Fraunces** w nagłówkach &nbsp;·&nbsp; **Figtree** w treści &nbsp;·&nbsp; matowe szklane karty

<img src="docs/assets/icon.svg" width="56" align="right" alt="Ikona aplikacji">

Ikona to pierścień z łukiem postępu na 75% i punktem celu - ten sam motyw co na ekranie „Dziś”. Ma wariant monochromatyczny pod ikony tematyczne Androida 13+.

---

<sub>Zbudowane w [Lovable](https://lovable.dev/projects/857fc7ac-6761-4621-a374-16050711f34d) i rozwijane lokalnie. Zmiany wypchnięte na `main` synchronizują się z edytorem Lovable.</sub>
