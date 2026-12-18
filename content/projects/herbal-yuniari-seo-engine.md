---
order: 4
title: "Autonomous Bilingual AI SEO Blog Engine"
subtitle: "How I embedded a zero-server, CMS-controlled bilingual AI publishing pipeline into Herbal Yuniari's Next.js and Supabase production stack."
category: "AI Publishing Pipeline"
filterGroup: "AI & Engineering Tools"
role: "Full-Stack & AI Systems Engineer"
timeline: "Production · Herbal Yuniari"
highlight: "60 Localized Posts/mo"
summary: "Serverless GitHub Actions, Bun, Gemini Structured Outputs, and Imagen 3 publishing pipeline built directly into a production Next.js 16 + Supabase e-commerce platform, complete with RLS-protected Admin CMS, YMYL guardrails, and timing-safe ISR revalidation."
tags:
  - Next.js 16
  - Supabase RLS
  - Gemini API
  - Imagen 3
  - Bun
  - GitHub Actions
hasFullCaseStudy: true
metrics:
  - label: "Publishing Velocity"
    value: "60 Articles / mo"
  - label: "Worker Infra Cost"
    value: "$0 Dedicated"
  - label: "Admin Control Tabs"
    value: "4-Tab Live CMS"
  - label: "Cache Purge Auth"
    value: "timingSafeEqual"
links:
  - label: "Live"
    name: "Open Live Blog"
    href: "https://herbalyuniari.com/blog"
gallery: []
---

## 1. Context & Goal

