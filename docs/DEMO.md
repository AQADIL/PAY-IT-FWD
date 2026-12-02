# Recorded demo — v3

[Watch the 112-second PAY IT FWD walkthrough](demo/pay-it-fwd-demo-v3.mp4)

[Public video file](https://raw.githubusercontent.com/AQADIL/PAY-IT-FWD/main/docs/demo/pay-it-fwd-demo-v3.mp4)

The completed file is **112.000 seconds**, **1440 × 1000**, H.264 video and AAC audio, **8,748,748 bytes**. It includes English neural narration, restrained sound effects, a visible cursor, edited transitions and English captions in a dedicated 120-pixel strip below the interface. A permanent **DEMO · SAMPLE DATA** label identifies the recording throughout.

This is actual browser footage of the isolated QA application. Catalogue entries and service delivery are demonstration data, not real customer activity. UI recordings are edited and their timing is adjusted; waiting for the AI response is shortened. No AI answer or wallet balance was fabricated for the recording.

## What the recording shows

| Time | Recorded content |
| --- | --- |
| 00:00–00:14 | The landing and the animated 3D hourglass explaining how help moves forward. |
| 00:14–00:29 | Ten catalogue categories, generated Fwd illustrations, a cooking search, and an actual offer's scope and price. |
| 00:29–00:48 | A new QA member with zero FH selects a real catalogue destination in Time Bridge and sees an earning route. |
| 00:48–01:10 | An actual Claude API request produces a meal-planning offer draft. The title is edited in the real offer wizard; the draft is not published. |
| 01:10–01:26 | An existing completed sample exchange is opened. The narration distinguishes that historical result from a live service delivery. |
| 01:26–01:42 | The existing demonstration member's actual wallet and ledger: 2 available FH and 0 held FH. This is a separate account from the zero-balance Bridge example. |
| 01:42–01:52 | The Breakthrough track, original concept credit to Akadil, and separate Claude Code and Claude API contributions. |

The end card credits **Claude Code: financial auditor + 17 tests** and **Claude API: plans, quotes, offer drafts**. Their evidence is described in [CLAUDE_CODE.md](CLAUDE_CODE.md). Full exchange lifecycle checks, including reservations, approvals and settlement, are documented in [VERIFICATION.md](VERIFICATION.md).

## Verification

`ffprobe` confirmed the duration, resolution and H.264/AAC streams. Representative encoded frames at 22, 38, 60, 78, 94 and 108 seconds were inspected. The cursor and interactions remain visible; subtitles occupy their own strip rather than covering controls. The recorded offer-draft request returned HTTP 200 with a concrete editable draft.

The earlier [76.9-second silent lifecycle recording](demo/pay-it-fwd-demo.mp4) is retained as an archive. The v3 file is the current submission walkthrough.

Use the organizer repository as the submission source and the public personal repository as its mirror. The video demonstrates a local application; it does not claim a public application deployment, verified service providers, insurance or real customer adoption. No numerical judging weights are asserted here.
