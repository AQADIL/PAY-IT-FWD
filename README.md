# PAY IT FWD

**Help someone with what you know. Get the help you need with earned Forward Hours.**

PAY IT FWD is a working service-exchange pilot. Members earn FH through completed help, reserve them for another service, and confirm the result together. Claude proposes a path using the actual catalogue and balance; the server owns every price and transfer.

![PAY IT FWD landing page](docs/screenshots/landing.png)

[Time Bridge](docs/screenshots/bridge.png) · [Scroll-driven hourglass](docs/screenshots/hourglass.png) · [Guided registration](docs/screenshots/auth.png) · [Mobile application](docs/screenshots/mobile.png)

The Bridge and mobile captures show explicitly named isolated QA records, not real customer activity.

[Earlier 77-second demo](docs/demo/pay-it-fwd-demo.mp4) — shows the v2 exchange lifecycle, before Time Bridge and the 3D landing revision. English captions, no audio; isolated test accounts and simulated service delivery are labeled throughout. No new video was recorded for this revision.

Built for **Claude Code Build Day Astana · Breakthrough · original idea**.

## What is implemented

- English by default, with Kazakh and Russian switching across the interface, API messages and Claude responses.
- A large scroll-controlled 3D hourglass, a first-exchange FAQ, an original mascot, neutral light/dark themes and mobile bottom navigation.
- Shared-layout login/sign-up transitions, with retained inputs, native validation and reduced-motion support.
- **Time Bridge:** choose a real service, see the FH gap and a minimum-work-time combination of available community tasks. Current fund backing and commitments remain visible.
- **Find my contribution:** Claude turns stated skills into an editable offer draft, with a server-calculated quote and mandatory human moderation.
- Service publishing with a server-calculated quote and independent moderation.
- A founder-backed first-earnings fund with two distinct founder approvals.
- Booking holds, dual start/completion, cancellation, no-show reports, private dispute evidence and independent appeals.
- Blinded reviews, member blocking, account restrictions and a background expiry/review worker.
- A bounded Claude planner and quote assistant, plus a read-only financial integrity auditor.

There are no seeded production users, balances, reviews or exchanges. A new member starts at zero. The v2 booking lifecycle and the subsequent Time Bridge, authentication and landing checks are recorded separately; see [verification](docs/VERIFICATION.md) for their exact scope. No physical-phone test or public deployment is claimed.

## Run locally

Requirements: Python 3.13+ and Node.js 22+. From the repository root on Windows:

```powershell
powershell -ExecutionPolicy Bypass -File setup.ps1
.venv/Scripts/python.exe scripts/dev.py
```

Setup installs the locked dependencies and creates `.env` from `.env.example` if it does not exist. Open the Local URL printed by Vite. `Ctrl+C` stops the frontend, API and worker started by the script.

On macOS/Linux:

```bash
cp .env.example .env
python3 -m venv .venv
.venv/bin/python -m pip install -r backend/requirements.lock.txt
npm --prefix frontend ci
.venv/bin/python scripts/dev.py
```

Keep an existing `.env` instead of copying over it. URLs and ports are configured there. Local SQLite data persists in `backend/data`; restarting does not reset it.

### Enable Claude

Set `ANTHROPIC_API_KEY` and `ANTHROPIC_MODEL` in the server-side `.env`, then restart the API. The tested model is `claude-sonnet-5-5`; it must be available to your Anthropic account. `ANTHROPIC_BASE_URL` selects the provider endpoint.

The browser never receives the API key. Without Claude configuration, exchanges still work and AI requests return an explicit configuration error. There is no simulated model fallback.

## Run in Docker

Start Docker Desktop or Docker Engine with Compose. Create `.env` from `.env.example`, then set a unique alphanumeric `POSTGRES_PASSWORD`. Add Claude settings if needed.

```bash
docker compose up --build -d
docker compose ps
docker compose logs --tail 50 api
```

Open localhost at the `WEB_PORT` configured in `.env`. Compose runs Nginx, FastAPI, a worker and PostgreSQL. Only the web service publishes a port. The API trusts forwarded client addresses inside this isolated topology; Nginx replaces the incoming forwarding headers.

The named PostgreSQL volume persists across `docker compose down`. Removing volumes with `-v` deletes that data.

