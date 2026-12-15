import { formatTime, formatMinutes, minutesUntil } from "../utils/helpers";

const TEXT = {
    "in-class": "text-red-700 dark:text-red-400",
    free: "text-emerald-700 dark:text-emerald-400",
    done: "text-slate-600 dark:text-slate-400",
    "free-day": "text-amber-700 dark:text-amber-400",
};
const BOX = {
    "in-class": "bg-red-500/10 border-red-500/25",
    free: "bg-emerald-500/10 border-emerald-500/25",
    done: "bg-slate-500/10 border-slate-500/20",
    "free-day": "bg-amber-500/10 border-amber-500/25",
};

function statusText(status, hasSlots, now) {
    const left = (t) => formatMinutes(minutesUntil(t, now));
    if (!hasSlots) return { key: "free-day", label: "Free all day" };
    if (status.state === "in-class")
        return { key: "in-class", label: `In class · until ${formatTime(status.until)}`, extra: `${left(status.until)} left` };
    if (status.state === "free")
        return { key: "free", label: `Free · next class ${formatTime(status.next)}`, extra: `in ${left(status.next)}` };
    return { key: "done", label: "Done for today" };
}

// plain: coloured text only (dense lists); default: pill
export default function StatusBadge({ status, hasSlots, now, plain = false }) {
    const { key, label, extra } = statusText(status, hasSlots, now);
    const look = plain
        ? "text-xs"
        : `px-2 py-0.5 rounded-full text-[11px] border whitespace-nowrap ${BOX[key]}`;
    return (
        <span className={`inline-flex flex-wrap items-center gap-x-1.5 font-semibold tabular-nums ${look} ${TEXT[key]}`}>
            <span className="w-1.5 h-1.5 rounded-full bg-current" aria-hidden="true" />
            {label}
            {extra && <span className="font-medium">({extra})</span>}
        </span>
    );
}
