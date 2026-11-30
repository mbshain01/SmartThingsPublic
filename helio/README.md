# Helio

Multi-platform AI workforce app inspired by Sintra.ai (specialized AI employees + shared Brain + automations) and Marblism (prompt-to-app blueprints).

## Features

- **AI employees** — Strategy, support, copy, social, email, data, SEO, ops, sales, and app building
- **Brain** — Shared knowledge every helper reads before responding
- **Chat** — Per-employee conversations with history
- **Automations** — Recurring tasks you can run on demand
- **App Builder** — Describe a product; get pages, schema, and a plan
- **PWA-ready** — Responsive workspace that installs on phones

## Stack

Next.js · Postgres (PGlite locally) · Cursor identity · OpenAI (optional)

## Develop

```bash
cd helio
npm install
npm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000). Without `OPENAI_API_KEY`, helpers reply in sample mode.
