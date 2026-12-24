<div align="center">

<img src="docs/assets/banner.pl.svg" width="100%" alt="Kierunek, tracker celów długofalowych">

# Kierunek

**Cele długofalowe w dwóch krótkich chwilach dziennie: rano dokąd zmierzasz, wieczorem co Cię przybliżyło.**

[🇬🇧 English](README.md) · 🇵🇱 Polski

[![CI](https://github.com/pi0trdotsys/Goal-Weaver/actions/workflows/ci.yml/badge.svg)](https://github.com/pi0trdotsys/Goal-Weaver/actions/workflows/ci.yml)
![Android 7+](https://img.shields.io/badge/Android-7%2B-3DDC84?logo=android&logoColor=white)
[![Licencja](https://img.shields.io/github/license/pi0trdotsys/Goal-Weaver)](LICENSE)

[Dokumentacja](docs/README.md) · [Lista zmian](CHANGELOG.md) · [Zgłoś problem](https://github.com/pi0trdotsys/Goal-Weaver/issues)

</div>

Kierunek trzyma przed Twoimi oczami jeden główny cel na 3 miesiące, 6 miesięcy, rok albo dwa lata. Rano powiadomienie przypomina, dokąd zmierzasz. Wieczorem odpowiadasz, czy dzień Cię przybliżył, i dostajesz krótkie podsumowanie z jednym konkretnym krokiem na jutro. Nie ma konta ani chmury: dane zostają na telefonie, a opcjonalne AI działa na Twoim serwerze.

## Zrzuty ekranu

| Dziś | Refleksja | Horyzonty | Cel |
| --- | --- | --- | --- |
| <img src="docs/screenshots/pl/today.png" width="180" alt="Dziś: główny cel, 47 dni do końca i 74% postępu"> | <img src="docs/screenshots/pl/reflection.png" width="180" alt="Wieczorna refleksja: podsumowanie dnia i następny krok"> | <img src="docs/screenshots/pl/goals.png" width="180" alt="Cele pogrupowane według horyzontu"> | <img src="docs/screenshots/pl/goal.png" width="180" alt="Jeden cel z postępem i kamieniami milowymi"> |

<p align="center">
  <img src="docs/screenshots/pl/widget.png" width="560" alt="Widżet 4×1 na ekranie głównym: dni do końca, motywujące zdanie i postęp"><br>
  <sub>Widżet 4×1. Jego tekst zmienia się codziennie.</sub>
</p>

<details>
<summary><b>Więcej ekranów</b></summary>
<br>

| Po refleksji | Historia | Ustawienia |
| --- | --- | --- |
| <img src="docs/screenshots/pl/today-evening.png" width="180" alt="Dziś po wieczornej refleksji"> | <img src="docs/screenshots/pl/history.png" width="180" alt="Historia codziennych odpowiedzi"> | <img src="docs/screenshots/pl/settings.png" width="180" alt="Ustawienia: przypomnienia i podgląd widżetu"> |

</details>

Zrzuty pokazują przykładowe dane.

## Funkcje

- **Cztery horyzonty**: cele na 3 miesiące, 6 miesięcy, rok i 2 lata, każdy z datą docelową, „po co”, kamieniami milowymi z terminami i postępem.
- **Dziś na jednym ekranie**: główny cel, pozostałe dni, pierścień postępu, cel na dziś i seria z tygodnia.
- **Wieczorna refleksja**: odpowiadasz Tak, Częściowo albo Nie, dopisujesz, co zrobiłeś i co przeszkodziło, a dostajesz podsumowanie dnia i następny krok.
- **Własne AI, jeśli chcesz**: dowolny serwer zgodny z OpenAI (Ollama, LiteLLM, vLLM, llama.cpp), z listą modeli i testem połączenia.
- **Działa też bez AI**: telefon sam pisze podsumowanie na podstawie tempa, serii i najbliższego kamienia milowego.
- **Przypomnienia o dokładnych godzinach**: zaplanowane na 14 dni do przodu i przywracane po restarcie telefonu.
- **Widżet 4×1 na ekran główny**: liczy dni i zmienia tekst bez otwierania aplikacji.
- **Po polsku i po angielsku**: aplikacja, powiadomienia i widżet mówią językiem telefonu albo tym, który wybierzesz w Ustawieniach.
- **Aktualizacje z wnętrza aplikacji**: aplikacja znajduje nową wersję, wypisuje wszystkie zmiany i instaluje ją po Twoim potwierdzeniu.

## Jak zacząć

### Instalacja

Gdy na [stronie wydań](https://github.com/pi0trdotsys/Goal-Weaver/releases) pojawi się gotowy plik `.apk`, pobierz go na telefonie z Androidem 7.0 lub nowszym, otwórz i zezwól na instalację z tego źródła. Do tego czasu zbuduj aplikację ze źródeł, jak niżej.

### Aktualizacja

Aplikacja bierze nowe wersje z [wydań](https://github.com/pi0trdotsys/Goal-Weaver/releases) tego repozytorium. Sprawdza je po otwarciu, najwyżej co 6 godzin, i proponuje nową na ekranie „Dziś”. Raz na dobę sprawdza też w tle, także gdy nikt jej nie otwiera, i wysyła jedno powiadomienie na wersję: z listą zmian i przyciskiem **Zaktualizuj**. Powiadomienia wyłączysz przełącznikiem w sekcji **Aktualizacje**. Przed instalacją upewnia się, że plik jest dokładnie tym, który tu opublikowano, jest nowszy i ma podpis tym samym kluczem. Twoje cele i wpisy zostają. Możesz też sprawdzić ręcznie i przeczytać historię zmian w sekcji **Aktualizacje** na końcu Ustawień.

### Budowanie ze źródeł

```bash
bun install                # albo: npm install
npm run dev                # w przeglądarce; adres pojawi się w terminalu
npm run android:install    # na telefonie podłączonym po USB
npm run mock:gateway       # atrapa serwera AI do testów
```

Android wymaga Node 20 lub nowszego, JDK 21 i Android SDK 36. Telefony Xiaomi i POCO z HyperOS domyślnie blokują instalację po USB; jak ją włączyć, opisuje [docs/android.md](docs/android.md).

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

Krok na jutro wraca w porannym powiadomieniu, a motywacja trafia na widżet ekranu głównego. Obie godziny zmienisz w Ustawieniach.

## AI Gateway

```text
Ustawienia → AI Gateway
  adres   http://<serwer-w-tailscale>:11434/v1
  model   dowolny z GET /v1/models
  klucz   opcjonalny · Authorization: Bearer …
```

Model zwraca `{ summary, nextStep, motivation }`. Aplikacja radzi sobie z blokami `<think>` i markdownem wokół JSON-a. Kontrakt, prompt i propozycje modeli są w [docs/ai-gateway.md](docs/ai-gateway.md).

## Wygląd

<img src="docs/assets/icon.svg" width="56" align="right" alt="Ikona aplikacji: pierścień z łukiem postępu i punktem">

Atrament `#23231E`, bursztyn `#B07A41` i papier `#ECEAE1`, karty z matowego szkła, **Fraunces** w nagłówkach i **Figtree** w treści. Ikona to pierścień z łukiem postępu na 75% i punktem celu, ten sam motyw co na ekranie „Dziś”. Ma wariant monochromatyczny dla ikon tematycznych na Androidzie 13 i nowszych.

## Prywatność

Cele i wpisy są w pamięci aplikacji na telefonie (localStorage) i w kopii zapasowej samego Androida. Aplikacja łączy się z internetem tylko z:

- **Twoim serwerem AI**, jeśli go włączysz: dostaje kontekst celu i nic więcej,
- **Google Fonts**, po kroje pisma,
- **GitHubem**, po publiczną listę wydań i nową wersję.

## Technologie

- React 19, TanStack Start i Router, Tailwind CSS 4, TypeScript, Vite, Zod
- Capacitor 8 z natywną częścią Androida w Javie (powiadomienia, widżet, aktualizacje)
- Opcjonalnie dowolny serwer z API zgodnym z OpenAI

## Dla deweloperów

```text
 src/
 ├─ routes/            Dziś · Refleksja · Cele · Cel · Historia · Ustawienia
 ├─ lib/
 │  ├─ goals.ts        daty, dni, seria, kamienie milowe
 │  ├─ motivation.ts   teksty widżetu i powiadomień
 │  ├─ ai.ts           klient AI Gateway, prompt, parser
 │  ├─ reflection-local.ts   podsumowanie bez modelu
 │  ├─ i18n/           teksty po polsku i angielsku, wybór języka
 │  ├─ native.ts       powiadomienia i most do widżetu
 │  ├─ app-update.ts   stan aktualizacji
 │  └─ storage.ts      zapis i migracja danych
 └─ context/app-state.tsx
 android/app/src/main/java/com/devqube/kierunek/
 ├─ GoalWidgetProvider · GoalWidgetPlugin · MainActivity
 └─ update/            szukanie, sprawdzanie i instalacja nowych wersji
```

Pełna mapa plików i przepływ danych są w [docs/README.md](docs/README.md), a powiadomienia, widżet i wydania w [docs/android.md](docs/android.md). Przypomnienia używają `USE_EXACT_ALARM`, widżet to natywny `AppWidgetProvider`.

Projekt powstał w [Lovable](https://lovable.dev/projects/857fc7ac-6761-4621-a374-16050711f34d) i jest rozwijany lokalnie. Zmiany wypchnięte na `main` synchronizują się z edytorem Lovable.

## Status projektu

Aktywny.

## Licencja

MIT, zobacz [LICENSE](LICENSE).
