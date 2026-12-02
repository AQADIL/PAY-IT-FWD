# Recorded demo — v2

[Watch PAY IT FWD — 77-second demo](demo/pay-it-fwd-demo.mp4)

This earlier recording predates Time Bridge, the 3D hourglass and the latest authentication transitions. It documents the v2 lifecycle. No new recording was made for the subsequent revision.

The completed file is `docs/demo/pay-it-fwd-demo.mp4`: **76.933333 seconds**, 1440 × 1010, H.264, 3,260,415 bytes. It has English on-screen captions and no audio track.

This is an actual browser recording. A permanent label identifies isolated test accounts and simulated service delivery. It demonstrates application behavior, not a real person completing a service or real customer adoption.

## What the recording shows

1. The landing, scroll-driven exchange explanation, live quote calculator, Kazakh language choice and guided authentication.
2. An existing demonstration member's earned-hours journal and available 1 FH balance from the earlier E2E scenario.
3. A saved plan produced by an actual Claude API call, including the tool trace and the explicit caveat that the provider's design skills are unverified.
4. A new booking submitted through the customer UI, reserving 1 FH.
5. Provider acceptance/start/completion through a separately authenticated API context, with the corresponding state changes visible in the customer browser. The customer performs their start and completion actions through the UI.
6. The settled wallet with 0 available FH and 0 held FH, followed by rules and pilot limits.
7. Captions identifying Claude Code's auditor contribution, its 17 passing tests and the full 75-test backend run.

The model plan was generated and saved **before** the booking and recording; the video does not show a streamed live Claude response. The initial 1 FH was existing isolated test state, not a signup gift. The recording's second exchange consumes that remaining balance. The prior task approvals and earlier exchange are covered by the separate E2E record in [VERIFICATION.md](VERIFICATION.md).

## Verification

The encoded duration, dimensions, video codec and absence of an audio stream were checked with `ffprobe`. Representative frames at 8, 35, 55 and 73 seconds were inspected during recording verification. The app interactions remain visible beneath the English captions.

No credentials, provider headers or environment files are intended as demo content. The recording is not a physical-phone test or a production security audit.

## Evaluation evidence

| Criterion | Weight in the reviewed brief | Evidence in the project |
| --- | --- | --- |
| Functionality | 30 | The recording shows actual planning, reservation, state transitions and settlement. The E2E record additionally covers registration, backed earning, publishing and moderation. |
| Quality | 20 | Locked setup, transactional/concurrent-spend tests, real PostgreSQL testing and the read-only auditor. |
| Claude Code / new capabilities | 20 | Inspectable auditor, snapshot/CLI implementation and 17 generated tests; separately, real runtime Claude planning/quote integration. See [CLAUDE_CODE.md](CLAUDE_CODE.md). |
| Value | 15 | A concrete path from a useful contribution to needed help, with an explicit first-earnings mechanism. Real-world value remains a pilot hypothesis. |
| Video | 15 | A completed captioned recording under two minutes, with isolated-data and simulated-delivery disclosure. |

Use the organizer repository as the submission source and the personal repository as its mirror. A public deployment is not claimed; the local/Docker instructions remain available to judges.
