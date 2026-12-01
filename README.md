# SQL to Python

Small Next.js App Router app that validates SQL before converting it into pandas code through a server-side Gemini call. It supports SELECT and data-definition/data-modification statements, stateful conversion sessions, model fallback, API-key authentication, rate limiting, and webhooks. Redis stores hashed API keys, conversions, webhooks, and sessions; without Redis, local development uses in-memory storage.

## Windows setup

Install Node.js LTS, then run `npm install`. Copy `.env.example` to `.env.local` and add `GEMINI_API_KEY`, `ADMIN_SECRET`, and (for persistence) the two Upstash values. Run `npm run dev`.

Create an API key with the documented `/api/v1/keys` request, then call `/api/v1/convert` with `x-api-key`. The browser uses the same-origin `/api/ui/convert` route and never receives an API key. Deploy with `npx vercel`, and add the same environment variables in Vercel.

## API

`GET /api/v1/health`, `POST /api/v1/keys`, `POST /api/v1/convert`, `GET /api/v1/conversions/{id}`, `GET|POST /api/v1/webhooks`, and `DELETE /api/v1/webhooks/{id}`. Conversion requests may include `session_id` and `previous_code`; responses include `statement_types` and `errors`. Full examples are at `/docs`; the OpenAPI document is `/openapi.json`.

Run `npm test`, `npm run typecheck`, and `npm run build`. The Python verification script additionally requires Python and pandas installed in `.venv`.
