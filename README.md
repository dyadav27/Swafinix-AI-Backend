# Swafinix · Property discovery API

The Express API supports email sign-up, authenticated property searches, private shortlists and customer-reviewed enquiries. It separates user actions from administrator-only lead management. [Open the React frontend](https://github.com/dyadav27/Swafinix-AI-Frontend).

~~~mermaid
flowchart LR
  Browser --> API[Express API]
  API --> DB[(MongoDB)]
  API --> Search[Tavily search]
  API --> Chat[Optional Gemini text chat]
~~~

## Local development

Use Node.js 24, npm and a local MongoDB service. Run these commands in PowerShell.

~~~powershell
npm ci
Copy-Item .env.example .env.local
~~~

Set MONGODB_URI to mongodb://127.0.0.1:27017/swafinix_dev and set JWT_SECRET to a private, random string. Start with npm start. The API listens on port 8000. Run npm test with local MongoDB running. Integration tests use a separate, randomly named temporary database.

## Endpoints

| Route | Purpose |
| --- | --- |
| GET /health | Process status |
| GET /ready | Database readiness |
| POST /api/auth/register and /api/auth/login | Email authentication |
| POST /api/properties | Search listings with a bearer token |
| GET or POST /api/properties/saved | Read or save a personal shortlist |
| POST /api/lead/voice | Share reviewed preferences with explicit consent |
| GET /api/lead | Admin-only enquiries |

## Deployment

The Render blueprint uses the free web service plan. Set an Atlas SRV connection string with a dedicated database user, allow the service's outbound addresses, and set FRONTEND_URL to your actual frontend origin. Keep all secrets in the host's environment settings. Use /ready for database health checks.

Tavily search, Gemini text replies and Firebase sign-in need their respective credentials. Leave those integrations disabled if you have no free quota. Search snippets can be incomplete or stale. Users should confirm details with the advertiser. Production disables legacy outbound phone and webhook routes.

## Credits

Swafinix began as a collaborative real estate AI hackathon project. Contributors across the original repositories include [sarangpatil2905](https://github.com/sarangpatil2905), [PrathamShid07](https://github.com/PrathamShid07), [dyadav27](https://github.com/dyadav27) and NightSlayer7852. This public edition starts with a fresh history and retains the team's attribution. It contains no production data or deployment credentials.
