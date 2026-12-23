# Expedition 33 Builds

Expedition 33 Builds is a web-based build planner and sharing tool for the game *Clair Obscur: Expedition 33*. It lets you experiment with characters, skills, Pictos, and Luminas, and share complete builds via a single URL.

## 1. Project Overview

Expedition 33 Builds provides an interactive interface to plan and communicate in-game builds:

- Select a **character** from the available roster.
- Pick up to **6 skills** for that character, each with its **AP cost** and effect description.
- Browse all available **Pictos**, including their levels and attribute values.
- Use the **Picto** and **Lumina** diamonds to switch between equipping an item and spending Lumina points. Open an item by name to change its level.
- See a live **summary view** of your chosen character, skills, Pictos, Lumina total cost, and aggregated attributes.
- **Share builds via URL encoding**: the entire build (selected items, levels, title, and comments) is encoded into the URL so others can open it and see exactly the same configuration.

The production site is available at: https://www.expedition33builds.com
This project is licensed under the MIT License. See the [LICENSE](./LICENSE) file for details.



### Artwork sources

The artwork is served locally. The project license covers the code. Game art belongs to its respective owners.

- The six AVIF portraits match [Sandfall’s character page](https://www.expedition33.com/overview/characters), including the alternate Lune portrait. The [panorama](https://static.wixstatic.com/media/52610a_3d3a6cda4c724781b0ef9ce36b36c249~mv2.jpg), [sidebar texture](https://static.wixstatic.com/media/52610a_549edd34a6334553b74ade3490813210~mv2.webp) and [33 mark](https://static.wixstatic.com/media/98aef2_683cb4d0e86b4cae8b1cf8a1f5343850~mv2.png) come from the official website.
- The 163 skill icons in `src/assets/skills/` use the skill IDs in `characters.json`. Each record links to its [Gamer Guides skill entry](https://www.gamerguides.com/clair-obscur-expedition-33/database/skills/gustave/from-fire).
- Pictos and their Lumina effects share one entry in [icons.json](src/assets/pictos/icons.json). For 210 items, the colored glyphs come from [AstraVoy](https://astravoy.net/expedition-33/pictos). The shapes follow the [For Those Who Come After Codex](https://forthosewhocomeafter.com/codex/pictos), which differs on four base game and fifteen DLC assignments. Spot checks used a [base game screenshot](https://www.gamerguides.com/assets/media/17/391/best_pictos_and_lumina_abilities_clair_obscur_expedition_33-e17abe39.jpg) and [DLC screenshots](https://gamedrive.pl/clair-obscur-expedition-33-jak-znalezc-wszystkie-nowe-pikto-w-szkicach-verso/). The cyan LP symbol is cropped from the same base game screenshot.
- The remaining 23 entries use the category artwork displayed on their [Gamer Guides pages](https://www.gamerguides.com/clair-obscur-expedition-33/database/pictos/support/auto-1-hp). Their exact in-game symbols are unverified. These entries are marked by `gg-*.webp` in the map.

## 2. Data Files

The application loads its game data from static JSON files under `src/assets`.

### 2.1 `characters.json`

- **Path:** `src/assets/characters.json`
- **Purpose:** Defines the available playable characters and their skills.
- **Structure (per character):**
  - `id` *(number)* – unique character identifier.
  - `name` *(string)* – character name (e.g. `"Gustave"`).
  - `icon` *(string)* – portrait filename under `src/assets/`.
  - `skills` *(array of objects)* – list of skills available to this character.
- **Structure (per skill in `skills`):**
  - `id` *(number)* – unique numeric skill ID (used for selection and URL encoding).
  - `name` *(string)* – skill name.
  - `full_url` *(string)* – link to an external database entry for the skill.
  - `effect` *(string)* – full text description of the skill effect.
  - `cost` *(number)* – AP cost of the skill, shown as `AP` in the UI.

### 2.2 Picto data (`pictos_list.json`)

Although the UI conceptually works with "pictos" and "luminas", all underlying picto data is stored in a single JSON file:

- **Path:** `src/assets/pictos_list.json`
- **Purpose:** Defines all Pictos used both for picto selection and Lumina selection.
- **Structure (per picto):**
  - `id` *(number)* – unique numeric identifier for the picto; used as the base for UI IDs like `picto-<id>` and in URL encoding.
  - `name` *(string)* – picto name.
  - `type` *(string)* – type/category label (e.g. `"offensive"`, `"support"`, or combined types such as `"offensive / support"`).
  - `full_url` *(string)* – link to an external database entry for the picto.
  - `effect` *(string)* – textual description of the main effect.
  - `cost` *(number)* – Lumina cost used when the picto is selected as a Lumina.
  - `attributes` *(array)* – level-dependent attribute values:
    - Each entry has:
      - `level` *(string)* – level label (e.g. `"1"`, `"2"`, `"3"`, ...).
      - `attributes` *(object)* – map of attribute name → value at that level.

These fields power:
- The picto cards (name, type, effect, and cost).
- The level modal and level selector.
- Aggregated attribute and total Lumina cost calculations in the side and summary panels.

### 2.3 Lumina data (`luminas.json` concept)

There is currently **no separate** `luminas.json` file in the repository. Instead, the concept of a Lumina is represented by selecting picto entries from `src/assets/pictos_list.json` as Luminas:

- When you select a picto as a **Lumina**, the app uses:
  - the picto's `name` as the Lumina name, and
  - the picto's `cost` as the Lumina cost.
- The total Lumina cost shown in the UI is the sum of `cost` values of all pictos currently selected as Luminas.

If you introduce a dedicated Lumina data file in the future, it will likely live at `src/assets/luminas.json` and contain, for each Lumina, at least:
- `id` *(number)* – unique Lumina identifier.
- `name` *(string)* – Lumina name.
- `cost` *(number)* – Lumina cost value used in total-cost calculations.

## 3. Installation and Running

This project is a Vue 3 + TypeScript + Vite application. It can be developed and built locally using Node.js and the standard npm scripts defined in `package.json`.

### 3.1 Prerequisites

- **Node.js** 24.15+ on the 24.x line (used in CI), 22.22.2+ on the 22.x line, or 26+.
- **npm** (comes with Node.js).

### 3.2 Install dependencies

From the project root:

```bash
npm ci
```

### 3.3 Run the development server

To start the Vite development server:

```bash
npm run dev
```

By default this starts Vite on `http://localhost:5174` (as configured in `vite.config.ts`).

### 3.4 Build for production

To create a production build:

```bash
npm run build
```

The built static assets are emitted to the `dist/` directory.

### 3.5 Preview the production build locally

To serve the contents of `dist/` locally using Vite's preview server:

```bash
npm run preview
```

This runs the preview server on `http://localhost:4174`. Open that URL in your browser to verify the production build.