**Herbal Yuniari** ([herbalyuniari.com](https://herbalyuniari.com)) is a Yogyakarta-based producer of traditional Indonesian herbal drinks (*Wedang Tobong*, *Jahe Merah Instan*, *Wedang Telang*, *Wedang Uwuh*, and *Kunir Asem*). Consistent organic search content is one of the strongest growth channels for a local consumer brand, yet publishing well-structured articles every day in both **Indonesian (`ID`) and English (`EN`)** is hard to sustain manually with a small team.

To solve that without handing editorial quality over to generic AI spam, I designed and built an **Autonomous Daily SEO Blog Engine** inside Herbal Yuniari's existing Next.js and Supabase production stack. Every morning at `07:00 WIB` (`00:00 UTC`), a GitHub Actions schedule triggers a Bun TypeScript pipeline that:

1. Reads live CMS settings, priority topic queues, active product catalogs, and existing blog posts from Supabase.
2. Generates a **900–1,300 word bilingual (`ID` & `EN`) semantic HTML article** grounded in live product URLs via Google Gemini's Structured Output API.
3. Generates a **16:9 editorial cover photograph** through Imagen 3 (with automatic fallback support for Gemini native image models) and uploads it to Supabase Storage.
4. Publishes the article (or saves it as a draft for review), writes an audit record, and calls a **timing-safe webhook** to purge Next.js ISR caches and `sitemap.xml` immediately.

Prompts, model versions, content pillars, priority keywords, and run logs are managed from a **4-tab Admin CMS** (`/admin/seo-engine`), so the team never needs a code deploy for day-to-day editorial adjustments.

## 2. Engineering Constraints

Most off-the-shelf AI blog generators fail in production because they produce disconnected text that can actually hurt search rankings. Building this for a live commercial storefront meant solving six concrete constraints:

1. **Bilingual Localization, Not Literal Translation:** The store serves local Indonesian buyers (regional search, Yogyakarta souvenirs, B2B resellers) alongside English-speaking visitors. Every run had to produce natural `ID` and `EN` titles, meta descriptions, and HTML bodies in one atomic pass.
2. **Live Product Grounding & Anti-Cannibalization:** The generator needed the live Supabase product catalog (`/produk/[slug]`) so internal links never 404, plus the existing blog archive (`/blog/[slug]`) so it never writes duplicate or keyword-cannibalizing articles.
3. **YMYL (Your Money Your Life) Health Safety:** Herbal beverages sit inside the health and wellness category. Unchecked AI output risks making unsubstantiated medical claims ("cures disease X"), which violates Google's YMYL guidelines.
4. **Long-Running Jobs vs. Serverless Timeouts:** Database reads, long-form bilingual LLM generation, high-resolution image synthesis, and storage uploads routinely take 30 to 90 seconds, exceeding typical serverless HTTP timeouts.
5. **Non-Technical Editorial Control:** Business owners needed an admin UI to pause runs, switch between *Auto-Publish* and *Draft Review*, queue campaign topics, edit prompts, or swap Gemini/Imagen models without touching Git.
6. **Instant Updates on a Heavily Cached Frontend:** Herbal Yuniari relies on Next.js `unstable_cache` (1-hour fallback TTL) and ISR for fast Core Web Vitals. Newly published articles still needed to appear immediately on `/blog`, `/blog/[slug]`, and `/sitemap.xml`.

## 3. High-Level System Architecture

I separated the system into four layers: **Orchestration (GitHub Actions)**, **AI Generation Engine (Bun + TypeScript)**, **Control Plane & Persistence (Supabase + Next.js Admin CMS)**, and **Cached Public Delivery (Next.js App Router + On-Demand ISR)**.

```mermaid
flowchart TD
    A["GitHub Actions Scheduler\n(Daily 00:00 UTC / 07:00 WIB\nor Manual Workflow Dispatch)"] --> B["Bun Generation Pipeline\nscripts/generate-daily-blog.ts"]

    subgraph Supabase["Supabase Platform (PostgreSQL + Storage + RLS)"]
        C1["seo_engine_config\n(Singleton Config & 6 Pillars)"]
        C2["seo_topic_queue\n(Priority Editorial Queue)"]
        C3["products & blog_posts\n(Live Catalog & Published Archive)"]
        C4["Storage Bucket\nherbal-assets/blog/"]
        C5["seo_generation_logs\n(Execution Audit Trail)"]
    end

    B -->|"1. Fetch Config, Queue & Live Context"| C1
    B --> C2
    B --> C3

    B -->|"2. Structured JSON Request"| D["Google Gemini API\n(e.g. gemini-2.5-flash)"]
    D -->|"Typed Bilingual HTML + Metadata + Image Prompt"| B

    B -->|"3. Generate 16:9 Cover Photo"| E["Imagen / Gemini Image API\n(e.g. imagen-3.0-generate-002)"]
    E -->|"Binary Image Buffer"| C4

    B -->|"4. Insert Post, Advance Pointer & Log"| C3
    B --> C5
    B -->|"5. POST /api/revalidate\n(Timing-Safe Bearer Auth)"| F["Next.js App Router\nOn-Demand ISR & Sitemap Purge"]

    F --> G["Live Website\n/blog/[slug] + BlogPosting JSON-LD + /sitemap.xml"]
    H["Admin Control Panel\n/admin/seo-engine"] <-->|"Authenticated CRUD via RLS"| Supabase
```

## 4. Runtime Execution Sequence

The sequence below traces a complete daily execution, including queue locking, parallel context loading, fault-tolerant image generation, and cache invalidation.

```mermaid
sequenceDiagram
    autonumber
    participant GH as GitHub Actions (Cron)
    participant Script as Bun Engine Script
    participant DB as Supabase PostgreSQL
    participant AI as Google Gemini API
    participant Img as Imagen / Gemini Image
    participant Store as Supabase Storage
    participant Web as Next.js (/api/revalidate)

    GH->>Script: Trigger daily run (env secrets + flags)
    Script->>DB: Load seo_engine_config (id = 1)
    alt Engine disabled and not --force
        Script->>DB: Insert log (status = "skipped")
        Script-->>GH: Exit cleanly (0)
    end

    Script->>DB: Fetch oldest pending item from seo_topic_queue
    alt Priority topic exists
        Script->>DB: Lock queue item (status = "processing")
    else Queue empty
        Script->>Script: Select next active pillar via (last_pillar_index + 1) % N
    end

    par Context Grounding
        Script->>DB: Query live products (slug, name, subtitle, description, features)
    and Anti-Duplication
        Script->>DB: Query latest 50 blog_posts (slug, title)
    end

    Script->>AI: generateContent() with strict JSON responseSchema
    AI-->>Script: Validated JSON (slug, ID/EN titles, excerpts, HTML, image_prompt)
    Script->>Script: Normalize & deduplicate slug (NFKD + collision guard)

    opt Cover Image Enabled
        Script->>Img: Generate 16:9 editorial herbal photo (NO text/logo)
        alt Image generation succeeds
            Img-->>Script: Base64 image bytes
            Script->>Store: Upload to herbal-assets/blog/{slug}.{ext}
            Store-->>Script: Public CDN URL
        else Image API fails
            Script->>Script: Log warning & continue with graceful fallback
        end
    end

    Script->>DB: Insert bilingual record into blog_posts (published = auto_publish)
    Script->>DB: Update queue ("done") or advance last_pillar_index
    Script->>DB: Insert audit row into seo_generation_logs ("success")

    opt auto_publish is true
        Script->>Web: POST /api/revalidate (Bearer REVALIDATE_SECRET)
        Web->>Web: timingSafeEqual() check
        Web->>Web: revalidateTag("blog_posts") + revalidatePath("/blog", "/blog/[slug]", "/sitemap.xml")
        Web-->>Script: 200 OK { revalidated: [...] }
    end
```

## 5. Data Model & State Management

### 5.1 Entity-Relationship Schema

I introduced three tables via SQL migration (`20261217000000_seo_engine.sql`) linked to the existing `blog_posts` table. All three enforce **Row Level Security (RLS)** so anonymous visitors cannot read prompts, queues, or error logs, while authenticated admins and the backend service role have full access.

```mermaid
erDiagram
    seo_engine_config {
        int id PK "CHECK (id = 1) Singleton"
        boolean enabled "Master switch"
        boolean auto_publish "Live vs Draft mode"
        text model_text "e.g. gemini-2.5-flash"
        text model_image "e.g. imagen-3.0-generate-002"
        text brand_context "Brand profile & promos"
        text base_prompt "SEO, HTML & YMYL rules"
        jsonb pillars "Array of SeoPillar objects"
        int last_pillar_index "Round-robin pointer"
        timestamptz updated_at
    }

    seo_topic_queue {
        uuid id PK
        text topic "Editorial idea / title"
        text target_keyword "Optional primary SEO keyword"
        text pillar_slug "Optional pillar override"
        text notes "Extra editorial instructions"
        text status "pending | processing | done | failed"
        uuid blog_post_id FK "ON DELETE SET NULL"
        text error_message
        timestamptz created_at
        timestamptz processed_at
    }

    seo_generation_logs {
        uuid id PK
        text status "success | failed | skipped"
        text pillar_slug
        text topic
        uuid blog_post_id FK "ON DELETE SET NULL"
        text slug
        text model_text
        text model_image
        text error_message
        timestamptz created_at
    }

    blog_posts {
        uuid id PK
        text slug UK
        text image_url
        jsonb title "ID and EN"
        jsonb excerpt "ID and EN"
        jsonb content "ID and EN semantic HTML"
        boolean published
        timestamptz created_at
    }

    blog_posts ||--o{ seo_topic_queue : "fulfilled_by"
    blog_posts ||--o{ seo_generation_logs : "recorded_in"
```

To prevent accidental duplicate config rows at the database layer, `seo_engine_config` enforces a singleton check directly in PostgreSQL:

```sql
CREATE TABLE IF NOT EXISTS seo_engine_config (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  enabled BOOLEAN NOT NULL DEFAULT true,
  auto_publish BOOLEAN NOT NULL DEFAULT true,
  model_text TEXT NOT NULL DEFAULT 'gemini-2.5-flash',
  model_image TEXT NOT NULL DEFAULT 'imagen-3.0-generate-002',
  brand_context TEXT NOT NULL DEFAULT '',
  base_prompt TEXT NOT NULL DEFAULT '',
  pillars JSONB NOT NULL DEFAULT '[]'::jsonb,
  last_pillar_index INTEGER NOT NULL DEFAULT -1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE seo_engine_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all actions for authenticated users on seo_engine_config"
  ON seo_engine_config FOR ALL TO authenticated
  USING (true) WITH CHECK (true);
```

### 5.2 Hybrid Queue & Pillar Lifecycle

Topics queued manually by editors always take priority over automated pillar rotation. If a run fails due to a transient API error, the exact message is saved on the queue row and in `seo_generation_logs`, allowing admins to inspect and reset the item to `pending` with one click.

```mermaid
stateDiagram-v2
    [*] --> CheckQueue: Daily Cron Trigger

    state CheckQueue <<choice>>
    CheckQueue --> Pending: Pending item found
    CheckQueue --> PillarRotation: Queue empty

    state "Priority Topic Queue" as QueueFlow {
        Pending --> Processing: Lock item before AI call
        Processing --> Done: Post inserted & logged
        Processing --> Failed: Exception caught & saved
        Failed --> Pending: Admin clicks Retry
    }

    state "Automated 6-Pillar Rotation" as PillarRotation {
        [*] --> SelectPillar: nextIdx = (last_pillar_index + 1) % active.length
        SelectPillar --> GenerateArticle: Inject pillar prompt + live catalog
        GenerateArticle --> AdvancePointer: Persist last_pillar_index
    }

    Done --> Revalidate: If auto_publish = true
    AdvancePointer --> Revalidate: If auto_publish = true
    Revalidate --> [*]
```

Six seeded content pillars keep topical coverage balanced across the search funnel:

| # | Pillar Slug | Focus & Search Intent |
| :---: | :--- | :--- |
| 1 | `edukasi-bahan` | **Informational:** Active compounds and nutritional background on traditional Indonesian spices (*jahe merah*, *telang*, *secang*, *kunyit*). |
| 2 | `tips-penyajian` | **How-To / Lifestyle:** Brewing methods, timing, and daily wellness routines. |
| 3 | `product-spotlight` | **Commercial:** Practical herbal drink pairings for office workers, students, families, and travelers, linking to live catalog pages. |
| 4 | `budaya-lokal-jogja` | **Local SEO:** Heritage of Yogyakarta *wedang* and *jamu*, targeting souvenir and travel queries. |
| 5 | `peluang-kemitraan` | **B2B / Reseller:** Herbal beverage market insights routing to `/kemitraan`. |
| 6 | `mitos-vs-fakta` | **Long-Tail / FAQ:** Myth-busting around daily herbal consumption for featured snippets. |

## 6. Key Implementation Details

### 6.1 Structured Output via Gemini Schema

Instead of parsing free-form Markdown with fragile regexes, I enforced a strict JSON schema through `@google/genai`. That guarantees typed bilingual fields (`ID` and `EN`) in a single response.

```ts
const textResponse = await ai.models.generateContent({
  model: config.model_text || 'gemini-2.5-flash',
  contents: fullPrompt,
  config: {
    responseMimeType: 'application/json',
    responseSchema: {
      type: Type.OBJECT,
      properties: {
        slug: {
          type: Type.STRING,
          description: 'SEO-friendly URL slug in lowercase Indonesian kebab-case, max 60 chars',
        },
        title_id: { type: Type.STRING, description: 'Compelling SEO title in Indonesian (50-65 chars)' },
        title_en: { type: Type.STRING, description: 'Compelling SEO title in English (50-65 chars)' },
        excerpt_id: { type: Type.STRING, description: 'Meta description in Indonesian (140-155 chars)' },
        excerpt_en: { type: Type.STRING, description: 'Meta description in English (140-155 chars)' },
        content_id: { type: Type.STRING, description: 'Clean semantic HTML in Indonesian (no h1/html/body, no markdown)' },
        content_en: { type: Type.STRING, description: 'Clean semantic HTML in English (no h1/html/body, no markdown)' },
        image_prompt: {
          type: Type.STRING,
          description: 'Detailed English visual prompt for a 16:9 editorial herbal cover photo without any text',
        },
      },
      required: [
        'slug', 'title_id', 'title_en',
        'excerpt_id', 'excerpt_en',
        'content_id', 'content_en', 'image_prompt',
      ],
    },
  },
});
```

Built-in rules in `base_prompt` enforce semantic HTML only (`<h2>`, `<h3>`, `<p>`, `<ul>`, `<li>`, `<strong>`, `<blockquote>`, `<a>`), require live internal links to `/`, `/produk/[slug]`, `/kemitraan`, or `/blog/[slug]`, prohibit medical claims in favor of educational YMYL phrasing, and guard against slug collisions via `NFKD` normalization plus date/numeric suffixes.

### 6.2 Dual-Model Visual Pipeline with Fault Tolerance

Because admins can switch `model_image` live from the CMS between dedicated Imagen models and native Gemini image models, the image adapter handles both API surfaces and degrades gracefully on failure so publishing is never blocked:

```ts
async function generateCoverImage(
  ai: GoogleGenAI,
  modelImage: string,
  imagePrompt: string
): Promise<{ buffer: Buffer; mimeType: string; ext: string } | null> {
  const safePrompt = `${imagePrompt}. Editorial natural food photography, warm lighting, Indonesian traditional herbal aesthetics, high quality, clean composition, NO text, NO watermark, NO logos.`;

  try {
    if (modelImage.startsWith('imagen-')) {
      const response = await ai.models.generateImages({
        model: modelImage,
        prompt: safePrompt,
        config: { numberOfImages: 1, aspectRatio: '16:9', outputMimeType: 'image/jpeg' },
      });
      const imageBytes = response.generatedImages?.[0]?.image?.imageBytes;
      if (!imageBytes) return null;
      return { buffer: Buffer.from(imageBytes, 'base64'), mimeType: 'image/jpeg', ext: 'jpg' };
    }

    // Fallback for Gemini native image models (e.g. gemini-2.5-flash-image)
    const response = await ai.models.generateContent({
      model: modelImage,
      contents: safePrompt,
      config: { responseModalities: ['IMAGE'] },
    });

    const parts = response.candidates?.[0]?.content?.parts ?? [];
    for (const part of parts) {
      if (part.inlineData?.data) {
        const mimeType = part.inlineData.mimeType || 'image/png';
        const ext = mimeType.includes('jpeg') ? 'jpg' : mimeType.includes('webp') ? 'webp' : 'png';
        return { buffer: Buffer.from(part.inlineData.data, 'base64'), mimeType, ext };
      }
    }
    return null;
  } catch (err) {
    console.warn('[Image] Failed to generate cover image:', err instanceof Error ? err.message : err);
    return null; // Non-blocking fallback
  }
}
```

### 6.3 Timing-Safe On-Demand ISR & Sitemap Revalidation

Public blog queries use Next.js `unstable_cache` tagged with `blog_posts`. To make newly published articles live within seconds without leaving an open cache-purge endpoint, `/api/revalidate` validates the shared secret with **constant-time comparison (`crypto.timingSafeEqual`)** before calling `revalidateTag('blog_posts', 'max')`, `revalidatePath('/blog')`, `revalidatePath('/blog/${slug}')`, and `revalidatePath('/sitemap.xml')`:

```ts
function isAuthorized(req: NextRequest): boolean {
  const expected = process.env.REVALIDATE_SECRET;
  if (!expected) return false;

  const authHeader = req.headers.get('authorization');
  const bearerToken = authHeader?.startsWith('Bearer ')
    ? authHeader.slice('Bearer '.length).trim()
    : null;
  const provided = bearerToken || req.headers.get('x-revalidate-secret')?.trim() || null;

  if (!provided) return false;

  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
```

### 6.4 Technical SEO & 4-Tab Admin CMS

Every generated article on `/blog/[slug]` renders localized `generateMetadata` tags alongside `BlogPosting` Schema.org JSON-LD:

```ts
const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'BlogPosting',
  headline: title,
  description: excerpt,
  image: [coverImage],
  datePublished: date,
  dateModified: date,
  inLanguage: lang === 'EN' ? 'en-US' : 'id-ID',
  author: { '@type': 'Organization', name: 'Herbal Yuniari', url: 'https://herbalyuniari.com' },
  publisher: {
    '@type': 'Organization',
    name: 'Herbal Yuniari',
    url: 'https://herbalyuniari.com',
    logo: { '@type': 'ImageObject', url: 'https://herbalyuniari.com/favicon.png' },
  },
  mainEntityOfPage: { '@type': 'WebPage', '@id': canonicalUrl },
};
```

Inside `/admin/seo-engine`, editors have four dedicated tabs: **Settings & Prompts** (master switch, Auto-Publish vs. Draft mode, model IDs, brand context), **Content Pillars** (JSONB CRUD), **Topic Queue** (priority campaign keywords with one-click retry), and **Generation Logs** (last 30 runs with status badges, error details, and direct live links).

## 7. Architectural Trade-Offs

| Decision | Chosen Approach | Alternative Considered | Rationale |
| :--- | :--- | :--- | :--- |
| **Job Runner** | GitHub Actions Cron + Bun (`timeout: 10m`, concurrency lock) | Next.js API Route + Vercel Cron | Multi-step AI text and image generation can exceed serverless HTTP timeouts. GitHub Actions gives a 10-minute window, zero idle cost, and manual `workflow_dispatch` with `dry_run` and `force` flags. |
| **Configuration Storage** | Singleton PostgreSQL row (`seo_engine_config`) + Admin UI | Environment variables / hardcoded constants | Non-technical editors can pause runs, update seasonal promos, or switch Gemini/Imagen models without a Git commit or redeploy. |
| **LLM Output Contract** | Strict Gemini JSON `responseSchema` | Free-form Markdown with custom parsers | Guarantees valid typed bilingual fields (`ID` and `EN`) and clean HTML every run. |
| **Caching Strategy** | `unstable_cache` + authenticated `/api/revalidate` webhook | `export const dynamic = 'force-dynamic'` | Preserves fast cached loads for visitors while still publishing new articles and updating `sitemap.xml` within seconds. |
| **Image Failure Handling** | Non-blocking warning + default fallback cover | Abort entire run on image API error | Keeps daily publishing reliable even during transient image-model quota limits. |

## 8. Outcomes & Next Steps

The pipeline runs with **zero dedicated worker infrastructure cost**, supports up to **30 bilingual (60 localized) SEO articles per month** with custom cover photography, and enforces live catalog grounding, anti-duplication checks, RLS protection, and `dry_run` prompt testing.

Next planned additions include feeding high-impression, low-CTR queries from **Google Search Console** directly into `seo_topic_queue`, automating internal link backfills on older posts, and generating localized social copy from each newly published article.
