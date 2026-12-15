import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { BrowserRouter, Routes, Route, Navigate, useSearchParams } from "react-router-dom";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { LayoutGrid, List, GanttChart, AlertTriangle, RotateCw, WifiOff } from "lucide-react";
import { useClassData } from "./hooks/useClassData";
import { useLiveTime } from "./hooks/useLiveTime";
import { useOnline } from "./hooks/useOnline";
import { DAYS, DAY_LABELS, formatTime, getStatus, toMinutes } from "./utils/helpers";
import Header from "./components/Header";
import DaySelector from "./components/DaySelector";
import DepartmentFilter from "./components/DepartmentFilter";
import SearchBar from "./components/SearchBar";
import InternCard from "./components/InternCard";
import ListView from "./components/ListView";
import TimelineView from "./components/TimelineView";
import InternDetailModal from "./components/InternDetailModal";
import SkeletonCard from "./components/SkeletonCard";
import EmptyState from "./components/EmptyState";

const VIEWS = [
    { id: "grid", label: "Grid view", Icon: LayoutGrid },
    { id: "list", label: "List view", Icon: List },
    { id: "timeline", label: "Timeline view", Icon: GanttChart },
];
const VIEW_IDS = VIEWS.map((v) => v.id);
const PAGE = "min-h-screen bg-canvas dark:bg-[#060d19] transition-colors duration-300";

