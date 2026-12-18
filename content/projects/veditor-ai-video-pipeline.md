---
order: 5
title: "veditor: Local AI Short-Form Video Pipeline"
subtitle: "A local-first 9:16 video editing pipeline built with Bun, Remotion, FFmpeg, whisper.cpp, and Google Gemini Structured Outputs."
category: "AI Media Automation"
filterGroup: "AI & Engineering Tools"
role: "Solo Full-Stack & Creative Tooling Engineer"
timeline: "Open Source · MIT"
highlight: "4-Stage Local AI"
summary: "Local Linux video automation pipeline turning raw clips into silence-trimmed 9:16 short-form videos with word-level subtitles, AI-directed motion graphics, sanitized SVG infographics, and non-destructive editing in Remotion Studio."
tags:
  - TypeScript
  - Bun
  - Remotion
  - FFmpeg
  - whisper.cpp
  - Gemini API
hasFullCaseStudy: true
metrics:
  - label: "Pipeline Architecture"
    value: "4 Modular Stages"
  - label: "Transcription"
    value: "100% Local CPU"
  - label: "Motion Overlays"
    value: "8 Dynamic Types"
  - label: "Schema Validation"
    value: "Zod + Index Anchor"
links:
  - label: "GitHub"
    href: "https://github.com/MDPN23/veditor"
gallery: []
---

## 1. Why I Built veditor

