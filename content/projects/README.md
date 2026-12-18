# Adding a New Portfolio Project / Case Study

This folder (`content/projects/`) is the **Single Source of Truth** for all projects displayed on `mdpn.my.id` (`/` homepage, `/projects` catalog, and `/projects/[slug]` dedicated pages).

## How to Add a New Project (Zero Code Changes)

1. **Copy the starter template:**
   ```bash
   cp content/projects/_template.md content/projects/my-new-project.md
   ```
   The filename (without `.md`) becomes the URL slug: `/projects/my-new-project`.

2. **Fill in the YAML frontmatter:**
   - `order`: Controls sort position (lower numbers appear first).
   - `filterGroup`: Must be one of:
     - `"Security & Zero Trust"`
     - `"Full-Stack & Web3"`
     - `"AI & Engineering Tools"`
   - `hasFullCaseStudy`: Set `true` to show the **Case Study** badge on cards.
   - `metrics`: Optional 2–4 stat cards shown in the case study header strip.
   - `links`: External links (`Live`, `GitHub`, `PoC`, `Repo`).
   - `gallery`: Optional list of proof screenshots (see below).

3. **Write your Markdown content:**
   - Standard GitHub-Flavored Markdown (tables, code blocks, callouts, `<details>`).
   - Any ```` ```mermaid ```` block automatically renders as a themed, interactive, zoomable SVG diagram with fullscreen lightbox.
   - `##` and `###` headings automatically populate the sticky Table of Contents.

4. **Add Proof Screenshots (Optional):**
   - Drop images into `public/images/case-studies/<your-slug>/` (e.g., `01-overview.png`).
   - Add them to `gallery:` in frontmatter. When `gallery` is empty (`[]`), the Visual Proof section stays cleanly hidden.

5. **Verify:**
   ```bash
   bun run build
   ```
