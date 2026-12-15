import { useState, useEffect } from "react";

// Chrome/Edge/Android fire beforeinstallprompt when the app is installable; Safari never does.
export function useInstallPrompt() {
    const [promptEvent, setPromptEvent] = useState(null);

    useEffect(() => {
        if (matchMedia("(display-mode: standalone)").matches) return; // already running as the app
        const onPrompt = (e) => {
            e.preventDefault();
            setPromptEvent(e);
        };
        const onInstalled = () => setPromptEvent(null);
        window.addEventListener("beforeinstallprompt", onPrompt);
        window.addEventListener("appinstalled", onInstalled);
        return () => {
            window.removeEventListener("beforeinstallprompt", onPrompt);
            window.removeEventListener("appinstalled", onInstalled);
        };
    }, []);

    const install = async () => {
        if (!promptEvent) return;
        promptEvent.prompt();
        await promptEvent.userChoice;
        setPromptEvent(null); // the event can only be used once
    };

    return { canInstall: !!promptEvent, install };
}