function SchedulePage() {
    const { data, loading, error, reload } = useClassData();
    const online = useOnline();
    const wasOffline = useRef(false);

    // Back online after being offline: fetch the latest schedule
    useEffect(() => {
        if (!online) wasOffline.current = true;
        else if (wasOffline.current) {
            wasOffline.current = false;
            reload();
        }
    }, [online, reload]);
    const now = useLiveTime();
    const today = DAYS[now.getDay()];
    const searchRef = useRef(null);
    const triggerRef = useRef(null);
    const [activeIntern, setActiveIntern] = useState(null);

    // Filters live in the URL so reloads and shared links keep the same view
    const [params, setParams] = useSearchParams();
    const selectedDay = DAYS.includes(params.get("day")) ? params.get("day") : today;
    const viewParam = params.get("view");
    const viewMode = VIEW_IDS.includes(viewParam)
        ? viewParam
        : VIEW_IDS.includes(localStorage.getItem("view"))
          ? localStorage.getItem("view")
          : "grid";
    const search = params.get("q") ?? "";
    const freeOnly = params.get("free") === "1";
    const freeNowOnly = params.get("now") === "1";
    const selectedDept = params.get("dept") ?? "All";
    const sortBy = params.get("sort") === "name" ? "name" : "availability";
    const isToday = selectedDay === today;

    const setParam = useCallback(
        (key, value) =>
            setParams(
                (p) => {
                    if (value == null || value === "" || value === false) p.delete(key);
                    else p.set(key, value === true ? "1" : value);
                    return p;
                },
                { replace: true },
            ),
        [setParams],
    );

    const setDay = (day) =>
        setParams(
            (p) => {
                if (day === today) p.delete("day");
                else {
                    p.set("day", day);
                    p.delete("now"); // "free now" only means something today
                }
                return p;
            },
            { replace: true },
        );
    const setView = (v) => {
        localStorage.setItem("view", v);
        setParam("view", v);
    };

    // Keyboard shortcuts: "/" focuses search, "t" jumps to today
    useEffect(() => {
        const onKey = (e) => {
            if (activeIntern || e.metaKey || e.ctrlKey || e.altKey) return;
            if (e.target.closest("input, textarea, select, [contenteditable]")) return;
            if (e.key === "/") {
                e.preventDefault();
                searchRef.current?.focus();
            } else if (e.key === "t") {
                setParam("day", null);
            }
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [setParam, activeIntern]);

    const slotsOf = useCallback(
        (intern, day = selectedDay) => data?.schedules?.[intern.id]?.[day] || [],
        [data, selectedDay],
    );

    // Today-only summary over all members (ignores filters, for context)
    const nowSummary = useMemo(() => {
        if (!data) return null;
        let inClass = 0;
        let nextChange = Infinity;
        for (const intern of data.interns) {
            const st = getStatus(slotsOf(intern, today), now);
            if (st.state === "in-class") inClass++;
            const change = st.until ?? st.next;
            if (change) nextChange = Math.min(nextChange, toMinutes(change));
        }
        return {
            inClass,
            free: data.interns.length - inClass,
            nextChange: nextChange === Infinity ? null : `${Math.floor(nextChange / 60)}:${String(nextChange % 60).padStart(2, "0")}`,
        };
    }, [data, slotsOf, today, now]);

    const filteredInterns = useMemo(() => {
        if (!data) return [];
        const q = search.trim().toLowerCase();
        const list = data.interns.filter((intern) => {
            if (selectedDept !== "All" && intern.department !== selectedDept) return false;
            if (q && !intern.name.toLowerCase().includes(q)) return false;
            if (freeOnly && slotsOf(intern).length > 0) return false;
            if (freeNowOnly && isToday && getStatus(slotsOf(intern), now).state === "in-class") return false;
            return true;
        });

        if (sortBy === "name") return list.sort((a, b) => a.name.localeCompare(b.name));
        // Availability: free first, then whoever changes state soonest
        const key = (intern) => {
            const slots = slotsOf(intern);
            if (!isToday) return [slots.length ? 1 : 0, slots.length ? Math.min(...slots.map((s) => toMinutes(s.start))) : 0];
            const st = getStatus(slots, now);
            const change = st.until ?? st.next;
            return [st.state === "in-class" ? 1 : 0, change ? toMinutes(change) : Infinity];
        };
        return list
            .map((intern) => ({ intern, k: key(intern) }))
            .sort((a, b) => a.k[0] - b.k[0] || a.k[1] - b.k[1] || a.intern.name.localeCompare(b.intern.name))
            .map((x) => x.intern);
    }, [data, selectedDept, search, freeOnly, freeNowOnly, isToday, sortBy, slotsOf, now]);

    const openIntern = (intern, el) => {
        triggerRef.current = el;
        setActiveIntern(intern);
    };
    const closeIntern = useCallback(() => {
        setActiveIntern(null);
        triggerRef.current?.focus();
    }, []);

    const clearFilters = () =>
        setParams(
            (p) => {
                ["q", "free", "now", "dept"].forEach((k) => p.delete(k));
                return p;
            },
            { replace: true },
        );

    if (loading) {
        return (
            <div className={`${PAGE} p-6`} aria-busy="true" aria-label="Loading schedules">
                <div className="max-w-5xl mx-auto space-y-6">
                    <div className="h-16 bg-slate-200 dark:bg-white/5 rounded-3xl motion-safe:animate-pulse" />
                    <div className="h-32 bg-slate-200 dark:bg-white/5 rounded-3xl motion-safe:animate-pulse" />
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {Array.from({ length: 6 }).map((_, i) => (
                            <SkeletonCard key={i} />
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className={`${PAGE} flex items-center justify-center p-6`}>
                <div className="text-center" role="alert">
                    <AlertTriangle className="mx-auto mb-4 text-amber-500" size={40} aria-hidden="true" />
                    <h2 className="text-slate-900 dark:text-white font-semibold mb-2">Couldn't load schedules</h2>
                    <p className="text-slate-600 dark:text-slate-400 text-sm mb-6">
                        Check your connection and try again.
                    </p>
                    <button
                        onClick={reload}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
                    >
                        <RotateCw size={16} aria-hidden="true" /> Retry
                    </button>
                    {import.meta.env.DEV && (
                        <p className="text-slate-600 text-xs mt-4">
                            {error} — check that <code className="text-brand-600 dark:text-brand-400">public/data/classtime.json</code> exists.
                        </p>
                    )}
                </div>
            </div>
        );
    }

    const total = data.interns.length;
    const freeOnDay = data.interns.filter((i) => slotsOf(i).length === 0).length;
    const viewProps = {
        interns: filteredInterns,
        schedules: data.schedules,
        selectedDay,
        isToday,
        now,
        showDept: data.departments.length > 1,
        onClickIntern: openIntern,
    };

    return (
        <div className={`${PAGE} text-slate-900 dark:text-white`}>
            <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-6 flex flex-col min-h-screen">
                <Header now={now} />

                <main className="space-y-6 flex-1 flex flex-col min-w-0">
                    {!online && (
                        <p
                            role="status"
                            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 text-sm font-medium text-amber-800 dark:text-amber-300"
                        >
                            <WifiOff size={16} aria-hidden="true" />
                            Offline, showing saved schedule
                        </p>
                    )}

                    <section aria-label="Filters" className="space-y-3">
                        <DaySelector selectedDay={selectedDay} onSelect={setDay} now={now} />
                        <DepartmentFilter
                            departments={data.departments}
                            selected={selectedDept}
                            onSelect={(d) => setParam("dept", d === "All" ? null : d)}
                        />
                        <SearchBar
                            ref={searchRef}
                            value={search}
                            onChange={(v) => setParam("q", v)}
                            freeOnly={freeOnly}
                            onToggleFree={() => setParam("free", !freeOnly)}
                            dayLabel={isToday ? "today" : DAY_LABELS[selectedDay]}
                        />
                    </section>

                    {isToday && nowSummary && (
                        <button
                            onClick={() => setParam("now", !freeNowOnly)}
                            aria-pressed={freeNowOnly}
                            className={`w-full flex flex-wrap items-end gap-x-8 gap-y-3 px-5 py-4 rounded-2xl border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500
                                ${freeNowOnly ? "bg-emerald-500/15 border-emerald-500/40" : "bg-paper dark:bg-white/5 border-slate-200 dark:border-white/10 hover:border-brand-300 dark:hover:bg-white/8"}`}
                        >
                            <span className="w-full text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                                Right now
                            </span>
                            <Stat value={nowSummary.free} label="free" tone="text-emerald-700 dark:text-emerald-400" />
                            <Stat value={nowSummary.inClass} label="in class" tone="text-red-700 dark:text-red-400" />
                            {nowSummary.nextChange && (
                                <Stat value={formatTime(nowSummary.nextChange)} label="next change" tone="text-slate-900 dark:text-white" />
                            )}
                            <span className="ml-auto text-xs font-medium text-brand-700 dark:text-brand-300">
                                {freeNowOnly ? "Showing free now · show all" : "Show only free now"}
                            </span>
                        </button>
                    )}

                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-3 text-xs text-slate-600 dark:text-slate-400 px-1">
                        <p aria-live="polite">
                            <span className="text-slate-900 dark:text-white font-semibold">{filteredInterns.length}</span>
                            {filteredInterns.length !== total && ` of ${total}`} member{filteredInterns.length !== 1 ? "s" : ""}
                            <span aria-hidden="true"> · </span>
                            <span className="text-amber-700 dark:text-amber-400 font-semibold">{freeOnDay}</span> free all day
                            {!isToday && ` on ${DAY_LABELS[selectedDay]}`}
                        </p>

                        <div className="flex items-center gap-2 self-end sm:self-auto">
                            <label className="sr-only" htmlFor="sort">Sort by</label>
                            <select
                                id="sort"
                                value={sortBy}
                                onChange={(e) => setParam("sort", e.target.value === "name" ? "name" : null)}
                                className="bg-paper dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg px-2 py-1.5 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                            >
                                <option value="availability">Sort: availability</option>
                                <option value="name">Sort: name</option>
                            </select>

                            <div role="group" aria-label="View" className="flex items-center bg-canvas dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg p-0.5">
                                {VIEWS.map(({ id, label, Icon }) => (
                                    <button
                                        key={id}
                                        onClick={() => setView(id)}
                                        aria-pressed={viewMode === id}
                                        aria-label={label}
                                        title={label}
                                        className={`p-1.5 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${viewMode === id ? "bg-paper dark:bg-white/10 text-brand-600 dark:text-white" : "text-slate-600 hover:text-slate-900 dark:hover:text-white"}`}
                                    >
                                        <Icon size={16} />
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="flex-1 pb-12">
                        <h2 className="sr-only">Members</h2>
                        {filteredInterns.length === 0 ? (
                            <EmptyState isFreeFilter={freeOnly || freeNowOnly} onClear={clearFilters} />
                        ) : viewMode === "grid" ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                {filteredInterns.map((intern) => (
                                    <InternCard
                                        key={intern.id}
                                        intern={intern}
                                        slots={slotsOf(intern)}
                                        isToday={isToday}
                                        now={now}
                                        showDept={viewProps.showDept}
                                        onClick={openIntern}
                                    />
                                ))}
                            </div>
                        ) : viewMode === "list" ? (
                            <ListView {...viewProps} />
                        ) : (
                            <TimelineView {...viewProps} />
                        )}
                    </div>
                </main>
            </div>

            <AnimatePresence>
                {activeIntern && (
                    <InternDetailModal
                        key={activeIntern.id}
                        intern={activeIntern}
                        schedule={data.schedules}
                        now={now}
                        onClose={closeIntern}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}

function Stat({ value, label, tone }) {
    return (
        <span className="flex flex-col">
            <span className={`text-2xl font-semibold leading-none tabular-nums ${tone}`}>{value}</span>
            <span className="mt-1 text-xs text-slate-600 dark:text-slate-400">{label}</span>
        </span>
    );
}

export default function App() {
    return (
        <MotionConfig reducedMotion="user">
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<SchedulePage />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </BrowserRouter>
        </MotionConfig>
    );
}
