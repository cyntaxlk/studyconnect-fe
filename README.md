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

| Variable               | Default                                     | What                                                                            |
| ---------------------- | ------------------------------------------- | ------------------------------------------------------------------------------- |
| `STUDYCONNECT_API_URL` | `http://localhost:5080` in development only | The API's address. Read on the server only; the browser only talks to this app. |

A production server without `STUDYCONNECT_API_URL` answers every API call with 503 and logs why. Deployed, serve the app over HTTPS (session cookies are `Secure` in production), and add its origin to the delivery-file bucket's CORS rule so browsers can upload to it.

## CI and deploys

| What                                          | When                                        | Does                                                                   |
| --------------------------------------------- | ------------------------------------------- | ---------------------------------------------------------------------- |
| [`ci.yml`](.github/workflows/ci.yml) (GitHub) | Every pull request, every push to `develop` | Prettier check, ESLint, route types, TypeScript and a production build |
| Netlify ([`netlify.toml`](netlify.toml))      | Every push to `main`                        | Builds and deploys production                                          |
| Netlify Deploy Previews                       | Every pull request                          | Builds the branch and links a preview on the pull request              |

### Deploying to Netlify

One-time setup:

1. In Netlify: **Add new project > Import an existing project > GitHub**, authorise the Netlify app on the `cyntaxlk` organisation (this repository is enough), and pick `studyconnect-fe`. Netlify reads the build command and Node version from `netlify.toml` and applies its Next.js adapter itself; leave the publish directory empty.
2. Before the first deploy, **Project configuration > Environment variables > Add a variable**: `STUDYCONNECT_API_URL` = the API's HTTPS address (its CloudFront URL, no trailing slash), for all scopes and deploy contexts. It must be set here, not in `netlify.toml`: variables in that file reach the build only, not the functions that run the server code.
3. **Project configuration > Build & deploy > Continuous deployment > Branches and deploy contexts**: production branch `main`, Deploy Previews on for pull requests. Branch deploys can stay off.
4. Optionally, a custom domain under **Domain management**. Netlify serves HTTPS on its own.

Then, on the API's side:

- Set `WebApp__BaseUrl` to this app's production address (`https://<project>.netlify.app` or the custom domain), so emailed links open it.
- Add the same origin to the delivery-file bucket's CORS rule. Deploy Previews have their own origins (`https://deploy-preview-<n>--<project>.netlify.app`): add a pattern for them only if uploads should work there.
- Deploy Previews use the same API, and so the production data, unless their deploy context gets another `STUDYCONNECT_API_URL`.
