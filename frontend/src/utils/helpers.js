// Logo hues, darkened where needed so white initials/labels pass WCAG AA (>= 4.5:1)
const MEMBER_COLORS = [
    "#9d4587", // plum
    "#5a6aa9", // indigo
    "#ba5653", // coral
    "#0f7a50", // teal
    "#0b6f9c", // sky
    "#8a6a10", // yellow
    "#a8641d", // orange
];

// Colours handed out in data order so members don't share one (until > 7 members)
const assigned = new Map();
export function assignMemberColors(interns = []) {
    assigned.clear();
    interns.forEach((m, i) => assigned.set(m.id, MEMBER_COLORS[i % MEMBER_COLORS.length]));
}

// Stable colour per member id, picked from the logo palette
export function memberColor(id = "") {
    if (assigned.has(id)) return assigned.get(id);
    let hash = 0;
    for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) | 0;
    return MEMBER_COLORS[Math.abs(hash) % MEMBER_COLORS.length];
}

// Initials from full name, up to 2 chars
export function getInitials(name = "") {
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0].toUpperCase())
        .join("");
}

// ("07:00","08:30") -> "7:00–8:30 AM"; keeps both periods when they differ
export function formatRange(start, end) {
    const a = formatTime(start);
    const b = formatTime(end);
    return a.slice(-2) === b.slice(-2) ? `${a.slice(0, -3)}–${b}` : `${a}–${b}`;
}

// "09:00" -> "9:00 AM"
export function formatTime(t = "") {
    const [h, m] = t.split(":").map(Number);
    if (isNaN(h)) return t;
    const period = h < 12 ? "AM" : "PM";
    const hour = h % 12 || 12;
    return `${hour}:${String(m).padStart(2, "0")} ${period}`;
}

// 90 -> "1h 30m", 45 -> "45m", 0 -> ""
export function formatMinutes(mins) {
    if (!(mins > 0)) return "";
    const h = Math.floor(mins / 60);
    const m = Math.round(mins % 60);
    if (h === 0) return `${m}m`;
    if (m === 0) return `${h}h`;
    return `${h}h ${m}m`;
}

// Duration string e.g. "2h 30m"
export function duration(start, end) {
    return formatMinutes(toMinutes(end) - toMinutes(start));
}

// Today's day-of-week string, e.g. "wednesday"
export function todayKey() {
    return new Date()
        .toLocaleDateString("en-US", { weekday: "long" })
        .toLowerCase();
}

// Array of ordered week days starting Sunday
export const DAYS = [
    "sunday",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
];

export const DAY_LABELS = {
    sunday: "Sun",
    monday: "Mon",
    tuesday: "Tue",
    wednesday: "Wed",
    thursday: "Thu",
    friday: "Fri",
    saturday: "Sat",
};

export const DEPT_COLORS = {
    Robotics: {
        bg: "bg-logo-sky/15",
        text: "text-[#075a80] dark:text-[#7dd3f5]",
        border: "border-logo-sky/40",
        active: "bg-[#0b6f9c] text-white border-[#0b6f9c]",
    },
    "Robotic AI": {
        bg: "bg-logo-plum/15",
        text: "text-brand-800 dark:text-brand-300",
        border: "border-logo-plum/40",
        active: "bg-brand-600 text-white border-brand-600",
    },
    Development: {
        bg: "bg-logo-teal/15",
        text: "text-[#0b5e3d] dark:text-[#7fd3ab]",
        border: "border-logo-teal/40",
        active: "bg-[#0f7a50] text-white border-[#0f7a50]",
    },
};

const DEFAULT_DEPT_STYLE = {
    bg: "bg-slate-500/15 dark:bg-slate-500/20",
    text: "text-slate-800 dark:text-slate-300",
    border: "border-slate-500/30",
    active: "bg-slate-700 dark:bg-brand-600 text-white border-slate-600 dark:border-brand-600",
};

export function deptStyle(dept) {
    return DEPT_COLORS[dept] || DEFAULT_DEPT_STYLE;
}

// Sum of real slot lengths (gaps between slots are not counted)
export function totalDuration(slots = []) {
    return formatMinutes(
        slots.reduce((acc, s) => acc + Math.max(0, toMinutes(s.end) - toMinutes(s.start)), 0),
    );
}

export function toMinutes(t = "") {
    const [h, m] = t.split(":").map(Number);
    return h * 60 + (m || 0);
}

const nowMinutes = (nowObj) => nowObj.getHours() * 60 + nowObj.getMinutes();

// Minutes from now until "HH:MM" today (negative if already past)
export function minutesUntil(hhmm, nowObj) {
    return toMinutes(hhmm) - nowMinutes(nowObj);
}

// Stretches in [startMin, endMin] where nobody in slotLists has a class
export function sharedFreeGaps(slotLists = [], startMin, endMin) {
    const busy = slotLists
        .flat()
        .map((s) => [toMinutes(s.start), toMinutes(s.end)])
        .sort((a, b) => a[0] - b[0]);
    const gaps = [];
    let cursor = startMin;
    for (const [s, e] of busy) {
        if (s > cursor) gaps.push({ start: cursor, end: Math.min(s, endMin) });
        cursor = Math.max(cursor, e);
        if (cursor >= endMin) break;
    }
    if (cursor < endMin) gaps.push({ start: cursor, end: endMin });
    return gaps.filter((g) => g.end > g.start);
}

// Status of a member today: in a class, free (maybe with a next class), or done for the day.
// until = end of current slot, next = start of next slot (both "HH:MM" or null)
export function getStatus(slots = [], nowObj) {
    const cur = nowMinutes(nowObj);
    const sorted = [...slots].sort((a, b) => toMinutes(a.start) - toMinutes(b.start));
    const live = sorted.find(
        (s) => cur >= toMinutes(s.start) && cur < toMinutes(s.end),
    );
    const next = sorted.find((s) => toMinutes(s.start) > cur);
    if (live) return { state: "in-class", until: live.end, next: next?.start ?? null };
    if (next) return { state: "free", until: null, next: next.start };
    return { state: "done", until: null, next: null };
}

export function isSlotPast(slot, nowObj) {
    return toMinutes(slot.end) <= nowMinutes(nowObj);
}

// Check if current Date (nowObj) falls between "09:00" and "12:00"
export function isSlotLive(startStr, endStr, nowObj) {
    if (!startStr || !endStr || !nowObj) return false;

    const currentTotalMins = nowObj.getHours() * 60 + nowObj.getMinutes();

    const [sh, sm] = startStr.split(":").map(Number);
    const startTotalMins = sh * 60 + sm;

    const [eh, em] = endStr.split(":").map(Number);
    const endTotalMins = eh * 60 + em;

    return (
        currentTotalMins >= startTotalMins && currentTotalMins < endTotalMins
    );
}