Public hosting requires HTTPS termination, `COOKIE_SECURE=true`, the correct `ALLOWED_ORIGINS`, and operational backups. This repository does not configure a public domain or TLS, and no live deployment is currently claimed.

## Start a real community

Public registration always creates a normal member with zero FH. Founder roles are created through the operator CLI; a browser request cannot choose that role.

For a local Windows installation:

```powershell
$founderName = Read-Host 'Actual founder name'
$founderEmail = Read-Host 'Actual founder email'
Push-Location backend
try {
    ../.venv/Scripts/python.exe -m app.bootstrap --name $founderName --email $founderEmail --role founder
} finally {
    Pop-Location
}
```

For Docker, use the same name/email prompts, then:

```powershell
docker compose exec api python -m app.bootstrap --name $founderName --email $founderEmail --role founder
```

The password is entered privately. The CLI refuses to overwrite an existing account and does not grant hours.

Repeat for **two different accountable founders**. One founder publishes a session pledged to the fund; another moderator approves it. A founder can then publish a community task within the available backing. A member claims it, submits evidence, and earns FH only after two distinct founders approve the result. A person cannot approve their own service or their own submitted work.

A pledge is a recorded commitment to provide a service, not independent proof that the founder will perform it. Operating the pilot requires real founders and moderators.

## How FH works

```text
FH = round_half_up((minutes / 60) × [1 + 0.25 × skill + 0.25 × max(mental, physical)], 2)
```

Duration is 15–480 minutes in 15-minute steps. Each score is 0, 1 or 2, producing a base rate of 1–2 FH per hour. These coefficients are provisional community rules, not a scientifically validated measure of a person's value. Advanced skill claims require a work example and moderator review.

FH are stored as integer hundredths. A booking snapshots the agreed scope, amount and rule version. Reservation reduces the available balance without paying the provider. Dual completion settles once; eligible cancellation returns the hold. Ordinary wallets cannot go below zero.

Fund debt plus reserved tasks is bounded by both the configured limit (50 FH by default) and approved remaining founder commitments. A completed pledged founder session repays fund debt. A partially paid pledged session leaves a reduced remaining commitment. FH cannot be purchased or withdrawn as money.

## When something goes wrong

- An unanswered request releases its hold after the scheduled start plus 15 minutes.
- No-show reports open a case; they do not automatically assign blame or pay either party.
- A dispute freezes the relevant booking amount. An independent moderator reviews scope, messages and private evidence before splitting the reserved amount.
- A missing second completion confirmation enters review after 48 hours. The worker also escalates overdue started/confirmed exchanges instead of automatically paying.
- An appeal is available within seven days and requires a different independent moderator. Corrections use new ledger entries and cannot overdraw a wallet; unavailable funds can leave an appeal pending.
- An unsubmitted community task returns to the pool after its configured claim deadline (168 hours by default). Submitted work stays for human review.
- Reviews require a settled exchange and are hidden until both parties submit or 14 days pass. Blocking prevents new contact and exchanges; dispute evidence can still reach a moderator.

This is an adult, low-risk pilot for online help or public-place meetings. Moderation is not real identity verification, a skill certification or a safety guarantee. The app does not dispatch emergency services.

## Architecture

```text
React + TypeScript + Motion
           │ same-origin /api, session + CSRF
         Nginx
           │
        FastAPI ───── Anthropic SDK / Claude
           │              read-only tools
      PostgreSQL
           │
     expiry/review worker
```

| Source | Responsibility |
| --- | --- |
| `frontend/src/App.tsx`, `Auth.tsx`, `pages.tsx` | Application navigation, guided authentication and connected workflows |
| `frontend/src/i18n.tsx`, `locales/` | EN/KK/RU presentation and persisted language choice |
| `backend/app/main.py` | API routes and access rules |
| `backend/app/services.py`, `pricing.py` | State transitions, journal entries and the shared formula |
| `backend/app/agent.py` | Bounded, scoped Claude tools and validated output |
| `backend/app/audit.py` | Read-only ledger, wallet, hold and fund integrity checks |

Wallet-changing operations use a database serialization point and idempotency records. Passwords use scrypt, session tokens are stored hashed, and writes validate CSRF and origin. SQLite is the convenient local mode; Compose uses PostgreSQL.

Claude can inspect the current member's balance and search eligible services/tasks. It cannot transfer FH, book, approve skills or read other members' messages. Returned IDs and prices are rechecked server-side. An invalid model result is rejected rather than presented as a valid quote.

