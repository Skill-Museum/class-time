import { test } from "node:test";
import assert from "node:assert/strict";
import { getStatus, totalDuration } from "./helpers.js";

const at = (h, m) => new Date(2026, 0, 1, h, m);
const slots = [
    { start: "14:00", end: "16:00" },
    { start: "08:00", end: "10:30" },
];

test("getStatus", () => {
    assert.deepEqual(getStatus(slots, at(7, 0)), { state: "free", until: null, next: "08:00" });
    assert.deepEqual(getStatus(slots, at(9, 0)), { state: "in-class", until: "10:30", next: "14:00" });
    assert.deepEqual(getStatus(slots, at(10, 30)), { state: "free", until: null, next: "14:00" });
    assert.deepEqual(getStatus(slots, at(16, 0)), { state: "done", until: null, next: null });
    assert.deepEqual(getStatus([], at(9, 0)), { state: "done", until: null, next: null });
});

test("totalDuration skips gaps", () => {
    assert.equal(totalDuration(slots), "4h 30m");
    assert.equal(totalDuration([{ start: "08:00", end: "08:45" }]), "45m");
    assert.equal(totalDuration([]), "");
});

import { sharedFreeGaps, minutesUntil, formatMinutes } from "./helpers.js";

test("formatMinutes", () => {
    assert.equal(formatMinutes(0), "");
    assert.equal(formatMinutes(45), "45m");
    assert.equal(formatMinutes(60), "1h");
    assert.equal(formatMinutes(90), "1h 30m");
});

test("minutesUntil", () => {
    assert.equal(minutesUntil("10:00", at(9, 15)), 45);
    assert.equal(minutesUntil("09:00", at(9, 15)), -15);
});

test("sharedFreeGaps", () => {
    const S = (a, b) => ({ start: a, end: b });
    assert.deepEqual(sharedFreeGaps([], 360, 600), [{ start: 360, end: 600 }]);
    // overlapping across members + gap at start and end
    assert.deepEqual(
        sharedFreeGaps([[S("07:00", "09:00")], [S("08:00", "10:00")]], 360, 720),
        [{ start: 360, end: 420 }, { start: 600, end: 720 }],
    );
    // back-to-back leaves no gap; slots cover whole range
    assert.deepEqual(sharedFreeGaps([[S("06:00", "08:00"), S("08:00", "10:00")]], 360, 600), []);
});

import { formatRange } from "./helpers.js";

test("formatRange", () => {
    assert.equal(formatRange("07:00", "08:30"), "7:00–8:30 AM");
    assert.equal(formatRange("11:00", "13:00"), "11:00 AM–1:00 PM");
    assert.equal(formatRange("14:00", "16:00"), "2:00–4:00 PM");
});
