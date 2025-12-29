import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { getDay } from "../common/date";
import { UserContext } from "../App";
import axios from "axios";
import toast from "react-hot-toast";

const BlogStats = ({ stats }) => {
    return (
        <div className="manage-blog-stats">
            {Object.keys(stats).map((key, i) => (
                !key.includes("parent") && (
                    <div key={i} className={`stat-item stat-${key.split("_")[1]}`}>
                        <span className="stat-value">{stats[key].toLocaleString()}</span>
                        <span className="stat-label">{key.split("_")[1]}</span>
                    </div>
                )
            ))}
        </div>
    );
};

export const ManagePublishedBlogCard = ({ blog }) => {
    const { blog_id, title, banner, publishedAt, activity, index, setStateFunc } = blog;
    const [showStats, setShowStats] = useState(false);

    const { userAuth: { access_token } } = useContext(UserContext);

    const handleDelete = async () => {
        if (!window.confirm("Are you sure you want to delete this blog?")) return;

        const loadingToast = toast.loading("Deleting blog...");

        try {
            await axios.post(
                import.meta.env.VITE_SERVER_DOMAIN + "/api/delete-blog",
                { blog_id },
                { headers: { "Authorization": `Bearer ${access_token}` } }
            );

            toast.dismiss(loadingToast);
            toast.success("Blog deleted!");

            setStateFunc(prev => {
                let { deletedDocCount = 0, totalDocs, results } = prev;
                results.splice(index, 1);

                if (!deletedDocCount) {
                    deletedDocCount = 0;
                }

                if (!results.length && totalDocs - 1 > 0) {
                    return null;
                }

                return {
                    ...prev,
                    totalDocs: totalDocs - 1,
                    deletedDocCount: deletedDocCount + 1,
                    results
                };
            });
        } catch (err) {
            toast.dismiss(loadingToast);
            toast.error("Failed to delete blog");
        }
    };

    return (
        <div className="manage-blog-card">
            <img src={banner} alt={title} className="manage-blog-banner" />

            <div className="manage-blog-content">
                <div className="manage-blog-header">
                    <Link to={`/blog/${blog_id}`} className="manage-blog-title">
                        {title}
                    </Link>
                    <p className="manage-blog-date">Published on {getDay(publishedAt)}</p>
                </div>

                <div className="manage-blog-actions">
                    <Link to={`/editor/${blog_id}`} className="manage-btn edit-btn">
                        <i className="fi fi-rr-edit"></i>
                        Edit
                    </Link>

                    <button
                        className="manage-btn stats-btn"
                        onClick={() => setShowStats(prev => !prev)}
                    >
                        <i className="fi fi-rr-chart-histogram"></i>
                        Stats
                    </button>

                    <button className="manage-btn delete-btn" onClick={handleDelete}>
                        <i className="fi fi-rr-trash"></i>
                        Delete
                    </button>
                </div>

                {showStats && <BlogStats stats={activity} />}
            </div>
        </div>
    );
};

export const ManageDraftBlogCard = ({ blog }) => {
    const { blog_id, title, des, index, setStateFunc } = blog;

    const { userAuth: { access_token } } = useContext(UserContext);

    const handleDelete = async () => {
        if (!window.confirm("Are you sure you want to delete this draft?")) return;

        const loadingToast = toast.loading("Deleting draft...");

        try {
            await axios.post(
                import.meta.env.VITE_SERVER_DOMAIN + "/api/delete-blog",
                { blog_id },
                { headers: { "Authorization": `Bearer ${access_token}` } }
            );

            toast.dismiss(loadingToast);
            toast.success("Draft deleted!");

            setStateFunc(prev => {
                let { deletedDocCount = 0, totalDocs, results } = prev;
                results.splice(index, 1);

                if (!deletedDocCount) {
                    deletedDocCount = 0;
                }

                if (!results.length && totalDocs - 1 > 0) {
                    return null;
                }

                return {
                    ...prev,
                    totalDocs: totalDocs - 1,
                    deletedDocCount: deletedDocCount + 1,
                    results
                };
            });
        } catch (err) {
            toast.dismiss(loadingToast);
            toast.error("Failed to delete draft");
        }
    };

    return (
        <div className="manage-draft-card">
            <div className="draft-content">
                <Link to={`/editor/${blog_id}`} className="draft-title">
                    {title}
                </Link>
                <p className="draft-description">{des || "No description"}</p>
            </div>

            <div className="draft-actions">
                <Link to={`/editor/${blog_id}`} className="manage-btn edit-btn">
                    <i className="fi fi-rr-edit"></i>
                    Edit
                </Link>

                <button className="manage-btn delete-btn" onClick={handleDelete}>
                    <i className="fi fi-rr-trash"></i>
                    Delete
                </button>
            </div>
        </div>
    );
};

export default ManagePublishedBlogCard;