# CraftFlow — AI Website Builder

A fully functional, mobile-first AI website builder. No npm required.

## Run in 10 seconds

```bash
node server.js
```

Open http://localhost:3000

## With real AI (Claude)

```bash
ANTHROPIC_API_KEY=sk-ant-... node server.js
```

## What works

- ✅ Register / Login / Sessions
- ✅ Create, save, delete projects
- ✅ AI website generation (demo mode without key, Claude with key)
- ✅ Publish sites live at /published/your-slug
- ✅ Visual editor with drag-and-drop components
- ✅ Admin dashboard with analytics
- ✅ Fully responsive / mobile-first

## Deploy to Railway / Render / Fly.io

Just push this folder. Set PORT and ANTHROPIC_API_KEY env vars.

## Tech

- Zero npm dependencies — pure Node.js built-ins
- In-memory store (add SQLite or Postgres for production persistence)
- Single HTML file frontend — no build step needed
