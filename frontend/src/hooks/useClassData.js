import { useState, useEffect, useCallback } from "react";
import { assignMemberColors } from "../utils/helpers";

export function useClassData() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let cancelled = false;
        fetch("/data/classtime.json")
            .then((r) => {
                if (!r.ok) throw new Error(`HTTP ${r.status}`);
                return r.json();
            })
            .then((json) => {
                if (cancelled) return;
                assignMemberColors(json.interns);
                setData(json);
                setError(null);
                setLoading(false);
            })
            .catch((e) => {
                if (cancelled) return;
                setError(e.message);
                setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [attempt]);

    const hasData = data !== null;
    const reload = useCallback(() => {
        if (!hasData) setLoading(true); // with data on screen, refresh quietly
        setError(null);
        setAttempt((a) => a + 1);
    }, [hasData]);

    return { data, loading, error, reload };
}
