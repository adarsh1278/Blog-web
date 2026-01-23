import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import Visitor from "../Schema/Visitor.js";

const getClientIp = (req) => {
    const forwarded = req.headers["x-forwarded-for"];
    let ip = Array.isArray(forwarded) ? forwarded[0] : forwarded?.split(",")[0];

    if (!ip) {
        ip = req.socket?.remoteAddress || "";
    }

    if (ip.startsWith("::ffff:")) {
        ip = ip.replace("::ffff:", "");
    }

    return ip;
};

const isLocalIp = (ip) => {
    if (!ip) return true;
    return ip === "127.0.0.1" || ip === "::1" || ip.startsWith("192.168.") || ip.startsWith("10.") || ip.startsWith("172.16.");
};

const fetchGeo = async (ip) => {
    if (!ip || isLocalIp(ip)) {
        return { isLocal: true, location: null };
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2000);

    try {
        const providers = [
            async () => {
                const response = await fetch(`https://ipapi.co/${ip}/json/`, { signal: controller.signal });
                if (!response.ok) return null;
                const data = await response.json();
                if (data?.error) return null;
                return {
                    country: data.country_name || data.country || "",
                    region: data.region || "",
                    city: data.city || "",
                    postal: data.postal || "",
                    latitude: data.latitude ? Number(data.latitude) : undefined,
                    longitude: data.longitude ? Number(data.longitude) : undefined,
                    timezone: data.timezone || "",
                    org: data.org || "",
                    isp: data.org || ""
                };
            },
            async () => {
                const response = await fetch(`https://ipwho.is/${ip}`, { signal: controller.signal });
                if (!response.ok) return null;
                const data = await response.json();
                if (!data?.success) return null;
                return {
                    country: data.country || "",
                    region: data.region || "",
                    city: data.city || "",
                    postal: data.postal || "",
                    latitude: data.latitude ? Number(data.latitude) : undefined,
                    longitude: data.longitude ? Number(data.longitude) : undefined,
                    timezone: data.timezone || "",
                    org: data.org || "",
                    isp: data.isp || data.org || ""
                };
            }
        ];

        for (const provider of providers) {
            const location = await provider();
            if (location && (location.country || location.city || location.region)) {
                return { isLocal: false, location };
            }
        }

        return { isLocal: false, location: null };
    } catch (err) {
        return { isLocal: false, location: null };
    } finally {
        clearTimeout(timeout);
    }
};

export const trackVisit = asyncHandler(async (req, res) => {
    const { path = "/secret" } = req.body || {};

    const ip = getClientIp(req);
    const userAgent = req.headers["user-agent"] || "";
    const referrer = req.headers["referer"] || "";
    const language = req.headers["accept-language"] || "";

    const { isLocal, location } = await fetchGeo(ip);

    const visit = await Visitor.create({
        path,
        ip,
        userAgent,
        referrer,
        language,
        isLocal,
        location: location || undefined
    });

    return res.status(201).json(new ApiResponse(201, visit, "Visit tracked"));
});

export const getVisits = asyncHandler(async (req, res) => {
    const { page = 1, limit = 50, path } = req.query;

    const filter = {};
    if (path) {
        filter.path = path;
    }

    const pageNum = Math.max(parseInt(page), 1);
    const limitNum = Math.min(Math.max(parseInt(limit), 1), 200);
    const skip = (pageNum - 1) * limitNum;

    const [visits, total] = await Promise.all([
        Visitor.find(filter)
            .sort({ visitedAt: -1 })
            .skip(skip)
            .limit(limitNum),
        Visitor.countDocuments(filter)
    ]);

    return res.status(200).json(
        new ApiResponse(200, { visits, total, page: pageNum, limit: limitNum }, "Visits fetched")
    );
});
