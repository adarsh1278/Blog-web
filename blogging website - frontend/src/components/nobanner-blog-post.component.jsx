import { Link } from "react-router-dom";
import { getRelativeTime } from "../common/date";

const MinimalBlogPost = ({ blog, index }) => {
    const { title, blog_id: id, author: { personal_info: { fullname, username, profile_img } }, publishedAt, activity } = blog;

    return (
        <Link to={`/blog/${id}`} className="trending-item">
            <span className="trending-number">
                {String(index + 1).padStart(2, '0')}
            </span>
            <div className="trending-content">
                <div className="trending-author">
                    <img src={profile_img} alt={fullname} className="trending-avatar" />
                    <span className="trending-author-name">{fullname}</span>
                    <span className="trending-dot">•</span>
                    <span className="trending-time">{getRelativeTime(publishedAt)}</span>
                </div>
                <h4 className="trending-title">{title}</h4>
                {activity && (
                    <div className="trending-stats">
                        <span><i className="fi fi-rr-eye"></i> {activity.total_reads || 0}</span>
                        <span><i className="fi fi-rr-heart"></i> {activity.total_likes || 0}</span>
                    </div>
                )}
            </div>
        </Link>
    );
};

export default MinimalBlogPost;