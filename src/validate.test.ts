import test from "node:test";
import assert from "node:assert/strict";
import { isValidCaseUpdate } from "./validate";

const VALID_CASE = `# Case: The Vesper
skin: vesper

## Clues
- [A1-01] SENSOR day 14,611: residual 0.31 s.

## Proven
- (pending)

## Open questions
- Is the sensor wrong?`;

test("accepts a complete case.md with all required sections", () => {
    assert.ok(isValidCaseUpdate(VALID_CASE));
});

test("rejects empty or whitespace-only content", () => {
    assert.ok(!isValidCaseUpdate("   "));
});

test("rejects a case.md missing a required section", () => {
    const missingProven = `# Case: The Vesper\n## Clues\n- [A1-01]\n## Open questions\n- ?`;
    assert.ok(!isValidCaseUpdate(missingProven));
});
