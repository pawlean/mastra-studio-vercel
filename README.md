# Mastra Studio → Vercel

Deploys [Mastra Studio](https://mastra.ai/docs/deployment/studio) as a static SPA on Vercel, pointed at a remote Mastra server.

Studio itself lives inside the `mastra` npm package as a pre-built Vite app. The build script copies those assets and replaces placeholder config values with your environment variables before deployment.

## How it works

```
npm install          # pulls mastra, which includes the pre-built Studio assets
npm run build        # copies assets + replaces %%PLACEHOLDER%% values → dist/
vercel --prod        # deploys dist/ as a static site
```

All Mastra server configuration is **baked in at build time** — there is no runtime server in this deployment, just static HTML/JS/CSS served from Vercel's CDN.

## Local dev

```bash
# Run Studio locally, connecting to a local Mastra server on port 4111
npm run dev
```

## Deploy to Vercel

### 1. Set environment variables

Copy `.env.example` to see what's configurable. Set these in Vercel:
**Settings → Environment Variables**

| Variable | Description | Default |
|---|---|---|
| `MASTRA_SERVER_HOST` | Hostname of your Mastra server | `localhost` |
| `MASTRA_SERVER_PORT` | Port | `4111` |
| `MASTRA_SERVER_PROTOCOL` | `http` or `https` | `http` |
| `MASTRA_API_PREFIX` | API path prefix | `/api` |
| `MASTRA_STUDIO_BASE_PATH` | Base path for Studio UI | `` |
| `MASTRA_TELEMETRY_DISABLED` | Disable telemetry | `true` |

### 2. Deploy

```bash
npm install
vercel
```

Or connect the repo to a Vercel project — Vercel will use `vercel.json` to run `node build.js` and serve `dist/`.

## Security

Studio has full access to your agents, workflows, and tools once connected.
**Do not expose this publicly without auth.** Options:

- [Vercel Password Protection](https://vercel.com/docs/security/deployment-protection) (Pro/Enterprise)
- Put the Vercel deployment behind a VPN or internal network
- Add an auth layer in front of your Mastra server