## Test and inspect

From the repository root on Windows:

```powershell
Push-Location backend
try {
    ../.venv/Scripts/python.exe -m pytest -q
    ../.venv/Scripts/python.exe -m app.audit
} finally {
    Pop-Location
}
npm --prefix frontend run build
```

The audit command inspects the configured application database; initialize it by starting the app first. It prints JSON and exits 0 for a clean audit, 1 for violations or 2 for a database read failure. It does not repair records. Docker equivalent:

```bash
docker compose exec api python -m app.audit
```

Automated tests use isolated data. The latest backend run passed **75 tests** in 37.29 seconds; an earlier 18-test core run also passed against real PostgreSQL in isolated schemas. Do not read this as 75 PostgreSQL tests. A real Claude plan retrieved an approved 1 FH offer within the member's budget, retained an explicit unverified-skill caveat, and recorded five tool-trace entries. Details, Docker/browser checks and the distinction between the v1 E2E flow and v2 verification are in [VERIFICATION.md](docs/VERIFICATION.md).

## Design and provenance

Fwd is an original hourglass guide with contextual poses. The v2 interface uses orange and neutral surfaces, Bricolage Grotesque for Latin display text, and Onest for the interface and Cyrillic/Kazakh headings. Fonts are self-hosted; icons come from Lucide. Motion respects reduced-motion preferences. People photographs and fabricated testimonials are not used.

The concept comes from the author's PAY IT FWD presentation and report. Simulated academic interviews/sprints are not presented as real adoption, investment or pilot outcomes. Asset-generation records are in [ASSETS.md](docs/ASSETS.md).

## Hackathon evidence

Most application implementation was completed with Codex under the author's direction. A real **Claude Code CLI** session contributed the financial auditor and its tests. Claude also runs inside the product through the Anthropic API. These are different contributions; see [CLAUDE_CODE.md](docs/CLAUDE_CODE.md) for exact scope and evidence.

The completed [77-second browser recording](docs/demo/pay-it-fwd-demo.mp4) shows a saved real Claude plan, a new booking/hold and settlement. Provider actions use a separate authenticated API context; customer actions use the UI. [DEMO.md](docs/DEMO.md) records the exact scope, file details and evaluation evidence.

The remaining pilot limits include unverified identities and skill claims, human moderation capacity, no production security audit, no physical-phone acceptance test, no public deployment, and no claim of proven real-world demand.

## Automatic hackathon demo data

The example configuration enables `DEMO_SEED=true`. On startup, the backend adds clearly marked synthetic data: 103 DEMO accounts, 180 varied offers in English, Russian and Kazakh, three founder service pledges (183 offers total), and up to 24 open community tasks. Ten categories cover learning, languages, creative work, digital help, career, household tasks, cooking, moving, repairs and wellbeing. All wallets start at zero. There are no fabricated reviews or issued FH. The tasks reserve 12 FH against 48 FH of explicitly simulated founder commitments; an existing fund is never allowed to exceed its actual configured capacity.

Practical examples include meal preparation, light cargo, packing, luggage handling, sewing, plant care, small repairs, mathematics and nonmedical relaxation. Each listing defines a concrete deliverable and boundaries in its language. Physical meetings use agreed public or shared premises; this version does not arrange private-home visits. Demo listings do not establish professional qualifications, insurance or verified storage facilities.

Seeding is transactional and idempotent: restarting does not duplicate entries or overwrite existing accounts, passwords, balances or edited content. Set `DEMO_SEED=false` to disable future seeding; this does not delete existing records. Use a separate clean database for a real pilot.

For interactive jury evaluation, set your own `DEMO_PASSWORD` in the ignored `.env` **before the first seeded startup**. The demo founders are `founder1@demo.payitfwd.invalid`, `founder2@demo.payitfwd.invalid` and `founder3@demo.payitfwd.invalid`. The first two can independently approve a submitted task in separate sessions. Never publish the password. If it is absent, a cryptographically random unknown password is hashed for these accounts; no password is printed or saved. Visitors can still register their own zero-balance account and browse or claim tasks. For an already seeded installation without a known password, create separate real founder accounts using the bootstrap command rather than changing existing seed credentials.

These records are test fixtures for a hackathon, not evidence of real customers, verified expertise, completed work or community adoption. Automated tests explicitly disable startup seeding.
