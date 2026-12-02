# Independent source review

The source findings below were recorded during v1. The orange/neutral v2 redesign and EN/KK/RU rollout followed them. The final section records a separate completed v2 browser acceptance pass; see `VERIFICATION.md` for its full testing boundary.

Reviewed on 2026-12-02 against the product contract and current frontend/backend source. This was an independent code review, not a browser or physical-device test. The root agent owns runtime verification in `VERIFICATION.md`.

## Findings and verification

| Finding | Severity | Current evidence |
| --- | --- | --- |
| The second party lost its completion action after the first confirmation. | P1 | Fixed in source: `BookingDetail` includes `awaiting_confirmation` for completion and dispute controls; the status has a Russian label. |
| Submitted private evidence was not displayed to the deciding moderator. | P1 | Fixed in source: `ModerationDecision` renders `evidence` events with author and timestamp, plus the remaining event timeline. |
| Location-level Nginx cache headers suppressed inherited security headers. | P1 | Fixed in source: a top-level URI map selects cache policy, and every `add_header` remains at server level. Verify actual response headers in the container smoke test. |
| The reverse proxy made every visitor share the same login rate-limit address. | P2 | Fixed for the supplied topology: Compose trusts forwarded addresses on the unpublished API; Nginx overwrites forwarded client/protocol headers. This assumes the Compose network contains only trusted services. |
| An abandoned claimed community task could reserve backing indefinitely. | P2 | A configurable claim TTL and worker recovery are present in source. Submitted results remain for human review. Lifecycle behavior requires backend tests. |
| Small mobile input fonts and secondary text reduced readability. | P2 | Source now provides a 16px mobile input floor and larger core body/label rules. Actual wrapping, keyboard zoom and touch usability remain unverified. |
| Light secondary text missed the 4.5:1 contrast target. | P2 | The old color measured 4.37:1 on the page and 4.02:1 on the quiet surface. The token was darkened to `#62695f`; browser-computed states still require inspection. |
| Dialogs lacked an accessible name. | P2 | Fixed in source: each native dialog uses `useId()` and `aria-labelledby` tied to its heading. |
| Product brief still requested people photography after the user changed direction. | P2 | Corrected to original mascot artwork and contextual silhouettes. |

## Positive checks

API calls use one same-origin client and propagate genuine errors. Offer, task, booking, wallet and moderation screens consume backend records. The examined UI does not ship fabricated users, balances, reviews or transactions. Authenticated role controls are paired with backend authorization. Privacy/rules are linked before registration. Theme and reduced-motion handling are present. Small mascots and the main raster follow the user's revised direction.

## V1 source-review verdict

The two identified lifecycle/moderation integration blockers were corrected in the reviewed source. That review was source-only and did not itself establish visual acceptance. The later v2 evidence is recorded below rather than retroactively treating the source review as a browser test.

## V2 browser acceptance

The separate v2 browser E2E run passed two-step registration, a zero-hour wallet, mobile navigation/profile persistence, community task submission and two founder approvals, the three-step offer wizard, independent moderation, reservation, acceptance, dual start and dual completion. A 1 FH exchange settled once and left no held FH. No JavaScript errors were recorded.

Nine authenticated captures at the tested 1440px desktop or 390px mobile viewport showed no horizontal overflow, including light/dark screens. Landing checks also showed no horizontal overflow across EN/KK/RU at 320, 390, 768 and 1366px: twelve combinations.

Normal scrolling reached all three story stages. Reduced motion used its relative-layout fallback. Authentication retained entered email across mode changes, password masking and the mascot response worked, and Escape closed the rules dialog. The field/hint accessible-name issue was fixed before the successful full registration test.

**Verdict:** the defined v2 lifecycle and responsive/interaction checks passed. This is a bounded acceptance result, not an exhaustive accessibility audit or physical-phone test. Public deployment, production security assurance, identity checks and real moderator operations remain outside this review.
