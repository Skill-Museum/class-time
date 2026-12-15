import { forwardRef } from "react";
import { Search, X, PartyPopper } from "lucide-react";

const SearchBar = forwardRef(function SearchBar(
    { value, onChange, freeOnly, onToggleFree, dayLabel },
    ref,
) {
    return (
        <div className="flex gap-2 items-center">
            <div className="relative flex-1">
                <Search
                    aria-hidden="true"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600"
                />
                <input
                    ref={ref}
                    type="search"
                    aria-label="Search members"
                    placeholder="Search member…  ( / )"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Escape") {
                            onChange("");
                            e.currentTarget.blur();
                        }
                    }}
                    className="w-full pl-9 pr-9 py-2.5 rounded-xl bg-paper dark:bg-white/5 border border-slate-200 dark:border-white/10
            text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-brand-500/60 focus:ring-2 focus:ring-brand-500/30
            focus:bg-slate-50 dark:focus:bg-white/8 transition-all duration-200 [&::-webkit-search-cancel-button]:hidden"
                />
                {value && (
                    <button
                        onClick={() => onChange("")}
                        aria-label="Clear search"
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 transition-colors"
                    >
                        <X size={16} />
                    </button>
                )}
            </div>

            <button
                onClick={onToggleFree}
                aria-pressed={freeOnly}
                title={`Show only members with no class on ${dayLabel}`}
                className={[
                    "shrink-0 flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold",
                    "border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500",
                    freeOnly
                        ? "bg-amber-700 text-white border-amber-700"
                        : "bg-paper dark:bg-white/5 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white",
                ].join(" ")}
            >
                <PartyPopper size={16} aria-hidden="true" />
                <span className="hidden sm:inline">Free day</span>
                <span className="sr-only sm:hidden">Free day only</span>
            </button>
        </div>
    );
});

export default SearchBar;
