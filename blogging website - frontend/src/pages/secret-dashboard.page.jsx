import { useEffect, useState } from "react";
import axios from "axios";
import Loader from "../components/loader.component";

const SecretDashboard = () => {
    const [loading, setLoading] = useState(true);
    const [visits, setVisits] = useState([]);
    const [total, setTotal] = useState(0);
    const [error, setError] = useState("");

    const fetchVisits = async () => {
        setLoading(true);
        setError("");
        try {
            const { data } = await axios.get(
                import.meta.env.VITE_SERVER_DOMAIN + "/api/visitors",
                { params: { limit: 200 } }
            );

            const payload = data?.data || {};
            setVisits(payload.visits || []);
            setTotal(payload.total || 0);
        } catch (err) {
            setError("Failed to load visitors");
        } finally {
            setLoading(false);
        }
    };

    const trackVisit = async () => {
        try {
            await axios.post(import.meta.env.VITE_SERVER_DOMAIN + "/api/visitors/track", {
                path: "/secret"
            });
        } catch (err) {
            // no-op
        }
    };

    useEffect(() => {
        trackVisit();
        fetchVisits();
    }, []);

    if (loading) return <Loader />;

    return (
        <div className="max-w-6xl mx-auto px-4 py-10">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-white">Secret Visitors Dashboard</h1>
                    <p className="text-dark-grey mt-1">All visits</p>
                </div>
                <button
                    className="bg-white text-black px-4 py-2 rounded-md text-sm font-semibold"
                    onClick={fetchVisits}
                >
                    Refresh
                </button>
            </div>

            <div className="bg-grey rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-white font-semibold">Total Visits</h2>
                    <span className="text-dark-grey">{total}</span>
                </div>

                {error && <p className="text-red-400 mb-4">{error}</p>}

                {visits.length === 0 ? (
                    <p className="text-dark-grey">No visits yet.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm text-white">
                            <thead className="text-xs uppercase text-dark-grey">
                                <tr>
                                    <th className="py-2 pr-4">Visited At</th>
                                    <th className="py-2 pr-4">Path</th>
                                    <th className="py-2 pr-4">IP</th>
                                    <th className="py-2 pr-4">Location</th>
                                    <th className="py-2 pr-4">Timezone</th>
                                    <th className="py-2 pr-4">User Agent</th>
                                    <th className="py-2 pr-4">Referrer</th>
                                </tr>
                            </thead>
                            <tbody>
                                {visits.map((visit) => (
                                    <tr key={visit._id} className="border-t border-dark-grey/40">
                                        <td className="py-3 pr-4 text-dark-grey">
                                            {visit.visitedAt ? new Date(visit.visitedAt).toLocaleString() : ""}
                                        </td>
                                        <td className="py-3 pr-4 text-dark-grey">{visit.path || "-"}</td>
                                        <td className="py-3 pr-4">{visit.ip || "-"}</td>
                                        <td className="py-3 pr-4 text-dark-grey">
                                            {visit.isLocal
                                                ? "Localhost"
                                                : [visit.location?.city, visit.location?.region, visit.location?.country]
                                                      .filter(Boolean)
                                                      .join(", ") || "Unknown"}
                                        </td>
                                        <td className="py-3 pr-4 text-dark-grey">
                                            {visit.location?.timezone || "-"}
                                        </td>
                                        <td className="py-3 pr-4 text-dark-grey truncate max-w-[260px]">
                                            {visit.userAgent || "-"}
                                        </td>
                                        <td className="py-3 pr-4 text-dark-grey truncate max-w-[200px]">
                                            {visit.referrer || "-"}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SecretDashboard;
