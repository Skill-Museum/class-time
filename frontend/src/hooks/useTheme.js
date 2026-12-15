import { useState, useEffect } from "react";

// "system" (default) follows the OS and updates live; "light"/"dark" are explicit picks.
// index.html applies the same rule before first paint.
const ORDER = ["system", "light", "dark"];
const media = window.matchMedia("(prefers-color-scheme: dark)");

export function useTheme() {
    const [mode, setMode] = useState(() => {
        const saved = localStorage.getItem("theme");
        return saved === "light" || saved === "dark" ? saved : "system";
    });
    const [systemDark, setSystemDark] = useState(media.matches);

    useEffect(() => {
        const onChange = (e) => setSystemDark(e.matches);
        media.addEventListener("change", onChange);
        return () => media.removeEventListener("change", onChange);
    }, []);

    const theme = mode === "system" ? (systemDark ? "dark" : "light") : mode;

    useEffect(() => {
        document.documentElement.classList.toggle("dark", theme === "dark");
    }, [theme]);

    const cycleTheme = () => {
        const next = ORDER[(ORDER.indexOf(mode) + 1) % ORDER.length];
        if (next === "system") localStorage.removeItem("theme");
        else localStorage.setItem("theme", next);
        setMode(next);
    };

    return { mode, theme, cycleTheme };
}
