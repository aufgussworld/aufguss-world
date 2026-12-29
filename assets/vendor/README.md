# Biblioteki z własnego serwera

Pobrane 29.12.2026 z paczek npm, sumy SHA-256 zgodne z podanymi przez jsDelivr.

- `maplibre-gl-4.7.1.js`, `.css` (BSD-3-Clause)
- `supabase-2.115.0.js`: `@supabase/supabase-js` 2.115.0, `dist/umd/supabase.js` (MIT)
- `tiptap-2.27.3.js` (MIT): `@tiptap/core`, `starter-kit`, `extension-link`, `extension-placeholder` 2.27.3 złożone w jeden plik przez esbuild (`--bundle --minify --format=esm --target=es2020`)
- `../fonts/`: Sofia Sans, Sofia Sans Extra Condensed, Jost, Fraunces, Instrument Sans (SIL OFL 1.1)
- `../flags/`: flagcdn.com, 20×15, 40×30 i 80×60 px

Nowa wersja = nowa nazwa pliku i zmiana odwołań. Sprawdza to `node tools/testy/own-files.js strona`.