**veditor** ([github.com/MDPN23/veditor](https://github.com/MDPN23/veditor), MIT License) is a local-first automated editor for 9:16 short-form video (Reels, TikTok, YouTube Shorts) running on Linux. From a single command (`bun run pipeline`) or its local web UI (`bun run ui`), it takes raw clips, strips dead air, generates word-level kinetic subtitles, and layers AI-directed popup callouts and architecture diagrams on top.

When producing short technical explainers, I kept hitting the same post-production bottlenecks:
1. **Repetitive prep work:** Concatenating clips, normalizing everything to `1080×1920 @ 30fps`, and slicing out silence by hand in a traditional NLE takes far too long.
2. **Fragile overlay timings:** Building word-by-word subtitles and syncing visual overlays (flowcharts, terminal snippets, news cards) takes hours, and cutting a single segment in the middle throws off every downstream timestamp.
3. **Cloud lock-in and cost:** Uploading large raw video files to SaaS editors burns bandwidth, adds recurring fees, and removes local ownership over source assets.

My goal was to compress hours of repetitive editing into a few minutes while keeping the human creator in control. AI produces a Zod-validated JSON edit plan, and I can still tweak every cut, subtitle, or visual inside **Remotion Studio** before the final render.

## 2. System Architecture & 4-Stage Workflow

I split **veditor** into 4 modular automated stages, paired with a local web Control Center (`Bun.serve` + SSE) and Remotion Studio.

```mermaid
flowchart TD
    Raw["raw/*.mp4, .mov<br/>(Raw Video Clips)"] --> S1

    subgraph Pipeline["Automated 4-Stage Pipeline (Bun)"]
        S1["Stage 1: Preprocess<br/>FFmpeg (1080x1920 @ 30fps)<br/>+ auto-editor (Silence Removal)"]
        S2["Stage 2: Local Transcription<br/>FFmpeg 16kHz WAV<br/>+ whisper.cpp (Word-Level Timestamps)"]
        S3["Stage 3: AI Director<br/>Google Gemini Structured Outputs<br/>+ Zod Validation (EditPlanSchema)"]
        S4["Stage 4: Visual Asset Generator<br/>AI SVG Illustrator + Mermaid.ink PNG"]

        S1 --> S2 --> S3 --> S4
    end

    S1 -.-> Vid["public/processed.mp4"]
    S2 -.-> Tr["data/transcript.json"]
    S3 -.-> Plan["data/edit-plan.json"]
    S4 -.-> Assets["public/assets/*.svg, *.png"]

    Plan --> Studio["Remotion Studio<br/>(Interactive Preview & Tweaking)"]
    Vid --> Studio
    Assets --> Studio

    Studio --> Render["Final Render<br/>(Remotion Headless -> out/*.mp4)<br/>+ Auto Cleanup"]

    UI["Local Web UI (Bun.serve + SSE)<br/>Upload, Env Config, Live Logs"] -.-> Pipeline
```

1. **Stage 1: Preprocessing ([`scripts/preprocess.ts`](https://github.com/MDPN23/veditor/blob/main/scripts/preprocess.ts))** concatenates raw clips, normalizes them to **1080×1920 @ 30fps** via `FFmpeg`, and trims silence using `auto-editor` into `public/processed.mp4`.
2. **Stage 2: Local Transcription ([`scripts/transcribe.ts`](https://github.com/MDPN23/veditor/blob/main/scripts/transcribe.ts))** extracts 16kHz mono PCM WAV audio and runs **whisper.cpp** (`small` multilingual model) locally on CPU via `@remotion/install-whisper-cpp`, merging sub-word tokens into millisecond-accurate word records (`data/transcript.json`).
3. **Stage 3: AI Director ([`scripts/direct.ts`](https://github.com/MDPN23/veditor/blob/main/scripts/direct.ts))** sends the indexed word transcript to **Google Gemini** with Structured Outputs to chunk captions into 2–5 word beats, pick typography styles (`clean`, `impact`, `editorial`, `tech`, `handwritten`), place popup graphics (`badge`, `stat`, `callout`, `headline`), and schedule 8 motion overlay types (`news-card`, `terminal`, `checklist`, `comparison`, `chart`, `flow`, `image`, `diagram`).
4. **Stage 4: Visual Asset Generator ([`scripts/visualize.ts`](https://github.com/MDPN23/veditor/blob/main/scripts/visualize.ts))** produces dark-mode vector SVGs (`920×500`) validated with strict sanitization (rejecting `<script>`, `<foreignObject>`, or missing `viewBox`) and renders Mermaid diagrams into high-resolution PNGs.
5. **Local Web UI & Remotion Studio ([`scripts/ui-server.ts`](https://github.com/MDPN23/veditor/blob/main/scripts/ui-server.ts) & [`src/MainComposition.tsx`](https://github.com/MDPN23/veditor/blob/main/src/MainComposition.tsx))** expose a lightweight `Bun.serve` dashboard with **Server-Sent Events (SSE)** live logs, uploads, HTTP `206 Partial Content` video preview, and `.env` editing. Remotion composes 4 isolated layers: Base Video, Motion Overlays, Popups, and Dynamic Subtitles.

## 3. Technical Challenges I Ran Into

### A. Non-Destructive Timeline Mapping (`cuts` & `segments`)
When trimming sections (`cuts`) or adding zoom/pan framing (`segments`) after AI generation, slicing the MP4 destructively breaks every subtitle and overlay timestamp. I solved this in [`src/utils/timeline.ts`](https://github.com/MDPN23/veditor/blob/main/src/utils/timeline.ts) (`resolveTimelineSegments` and `outputFrameToSourceMs`). Remotion stitches segments non-destructively with `<Series>` while mapping each output frame back to its original `sourceMs`, so subtitles and graphics stay locked to audio without re-transcribing.

### B. Chromium Scrubbing Crashes (`ResilientVideo` & `ffprobe`)
Fast scrubbing in Remotion Studio occasionally triggered Chromium `FFmpegDemuxer` errors whenever AAC audio padding ran slightly past the last video frame. I fixed this on two fronts: probing duration strictly from the video stream (`-select_streams v:0`) inside `probeVideoDurationMs()` ([`scripts/preprocess.ts`](https://github.com/MDPN23/veditor/blob/main/scripts/preprocess.ts)), and building [`ResilientVideo.tsx`](https://github.com/MDPN23/veditor/blob/main/src/components/ResilientVideo.tsx) to keep headless renders on pure `<OffthreadVideo>` while allowing interactive previews to remount cleanly with exponential backoff on transient buffer faults.

### C. Stopping Timestamp Hallucinations with Index Anchoring
Asking an LLM to repeat transcript text alongside `startMs` and `endMs` numbers leads to typos, high token usage, and truncated JSON. Instead, [`scripts/direct.ts`](https://github.com/MDPN23/veditor/blob/main/scripts/direct.ts) sends numbered word indices (`0..N-1`) and asks Gemini to return only index ranges (`startIdx`, `endIdx`, `highlights`, `wordStyles`) under a strict JSON Schema. Local code maps those indices back to exact `whisper.cpp` milliseconds, backed by temperature retry (`0.4 -> 0.2`) and **Zod ([`EditPlanSchema`](https://github.com/MDPN23/veditor/blob/main/src/types/editPlan.ts))**.

### D. Single-Runtime Simplicity with Bun
Using **Bun** let me unify CLI pipeline orchestration, subprocess calls (`ffmpeg`, `auto-editor`, `remotion`), and the local SSE/streaming web server without pulling in Express or Fastify.

## 4. Tech Stack

| Layer | Technology | Role in System |
| :--- | :--- | :--- |
| **Runtime & Language** | Bun, TypeScript 5.7 | Pipeline orchestration, subprocess runner, and local HTTP/SSE server |
| **Video Engine & UI** | Remotion 4, React 19, Tailwind CSS v4 | Declarative 9:16 video composition, frame-accurate animations, Studio preview |
| **Validation & Schema** | Zod | Single source of truth (`EditPlanSchema`) for AI outputs & Studio props |
| **Media Processing** | FFmpeg, FFprobe, auto-editor | 1080×1920 @ 30fps normalization, audio extraction, silence removal |
| **Speech-to-Text** | whisper.cpp (`@remotion/install-whisper-cpp`) | 100% local multilingual transcription with word-level timestamps |
| **Generative AI** | Google Gemini API (`@google/genai`) | AI Director (Structured Outputs) & sanitized SVG vector illustrator |
| **Visuals & Icons** | Lucide React, Mermaid.ink, Google Fonts | UI/popup iconography, automated architecture diagrams, kinetic typography |

## 5. End-to-End Usage

```bash
# 1. Clone repository & install dependencies
git clone https://github.com/MDPN23/veditor.git
cd veditor && bun install
cp .env.example .env  # set GEMINI_API_KEY

# 2. Drop raw clips into raw/
cp ~/clips/*.mp4 raw/

# 3. Execute the full automated pipeline (Preprocess -> Transcribe -> AI Direct -> Visualize)
bun run pipeline

# (Optional) Or manage everything via the Local Web Control Center
bun run ui

# 4. Preview, fix typos, or add cuts/zooms visually in Remotion Studio
bun run studio

# 5. Final render to upload-ready MP4 (with date/title auto-naming + auto-cleanup)
bun run render
```

## 6. Outcomes & Next Steps

veditor cut my short-form video turnaround from hours to minutes while keeping visual typography, contrast vignettes, and 9:16 safe zones consistent across renders. Because every decision lives in `data/edit-plan.json` wired directly into Remotion Studio props, fixing a typo or regenerating a single diagram takes seconds.

Planned next steps include optional GPU acceleration (CUDA/VAAPI) for `whisper.cpp` and `FFmpeg`, `16:9` and `1:1` export presets from the same edit plan, local `@mermaid-js/mermaid-cli` rendering for fully offline visualization, and reusable brand kit presets.
