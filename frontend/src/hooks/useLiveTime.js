import { useState, useEffect } from "react";

// Ticks on each minute boundary so the clock and "live" badges change on time
export function useLiveTime() {
    const [now, setNow] = useState(() => new Date());

    useEffect(() => {
        let interval;
        const timeout = setTimeout(() => {
            setNow(new Date());
            interval = setInterval(() => setNow(new Date()), 60000);
        }, 60000 - (Date.now() % 60000));
        return () => {
            clearTimeout(timeout);
            clearInterval(interval);
        };
    }, []);

    return now;
}
