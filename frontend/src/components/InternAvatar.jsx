import { useState } from "react";
import { getInitials, memberColor } from "../utils/helpers";

const SIZES = {
    sm: "w-8 h-8 text-xs",
    md: "w-12 h-12 text-sm",
    lg: "w-16 h-16 text-base",
};

export default function InternAvatar({ intern, size = "md" }) {
    const [imgFailed, setImgFailed] = useState(false);

    if (intern.image && !imgFailed) {
        return (
            <img
                src={intern.image}
                alt=""
                className={`${SIZES[size]} rounded-full object-cover ring-2 ring-white/10 shrink-0`}
                onError={() => setImgFailed(true)}
            />
        );
    }

    return (
        <div
            aria-hidden="true"
            className={`${SIZES[size]} rounded-full flex items-center justify-center shrink-0 font-bold text-white ring-2 ring-white/10`}
            style={{ background: memberColor(intern.id) }}
        >
            {getInitials(intern.name)}
        </div>
    );
}
