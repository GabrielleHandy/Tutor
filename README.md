# Tutor

A standalone TypeScript CLI agent that watches a separate project directory, sends saved files to Claude with a modular system prompt, updates persistent case state via Anthropic tool use, and prints one focused review and next task.

## Architecture

```text
watch.ts (fs.watch, 300ms debounce, in-flight lock + pending Set, atomic case.md writes)
   │
   ▼
prompt.ts (parallel Promise.all assembly: skin + teaching-rules.md + case.md)
   │
   ▼
llm.ts (Anthropic Messages API, update_case tool_use/tool_result handshake, token telemetry)
   │
   ▼
validate.ts (pure output guardrails verified with node:test)
```

## Key Engineering Decisions

- **Decoupled watcher:** Never lives inside or imports from the project it watches.
- **Manual tool-use handshake:** Uses `@anthropic-ai/sdk` directly with runtime validation of `unknown` tool inputs and a conditional `tool_result` follow-up call.
- **Concurrency & atomic persistence:** Combines per-file debouncing (300ms) with an in-flight lock + deduplicated `pending` Set and `writeFile` → `rename` atomic swaps for `case.md`.
- **Output guardrails:** Validates required markdown sections in `src/validate.ts` before writing model output to disk.

## Usage

```bash
npm install
# Set ANTHROPIC_API_KEY in your environment
npx tsx src/watch.ts <path-to-watched-project>
```

## Checks

```bash
npm test
npm run typecheck
```

## Roadmap

- **Sprint 1 (Done):** Debounced watcher, modular prompt assembly, tool-use `case.md` updates, concurrency guard + `pending` queue, output guardrails, unit tests, token telemetry.
- **Sprint 2 (Done):** Automated prompt/tool eval suite (`npm run eval`, 3/3 pass incl. prompt-injection defense), API retries & timeouts, `is_error` tool-failure reporting.
- **Sprint 3:** RAG from scratch (repo chunking, embeddings, in-memory cosine similarity, cross-file context injection).
- **Sprint 4:** Vector DB integration and retrieval benchmarks on a multi-file corpus.
