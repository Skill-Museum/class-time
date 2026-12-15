import { useTheme } from "../hooks/useTheme";
import { Sun, Moon, Monitor } from "lucide-react";

const THEME_UI = {
    system: { Icon: Monitor, label: "Theme: system. Switch to light" },
    light: { Icon: Sun, label: "Theme: light. Switch to dark" },
    dark: { Icon: Moon, label: "Theme: dark. Switch to system" },
};

export default function Header({ now }) {
    const { mode, cycleTheme } = useTheme();
    const { Icon: ThemeIcon, label: themeLabel } = THEME_UI[mode];
    const todayFull = now.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
    });
    const todayShort = now.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
    });
    const time = now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

    return (
        <header className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 overflow-hidden">
                    <img src="/Skill-Museum.png" alt="" />
                </div>
                <div>
                    <h1 className="whitespace-nowrap text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-tight transition-colors">
                        SMaRC <span className="text-brand-700 dark:text-brand-400">ClassTime</span>
                    </h1>
                    <p className="text-xs text-slate-600 dark:text-slate-400 transition-colors">
                        Schedule Viewer
                    </p>
                </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
                <div className="flex items-center gap-2 bg-paper dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl px-2.5 sm:px-3 py-2 transition-colors">
                    <div className="hidden sm:block w-2 h-2 rounded-full bg-brand-500 dark:bg-brand-400 motion-safe:animate-pulse" aria-hidden="true" />
                    <time
                        dateTime={now.toISOString()}
                        title={todayFull}
                        className="text-xs text-slate-600 dark:text-slate-400 font-medium tabular-nums whitespace-nowrap transition-colors"
                    >
                        <span className="hidden md:inline">{todayFull} · </span>
                        <span className="hidden sm:inline md:hidden">{todayShort} · </span>
                        <span className="text-slate-900 dark:text-white font-semibold">{time}</span>
                    </time>
                </div>

                <button
                    onClick={cycleTheme}
                    title={themeLabel}
                    className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-200/50 dark:bg-white/5
            hover:bg-slate-200 dark:hover:bg-white/10 text-slate-600 dark:text-slate-400 transition-all border border-slate-300/50 dark:border-white/10
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                    aria-label={themeLabel}
                >
                    <ThemeIcon size={18} />
                </button>
            </div>
        </header>
    );
}
