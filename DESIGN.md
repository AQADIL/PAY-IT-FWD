# PAY IT FWD design system — time and contribution

This records the implemented source after the orange/neutral redesign. It is a maintenance contract, not a claim that every screen has passed visual acceptance. The current rendered-check boundary is recorded in [VERIFICATION.md](docs/VERIFICATION.md).

## Voice and language

Explain the next useful action plainly. English is the default; Kazakh and Russian are explicit choices in the language control and persist in the browser. API messages and generated Claude responses follow the selected locale. User-authored content stays in its original language.

Use the terms help, exchange, reserved hours, result and dispute consistently. FH are earned internal exchange units, not cash, an investment or a measure of someone's worth. Balance, review and verification claims must come from actual server state.

## Identity

Fwd is an original cartoon hourglass guide. Large generated illustrations explain passing time onward, guide registration and accompany goal planning. Small code-native mascot poses respond to context: wave, guide, read, celebrate, sleep, think and rest. The mascot looks away while a password is being entered; it does not claim to improve password security.

The user rejected photographs of people. No people photography, invented testimonials or fake service records should be added to fill the design. Asset prompts and provenance belong in [ASSETS.md](docs/ASSETS.md).

## Palette

The source of truth is `frontend/src/style.css`; the landing uses `landing-v2.css` for its base composition and `landing-experience.css` for the pinned hourglass and FAQ.

| Role | Light | Dark |
| --- | --- | --- |
| Page | `#f7f7f5` | `#121212` |
| Surface | `#ffffff` | `#1c1c1c` |
| Quiet surface | `#ededeb` | `#282828` |
| Main text | `#181818` | `#f5f5f0` |
| Secondary text | `#686863` | `#b0b0aa` |
| Divider | `#d9d9d5` | `#3c3c3a` |
| Accent | `#ff6b35` | `#ff7848` |
| Accent surface | `#ffede5` | `#3a241c` |

Orange signals the principal action and the time-passing motif. Neutral surfaces keep dense application data readable. Success and failure also have explicit words/icons; color never carries the state alone. Dark mode uses neutral charcoal rather than green-tinted backgrounds.

## Typography

Onest Variable is the interface face and the display face for Kazakh/Russian. Bricolage Grotesque Variable supplies Latin display headings. Both are imported locally through Fontsource. Currency-like values use tabular numerals.

The landing uses large balanced headings with short body measures. The application uses smaller task headings, labeled fields and concise explanations. Mobile forms keep readable input sizes; long descriptions, evidence and translated text must wrap without clipping. Do not shrink important text merely to preserve a desktop composition.

## Surfaces

The landing leads with one clear promise and the mascot. A large Three.js glass hourglass follows four scroll stages: zero balance, contribution, confirmation and passing earned time onward. Sand levels are derived from a shared volume target; grains move with scroll progress. The chapter rail permits direct keyboard-accessible navigation. Reduced motion presents all four chapters in normal document flow. The old category ribbon is removed; actual configured categories appear in the FAQ. A public calculator calls the actual quote API as duration and score controls change; an unavailable server produces an error rather than a fabricated price. Time Bridge, trust and first-exchange questions lead into registration.

Authentication is a two-step registration guide: about you, then account protection and consent. Existing members have a separate login view. The form height and active tab morph through Motion shared layouts; outgoing panels become inert immediately and field values remain in controlled state. An orange curtain no longer covers the form. Language/theme choices remain available, passwords can be revealed deliberately, and consent links to exchange/data terms.

The signed-in desktop layout uses a navigation rail and top balance control. Mobile puts five primary destinations at the bottom, including Bridge. The desktop Time Bridge entry receives a restrained orange route motif and Fwd guide. Community earning remains reachable from Bridge, wallet and profile. Profile links expose rules, blocked users and the community/moderation routes available to that account. Ordinary member and moderator views must follow backend permissions.

Offer details show scope and a quoted amount before booking. Booking views retain the correct action during `awaiting_confirmation`. Moderation exposes private evidence to eligible reviewers before a decision. Wallet entries are real journal data; empty states invite a real first contribution.

## Motion

The hourglass bundle loads near the scene, pixel density is capped, off-screen rendering pauses and unchanged frames do not redraw. A non-WebGL fallback preserves the full text explanation. No model or external environment-map download is required.

Motion connects scroll position to the explanation and mascot stage, animates short route/result transitions, and supplies quiet control feedback. Transaction feedback remains immediate. Reduced-motion handling exists in Motion and CSS; no effect should delay a confirmation or hide a failure.

A scroll animation explains the loop; it does not imply a live balance increase. Illustrative hour tokens remain separate from the member wallet.

## Time Bridge

This is an operating surface, not a promotional dashboard. The wallet, selected service, gap, tasks and reserve values come from the authenticated API. An authored bridge connects the current balance to the desired service. The route can be ready, earn-first, shortfall, awaiting a target or unavailable pending fund review. Future earnings do not appear as spendable balance. A failed target request hides the previous route.

AI contribution drafting has one purpose: help a member articulate a modest service. The response opens an editable three-step publishing flow; it never publishes automatically. Do not imply that a draft proves expertise.

## Required states

Every connected operation needs loading, success and error states. Submit controls disable while pending. Empty data is an honest state. Native dialogs have an accessible heading and browser-managed modality. Close/escape behavior, focus restoration, both themes, all locales and mobile wrapping require rendered verification.

An AI plan is a proposal. The person chooses the action, and the server validates availability, IDs and FH again. A quote assistant does not certify skills. A moderation badge is not identity assurance.

## Maintenance

Keep `PRODUCT.md`, locale dictionaries and backend behavior consistent. Update tokens and consumers together. Preserve the no-people-photo direction, responsive navigation, genuine API data, reduced motion and explicit transaction states.

The earlier [source review](docs/DESIGN_REVIEW.md) remains useful as a record of v1 integration defects. It is not a visual acceptance report for this redesign.
