# SQL to Python

Small Next.js App Router app that converts SELECT SQL into pandas code through a server-side Gemini call. Redis stores hashed API keys, conversions, and webhooks; without Redis, local development uses an in-memory store.

## Windows setup

Install Node.js LTS, then run `npm install`. Copy `.env.example` to `.env.local` and add `GEMINI_API_KEY`, `ADMIN_SECRET`, and (for persistence) the two Upstash values. Run `npm run dev`.

Create an API key with the documented `/api/v1/keys` request, then call `/api/v1/convert` with `x-api-key`. Deploy with `npx vercel`, and add the same environment variables in Vercel.

## API

`GET /api/v1/health`, `POST /api/v1/keys`, `POST /api/v1/convert`, `GET /api/v1/conversions/{id}`, `GET|POST /api/v1/webhooks`, and `DELETE /api/v1/webhooks/{id}`. Full examples are at `/docs`; the OpenAPI document is `/openapi.json`.
