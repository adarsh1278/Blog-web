import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import axios from "axios";

const VisitTracker = () => {
    const location = useLocation();
    const lastPathRef = useRef("");

    useEffect(() => {
        const path = `${location.pathname}${location.search || ""}`;

        if (lastPathRef.current === path) return;
        lastPathRef.current = path;

        axios
            .post(import.meta.env.VITE_SERVER_DOMAIN + "/api/visitors/track", { path })
            .catch(() => {
                // no-op
            });
    }, [location.pathname, location.search]);

    return null;
};

export default VisitTracker;
