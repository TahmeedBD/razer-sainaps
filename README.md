# Sainaps

A minimalist, light-first solid-color studio for Razer Chroma keyboards powered by the official Razer Chroma SDK REST API.

## Architecture

Sainaps is structured as a strict TypeScript monorepo using npm workspaces:

- **`packages/shared`** (`@sainaps/shared`) — Domain types and color math (`HEX`/`RGB`/`HSL`, relative luminance, contrast ink, hue families, color character, harmonies, Windows `COLORREF` encoding).
- **`packages/server`** (`@sainaps/server`) — Hono API server bundled to a single ESM file with `esbuild`. Integrates with the Razer Chroma SDK (`http://localhost:54235/razer/chromasdk`), persists state atomically to `data/state.json`, caches 9 color libraries and Wikipedia summaries locally under `data/cache/`, and serves the built React app.
- **`packages/web`** (`@sainaps/web`) — React 19 + Vite minimalist studio UI with live search, hue-family filtering, chunked swatch grid, sticky inspector panel, color background stories, custom colors, favorites, intensity control, and light/dark themes.

## Color Libraries

Catalog entries are fetched lazily from [api.color.pizza](https://api.color.pizza) (`meodai/color-name-lists`) and cached locally in `data/cache/`:

- Wikipedia
- Werner's Nomenclature of Colours (1814)
- Le Corbusier Polychromie (1931 & 1959)
- Japanese Traditional Colors
- Sanzo Wada — _A Dictionary of Color Combinations_ (1933)
- Risograph Inks
- RAL Classic
- xkcd Color Survey (2010)
- Curated Best Of (5,000 colors)

## Requirements

- Windows with **Razer Synapse 4** and the **Razer Chroma** app installed
- **Chroma Connect** enabled (keep keyboard master brightness ON in Synapse)
- Node.js 22+ (Windows `node.exe` when running from WSL so the server reaches `localhost:54235` directly)

## Development & Verification

```bash
npm install
npm run format
npm run check   # format:check + lint + typecheck + build
```

## Running

- **From Windows**: double-click `launch.bat`
- **From WSL**: run `./start.sh` (launches Windows `node.exe` with the bundled server and opens the app window)

By default, Sainaps listens on `http://127.0.0.1:47821` (falling back through `47840` if occupied).

## Keyboard Shortcuts

| Key       | Action                       |
| --------- | ---------------------------- |
| `←` / `→` | Step previous / next color   |
| `R`       | Jump to a random color       |
| `F`       | Toggle favorite              |
| `H`       | Toggle hover preview         |
| `/`       | Focus search                 |
| `Esc`     | Close dialog or clear search |
