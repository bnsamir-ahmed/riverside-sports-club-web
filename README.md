# Riverside Sports Club — Club Admin Dashboard

Staff-facing web admin for Riverside Sports Club. It authenticates as club admin and consumes a local mock API (web endpoints only).

## How to run

### 1. Mock API

```bash
cd riverside-sports-club/mock-api && node server.mjs
```

Serves at `http://localhost:4000`.

### 2. Frontend

```bash
cd riverside-sports-club
npm install
npm run dev
```

Copy `.env.example` to `.env` if needed:

```text
VITE_API_BASE_URL=http://localhost:4000
```

### Login credentials

| Role | Email | Password |
|---|---|---|
| Club admin | `admin@riverside.example` | `Passw0rd!` |

(Note the trailing `!` on the password.)

---

## Decisions (and why)

### Session persistence — `sessionStorage`, not `localStorage`
Auth token + user live in `sessionStorage` (`rsc.auth.session`). Refresh keeps the staff session; closing the tab clears it. That avoids leaving a long-lived bearer token (and user identity) on a shared club workstation in `localStorage`. UI locale preference is the only thing in `localStorage` (`rsc.ui.locale`).

### Search debounce — 400ms
Members search is server-side against a deliberately slow mock (250–900ms). **400ms** is long enough to avoid a request per keystroke, short enough that search still feels responsive after a typing pause.

### Out-of-order / stale search responses
TanStack Query keys include search, filters, sort, and page. When the key changes, the previous request is cancelled via `AbortSignal` through Axios. A slow older response cannot overwrite newer results. Covered by `MembersTable.race.test.tsx` (asserts abort + that a late stale resolve does not win).

### Confidential data
Phone, emergency contact, and medical notes:
- Never requested or shown on the members **list** endpoint/UI
- Loaded only on member **detail**
- Collapsed by default; revealed only after intentional expand
- Kept in the in-memory React Query cache only — not Redux, not URL params, not `localStorage` / `sessionStorage`, and query persistence is disabled
- No `console.log` of member/PII fields in `src/`

### Arabic digits — Western `0–9` even in Arabic mode
Staff dashboards stay easier to scan with Latin numerals. Formatting uses `Intl.NumberFormat` / `Intl.DateTimeFormat` with `ar-EG-u-nu-latn` (and `en-US` for English) so Arabic UI still gets Arabic month/day names without Eastern Arabic digits.

### Summary error recovery
`GET /api/club/summary` fails ~15% of the time on purpose. Strategy:
- Independent React Query key from members (summary failure must not break the table)
- Exactly **one** automatic retry with a short backoff (`retry: 1`)
- Then an inline muted **Failed · Retry** control (manual `refetch`, no full-page spinner)
- `changeVsLastMonth` is typed from the API but **never shown** (brief: four metrics only)

### Architecture sketch
- **Redux Toolkit** — auth client state only
- **TanStack Query** — all server state (summary, members, detail, sessions)
- **Ant Design** + SCSS Modules / design tokens — primary UI; no Tailwind
- **Small message map** for EN/AR — no extra i18n library

---

## What I’d do differently with more time

- Playwright (or similar) E2E for login → table URL state → detail → back
- Visual RTL regression checks (screenshots) beyond unit + logical CSS
- Migrate the custom login form to Ant Design `Form` for consistency
- Clearer empty / offline / timeout messaging and a shared error boundary
- Wire the disabled sidebar destinations (or hide them until real)
- Stronger a11y pass (focus order, live regions for toasts, table keyboard nav)

---

## Deliberately skipped or done differently

| Item | Choice |
|---|---|
| Mock API | **Not modified** — used as provided under `riverside-sports-club/mock-api` |
| Mobile / `/api/me/*` / classes / bookings | Out of scope for the web task |
| Dark theme | Light theme only (palette-aligned) |
| `changeVsLastMonth` | Available on the API; never displayed |
| Auth persistence | `sessionStorage` instead of `localStorage` (see above) |
| Login UI | Custom form (not Ant Design Form) — kept lean for the take-home |
| Nav: Members / Classes / Reports | Present as disabled placeholders (Overview is the live screen) |
| Extra libraries | No Tailwind, no Redux Persist, no i18n framework, no query persistence |

---

## Tests

Run from the web app:

```bash
cd riverside-sports-club && npm test -- --run
```

| File | Why |
|---|---|
| `LoginPage.test.tsx` | Proves email gating, password validation, invalid-credential toast path, and successful navigation after login. |
| `SummaryCards.test.tsx` | Proves exactly four metrics (hides `changeVsLastMonth`) and that manual Retry works after the automatic retry is exhausted. |
| `MembersTable.race.test.tsx` | Proves AbortSignal cancellation and that a slower older search cannot overwrite newer results. |
| `useDebouncedValue.test.ts` | Proves the default debounce is 400ms so search does not fire every keystroke. |
| `MemberDetailPage.test.tsx` | Proves progress math, confidential section collapsed-until-expanded, 404 UI, and sessions pagination requests. |
| `LocaleProvider.test.tsx` | Proves EN→AR string switch, `document` `lang`/`dir`, Western digits in Arabic, and locale persistence. |

---

## Design notes (shell / UI)

- Light theme, borders over heavy shadows, status never color-only (`StatusBadge` + marker shape)
- Logical CSS (`padding-inline`, `border-inline-end`, …); brand block forced LTR so logo text does not mirror
- Ant Design `ConfigProvider` direction + locale; toasts via Ant Design `App` / `message`
