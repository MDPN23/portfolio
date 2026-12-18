---
order: 6
title: "BTS Tower Radius & Field Socialization Mapper"
subtitle: "Replacing messy map screenshots and spreadsheets with a lightweight, offline-resilient geospatial web utility for telecom field socialization."
category: "Geospatial Field Utility"
filterGroup: "AI & Engineering Tools"
role: "Product Designer & Solo Developer"
timeline: "Field Operations · Site Wareng"
highlight: "Local-First + Cloud Sync"
summary: "Mobile-first Leaflet GIS field utility that computes 3-tier tower collapse radius rings, 8-sector compass bearings, touch-safe house pinning, local-first Vercel Blob cloud sync, and A4 landscape printable signature sheets."
tags:
  - Leaflet.js
  - Vanilla JavaScript
  - Tailwind CSS
  - Vercel Serverless
  - Vercel Blob
  - Geospatial GIS
hasFullCaseStudy: true
metrics:
  - label: "Radius Classification"
    value: "3 Rings + 8 Sectors"
  - label: "Export Formats"
    value: "CSV · KML · JSON · A4"
  - label: "Offline Resilience"
    value: "localStorage + 800ms Sync"
  - label: "Build Footprint"
    value: "Single-File Zero-Build"
links:
  - label: "Live"
    name: "Open Live Field App"
    href: "https://mbtsw.mdpn.my.id/"
  - label: "GitHub"
    href: "https://github.com/MDPN23"
gallery: []
---

## 1. Where the Problem Started

During telecom BTS tower socialization work (such as our 52-meter tower project at Site Wareng), one task consistently ate up field time: **figuring out exactly which surrounding houses fall inside each socialization radius.**

For a 52-meter tower with a 0.5-meter safety spare, field staff have to classify nearby residences into **Ring 1** (half collapse radius, `26.25 m`), **Ring 2** (full collapse radius, `52.5 m`), and **Ring 3** (outer buffer, `75 m`).

When we tried doing this manually with Google Maps screenshots, hand-drawn circles, and Excel or paper rosters, four problems showed up right away:
- **Hard to match rooftops to household records:** Once dozens of houses were recorded, it was easy to lose track of which house in the northeast corner belonged to which household head and at what distance.
- **Painful recalculation:** Moving the tower coordinate slightly or changing tower height meant rechecking every single house by hand.
- **Poor phone usability in the field:** Zooming around a heavy spreadsheet on a phone while walking door-to-door over weak mobile signal slows everything down.
- **Scattered progress tracking:** Knowing who agreed, who needed a follow-up, and who had not been visited yet ended up split across separate notes.

Instead of fighting spreadsheets on-site, I built a dedicated interactive map app live at **[mbtsw.mdpn.my.id](https://mbtsw.mdpn.my.id/)**.

## 2. Designing for Real Field Conditions

My rule from the start was simple: **it has to open straight in a phone or laptop browser, load fast on weak mobile data, and stay effortless while walking.** I skipped complex logins, heavy databases, and app installs so the tool focused strictly on removing field friction.

### 2.1 Automatic Radius Rings & 8-Sector Compass Lines
Once the tower coordinates and height are entered, the map draws three precision geodesic rings over satellite imagery (switchable between Google Satellite Hybrid, Pure Satellite, Esri World Imagery, and OpenStreetMap). Adjusting tower height or safety spare automatically recalculates Ring 2 and Ring 1. An **8-direction compass overlay (`N, NE, E, SE, S, SW, W, NW`)** gives immediate on-site orientation, and the tower pin can be locked so it never drifts accidentally.

### 2.2 Tap a Rooftop, Calculate Everything Automatically
Tapping any house rooftop on the satellite map immediately:
- Computes exact geodesic distance from the tower center in meters.
- Assigns the house to **Ring 1, Ring 2, Ring 3, or Outside Ring**.
- Determines its **compass sector** from bearing math.
- Generates an **auto-incrementing code** (`R1-01`, `R2-01`, `R3-01`, etc.) with a color-coded ring badge.

A detail drawer opens right away for household head name or landmark, RT/RW block, socialization status, and field notes (such as *"Roof crosses ring line"* or *"Owner out of town"*). Dragging a pin to adjust its position recalculates distance and ring membership automatically.

### 2.3 Built Around Touchscreens
Using a map while walking is very different from using one at a desk, so I added a few small ergonomic safeguards:
- **Two-step touch confirmation:** On touchscreens, the first tap places a green preview dot with explicit *Add* and *Cancel* buttons, stopping accidental pins when panning.
- **Thumb-friendly bottom sheet:** On mobile, the household roster and settings open as a bottom drawer with large tap targets and `16px` inputs so iOS Safari does not auto-zoom.
- **Live GPS indicator:** Shows the operator's current position and GPS accuracy radius relative to nearby rooftops and ring boundaries.

### 2.4 Signal-Resilient Sync & Field Exports
A summary panel tracks counts per ring and status progress bars (**Approved, Follow-Up, Declined, Pending**) with instant search and filtering. Persistence follows a **local-first with cloud sync** model:
- Every change writes immediately to `localStorage`, so data entry keeps working even if mobile signal drops completely.
- After an `800ms` debounce, state syncs to **Vercel Blob** via a serverless `/api/state` endpoint (with optional access control via `APP_PASSCODE`).
- Reopening the app on another device reconciles state using the latest timestamp.

Because field teams also need physical and shareable deliverables for neighborhood coordination, the app exports directly to **CSV (UTF-8 BOM)** for Excel, **KML** (including 72-vertex ring polygons and household placemarks for Google Earth), **JSON** backups, and a one-click **A4 Landscape Print Mode** that frames the map above a ring-sorted household table complete with a **signature column**.

## 3. Technical Decisions

| Dimension | Choice | Rationale |
| :--- | :--- | :--- |
| **Frontend** | Single-file HTML + Tailwind + Vanilla JS | Zero build overhead, easy maintenance, and fast loads over weak cellular networks. |
| **Mapping & Math** | Leaflet.js + custom geodesic math | Flexible custom badges and markers with accurate distance, bearing, and ring polygon geometry. |
| **Backend & Storage** | Vercel Serverless (`api/state.js`) + `@vercel/blob` | A single `GET/PUT` JSON state endpoint is far simpler and cheaper than running a full database for field-scale data. |
| **Cache & Sync** | `localStorage` + debounced `PUT` + `?v=uploadedAt` | Keeps edits safe offline while preventing stale CDN cache responses after blob overwrites. |

## 4. Outcomes & Takeaway

The app turned a fragmented workflow of map screenshots, paper notes, and spreadsheets into one fast field tool. Teams can focus immediately on Ring 1 and Ring 2 priority households, watch approval progress live, and print signed map sheets whenever needed.

The biggest takeaway from building it is that useful software rarely needs heavy architecture. What makes a field tool stick are practical details: preventing mis-taps on a phone screen, surviving dead signal zones, and remembering to include a signature column on the printed sheet.
