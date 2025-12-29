import { Link } from "react-router-dom";
import { getRelativeTime } from "../common/date";

const BlogPostCard = ({ content, author }) => {

    let { publishedAt, tags, title, des, banner, activity: { total_likes, total_comments, total_reads }, blog_id: id } = content;
    let { fullname, profile_img, username } = author;

    return (
        <Link to={`/blog/${id}`} className="blog-card">
            <div className="blog-card-content">
                {/* Author Info */}
                <div className="blog-card-author">
                    <img src={profile_img} className="blog-card-avatar" alt={fullname} />
                    <div className="blog-card-author-info">
                        <span className="blog-card-author-name">{fullname}</span>
                        <span className="blog-card-author-username">@{username}</span>
                    </div>
                    <span className="blog-card-time">
                        <i className="fi fi-rr-clock"></i>
                        {getRelativeTime(publishedAt)}
                    </span>
                </div>

                {/* Title & Description */}
                <h2 className="blog-card-title">{title}</h2>
                <p className="blog-card-description">{des}</p>

                {/* Footer with Tags & Stats */}
                <div className="blog-card-footer">
                    <div className="blog-card-tags">
                        {tags.slice(0, 2).map((tag, i) => (
                            <span key={i} className="blog-card-tag">#{tag}</span>
                        ))}
                    </div>
                    <div className="blog-card-stats">
                        <span className="blog-card-stat">
                            <i className="fi fi-rr-heart"></i>
                            {total_likes}
                        </span>
                        <span className="blog-card-stat">
                            <i className="fi fi-rr-comment-dots"></i>
                            {total_comments}
                        </span>
                        <span className="blog-card-stat">
                            <i className="fi fi-rr-eye"></i>
                            {total_reads}
                        </span>
                    </div>
                </div>
            </div>

            {/* Banner */}
            {banner && (
                <div className="blog-card-banner">
                    <img src={banner} alt={title} />
                </div>
            )}
        </Link>
    )
}

export default BlogPostCard;
