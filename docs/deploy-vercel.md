# Vercel deployment

The Next.js application can run on Vercel while Ollama remains self-hosted on the VPS. Do not expose Ollama's port `11434` directly to the public internet; use Tailscale or an authenticated HTTPS tunnel.

## Configure the project

1. Import the repository into Vercel.
2. Use Node.js `20.x` or newer (the repository declares `>=20.11`).
3. Add the variables from `.env.example` in the Vercel project settings:
   - `NEXT_PUBLIC_SITE_URL`
   - `OLLAMA_BASE_URL`
   - `OLLAMA_API_KEY`
   - `OLLAMA_MODEL`
4. Keep `OLLAMA_API_KEY` server-only. It is read by `/api/chat` and must not be prefixed with `NEXT_PUBLIC_`.
5. Deploy after the Ollama endpoint is reachable from Vercel and protected by authentication.

## Verify after deployment

- Open both `/en` and `/es`.
- Confirm the canonical URLs and sitemap use `NEXT_PUBLIC_SITE_URL`.
- Submit a scripted chat question and confirm it answers immediately.
- Submit an unknown question and confirm the response streams from `/api/chat`.
- Confirm an unavailable Ollama endpoint returns the UI fallback rather than exposing credentials or upstream details.
