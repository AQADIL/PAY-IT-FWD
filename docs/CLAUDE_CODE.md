# Claude Code contribution

Claude Code was used for a specific, inspectable engineering task. Codex was also used for implementation, integration and verification under the author's direction. This record distinguishes the inspected Claude Code task from runtime Claude API features and other development work.

## Observed session

- CLI: Claude Code 2.1.263.
- Outcome: successful result, 9 turns, reported API cost $0.904108.
- Scope: read the existing models, services, database and pricing modules; write only `app/audit.py` and `tests/test_audit.py` in an isolated working copy.
- Available tools for this run: Read, Write and Edit. Shell/network tools were not enabled.
- Integration: the two shipped files were compared with the generated files and had matching SHA-256 hashes before documentation.

The invocation used `--bare`, `--print`, JSON output, the configured `ANTHROPIC_MODEL`, a $2.50 maximum budget, `--tools Read,Write,Edit`, `--allowedTools Read,Write,Edit`, `--permission-mode acceptEdits` and hooks disabled for that isolated task. Credentials were supplied through server environment variables and are not part of this repository.

## Three concrete examples from that task

### 1. A financial integrity auditor

Claude Code implemented `audit_ledger` in [audit.py](../backend/app/audit.py). It checks the global journal sum and individual operations, reconciles each wallet with journal entries, verifies active booking holds, reconciles fund reserves with tasks, and checks debt/reserves against both the configured limit and founder backing. It also detects missing expected records and unknown ledger accounts.

The output contains violation codes, resource IDs and explanations. It avoids copying names, emails or evidence into the report. The auditor does not issue transfers or attempt repairs.

### 2. Stable read-only snapshots and an operator CLI

The same generated module handles PostgreSQL `REPEATABLE READ` with a read-only transaction and an explicit SQLite read transaction. It avoids calling the application's write-based state lock. The CLI prints JSON, returns distinct clean/violation/database-error exit codes, and does not leak driver connection details on failure.

This matters because a collection of separate reads under PostgreSQL's usual `READ COMMITTED` behavior could observe different moments while a transfer is happening and report false drift.

### 3. Independent corruption and CLI tests

Claude Code generated [test_audit.py](../backend/tests/test_audit.py), containing 17 tests with isolated fixtures. They check valid state, deliberately corrupted operation sums and wallets, unknown accounts, mismatched holds/reserves, limits/backing, missing records, non-mutation, snapshot cleanup and CLI exit codes.

The session was explicitly instructed not to execute tests because its available tool scope excluded shell execution. The integration agent subsequently ran them: **17 passed**. They are included in the larger backend suite, not additional tests on top of its total.

## Claude inside the product is a separate use

`backend/app/agent.py` calls Anthropic through the official Python SDK for a scoped help plan and a proposed skill/load assessment. Real `claude-sonnet-5-5` plan and quote calls succeeded in EN/KK/RU. Those runtime calls demonstrate product integration; they are not evidence that Claude Code authored the rest of the application.

This record claims the bounded contribution above. It does not claim independent security certification, an autonomous production audit, or that every test and interface file was authored by Claude Code.
