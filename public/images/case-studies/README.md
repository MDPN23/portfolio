# Case Study Visual Proof & Screenshots

Place project screenshots and proof images in a subfolder matching the project slug:

```text
public/images/case-studies/
├── aetheris-zero-trust-iam/
│   ├── 01-visualizer.png
│   └── 02-opa-verdict.png
├── herbal-yuniari-seo-engine/
│   ├── 01-admin-settings.png
│   └── 02-live-blog.png
└── swiffly-web3-wallet/
    └── 01-dashboard.png
```

Then reference them inside the project's `gallery:` frontmatter in `content/projects/<slug>.md`:

```yaml
gallery:
  - src: "/images/case-studies/aetheris-zero-trust-iam/01-visualizer.png"
    alt: "Aetheris 5-stage Zero Trust pipeline visualizer"
    caption: "Live 5-stage request trace inspecting JWT claims and OPA Rego verdict."
    tag: "Live Visualizer"
```

Every listed image automatically renders in the **Visual Evidence & Proof** gallery with click-to-zoom Lightbox support.
