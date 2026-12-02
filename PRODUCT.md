# PAY IT FWD

## Product
Adults exchange useful services using earned Forward Hours. A normal wallet begins at zero. A founder-backed community fund can reserve and owe at most 50 FH. Tasks require two distinct founder approvals. Quotes use 15-minute steps and ROUND_HALF_UP(t * (1 + .25*S + .25*max(C,P)), 2). S,C,P each 0..2. Holds, settlement, cancellation, disputes, human moderation and an AI earn-to-spend planner are the core product. Claims in prior academic reports are simulated, not live customer evidence.

## Implementation contract
Project root is this directory. React + TypeScript + Vite + Motion frontend in frontend/. FastAPI + SQLAlchemy backend in backend/. PostgreSQL in Compose and SQLite for convenient local evaluation. All configurable URLs, ports and secrets via environment. Local-only delivery. The explicitly enabled hackathon demo seeds clearly labeled synthetic accounts, offers and backed community tasks; these are not real adoption or completed work. There are no fabricated reviews or wallet credits. Disable DEMO_SEED and use a clean database for a real community. English by default, with Kazakh and Russian choices; API responses and Claude language follow the selected locale. User-authored content is not automatically translated. No API key ever in browser/build/repository. Own category and policy copy may be static; transactional data from API.

## API v1 (all under /api)
Cookie sessions with CSRF/Origin validation for writes. JSON errors {detail:string}. IDs strings. FH values JSON decimal strings; UI formats them.
GET /health -> {status, ai_configured}
GET /config -> {categories:[{id,label}], community_name, fund_limit_fh, quote_rule_version}
POST /auth/register {name,email,password,adult_confirmed:true} -> user
POST /auth/login {email,password} -> user
POST /auth/logout -> {ok:true}
GET /auth/me -> {id,name,email,role,skills,bio,city,available_fh,held_fh}
PATCH /profile {skills,bio,city,name} -> user
GET /offers?q=&category= -> [{id,title,description,category,provider_id,provider_name,minutes,skill,mental,physical,price_fh,status,mode,city,availability,evidence_url}]
POST /offers {title,description,category,minutes,skill,mental,physical,mode,city,availability,evidence_url} -> offer (pending review)
POST /quotes/preview {minutes,skill,mental,physical} -> {price_fh,rate_fh,rule_version,breakdown}
GET /bookings -> [booking]
POST /bookings {offer_id,scheduled_at,idempotency_key} -> booking
GET /bookings/{id} -> {all booking fields,messages:[],events:[]}
POST /bookings/{id}/action {action:accept|start|complete|cancel|dispute|no_show,reason?,idempotency_key} -> booking
POST /bookings/{id}/messages {text} -> message
POST /bookings/{id}/review {rating:1..5,text} -> review
GET /wallet -> {available_fh,held_fh,entries:[]}
GET /community/tasks -> [task]
POST /community/tasks/{id}/claim -> task
POST /community/tasks/{id}/submit {evidence} -> task
GET /moderation -> {offers:[],disputes:[],tasks:[],fund:{debt_fh,reserved_fh,limit_fh}}
POST /moderation/offers/{id} {approve:boolean,reason} -> offer
POST /moderation/bookings/{id} {provider_fh,reason} -> booking
POST /moderation/tasks {title,description,minutes,skill,mental,physical} -> task
POST /moderation/tasks/{id}/approve -> task
POST /agent/plan {goal,skills?,deadline?} -> {summary,steps:[{title,description,offer_id?,task_id?,fh?,status}],constraints:[],trace:[{tool,summary}],provider,model}
GET /agent/plans -> saved own plans
POST /agent/quote {description,minutes} -> structured proposal only

Booking fields id,offer_id,title,customer_id,provider_id,customer_name,provider_name,price_fh,status,scheduled_at,customer_confirmed,provider_confirmed,created_at,reason. Provider accepts before hold created? Chosen rule: booking creation reserves customer funds immediately, status requested. Provider acceptance -> confirmed. Cancel before start releases. start must record both consent before in_progress. Complete dual confirmation settles once. Dispute/no_show freezes only order amount; settlement review authorized moderator independent of parties. No-show after scheduled +15min. No automated blame or payments.

Ledger invariant sum posted credits/debits zero including fund. Own transfer prohibited. integer hundredths. Immutable journal. DB atomic guards/concurrency. Roles member,moderator,founder. Founder includes moderator permission. Bootstrap founders via local CLI, never public role field. Bounded server sessions and passwords scrypt/argon2. File evidence URL initially allowed http/https only and never automatically fetched. General feedback no false verification badges.

## Design brief
High-craft humane contemporary service exchange. The current v2 world uses off-white/ink neutrals, orange accents and neutral charcoal dark surfaces. Original cartoon mascot Fwd takes the form of an hourglass passing time onward. Generated character illustrations support the landing, guided registration and goal planning; consistent SVG poses provide contextual guidance and empty states. Do not use photographs of people. Light and dark, reduced motion, mobile bottom navigation, desktop rail/topbar. Landing scrollytelling and the real public quote calculator are separated from efficient authenticated tasks. Registration uses a two-step guide. Every route needs empty/loading/error/success states. No fake service data, statistics or testimonials for decoration. Empty states encourage actual first contributions. The authenticated shell exposes member and authorized moderation workflows. Avoid excess pills/cards and gradient headings. Typography supports all three locales, with generous headings and tabular FH. No dead buttons.


## Time Bridge and first contributions

Time Bridge is a read-only route from the current wallet to a selected eligible service. It calculates the FH gap in integer units and chooses a combination of available community tasks that minimizes stated work minutes, then excess FH. It uses a bounded 0/1 dynamic program (200 tasks, 100 FH search ceiling) and discloses when its search is incomplete. Claimed work is not earned balance. Work is sequential, approval wait is not counted as work time, and recommendations reserve neither tasks nor services.

The fund panel shows actual remaining approved founder service backing, issued obligations, task reservations and available headroom. No sign-up credits or cash conversion were added. Founders' service promises are recorded obligations, not insurance. Missing backing or tasks produces an honest launch state.

Claude can propose one small online service from member-stated skills. Its structured output is validated, its duration and FH are checked by the server, and the person edits the draft before explicitly submitting it for independent moderation. Draft generation cannot issue FH, change roles, certify skills or publish a service.

## Practical service categories

The catalogue supports learning, languages, creative work, digital help, career, household help, cooking, moving/storage, small repairs and non-medical wellbeing. Category IDs are shared by publishing validation and AI search, and their labels are localized through the configuration endpoint. Physical sessions use the existing public-place mode: shared kitchens, workshops, studios and agreed public handover points. Private-home access, insurance and professional certification are not implemented claims. Scope must identify the actual deliverable and exclusions. Medical treatment, gas, live electrical work and other hazardous jobs remain outside the pilot. The online AI draft helper can propose planning or guidance in practical categories; it does not silently turn an online offer into physical service delivery.
