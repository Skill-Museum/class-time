import { SearchX, PartyPopper } from "lucide-react";

export default function EmptyState({ isFreeFilter, onClear }) {
    const Icon = isFreeFilter ? PartyPopper : SearchX;
    const title = isFreeFilter ? "Everyone is busy!" : "No members found";
    const description = isFreeFilter
        ? "No member is free with the current day and filters."
        : "No member matches your search and filters.";

    return (
        <div className="flex flex-col items-center justify-center py-20 px-4 text-center h-full">
            <div className="bg-paper dark:bg-white/5 border border-slate-200 dark:border-white/10 w-24 h-24 rounded-full flex items-center justify-center mb-6 transition-colors">
                <Icon
                    size={40}
                    aria-hidden="true"
                    className={isFreeFilter ? "text-amber-500" : "text-slate-400 dark:text-slate-500"}
                    strokeWidth={1.5}
                />
            </div>

            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 transition-colors">
                {title}
            </h3>
            <p className="text-slate-600 dark:text-slate-400 max-w-sm mb-8 leading-relaxed transition-colors">
                {description}
            </p>

            {onClear && (
                <button
                    onClick={onClear}
                    className="px-6 py-2.5 bg-brand-500/10 text-brand-700 dark:text-brand-400 font-semibold rounded-full border border-brand-500/30 hover:bg-brand-500/20 hover:border-brand-500/40 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50"
                >
                    Clear filters
                </button>
            )}
        </div>
    );
}
