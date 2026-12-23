# CLAUDE.md

StudyConnect's web app: a marketplace where students and other requesters post tasks and other people do them for pay. One account does both. The API is the sibling repo `studyconnect-be` (.NET 10, see its CLAUDE.md for the domain rules); this repo is only the front end.

@AGENTS.md

## Stack

Next.js 16 (App Router, Turbopack, Cache Components and Partial Prefetching on), React 19, TypeScript (strict), Tailwind CSS v4, shadcn/ui on Radix (`radix-nova` style, `cn` package), TanStack Query 5, react-hook-form + zod 4, date-fns, next-themes, sonner, lucide-react. npm.

## Commands

```powershell
npm run dev          # http://localhost:3000; needs the API on STUDYCONNECT_API_URL (default http://localhost:5080)
npm run build        # must pass: it also validates Cache Components rules
npm run lint         # eslint (next core-web-vitals + typescript), must be clean
npm run typecheck    # tsc --noEmit
npm run format       # prettier (with the Tailwind class sorter)
npx shadcn@latest add <component>   # adds to src/components/ui
```

`next dev` rewrites the block in `AGENTS.md`; commit it as it is.

## Layout

```
src/
  proxy.ts                 route guard (Next 16's name for middleware): looks for the session cookie only
  app/
    page.tsx               landing (public)
    (auth)/                sign in, sign up, password reset, email verification, unsubscribe
    (app)/                 everything signed in: header, verify-email banner, centred column
    api/session/*          BFF routes that hold the tokens (login, google, register, refresh, logout, change-password)
    api/proxy/[...path]    same-origin gateway to the API, adds the bearer token
  components/
    ui/                    shadcn components; regenerate rather than hand-edit where possible
    shared/                app-wide building blocks (StatusBadge, UserLink, Pager, states, dialogs)
    layout/                header, navigation, menus
    <area>/                one folder per feature area (tasks, proposals, contracts, ...)
  hooks/                   client hooks (current user, unread counts, URL state, reset-on-hide)
  lib/
    api/                   types.ts (DTOs), client.ts (fetch + refresh), one module per API area, query-keys.ts
    server/                server-only helpers for the BFF routes
    format.ts labels.ts validation.ts forms.ts
```

## Rules

### Auth and the API

- **Tokens never reach page scripts.** The session routes keep the access and refresh tokens in httpOnly, SameSite=Lax cookies (`sc_at`, `sc_rt`) and answer with the user only. The proxy refuses the API's token endpoints (`auth/login`, `google`, `register`, `refresh`, `logout`, `change-password`).
- Sign-in with Google: `GoogleSignIn` (`src/components/auth/google-sign-in.tsx`) loads Google Identity Services, and the button's ID token goes to `/api/session/google`, which trades it with the API's `auth/google` like a password sign-in. No redirect flow and no client secret. Each account signs in the way it was made: the API answers 409 to Google for an address that has a password account, and the reverse. An account made with Google has no password (`user.hasPassword` false): Settings offers a Forgot-password link instead of Change password.
- Every API call from the browser goes through `api()` in `src/lib/api/client.ts` to `/api/proxy/...`. Never call the API's origin from the browser, and never read `STUDYCONNECT_API_URL` outside `src/lib/server`.
- Payments go through PayHere. `POST contracts/{id}/checkout` answers with a form that the browser posts straight to PayHere (`postToPayHere` in `src/lib/payhere.ts`): the one request that does not go through `api()`, sent exactly as given. PayHere sends the requester back without saying how it went, so `/payments/return` reads the contract until `paidAt` is set. Test `paidAt` for "paid", never `awaitingPayment` (it is false on a cancelled contract too). Prices are in LKR only.
- The API rotates refresh tokens and treats a reused one as theft (it ends the session). So refreshes never overlap: `refreshSession()` shares one promise per tab and takes a Web Lock across tabs, and the refresh route does nothing when the access cookie is still there. Never add another place that refreshes.
- The access cookie expires 30 s before the token. The proxy answers 401 without calling the API when it is gone but the refresh cookie is not; the client refreshes and retries once. A second 401, or a 403 "This account is suspended", signs the browser out (`onSignedOut` in `QueryProvider`).
- State-changing BFF requests from another origin are refused (`isCrossSite`), on top of SameSite cookies.
- `src/proxy.ts` only checks that the refresh cookie exists. Real authorisation is the API's: a stale cookie costs a redirect, nothing more. Admin pages check `user.role` for the UI; the API enforces it.

### Data

