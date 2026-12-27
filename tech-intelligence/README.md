# Signal — Tech Intelligence Hub

A Next.js news dashboard for AI, startups, funding, big tech and research.

## Run locally
```bash
npm install
npm run dev
``

## Environment
Set `GROQ_API_KEY` in Vercel Project Settings → Environment Variables to enable the AI analyst. The key is only used in the server API route and is never sent to the browser.

## Current MVP
- Multi-source RSS aggregation with 15-minute revalidation
- Topic filters, search and in-session bookmarks
- AI analyst grounded in the latest feed context (Groq)
- Publisher attribution and links to original reporting

Funding-specific sources, persistent bookmarks, scheduled daily briefings and deeper source-grounded retrieval are planned follow-ups.
