# StudyConnect Web

The web app for StudyConnect, a marketplace where students and other requesters post tasks and other people do them for pay. One account can both post and take on work. The API lives in [studyconnect-be](https://github.com/cyntaxlk/studyconnect-be). Rules for working in the code are in [CLAUDE.md](CLAUDE.md).

Next.js 16 (App Router) and TypeScript, styled with Tailwind CSS v4 and shadcn/ui, with TanStack Query for server state and react-hook-form with zod for forms.

## What it does

- **Accounts:** sign up, email verification, sign in, password reset, profile and email settings, unsubscribe links.
- **Tasks:** browse and search the marketplace; post, draft, publish, edit, cancel and delete your own.
- **Proposals:** send, edit and withdraw them; requesters accept or decline. Accepting starts a contract.
- **Contracts:** deliver work with files (uploaded straight to storage), approve or request changes, cancel.
- **Reviews and profiles:** both sides review each other after a contract; profiles show worker and requester ratings apart.
- **Messages:** one conversation per proposal, polled while open, with unread counts.
- **Notifications:** what needs you, with links to it.
- **Reports and disputes:** report a task, account, review or message, or dispute a running contract; follow the outcome.
- **Admin:** the report queue, take-downs, suspensions, contract history and the admin log, for accounts with the Admin role.

## How it talks to the API

The browser never holds a token. Next.js route handlers act as a backend for the front end:

- `/api/session/*` signs in, signs up, refreshes, changes the password and signs out. It keeps the API's access and refresh tokens in httpOnly cookies and answers with the user only.
- `/api/proxy/*` forwards every other call to the API (`/api/proxy/tasks` → `{API}/api/tasks`) with the access token as a bearer token.
- When the access token runs out, the browser refreshes once and retries. Refreshes never overlap, across tabs too, because the API ends a session whose refresh token is used twice.
- Delivery files go straight from the browser to storage (S3) with the presigned form the API hands out, and come back through 5-minute download links.

## Prerequisites

- Node.js 20.9 or newer, and npm
- The StudyConnect API running (see its README); by default it listens on http://localhost:5080

## Set up and run

```powershell
npm install
Copy-Item .env.example .env.local   # then set STUDYCONNECT_API_URL if the API is not on http://localhost:5080
npm run dev                          # http://localhost:3000
```

In the API's `appsettings.Local.json`, point `WebApp:BaseUrl` at `http://localhost:3000` so emailed links (verify email, reset password, unsubscribe) open this app. In development the API writes those emails to `StudyConnect.WebApi/local-emails/`.

## Scripts

| Script                        | What                                  |
| ----------------------------- | ------------------------------------- |
| `npm run dev`                 | Development server with Turbopack     |
| `npm run build` / `npm start` | Production build and server           |
| `npm run lint`                | ESLint                                |
| `npm run typecheck`           | TypeScript, no output                 |
| `npm run format`              | Prettier, with Tailwind class sorting |

## Configuration

| Variable               | Default                 | What                                                                           |
| ---------------------- | ----------------------- | ------------------------------------------------------------------------------ |
| `STUDYCONNECT_API_URL` | `http://localhost:5080` | The API's address. Read on the server only; the browser only talks to this app |

Deployed, serve it over HTTPS (session cookies are `Secure` in production), and add the app's origin to the delivery-file bucket's CORS rule so browsers can upload to it.