- Server state lives in TanStack Query. Keys come from `queryKeys` (grouped by area so one prefix invalidates an area); never write a key inline.
- After a mutation, invalidate every area it changes (accepting a proposal touches proposals, tasks, contracts and conversations) or set the returned DTO with `setQueryData` when the API answers with it.
- Mutations show their errors as toasts by default (`MutationCache`). A form that maps errors onto its fields sets `meta: { toastError: false }` and calls `handleFormError`.
- The API has no push. Unread counts poll every 30 s, open conversations every 5 s; polling pauses in hidden tabs (TanStack's default).
- Types in `src/lib/api/types.ts` mirror the API's DTOs by hand: JSON is camelCase, enums are strings, money is a number with two decimals, times are ISO strings in UTC. When the API changes a DTO, change it here in the same piece of work.
- Paging is 0-based in the API and 1-based in the URL (`?page=2`); `useUrlState` converts. List filters live in the URL.

### Next.js 16 specifics

- Cache Components is on. A client component that reads the URL (`useSearchParams`, `usePathname`, `useParams`) or the current time during render must sit inside `<Suspense>`. Pages are thin server components that render a client component inside `<Suspense fallback={<PageSkeleton />}>`; dynamic `params` are passed down as the promise and read with `use()`.
- Pages are kept mounted but hidden after navigation (React Activity). Dialogs, sheets and menus reset their open state with `useResetOnHide`.
- Read the bundled docs in `node_modules/next/dist/docs/` before using an API you have not used in this repo: several changed in 16 (proxy.ts, `RouteContext`/`PageProps` globals, `retry` in `error.tsx`).

### Forms

- react-hook-form with `zodResolver`. Schemas mirror the API's validators (`src/lib/validation.ts` holds the shared limits); the API stays the authority and its 400 `errors` are mapped onto fields.
- Money is typed as a string and parsed on submit. Deadlines use `<input type="datetime-local">` in the browser's time zone and are sent as UTC ISO strings.
- Build fields with shadcn's `Field`, `FieldLabel`, `FieldError`, `FieldDescription`; set `aria-invalid` on the control.

### UI

- Clean, with some colour: neutral surfaces, the indigo accent (`--primary`) and the brand gradient (indigo → `--brand-violet` → `--brand-pink`: `bg-brand-gradient`, `text-brand-gradient`, `shadow-glow` in `globals.css`). Soft shadows on cards, a lift on hover for clickable cards, generous whitespace, a `max-w-7xl` content column (`px-4 sm:px-6 lg:px-8`). Light and dark themes both work.
- Icons: every nav item and page title has one (`PageHeader`'s `icon`, shown on an `IconTile`). Messages sits on the right of the header with the notifications, not among the tabs.
- Motion only behind `motion-safe:` (`animate-fade-up`, `animate-float`, `animate-blob`, `animate-gradient-pan`), so reduced motion turns it off.
- Mobile first. Every page works at 360 px wide: stack on small screens, the header collapses into a sheet below `lg`.
- Statuses are shown with `StatusBadge` and the tones in `src/lib/labels.ts`; enum labels come from there too, never inline.
- People are shown with `UserLink` / `UserAvatar`; money with `formatMoney`; dates with the helpers in `src/lib/format.ts`.
- Every list has loading (`ListSkeleton`), empty (`EmptyState`) and error (`ErrorState` with retry) states.
- Accessible by default: labelled controls, `aria-current` on navigation, focus rings kept, icons in icon-only buttons get an `aria-label` or `sr-only` text.

### Configuration

- `STUDYCONNECT_API_URL`: the API's address, server side only. Copy `.env.example` to `.env.local`. `.env*` files are git-ignored except the example. In production it has no default: Netlify reads it from the project's environment variables (not `netlify.toml`, whose variables reach the build only).
- `NEXT_PUBLIC_SITE_URL`: the app's public address, for absolute URLs in link previews and the sitemap (`src/lib/site.ts`); Netlify's build `URL` is the fallback. Icons are files in `src/app` (`favicon.ico`, `icon.svg`, `apple-icon.png`) and `public/icons` (manifest); the preview image is `src/app/opengraph-image.jpg` (1200×630, kept small as a JPEG for WhatsApp). Signed-in pages and one-off auth pages are `noindex`.
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID`: the web app's Google OAuth client ID, public and inlined at build time (Netlify needs it in the Builds scope). Empty hides the Google button. The API's `Google:ClientIds` must hold the same ID, and Google Cloud must list every origin the app runs at (no wildcards, so Deploy Previews only if added one by one).
- Deploys: Netlify builds `main` for production and every pull request as a Deploy Preview; GitHub Actions (`.github/workflows/ci.yml`) runs format, lint, types and build on every pull request. Setup is in README.md.
- The API must allow this app's origin only for direct file uploads to storage (S3 CORS); API calls are same-origin through the proxy, so the API's CORS list does not matter for them.
- The API's `PayHere:ReturnUrl` and `PayHere:CancelUrl` must point at this app's `/payments/return` and `/payments/cancelled`. Switch payments on (add the PayHere settings) only once those pages and the Pay step are live, or new contracts wait for a payment nobody can make.
- The API's `WebApp:BaseUrl` must point at this app, so emailed links (`/verify-email`, `/reset-password`, `/notifications`, `/unsubscribe`) land here.

### Git

- Same flow as the API: feature branches off `develop`, stacked when one needs the previous; PRs into `develop`, then `develop` into `main`.
- Small, logical commits. Ask before every commit and before pushing.
- Commit with the repo-local personal identity, never the global work one.
